import * as Crypto from 'expo-crypto';

import { unwrapDatabaseKey, wrapDatabaseKey } from '../crypto/keyDerivation';
import {
  clearRecoveryAttempts,
  loadPasswordEnvelope,
  readRecoveryAttempts,
  savePasswordEnvelope,
  saveRecoveryAttempts,
  type StoredRecovery,
} from '../crypto/secureKeyStore';
import { fail, ok, type ActionResult } from '../utils/result';
import { isValidPin, PIN_LENGTH } from './lockPolicy';

const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates a readable 16-character cryptographic Recovery Key (XXXX-XXXX-XXXX-XXXX).
 */
export async function generateRecoveryKey(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(16);
  const chars = Array.from(bytes, (b) => RECOVERY_ALPHABET[b % RECOVERY_ALPHABET.length]);
  return [
    chars.slice(0, 4).join(''),
    chars.slice(4, 8).join(''),
    chars.slice(8, 12).join(''),
    chars.slice(12, 16).join(''),
  ].join('-');
}

export function formatRecoveryKeyInput(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
  const parts: string[] = [];
  for (let i = 0; i < clean.length; i += 4) {
    parts.push(clean.slice(i, i + 4));
  }
  return parts.join('-');
}

export function normalizeRecoveryKey(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length !== 16) return raw.trim().toUpperCase();
  return `${clean.slice(0, 4)}-${clean.slice(4, 8)}-${clean.slice(8, 12)}-${clean.slice(12, 16)}`;
}

export async function createRecoveryWithKey(
  dbKeyHex: string,
  recoveryKey: string
): Promise<ActionResult<StoredRecovery>> {
  const normalized = normalizeRecoveryKey(recoveryKey);
  if (normalized.replace(/-/g, '').length < 16) {
    return fail('Recovery key is invalid. Generate a new recovery key.');
  }
  try {
    const wrappedKey = await wrapDatabaseKey(dbKeyHex, normalized);
    return ok({ kind: 'recovery_key', wrappedKey });
  } catch {
    return fail('Could not prepare your recovery key.');
  }
}

let resetPending = false;

export type VerifiedRecoveryToken = {
  dbKeyHex: string;
  envelopeCiphertextHex: string;
};

/**
 * Step 1 of PIN reset: verifies the Recovery Key offline and returns the unwrapped key token.
 */
export async function verifyRecoveryKeyForReset(
  recoveryKey: string
): Promise<ActionResult<VerifiedRecoveryToken>> {
  if (resetPending) return fail('Please wait for verification to finish.');
  const normalized = normalizeRecoveryKey(recoveryKey);
  if (normalized.replace(/-/g, '').length < 16) {
    return fail('Enter your full 16-character Recovery Key (XXXX-XXXX-XXXX-XXXX).');
  }

  resetPending = true;
  try {
    const envelope = await loadPasswordEnvelope();
    if (!envelope) return fail('Vault setup is missing.');
    if (!envelope.recovery || !('kind' in envelope.recovery) || envelope.recovery.kind !== 'recovery_key') {
      return fail('No recovery key is registered on this device yet. Generate one in Settings → Security after unlocking.');
    }

    const { count, until } = await readRecoveryAttempts();
    if (until > Date.now()) {
      const seconds = Math.ceil((until - Date.now()) / 1000);
      return fail(`Too many attempts. Try again in ${seconds} seconds.`);
    }

    try {
      const dbKeyHex = await unwrapDatabaseKey(envelope.recovery.wrappedKey, normalized);
      await clearRecoveryAttempts();
      return ok({ dbKeyHex, envelopeCiphertextHex: envelope.ciphertextHex });
    } catch {
      const delay = count >= 2 ? Math.min(900, 30 * 2 ** (count - 2)) : 0;
      await saveRecoveryAttempts(count + 1, Date.now() + delay * 1000);
      const msg = 'Incorrect Recovery Key.';
      return fail(delay ? `${msg} Try again in ${delay} seconds.` : msg);
    }
  } catch {
    return fail('Could not verify your Recovery Key on this device.');
  } finally {
    resetPending = false;
  }
}

/**
 * Step 2 of PIN reset: re-wraps the verified database key with a new 6-digit PIN.
 * Preserves 100% of user data and keeps the saved Recovery Key active.
 */
export async function completePinResetWithVerifiedKey(
  token: VerifiedRecoveryToken,
  newPin: string
): Promise<ActionResult<void>> {
  if (resetPending) return fail('Please wait for PIN update to finish.');
  if (!isValidPin(newPin)) {
    return fail(`Enter a valid ${PIN_LENGTH}-digit PIN code.`);
  }

  resetPending = true;
  try {
    const current = await loadPasswordEnvelope();
    if (!current || current.ciphertextHex !== token.envelopeCiphertextHex) {
      return fail('Security settings changed. Please verify your Recovery Key again.');
    }
    const newEnvelope = await wrapDatabaseKey(token.dbKeyHex, newPin);
    await savePasswordEnvelope({
      ...newEnvelope,
      authKind: 'pin6',
      recovery: current.recovery,
    });
    return ok();
  } catch {
    return fail('Could not save your new 6-digit PIN.');
  } finally {
    resetPending = false;
  }
}
