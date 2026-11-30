import * as LocalAuthentication from 'expo-local-authentication';

import {
  generateDatabaseKeyHex,
  unwrapDatabaseKey,
  wrapDatabaseKey,
} from '../crypto/key-derivation';
import {
  clearBiometricDatabaseKey,
  isBiometricUnlockEnabled,
  loadBiometricDatabaseKey,
  loadPasswordEnvelope,
  saveBiometricDatabaseKey,
  savePasswordEnvelope,
} from '../crypto/key-envelope.store';
import {
  closeEncryptedDatabase,
  openEncryptedDatabase,
} from '../db/connection';
import { createAppError, err, ok, type Result } from '../errors/app-error';

const MIN_PASSWORD_LENGTH = 8;

let sessionDbKeyHex: string | null = null;

export function isSessionUnlocked(): boolean {
  return sessionDbKeyHex !== null;
}

export async function hasCompletedAuthSetup(): Promise<boolean> {
  const envelope = await loadPasswordEnvelope();
  return envelope !== null;
}

export async function setupMasterPassword(
  password: string
): Promise<Result<void>> {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return err(
      createAppError(
        'VALIDATION_ERROR',
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
      )
    );
  }

  try {
    const dbKeyHex = await generateDatabaseKeyHex();
    const envelope = await wrapDatabaseKey(dbKeyHex, password);
    const dbResult = await openEncryptedDatabase(dbKeyHex);
    if (!dbResult.ok) return dbResult;

    await savePasswordEnvelope(envelope);
    sessionDbKeyHex = dbKeyHex;
    return ok(undefined);
  } catch (cause) {
    await closeEncryptedDatabase();
    sessionDbKeyHex = null;
    return err(
      createAppError('CRYPTO_ERROR', 'Failed to set up password.', cause)
    );
  }
}

export async function unlockWithPassword(
  password: string
): Promise<Result<void>> {
  const envelope = await loadPasswordEnvelope();
  if (!envelope) {
    return err(createAppError('AUTH_REQUIRED', 'Password is not set up yet.'));
  }

  try {
    const dbKeyHex = await unwrapDatabaseKey(envelope, password);
    const dbResult = await openEncryptedDatabase(dbKeyHex);
    if (!dbResult.ok) return dbResult;

    sessionDbKeyHex = dbKeyHex;
    return ok(undefined);
  } catch (cause) {
    return err(createAppError('AUTH_FAILED', 'Incorrect password.', cause));
  }
}

export async function canUseBiometrics(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  if (!hasHardware) return false;
  return LocalAuthentication.isEnrolledAsync();
}

export async function enableBiometricUnlock(): Promise<Result<void>> {
  if (!sessionDbKeyHex) {
    return err(
      createAppError('AUTH_REQUIRED', 'Unlock with password first.')
    );
  }

  const supported = await canUseBiometrics();
  if (!supported) {
    return err(
      createAppError('PERMISSION_DENIED', 'Biometrics not available on device.')
    );
  }

  try {
    await saveBiometricDatabaseKey(sessionDbKeyHex);
    return ok(undefined);
  } catch (cause) {
    return err(
      createAppError('CRYPTO_ERROR', 'Could not enable biometric unlock.', cause)
    );
  }
}

export async function disableBiometricUnlock(): Promise<void> {
  await clearBiometricDatabaseKey();
}

export async function unlockWithBiometrics(): Promise<Result<void>> {
  const enabled = await isBiometricUnlockEnabled();
  if (!enabled) {
    return err(
      createAppError('AUTH_REQUIRED', 'Biometric unlock is not enabled.')
    );
  }

  try {
    const dbKeyHex = await loadBiometricDatabaseKey();
    if (!dbKeyHex) {
      return err(
        createAppError(
          'AUTH_FAILED',
          'Biometric key unavailable. Use your password.'
        )
      );
    }

    const dbResult = await openEncryptedDatabase(dbKeyHex);
    if (!dbResult.ok) return dbResult;

    sessionDbKeyHex = dbKeyHex;
    return ok(undefined);
  } catch (cause) {
    return err(
      createAppError(
        'AUTH_FAILED',
        'Biometric unlock cancelled or invalidated. Use your password.',
        cause
      )
    );
  }
}

export async function lockSession(): Promise<void> {
  sessionDbKeyHex = null;
  await closeEncryptedDatabase();
}
