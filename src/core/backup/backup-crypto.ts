import { gcm } from '@noble/ciphers/aes.js';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import {
  bytesToHex,
  bytesToUtf8,
  hexToBytes,
  utf8ToBytes,
} from '@noble/hashes/utils.js';
import * as Crypto from 'expo-crypto';

import {
  KDF_ALGORITHM,
  PBKDF2_ITERATIONS,
} from '../crypto/key-derivation';
import { createAppError, err, ok, type Result } from '../errors/app-error';
import {
  BACKUP_FORMAT_VERSION,
  isBackupArchiveV1,
  MIN_BACKUP_PASSPHRASE_LENGTH,
  type BackupArchiveHeader,
  type BackupArchiveV1,
  type BackupPayload,
  type BackupPreview,
} from './backup-format';

const KEY_BYTES = 32;
const SALT_BYTES = 16;
const NONCE_BYTES = 12;

function encodeHeaderAad(header: BackupArchiveHeader): Uint8Array {
  return utf8ToBytes(
    JSON.stringify([
      header.formatVersion,
      header.schemaVersion,
      header.createdAt,
      header.kdf,
      header.iterations,
    ])
  );
}

export async function createEncryptedBackup(
  payload: BackupPayload,
  passphrase: string
): Promise<Result<BackupArchiveV1>> {
  if (passphrase.length < MIN_BACKUP_PASSPHRASE_LENGTH) {
    return err(
      createAppError(
        'VALIDATION_ERROR',
        `Backup passphrase must be at least ${MIN_BACKUP_PASSPHRASE_LENGTH} characters.`
      )
    );
  }

  let key: Uint8Array | null = null;
  try {
    const salt = await Crypto.getRandomBytesAsync(SALT_BYTES);
    const nonce = await Crypto.getRandomBytesAsync(NONCE_BYTES);

    key = await pbkdf2Async(sha256, passphrase, salt, {
      c: PBKDF2_ITERATIONS,
      dkLen: KEY_BYTES,
    });

    const header: BackupArchiveHeader = {
      formatVersion: BACKUP_FORMAT_VERSION,
      schemaVersion: payload.schemaVersion,
      createdAt: payload.exportedAt,
      kdf: KDF_ALGORITHM,
      iterations: PBKDF2_ITERATIONS,
    };

    const plaintext = utf8ToBytes(JSON.stringify(payload));
    const payloadSha256 = bytesToHex(sha256(plaintext));
    const aad = encodeHeaderAad(header);
    const ciphertext = gcm(key, nonce, aad).encrypt(plaintext);
    plaintext.fill(0);

    return ok({
      ...header,
      saltHex: bytesToHex(salt),
      nonceHex: bytesToHex(nonce),
      ciphertextHex: bytesToHex(ciphertext),
      payloadSha256,
    });
  } catch (cause) {
    return err(
      createAppError('CRYPTO_ERROR', 'Failed to encrypt backup archive.', cause)
    );
  } finally {
    key?.fill(0);
  }
}

export async function decryptAndValidateBackup(
  rawArchive: unknown,
  passphrase: string,
  maxSupportedSchemaVersion: number
): Promise<Result<BackupPayload>> {
  if (!isBackupArchiveV1(rawArchive)) {
    return err(
      createAppError('VALIDATION_ERROR', 'Unsupported or malformed backup file.')
    );
  }

  if (rawArchive.schemaVersion > maxSupportedSchemaVersion) {
    return err(
      createAppError(
        'VALIDATION_ERROR',
        'Backup was created by a newer version of Tinipigan.'
      )
    );
  }

  let key: Uint8Array | null = null;
  try {
    const salt = hexToBytes(rawArchive.saltHex);
    const nonce = hexToBytes(rawArchive.nonceHex);
    const ciphertext = hexToBytes(rawArchive.ciphertextHex);

    key = await pbkdf2Async(sha256, passphrase, salt, {
      c: rawArchive.iterations,
      dkLen: KEY_BYTES,
    });

    const aad = encodeHeaderAad({
      formatVersion: rawArchive.formatVersion,
      schemaVersion: rawArchive.schemaVersion,
      createdAt: rawArchive.createdAt,
      kdf: rawArchive.kdf,
      iterations: rawArchive.iterations,
    });

    const plaintext = gcm(key, nonce, aad).decrypt(ciphertext);
    const actualHash = bytesToHex(sha256(plaintext));

    if (actualHash !== rawArchive.payloadSha256) {
      plaintext.fill(0);
      return err(
        createAppError('CRYPTO_ERROR', 'Backup integrity hash mismatch.')
      );
    }

    const parsed = JSON.parse(bytesToUtf8(plaintext)) as BackupPayload;
    plaintext.fill(0);

    if (
      parsed.schemaVersion !== rawArchive.schemaVersion ||
      typeof parsed.tables !== 'object' ||
      parsed.tables === null
    ) {
      return err(
        createAppError('VALIDATION_ERROR', 'Backup payload structure is invalid.')
      );
    }

    return ok(parsed);
  } catch (cause) {
    return err(
      createAppError(
        'AUTH_FAILED',
        'Wrong backup passphrase or tampered backup file.',
        cause
      )
    );
  } finally {
    key?.fill(0);
  }
}

export async function previewEncryptedBackup(
  rawArchive: unknown,
  passphrase: string,
  maxSupportedSchemaVersion: number
): Promise<Result<BackupPreview>> {
  const result = await decryptAndValidateBackup(
    rawArchive,
    passphrase,
    maxSupportedSchemaVersion
  );
  if (!result.ok) return result;

  const tableCounts: Record<string, number> = {};
  for (const [tableName, rows] of Object.entries(result.value.tables)) {
    tableCounts[tableName] = Array.isArray(rows) ? rows.length : 0;
  }

  return ok({
    formatVersion: BACKUP_FORMAT_VERSION,
    schemaVersion: result.value.schemaVersion,
    exportedAt: result.value.exportedAt,
    tableCounts,
  });
}
