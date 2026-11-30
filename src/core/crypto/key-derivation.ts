import { gcm } from '@noble/ciphers/aes.js';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js';
import * as Crypto from 'expo-crypto';

export const KDF_ALGORITHM = 'PBKDF2-HMAC-SHA256' as const;
export const PBKDF2_ITERATIONS = 210_000;
const KEY_BYTES = 32;
const SALT_BYTES = 16;
const NONCE_BYTES = 12;

export type WrappedKeyEnvelope = {
  readonly version: 1;
  readonly kdf: typeof KDF_ALGORITHM;
  readonly iterations: number;
  readonly saltHex: string;
  readonly nonceHex: string;
  readonly ciphertextHex: string;
};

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
  return pbkdf2Async(sha256, password, salt, {
    c: iterations,
    dkLen: KEY_BYTES,
  });
}

export async function wrapDatabaseKey(
  dbKeyHex: string,
  password: string
): Promise<WrappedKeyEnvelope> {
  if (!isValidDatabaseKeyHex(dbKeyHex)) {
    throw new Error('Invalid database key format.');
  }

  const salt = await Crypto.getRandomBytesAsync(SALT_BYTES);
  const nonce = await Crypto.getRandomBytesAsync(NONCE_BYTES);
  const wrappingKey = await deriveWrappingKey(
    password,
    salt,
    PBKDF2_ITERATIONS
  );

  const plaintext = hexToBytes(dbKeyHex);
  const ciphertext = gcm(wrappingKey, nonce).encrypt(plaintext);
  plaintext.fill(0);
  wrappingKey.fill(0);

  return {
    version: 1,
    kdf: KDF_ALGORITHM,
    iterations: PBKDF2_ITERATIONS,
    saltHex: bytesToHex(salt),
    nonceHex: bytesToHex(nonce),
    ciphertextHex: bytesToHex(ciphertext),
  };
}

export async function unwrapDatabaseKey(
  envelope: WrappedKeyEnvelope,
  password: string
): Promise<string> {
  const salt = hexToBytes(envelope.saltHex);
  const nonce = hexToBytes(envelope.nonceHex);
  const ciphertext = hexToBytes(envelope.ciphertextHex);
  const wrappingKey = await deriveWrappingKey(
    password,
    salt,
    envelope.iterations
  );

  try {
    const plaintext = gcm(wrappingKey, nonce).decrypt(ciphertext);
    const keyHex = bytesToHex(plaintext);
    plaintext.fill(0);
    return keyHex;
  } finally {
    wrappingKey.fill(0);
  }
}
