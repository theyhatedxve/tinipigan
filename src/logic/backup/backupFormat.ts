import { KDF_ALGORITHM } from '../crypto/keyDerivation';

export const BACKUP_FORMAT_VERSION = 1 as const;
export const MIN_BACKUP_PASSPHRASE_LENGTH = 8;

export type BackupTableDump = Record<string, unknown[]>;

export type BackupPayload = {
  schemaVersion: number;
  exportedAt: number;
  tables: BackupTableDump;
};

export type BackupArchiveHeader = {
  formatVersion: typeof BACKUP_FORMAT_VERSION;
  schemaVersion: number;
  createdAt: number;
  kdf: typeof KDF_ALGORITHM;
  iterations: number;
};

export type BackupArchiveV1 = BackupArchiveHeader & {
  saltHex: string;
  nonceHex: string;
  ciphertextHex: string;
  payloadSha256: string;
};

export type BackupPreview = {
  formatVersion: number;
  schemaVersion: number;
  exportedAt: number;
  tableCounts: Record<string, number>;
};

export function isBackupArchiveV1(value: unknown): value is BackupArchiveV1 {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;

  return (
    obj.formatVersion === BACKUP_FORMAT_VERSION &&
    typeof obj.schemaVersion === 'number' &&
    Number.isInteger(obj.schemaVersion) &&
    obj.schemaVersion >= 1 &&
    typeof obj.createdAt === 'number' &&
    obj.kdf === KDF_ALGORITHM &&
    typeof obj.iterations === 'number' &&
    obj.iterations >= 100_000 &&
    typeof obj.saltHex === 'string' &&
    typeof obj.nonceHex === 'string' &&
    typeof obj.ciphertextHex === 'string' &&
    typeof obj.payloadSha256 === 'string'
  );
}
