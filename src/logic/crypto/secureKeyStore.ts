import * as SecureStore from 'expo-secure-store';
import type { WrappedKeyEnvelope } from './keyDerivation';

const PASSWORD_ENVELOPE_KEY = 'tinipigan_pwd_envelope_v1';
const BIOMETRIC_DB_KEY = 'tinipigan_bio_dbkey_v1';
const BIOMETRIC_FLAG_KEY = 'tinipigan_bio_enabled_v1';

const BASE_STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export async function savePasswordEnvelope(
  envelope: WrappedKeyEnvelope
): Promise<void> {
  await SecureStore.setItemAsync(
    PASSWORD_ENVELOPE_KEY,
    JSON.stringify(envelope),
    BASE_STORE_OPTIONS
  );
}

export async function loadPasswordEnvelope(): Promise<WrappedKeyEnvelope | null> {
  const raw = await SecureStore.getItemAsync(
    PASSWORD_ENVELOPE_KEY,
    BASE_STORE_OPTIONS
  );
  if (!raw) return null;

  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || !parsed.ciphertextHex) {
    return null;
  }

  return parsed as WrappedKeyEnvelope;
}

export async function saveBiometricDatabaseKey(dbKeyHex: string): Promise<void> {
  await SecureStore.setItemAsync(BIOMETRIC_DB_KEY, dbKeyHex, {
    ...BASE_STORE_OPTIONS,
    requireAuthentication: true,
    authenticationPrompt: 'Unlock Tinipigan',
  });
  await SecureStore.setItemAsync(BIOMETRIC_FLAG_KEY, '1', BASE_STORE_OPTIONS);
}

export async function loadBiometricDatabaseKey(): Promise<string | null> {
  return SecureStore.getItemAsync(BIOMETRIC_DB_KEY, {
    ...BASE_STORE_OPTIONS,
    requireAuthentication: true,
    authenticationPrompt: 'Unlock Tinipigan',
  });
}

export async function clearBiometricDatabaseKey(): Promise<void> {
  await SecureStore.deleteItemAsync(BIOMETRIC_DB_KEY, BASE_STORE_OPTIONS);
  await SecureStore.deleteItemAsync(BIOMETRIC_FLAG_KEY, BASE_STORE_OPTIONS);
}

export async function clearPasswordEnvelope(): Promise<void> {
  await SecureStore.deleteItemAsync(PASSWORD_ENVELOPE_KEY, BASE_STORE_OPTIONS);
}

export async function isBiometricUnlockEnabled(): Promise<boolean> {
  const flag = await SecureStore.getItemAsync(
    BIOMETRIC_FLAG_KEY,
    BASE_STORE_OPTIONS
  );
  return flag === '1';
}
