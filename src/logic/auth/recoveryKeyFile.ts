import { gcm } from '@noble/ciphers/aes.js';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js';
import * as Crypto from 'expo-crypto';

import {
  pickEncryptedJsonFile,
  saveEncryptedJsonFile,
} from '../backup/backupFileIO';
import { fail, ok, type ActionResult } from '../utils/result';

const FORMAT_TAG = 'tinipigan-recovery-key-v2';
const KDF_ITERATIONS = 20_000;
export const MIN_FILE_PIN_LENGTH = 4;

type RecoveryKeyArchive = {
  format: typeof FORMAT_TAG;
  createdAt: number;
  iterations: number;
  saltHex: string;
  nonceHex: string;
  ciphertextHex: string;
  sha256: string;
};

async function deriveFileKey(
  filePin: string,
  saltHex: string,
  iterations: number
): Promise<Uint8Array> {
  return pbkdf2Async(sha256, utf8ToBytes(filePin.trim()), hexToBytes(saltHex), {
    c: iterations,
    dkLen: 32,
  });
}

export async function encryptRecoveryKeyJson(
  recoveryKey: string,
  filePin: string
): Promise<string> {
  const createdAt = Date.now();
  const saltBytes = Crypto.getRandomBytes(16);
  const nonceBytes = Crypto.getRandomBytes(12);
  const saltHex = bytesToHex(saltBytes);
  const nonceHex = bytesToHex(nonceBytes);
  const key = await deriveFileKey(filePin, saltHex, KDF_ITERATIONS);
  const plaintext = utf8ToBytes(recoveryKey.trim().toUpperCase());
  const ciphertext = gcm(key, nonceBytes).encrypt(plaintext);

  const archive: RecoveryKeyArchive = {
    format: FORMAT_TAG,
    createdAt,
    iterations: KDF_ITERATIONS,
    saltHex,
    nonceHex,
    ciphertextHex: bytesToHex(ciphertext),
    sha256: bytesToHex(sha256(plaintext)),
  };
  return JSON.stringify(archive, null, 2);
}

export function validateRecoveryKeyJson(rawJson: string): ActionResult<void> {
  try {
    const parsed = JSON.parse(rawJson) as Partial<RecoveryKeyArchive>;
    if (
      !parsed ||
      parsed.format !== FORMAT_TAG ||
      typeof parsed.iterations !== 'number' ||
      typeof parsed.saltHex !== 'string' ||
      typeof parsed.nonceHex !== 'string' ||
      typeof parsed.ciphertextHex !== 'string' ||
      typeof parsed.sha256 !== 'string'
    ) {
      return fail('Not a valid PIN-encrypted Recovery Key .json file.');
    }
    return ok();
  } catch {
    return fail('Could not read this .json file.');
  }
}

export async function decryptRecoveryKeyJson(
  rawJson: string,
  filePin: string
): Promise<ActionResult<string>> {
  const pin = filePin.trim();
  if (pin.length < MIN_FILE_PIN_LENGTH) {
    return fail(`Enter the file PIN (at least ${MIN_FILE_PIN_LENGTH} digits).`);
  }

  try {
    const parsed = JSON.parse(rawJson) as Partial<RecoveryKeyArchive>;
    if (
      !parsed ||
      parsed.format !== FORMAT_TAG ||
      typeof parsed.iterations !== 'number' ||
      typeof parsed.saltHex !== 'string' ||
      typeof parsed.nonceHex !== 'string' ||
      typeof parsed.ciphertextHex !== 'string' ||
      typeof parsed.sha256 !== 'string'
    ) {
      return fail('Not a valid PIN-encrypted Recovery Key .json file.');
    }

    const key = await deriveFileKey(pin, parsed.saltHex, parsed.iterations);
    const plaintext = gcm(key, hexToBytes(parsed.nonceHex)).decrypt(
      hexToBytes(parsed.ciphertextHex)
    );

    if (bytesToHex(sha256(plaintext)) !== parsed.sha256) {
      return fail('Recovery Key file integrity check failed.');
    }

    const code = new TextDecoder().decode(plaintext).trim().toUpperCase();
    if (!code) return fail('Recovery Key file is empty.');
    return ok(code);
  } catch {
    return fail('Incorrect file PIN. Please try again.');
  }
}

export async function saveRecoveryKeyJsonFile(
  recoveryKey: string,
  filePin: string
): Promise<ActionResult<{ fileName: string }>> {
  if (filePin.trim().length < MIN_FILE_PIN_LENGTH) {
    return fail(`Set a file PIN of at least ${MIN_FILE_PIN_LENGTH} digits.`);
  }
  const dateTag = new Date().toISOString().slice(0, 10);
  const fileName = `tinipigan-recovery-key-${dateTag}.json`;
  const json = await encryptRecoveryKeyJson(recoveryKey, filePin);
  const res = await saveEncryptedJsonFile(fileName, json);
  if (!res.ok) return res;
  return ok({ fileName: res.data.fileName });
}

export async function pickRecoveryKeyFile(): Promise<
  ActionResult<{ fileName: string; content: string }>
> {
  const picked = await pickEncryptedJsonFile();
  if (!picked.ok) return picked;
  const check = validateRecoveryKeyJson(picked.data.content);
  if (!check.ok) return check;
  return ok(picked.data);
}
