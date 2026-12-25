import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Notifications from 'expo-notifications';

import { MIN_PASSWORD_LENGTH } from './lockPolicy';
import { createRecovery, savedQuestions, validateRecoveryQuestions, type SecurityQuestion } from './passwordRecovery';
import { consumePrewarmedSetup } from './setupPrewarm';
import { createRecordId } from '../utils/id';

import {
  generateDatabaseKeyHex,
  unwrapDatabaseKey,
  wrapDatabaseKey,
} from '../crypto/keyDerivation';
import {
  clearBiometricDatabaseKey,
  clearPasswordEnvelope,
  isBiometricUnlockEnabled,
  loadBiometricDatabaseKey,
  loadPasswordEnvelope,
  saveBiometricDatabaseKey,
  savePasswordEnvelope,
} from '../crypto/secureKeyStore';
import {
  activateEncryptedDatabase,
  closeEncryptedDatabase,
  openEncryptedDatabase,
  prepareEncryptedDatabase,
  resetOrphanedDatabase,
  runEncryptedWrite,
} from '../database/connection';
import { fail, ok, type ActionResult } from '../utils/result';

export { MIN_PASSWORD_LENGTH };

let sessionDbKeyHex: string | null = null;
let setupPending = false;

export { isBiometricUnlockEnabled };

export function isSessionUnlocked(): boolean { return sessionDbKeyHex !== null; }
export function getSessionDbKeyHex(): string | null { return sessionDbKeyHex; }

export async function hasCompletedAuthSetup(): Promise<boolean> {
  const envelope = await loadPasswordEnvelope();
  return envelope !== null;
}

export async function setupMasterPassword(
  password: string,
  questions: SecurityQuestion[] | null
): Promise<ActionResult<void>> {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return fail(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }

  if (questions !== null) {
    const issue = validateRecoveryQuestions(password, questions);
    if (issue) return fail(issue);
  }
  if (setupPending) return fail('Please wait for setup to finish.');
  setupPending = true;

  try {
    if (await hasCompletedAuthSetup()) {
      return fail('Password is already set up.');
    }
    const prewarmed = await consumePrewarmedSetup(password);
    const dbKeyHex = prewarmed ? prewarmed.dbKeyHex : await generateDatabaseKeyHex();
    const [envelope, recovery, database] = await Promise.allSettled([
      prewarmed ? Promise.resolve(prewarmed.envelope) : wrapDatabaseKey(dbKeyHex, password),
      questions === null ? ok(undefined) : createRecovery(dbKeyHex, password, questions),
      prewarmed
        ? Promise.resolve(ok(prewarmed.db))
        : resetOrphanedDatabase().then(() => prepareEncryptedDatabase(dbKeyHex)),
    ]);
    if (database.status === 'rejected') throw database.reason;
    if (!database.value.ok) return database.value;
    const db = database.value.data;

    try {
      if (envelope.status === 'rejected') throw envelope.reason;
      if (recovery.status === 'rejected') throw recovery.reason;
      if (!recovery.value.ok) return recovery.value;
      await savePasswordEnvelope({ ...envelope.value, authKind: 'pin6', recovery: recovery.value.data });
      activateEncryptedDatabase(db);
      sessionDbKeyHex = dbKeyHex;
      return ok();
    } finally {
      if (sessionDbKeyHex !== dbKeyHex) await db.closeAsync().catch(() => {});
    }
  } catch {
    return fail('Failed to set up password.');
  } finally {
    setupPending = false;
  }
}

export async function unlockWithPassword(
  password: string
): Promise<ActionResult<void>> {
  const envelope = await loadPasswordEnvelope();
  if (!envelope) {
    return fail('Password is not set up yet.');
  }

  if (!envelope.recovery) return fail('Set up security questions before unlocking.');

  try {
    const dbKeyHex = await unwrapDatabaseKey(envelope, password);
    const dbResult = await openEncryptedDatabase(dbKeyHex);
    if (!dbResult.ok) return dbResult;

    sessionDbKeyHex = dbKeyHex;
    return ok();
  } catch {
    return fail('Incorrect PIN or password.');
  }
}

export async function canUseBiometrics(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  if (!hasHardware) return false;
  return LocalAuthentication.isEnrolledAsync();
}

export async function enableBiometricUnlock(): Promise<ActionResult<void>> {
  if (!sessionDbKeyHex) {
    return fail('Unlock with password first.');
  }

  const supported = await canUseBiometrics();
  if (!supported) {
    return fail('Biometrics not available on device.');
  }

  try {
    await saveBiometricDatabaseKey(sessionDbKeyHex);
    return ok();
  } catch {
    return fail('Could not enable biometric unlock.');
  }
}

export async function disableBiometricUnlock(): Promise<void> {
  await clearBiometricDatabaseKey();
}

