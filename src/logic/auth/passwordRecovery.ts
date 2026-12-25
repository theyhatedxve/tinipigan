import {
  deriveAnswerShare,
  unwrapDatabaseKey,
  unwrapDatabaseKeyWithShares,
  wrapDatabaseKey,
  wrapDatabaseKeyWithShares,
} from '../crypto/keyDerivation';
import {
  clearRecoveryAttempts,
  loadPasswordEnvelope,
  readRecoveryAttempts,
  savePasswordEnvelope,
  saveRecoveryAttempts,
  type StoredRecovery,
} from '../crypto/secureKeyStore';
import { fail, ok, type ActionResult } from '../utils/result';

import { MIN_PASSWORD_LENGTH } from './lockPolicy';

export type SecurityQuestion = { question: string; answer: string };

// 3 × 35k = 105k total PBKDF2 iterations across all 3 answers, allowing each answer
// to be scanned in the background as soon as the user completes that step.
const PER_ANSWER_ITERATIONS = 35_000;
export const MIN_QUESTIONS = 3;

type PrescannedShare = { saltHex: string; shareHex: string };
const prescanCache = new Map<string, Promise<PrescannedShare>>();

// Starts deriving an answer's key share in the background right after the step completes.
export function prescanSecurityAnswer(answer: string): void {
  const clean = answer.trim();
  if (!clean || prescanCache.has(clean)) return;
  prescanCache.set(clean, deriveAnswerShare(clean, PER_ANSWER_ITERATIONS));
}

export function clearPrescannedAnswers(): void {
  prescanCache.clear();
}
export const QUESTION_OPTIONS = [
  'What is my birthdate (YYYY-MM-DD)?',
  'What nickname did my best friend give me?',
  'What was the name of my first pet?',
  'What was my favorite childhood game?',
  'What was the first concert I attended?',
  'What was my favorite hiding place as a child?',
  'What was the first meal I learned to cook?',
  'What was the name of my favorite teacher?',
];

export function savedQuestions(recovery?: StoredRecovery): string[] {
  if (!recovery) return [];
  return 'questions' in recovery ? recovery.questions : [recovery.question];
}

export function validateQuestions(input: SecurityQuestion[]) {
  if (!Array.isArray(input) || input.length < MIN_QUESTIONS) {
    return 'Select at least three questions.';
  }
  const questions = input.map(item => item.question);
  if (new Set(questions).size !== questions.length ||
      questions.some(question => !QUESTION_OPTIONS.includes(question))) {
    return 'Choose different questions from the list.';
  }
  const answers = input.map(item => item.answer.trim().toLowerCase());
  if (answers.includes('')) return 'Answer every selected question.';
  if (new Set(answers).size !== answers.length) return 'Use different answers for each question.';
  if (answers.join('').length < 12) return 'Use at least 12 characters across your answers.';
  return null;
}

// One encrypted key requires all answers. JSON preserves answer boundaries.
function answerPhrase(answers: string[]) {
  return JSON.stringify(answers.map(answer => answer.trim()));
}

export function validateRecoveryQuestions(password: string, input: SecurityQuestion[]) {
  const error = validateQuestions(input);
  if (error) return error;
  const secret = password.trim().toLowerCase();
  if (input.some(({ question, answer }) =>
    question.toLowerCase().includes(secret) || answer.trim().toLowerCase() === secret
  )) {
    return 'Keep your password separate from the questions and answers.';
  }
  return null;
}

export async function createRecovery(
  key: string,
  password: string,
  input: SecurityQuestion[]
) {
  const error = validateRecoveryQuestions(password, input);
  if (error) return fail(error);
  const questions = input.map(item => item.question);
  try {
    const shares = await Promise.all(
      input.map(item => {
        const clean = item.answer.trim();
        return prescanCache.get(clean) ?? deriveAnswerShare(clean, PER_ANSWER_ITERATIONS);
      })
    );
    const wrappedKey = await wrapDatabaseKeyWithShares(
      key,
      shares.map(s => s.shareHex),
      PER_ANSWER_ITERATIONS
    );
    return ok({ questions, wrappedKey, answerSalts: shares.map(s => s.saltHex) });
  } finally {
    prescanCache.clear();
  }
}

export async function readSecurityQuestions() {
  const envelope = await loadPasswordEnvelope();
  if (!envelope) throw new Error('Missing password setup');
  return savedQuestions(envelope.recovery);
}

type Request =
  | {
      mode: 'enroll';
      password: string;
      input: SecurityQuestion[];
      preVerifiedKey?: string;
    }
  | { mode: 'reset'; password: string; answers: string[] };

