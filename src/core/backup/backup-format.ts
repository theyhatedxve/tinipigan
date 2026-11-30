import { KDF_ALGORITHM } from '../crypto/key-derivation';

export const BACKUP_FORMAT_VERSION = 1 as const;
export const MIN_BACKUP_PASSPHRASE_LENGTH = 8;

export type BackupTableDump = Readonly<Record<string, readonly unknown[]>>;

export type BackupPayload = {
  readonly schemaVersion: number;
  readonly exportedAt: number;
  readonly tables: BackupTableDump;
};

export type BackupArchiveHeader = {
  readonly formatVersion: typeof BACKUP_FORMAT_VERSION;
  readonly schemaVersion: number;
  readonly createdAt: number;
  readonly kdf: typeof KDF_ALGORITHM;
  readonly iterations: number;
};

export type BackupArchiveV1 = BackupArchiveHeader & {
  readonly saltHex: string;
  readonly nonceHex: string;
  readonly ciphertextHex: string;
  readonly payloadSha256: string;
};

export type BackupPreview = {
  readonly formatVersion: number;
  readonly schemaVersion: number;
  readonly exportedAt: number;
  readonly tableCounts: Readonly<Record<string, number>>;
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