export async function unlockWithBiometrics(): Promise<ActionResult<void>> {
  const enabled = await isBiometricUnlockEnabled();
  if (!enabled) {
    return fail('Biometric unlock is not enabled.');
  }

  try {
    if (!(await loadPasswordEnvelope())?.recovery) {
      return fail('Set up security questions before unlocking.');
    }
    const dbKeyHex = await loadBiometricDatabaseKey();
    if (!dbKeyHex) {
      return fail('Biometric key unavailable. Use your password.');
    }

    const dbResult = await openEncryptedDatabase(dbKeyHex);
    if (!dbResult.ok) return dbResult;

    sessionDbKeyHex = dbKeyHex;
    return ok();
  } catch {
    return fail('Biometric unlock cancelled or invalidated. Use your password.');
  }
}

export function runSessionWrite<T>(
  work: Parameters<typeof runEncryptedWrite<T>>[1]
): Promise<ActionResult<T>> {
  const key = sessionDbKeyHex;
  return key
    ? runEncryptedWrite(key, work)
    : Promise.resolve(fail('Unlock Tinipigan first.'));
}

export function deriveSessionVaultKey(): Uint8Array | null {
  if (!sessionDbKeyHex) return null;
  return sha256(utf8ToBytes(`tinipigan-vault-aead-v1:${sessionDbKeyHex}`));
}

export async function verifyMasterPasswordForReauth(
  password: string
): Promise<ActionResult<void>> {
  const envelope = await loadPasswordEnvelope();
  if (!envelope) return fail('Password is not set up.');

  try {
    await unwrapDatabaseKey(envelope, password);
    return ok();
  } catch {
    return fail('Incorrect master password.');
  }
}

export async function changeMasterPassword(
  currentPassword: string,
  newPassword: string
): Promise<ActionResult<void>> {
  if (!sessionDbKeyHex) return fail('Unlock Tinipigan first.');
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return fail(
      `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`
    );
  }
  const verified = await verifyMasterPasswordForReauth(currentPassword);
  if (!verified.ok) return verified;

  try {
    const newEnvelope = await wrapDatabaseKey(sessionDbKeyHex, newPassword);
    const previous = await loadPasswordEnvelope();
    if (!previous || !sessionDbKeyHex) return fail('Unlock Tinipigan first.');
    if (savedQuestions(previous.recovery).some(question =>
      question.toLowerCase().includes(newPassword.trim().toLowerCase())
    )) {
      return fail('Choose a password that does not appear in the security question.');
    }
    await savePasswordEnvelope({ ...newEnvelope, recovery: previous.recovery });

    await runSessionWrite(async (db) => {
      await db.runAsync(
        `INSERT INTO auth_security_events (id, event_type, occurred_at, result, metadata_json)
         VALUES (?, 'master_password_changed', ?, 'succeeded', NULL);`,
        createRecordId(),
        Date.now()
      );
      return ok();
    });
    return ok();
  } catch {
    return fail('Could not update master password.');
  }
}

export async function regenerateRecoveryCode(
  masterPassword: string
): Promise<ActionResult<string>> {
  if (!sessionDbKeyHex) return fail('Unlock Tinipigan first.');
  const verified = await verifyMasterPasswordForReauth(masterPassword);
  if (!verified.ok) return verified;

  try {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = await Crypto.getRandomBytesAsync(16);
    const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]);
    const formatted = `${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars.slice(8, 12).join('')}-${chars.slice(12, 16).join('')}`;
    const hashHex = bytesToHex(sha256(utf8ToBytes(formatted)));
    const now = Date.now();

    const writeRes = await runSessionWrite(async (db) => {
      await db.runAsync(
        `INSERT INTO app_settings (key, value_json, updated_at)
         VALUES ('recovery_code_hash_v1', ?, ?)
         ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at;`,
        JSON.stringify({ hash: hashHex, createdAt: now }),
        now
      );
      await db.runAsync(
        `INSERT INTO auth_security_events (id, event_type, occurred_at, result, metadata_json)
         VALUES (?, 'recovery_code_generated', ?, 'succeeded', NULL);`,
        createRecordId(),
        now
      );
      return ok();
    });
    if (!writeRes.ok) return writeRes;
    return ok(formatted);
  } catch {
    return fail('Could not generate recovery code.');
  }
}

export async function lockSession(): Promise<void> {
  sessionDbKeyHex = null;
  await closeEncryptedDatabase();
}

// Erases local encrypted database, stored keys, and scheduled reminders to restart setup.
export async function resetAppData(): Promise<ActionResult<void>> {
  try {
    sessionDbKeyHex = null;
    await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
    await closeEncryptedDatabase();
    await resetOrphanedDatabase();
    await clearBiometricDatabaseKey();
    await clearPasswordEnvelope();
    return ok();
  } catch {
    return fail('Could not reset app data. Try again.');
  }
}
