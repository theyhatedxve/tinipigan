import { KDF_ALGORITHM } from '../crypto/keyDerivation';
import { fail, ok, type ActionResult } from '../utils/result';

export const BACKUP_FORMAT_VERSION = 1 as const;
export const MIN_BACKUP_PASSPHRASE_LENGTH = 8;
export const MAX_BACKUP_ARCHIVE_BYTES = 20 * 1024 * 1024;
export const MAX_KDF_ITERATIONS = 1_000_000;

const ALLOWED_BACKUP_TABLES = new Set<string>([
  'app_settings',
  'notes',
  'note_revisions',
  'tasks',
  'task_checklist_items',
  'calendar_events',
  'event_reminders',
  'folders',
  'folder_memberships',
  'record_links',
  'financial_accounts',
  'financial_categories',
  'budget_periods',
  'budget_envelopes',
  'envelope_periods',
  'financial_transactions',
  'ledger_entries',
  'transaction_splits',
  'envelope_movements',
  'recurring_rules',
  'recurring_occurrences',
  'savings_goals',
  'goal_movements',
  'medications',
  'medication_schedules',
  'dose_occurrences',
  'dose_events',
  'medication_stock_movements',
  'refill_rules',
  'vault_items',
  'favorites',
]);

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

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

function isHexOfLength(value: unknown, exactLength: number): value is string {
  return (
    typeof value === 'string' &&
    value.length === exactLength &&
    /^[0-9a-f]+$/i.test(value)
  );
}

function isValidCiphertextHex(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length >= 32 &&
    value.length % 2 === 0 &&
    /^[0-9a-f]+$/i.test(value)
  );
}

export function isBackupArchiveV1(value: unknown): value is BackupArchiveV1 {
  if (typeof value !== 'object' || value === null) return false;
  const obj = value as Record<string, unknown>;

  return (
    obj.formatVersion === BACKUP_FORMAT_VERSION &&
    typeof obj.schemaVersion === 'number' &&
    Number.isInteger(obj.schemaVersion) &&
    obj.schemaVersion >= 1 &&
    typeof obj.createdAt === 'number' &&
    Number.isFinite(obj.createdAt) &&
    obj.kdf === KDF_ALGORITHM &&
    typeof obj.iterations === 'number' &&
    Number.isInteger(obj.iterations) &&
    obj.iterations >= 100_000 &&
    obj.iterations <= MAX_KDF_ITERATIONS &&
    isHexOfLength(obj.saltHex, 32) &&
    isHexOfLength(obj.nonceHex, 24) &&
    isValidCiphertextHex(obj.ciphertextHex) &&
    isHexOfLength(obj.payloadSha256, 64)
  );
}

export function validateBackupPayloadStructure(
  payload: BackupPayload
): ActionResult<void> {
  if (typeof payload.tables !== 'object' || payload.tables === null) {
    return fail('Backup archive tables section is malformed.');
  }

  for (const [tableName, rows] of Object.entries(payload.tables)) {
    if (FORBIDDEN_KEYS.has(tableName) || !ALLOWED_BACKUP_TABLES.has(tableName)) {
      return fail(`Unsupported table in backup archive: ${tableName}.`);
    }
    if (!Array.isArray(rows)) {
      return fail(`Backup table "${tableName}" is not a valid row list.`);
    }
  }

  return ok();
}
