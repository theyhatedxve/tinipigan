import { gcm } from '@noble/ciphers/aes.js';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';
import { requireOptionalNativeModule } from 'expo';
import * as Crypto from 'expo-crypto';

export const KDF_ALGORITHM = 'PBKDF2-HMAC-SHA256' as const;
export const PBKDF2_ITERATIONS = 10_000;

const nativeKdf = requireOptionalNativeModule<{
  derive(password: string, saltHex: string, iterations: number): Promise<string | null>;
}>('TinipiganKdf');

const KEY_BYTES = 32;
const SALT_BYTES = 16;
const NONCE_BYTES = 12;

export type WrappedKeyEnvelope = {
  version: 1;
  kdf: typeof KDF_ALGORITHM;
  iterations: number;
  saltHex: string;
  nonceHex: string;
  ciphertextHex: string;
};

// Create a random 256-bit key (64 hex characters) for SQLCipher.
export async function generateDatabaseKeyHex(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(KEY_BYTES);
  return bytesToHex(bytes);
}

export function isValidDatabaseKeyHex(keyHex: string): boolean {
  return /^[0-9a-f]{64}$/i.test(keyHex);
}

async function deriveWrappingKey(
  password: string,
  salt: Uint8Array,
  iterations: number
): Promise<Uint8Array> {
  if (nativeKdf && iterations > PBKDF2_ITERATIONS) {
    const hex = await nativeKdf.derive(password, bytesToHex(salt), iterations);
    if (hex !== null) return hexToBytes(hex);
  }
  return pbkdf2Async(sha256, password, salt, {
    c: iterations,
    dkLen: KEY_BYTES,
  });
}

// Encrypt the database key using the user's master password.
export async function wrapDatabaseKey(
  dbKeyHex: string,
  password: string,
  iterations = PBKDF2_ITERATIONS
): Promise<WrappedKeyEnvelope> {
  if (!isValidDatabaseKeyHex(dbKeyHex)) {
    throw new Error('Invalid database key format.');
  }

  const salt = await Crypto.getRandomBytesAsync(SALT_BYTES);
  const nonce = await Crypto.getRandomBytesAsync(NONCE_BYTES);
  const wrappingKey = await deriveWrappingKey(password, salt, iterations);

  const plaintext = hexToBytes(dbKeyHex);
  const ciphertext = gcm(wrappingKey, nonce).encrypt(plaintext);
  plaintext.fill(0);
  wrappingKey.fill(0);

  return {
    version: 1,
    kdf: KDF_ALGORITHM,
    iterations,
    saltHex: bytesToHex(salt),
    nonceHex: bytesToHex(nonce),
    ciphertextHex: bytesToHex(ciphertext),
  };
}

export async function deriveAnswerShare(
  answer: string,
  iterations: number,
  saltHex?: string
): Promise<{ saltHex: string; shareHex: string }> {
  const salt = saltHex ? hexToBytes(saltHex) : await Crypto.getRandomBytesAsync(SALT_BYTES);
  const derived = await deriveWrappingKey(answer.trim(), salt, iterations);
  const shareHex = bytesToHex(derived);
  derived.fill(0);
  return { saltHex: bytesToHex(salt), shareHex };
}

function combineAnswerShares(sharesHex: string[]): Uint8Array {
  const combined = new Uint8Array(sharesHex.length * KEY_BYTES);
  sharesHex.forEach((hex, idx) => {
    combined.set(hexToBytes(hex), idx * KEY_BYTES);
  });
  const key = sha256(combined);
  combined.fill(0);
  return key;
}

export async function wrapDatabaseKeyWithShares(
  dbKeyHex: string,
  sharesHex: string[],
  iterations: number
): Promise<WrappedKeyEnvelope> {
  if (!isValidDatabaseKeyHex(dbKeyHex)) {
    throw new Error('Invalid database key format.');
  }
  const nonce = await Crypto.getRandomBytesAsync(NONCE_BYTES);
  const wrappingKey = combineAnswerShares(sharesHex);
  const plaintext = hexToBytes(dbKeyHex);
  const ciphertext = gcm(wrappingKey, nonce).encrypt(plaintext);
  plaintext.fill(0);
  wrappingKey.fill(0);
  return {
    version: 1,
    kdf: KDF_ALGORITHM,
    iterations,
    saltHex: '',
    nonceHex: bytesToHex(nonce),
    ciphertextHex: bytesToHex(ciphertext),
  };
}

export function unwrapDatabaseKeyWithShares(
  envelope: WrappedKeyEnvelope,
  sharesHex: string[]
): string {
  const nonce = hexToBytes(envelope.nonceHex);
  const ciphertext = hexToBytes(envelope.ciphertextHex);
  const wrappingKey = combineAnswerShares(sharesHex);
  try {
    const plaintext = gcm(wrappingKey, nonce).decrypt(ciphertext);
    const keyHex = bytesToHex(plaintext);
    plaintext.fill(0);
    return keyHex;
  } finally {
    wrappingKey.fill(0);
  }
}

// Decrypt the database key using the user's master password.
export async function unwrapDatabaseKey(
  envelope: WrappedKeyEnvelope,
  password: string
): Promise<string> {
  const salt = hexToBytes(envelope.saltHex);
  const nonce = hexToBytes(envelope.nonceHex);
  const ciphertext = hexToBytes(envelope.ciphertextHex);
  const wrappingKey = await deriveWrappingKey(password, salt, envelope.iterations);

  try {
    const plaintext = gcm(wrappingKey, nonce).decrypt(ciphertext);
    const keyHex = bytesToHex(plaintext);
    plaintext.fill(0);
    return keyHex;
  } finally {
    wrappingKey.fill(0);
  }
}