let pending = false;

// Pre-verifies the master password during step 1 so saving step 3 skips PBKDF2.
export async function verifyMasterPasswordForRecovery(
  password: string
): Promise<ActionResult<{ key: string; ciphertextHex: string }>> {
  if (!password) return fail('Enter your master password.');
  try {
    const envelope = await loadPasswordEnvelope();
    if (!envelope) return fail('Master password setup is missing.');
    const { count, until } = await readRecoveryAttempts();
    if (until > Date.now()) {
      const seconds = Math.ceil((until - Date.now()) / 1000);
      return fail(`Try again in ${seconds} seconds.`);
    }
    try {
      const key = await unwrapDatabaseKey(envelope, password);
      await clearRecoveryAttempts();
      return ok({ key, ciphertextHex: envelope.ciphertextHex });
    } catch {
      const delay = count >= 2 ? Math.min(900, 30 * 2 ** (count - 2)) : 0;
      await saveRecoveryAttempts(count + 1, Date.now() + delay * 1000);
      const message = 'Incorrect master password.';
      return fail(delay ? `${message} Try again in ${delay} seconds.` : message);
    }
  } catch {
    return fail('Could not verify your master password on this device.');
  }
}

// Recovery runs while locked. Never open the database or start a session here.
export async function updateRecovery(request: Request): Promise<ActionResult> {
  if (pending) return fail('Please wait for verification to finish.');
  pending = true;
  try {
    const envelope = await loadPasswordEnvelope();
    if (!envelope) return fail('Master password setup is missing.');
    const { recovery } = envelope;
    const questions = savedQuestions(recovery);
    if (request.mode === 'reset') {
      if (!recovery || request.answers.length !== questions.length ||
          request.answers.some(answer => !answer.trim())) {
        return fail('Answer all saved security questions.');
      }
    } else if (recovery && 'questions' in recovery) {
      return fail('Recovery settings changed. Please reopen this screen.');
    }

    const { count, until } = await readRecoveryAttempts();
    if (until > Date.now()) {
      const seconds = Math.ceil((until - Date.now()) / 1000);
      return fail(`Try again in ${seconds} seconds.`);
    }

    let key: string;
    if (request.mode === 'enroll' && request.preVerifiedKey) {
      key = request.preVerifiedKey;
    } else {
      try {
        if (request.mode === 'reset' && recovery) {
          if (recovery.answerSalts && recovery.answerSalts.length === request.answers.length) {
            const shares = await Promise.all(
              request.answers.map((ans, idx) =>
                deriveAnswerShare(ans, recovery.wrappedKey.iterations, recovery.answerSalts![idx])
              )
            );
            key = unwrapDatabaseKeyWithShares(recovery.wrappedKey, shares.map(s => s.shareHex));
          } else {
            const phrase = 'questions' in recovery
              ? answerPhrase(request.answers)
              : request.answers[0].trim();
            key = await unwrapDatabaseKey(recovery.wrappedKey, phrase);
          }
        } else {
          key = await unwrapDatabaseKey(envelope, request.password);
        }
      } catch {
        const delay = count >= 2 ? Math.min(900, 30 * 2 ** (count - 2)) : 0;
        await saveRecoveryAttempts(count + 1, Date.now() + delay * 1000);
        const message = request.mode === 'reset' ? 'Check your recovery answers.' : 'Incorrect master password.';
        return fail(delay ? `${message} Try again in ${delay} seconds.` : message);
      }
      await clearRecoveryAttempts();
    }
    let next;
    if (request.mode === 'enroll') {
      const result = await createRecovery(key, request.password, request.input);
      if (!result.ok) return result;
      next = { ...envelope, recovery: result.data };
    } else {
      if (request.password.length < MIN_PASSWORD_LENGTH ||
          request.answers.some(answer =>
            answer.trim().toLowerCase() === request.password.trim().toLowerCase()
          )) {
        return fail(`Use at least ${MIN_PASSWORD_LENGTH} characters and a password different from your answers.`);
      }
      if (questions.some(q => q.toLowerCase().includes(request.password.trim().toLowerCase()))) {
        return fail('Choose a password that does not appear in the question.');
      }
      next = { ...await wrapDatabaseKey(key, request.password), recovery };
    }

    const current = await loadPasswordEnvelope();
    if (current?.ciphertextHex !== envelope.ciphertextHex) {
      return fail('Password settings changed. Please try again.');
    }
    await savePasswordEnvelope(next);
    return ok();
  } catch {
    return fail('Could not update recovery settings on this device. Please try again.');
  } finally {
    pending = false;
  }
}
