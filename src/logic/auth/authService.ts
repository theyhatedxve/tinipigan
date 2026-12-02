import { sha256 } from '@noble/hashes/sha2.js';
import { utf8ToBytes } from '@noble/hashes/utils.js';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Notifications from 'expo-notifications';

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
  closeEncryptedDatabase,
  openEncryptedDatabase,
  resetOrphanedDatabase,
  runEncryptedWrite,
} from '../database/connection';
import { fail, ok, type ActionResult } from '../utils/result';

export const MIN_PASSWORD_LENGTH = 8;

let sessionDbKeyHex: string | null = null;

export { isBiometricUnlockEnabled };

export function isSessionUnlocked(): boolean {
  return sessionDbKeyHex !== null;
}

export async function hasCompletedAuthSetup(): Promise<boolean> {
  const envelope = await loadPasswordEnvelope();
  return envelope !== null;
}

export async function setupMasterPassword(
  password: string
): Promise<ActionResult<void>> {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return fail(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }

  if (await hasCompletedAuthSetup()) {
    return fail('Password is already set up.');
  }

  try {
    await resetOrphanedDatabase();
    const dbKeyHex = await generateDatabaseKeyHex();
    const envelope = await wrapDatabaseKey(dbKeyHex, password);
    const dbResult = await openEncryptedDatabase(dbKeyHex);
    if (!dbResult.ok) return dbResult;

    await savePasswordEnvelope(envelope);
    sessionDbKeyHex = dbKeyHex;
    return ok();
  } catch {
    await closeEncryptedDatabase();
    sessionDbKeyHex = null;
    return fail('Failed to set up password.');
  }
}

export async function unlockWithPassword(
  password: string
): Promise<ActionResult<void>> {
  const envelope = await loadPasswordEnvelope();
  if (!envelope) {
    return fail('Password is not set up yet.');
  }

  try {
    const dbKeyHex = await unwrapDatabaseKey(envelope, password);
    const dbResult = await openEncryptedDatabase(dbKeyHex);
    if (!dbResult.ok) return dbResult;

    sessionDbKeyHex = dbKeyHex;
    return ok();
  } catch {
    return fail('Incorrect password.');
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
