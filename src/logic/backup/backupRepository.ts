import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import * as Notifications from 'expo-notifications';

import type { SQLiteDatabase } from 'expo-sqlite';
import { runSessionWrite } from '../auth/authService';
import { computeEventReminderFireTime } from '../calendar/calendarLogic';
import { getActiveDatabase } from '../database/connection';
import { verifyDatabaseIntegrity } from '../database/integrity';
import { runInTransaction } from '../database/transactions';
import { cleanupOrphanFavorites } from '../favorites/favoritesRepository';
import { verifyFinanceIntegrity } from '../finance/financeIntegrity';
import { verifyMedicineIntegrity } from '../medicine/medicineIntegrity';
import { reconcileRemindersOnUnlock } from '../notifications/reconcileOnUnlock';
import { createRecordId } from '../utils/id';
import { fail, ok, type ActionResult } from '../utils/result';
import {
  createEncryptedBackup,
  decryptAndValidateBackup,
} from './backupCrypto';
import {
  BACKUP_FORMAT_VERSION,
  CORE_EXPORT_TABLES,
  MAX_BACKUP_ARCHIVE_BYTES,
  MIN_BACKUP_PASSPHRASE_LENGTH,
  validateBackupPayloadStructure,
  type BackupPayload,
  type BackupPreview,
} from './backupFormat';
import {
  clearFinanceTablesInTxn,
  FINANCE_EXPORT_TABLES,
  restoreFinanceTablesInTxn,
} from './financeBackupRestore';
import {
  clearMedicineTablesInTxn,
  MEDICINE_EXPORT_TABLES,
  restoreMedicineTablesInTxn,
} from './medicineBackupRestore';
import {
  clearVaultAndFavoritesInTxn,
  exportVaultAndFavoritesForBackup,
  restoreVaultAndFavoritesInTxn,
} from './vaultBackupRestore';

export const CURRENT_BACKUP_SCHEMA_VERSION = 4;

const ALL_EXPORT_TABLES = [
  ...CORE_EXPORT_TABLES,
  ...FINANCE_EXPORT_TABLES,
  ...MEDICINE_EXPORT_TABLES,
] as const;

export type BackupHistoryEntry = {
  id: string;
  displayName: string;
  result: 'started' | 'succeeded' | 'failed';
  fileSizeBytes: number | null;
  createdAt: number;
};

export type RestoreHistoryEntry = {
  id: string;
  backupHash: string;
  result: 'previewed' | 'succeeded' | 'failed' | 'cancelled';
  createdAt: number;
};

export type ExportBackupOutput = {
  archiveJson: string;
  displayName: string;
  payloadSha256: string;
};

export type ValidatedRestoreSession = {
  preview: BackupPreview;
  payload: BackupPayload;
  archiveHash: string;
};

type BackupHistoryRow = {
  id: string;
  display_name: string;
  result: 'started' | 'succeeded' | 'failed';
  file_size_bytes: number | null;
  created_at: number;
};

type RestoreHistoryRow = {
  id: string;
  backup_hash: string;
  result: 'previewed' | 'succeeded' | 'failed' | 'cancelled';
  created_at: number;
};

function asRowArray(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is Record<string, unknown> =>
      typeof item === 'object' && item !== null
  );
}

function strOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function numOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function numOrDefault(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export async function exportEncryptedBackupArchive(
  passphrase: string
): Promise<ActionResult<ExportBackupOutput>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  if (passphrase.length < MIN_BACKUP_PASSPHRASE_LENGTH) {
    return fail(
      `Passphrase must be at least ${MIN_BACKUP_PASSPHRASE_LENGTH} characters.`
    );
  }

  const historyId = createRecordId();
  const startedAt = Date.now();
  const dateTag = new Date(startedAt).toISOString().slice(0, 10);
  const displayName = `tinipigan-backup-${dateTag}.json`;

  try {
    await db.runAsync(
      `INSERT INTO backup_history (
         id, created_at, updated_at, deleted_at,
         format_version, created_for_schema, display_name,
         destination_label, result, file_size_bytes, file_sha256, completed_at
       ) VALUES (?, ?, ?, NULL, ?, ?, ?, 'manual_share', 'started', NULL, NULL, NULL);`,
      historyId,
      startedAt,
      startedAt,
      BACKUP_FORMAT_VERSION,
      CURRENT_BACKUP_SCHEMA_VERSION,
      displayName
    );

    const snapshot = await runSessionWrite<Record<string, unknown[]>>(async (txn) => {
      const tables: Record<string, unknown[]> = {};
      for (const name of ALL_EXPORT_TABLES) {
        // Task reminder opt-in lives in notification_jobs, not in tasks.
        const sql = name === 'tasks'
          ? `SELECT tasks.*, EXISTS (
               SELECT 1 FROM notification_jobs j WHERE j.owner_type = 'task'
                 AND j.owner_id = tasks.id AND j.deleted_at IS NULL
                 AND j.state IN ('pending', 'scheduled')
             ) AS reminder_enabled FROM tasks`
          : `SELECT * FROM ${name}`;
        tables[name] = await txn.getAllAsync(sql);
      }
      const vault = await exportVaultAndFavoritesForBackup(txn);
      if (!vault.ok) return vault;
      return ok({ ...tables, ...vault.data });
    });
    if (!snapshot.ok) {
      await db.runAsync('UPDATE backup_history SET result = ?, updated_at = ? WHERE id = ?',
        'failed', Date.now(), historyId);
      return snapshot;
    }
    const payload: BackupPayload = {
      schemaVersion: CURRENT_BACKUP_SCHEMA_VERSION,
      exportedAt: startedAt,
      tables: snapshot.data,
    };

    const encrypted = await createEncryptedBackup(payload, passphrase);
    if (!encrypted.ok) {
      await db.runAsync(
        'UPDATE backup_history SET result = ?, updated_at = ? WHERE id = ?;',
        'failed',
        Date.now(),
        historyId
      );
      return encrypted;
    }

    const archiveJson = JSON.stringify(encrypted.data, null, 2);
    const archiveBytes = utf8ToBytes(archiveJson);
    const archiveSha256 = bytesToHex(sha256(archiveBytes));
    const completedAt = Date.now();

    await db.runAsync(
      `UPDATE backup_history
       SET result = 'succeeded',
           file_size_bytes = ?,
           file_sha256 = ?,
           completed_at = ?,
           updated_at = ?
       WHERE id = ?;`,
      archiveBytes.byteLength,
      archiveSha256,
      completedAt,
      completedAt,
      historyId
    );

    return ok({
      archiveJson,
      displayName,
      payloadSha256: encrypted.data.payloadSha256,
    });
  } catch {
    await db
      .runAsync(
        'UPDATE backup_history SET result = ?, updated_at = ? WHERE id = ?;',
        'failed',
        Date.now(),
        historyId
      )
      .catch(() => {});
    return fail('Could not create encrypted backup.');
  }
}

export async function recordRestoreHistoryEvent(
  backupHash: string,
  result: 'previewed' | 'succeeded' | 'failed' | 'cancelled',
  failureCode: string | null = null
): Promise<void> {
  const db = getActiveDatabase();
  if (!db) return;

  const now = Date.now();
  await db
    .runAsync(
      `INSERT INTO restore_history (
         id, created_at, updated_at, deleted_at,
         backup_hash, format_version, result, restored_at, failure_code
       ) VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?);`,
      createRecordId(),
      now,
      now,
      backupHash,
      BACKUP_FORMAT_VERSION,
      result,
      result === 'succeeded' ? now : null,
      failureCode
    )
    .catch(() => {});
}

export async function validateAndPreviewArchiveJson(
  archiveJsonText: string,
  passphrase: string
): Promise<ActionResult<ValidatedRestoreSession>> {
  const cleanJson = archiveJsonText.trim();
  if (!cleanJson) {
    return fail('Paste an encrypted backup JSON archive first.');
  }

  if (cleanJson.length > MAX_BACKUP_ARCHIVE_BYTES) {
    return fail('Backup archive exceeds the maximum supported size.');
  }

  if (!passphrase) {
    return fail('Enter the backup passphrase.');
  }

  const archiveHash = bytesToHex(sha256(utf8ToBytes(cleanJson))).slice(0, 16);

  let rawArchive: unknown;
  try {
    rawArchive = JSON.parse(cleanJson);
  } catch {
    await recordRestoreHistoryEvent(archiveHash, 'failed', 'INVALID_JSON');
    return fail('Backup text is not valid JSON.');
  }

  const decrypted = await decryptAndValidateBackup(
    rawArchive,
    passphrase,
    CURRENT_BACKUP_SCHEMA_VERSION
  );

  if (!decrypted.ok) {
    await recordRestoreHistoryEvent(archiveHash, 'failed', 'DECRYPT_FAILED');
    return decrypted;
  }

  const structureCheck = validateBackupPayloadStructure(decrypted.data);
  if (!structureCheck.ok) {
    await recordRestoreHistoryEvent(archiveHash, 'failed', 'INVALID_TABLES');
    return structureCheck;
  }

  const tableCounts: Record<string, number> = {};
  for (const [tableName, rows] of Object.entries(decrypted.data.tables)) {
    tableCounts[tableName] = Array.isArray(rows) ? rows.length : 0;
  }

  const preview: BackupPreview = {
    formatVersion: BACKUP_FORMAT_VERSION,
    schemaVersion: decrypted.data.schemaVersion,
    exportedAt: decrypted.data.exportedAt,
    tableCounts,
  };

  await recordRestoreHistoryEvent(archiveHash, 'previewed');

  return ok({
    preview,
    payload: decrypted.data,
    archiveHash,
  });
}

// Only future reminders are scheduled. Older archives lack task reminder opt-in.
async function restoreReminders(db: SQLiteDatabase, tasks: Record<string, unknown>[], now: number) {
  async function add(owner: string, id: string, kind: string, fireAt: number, timezone: string) {
    if (fireAt <= now) return;
    await db.runAsync(
      `INSERT INTO notification_jobs (id, created_at, updated_at, owner_type, owner_id,
         kind, fire_at, timezone, state, generation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', 1)`,
      createRecordId(), now, now, owner, id, kind, fireAt, timezone
    );
  }
  for (const task of tasks) {
    if (task.reminder_enabled === 1 && task.deleted_at == null && task.status !== 'done' &&
        typeof task.id === 'string' && typeof task.due_at === 'number') {
      await add('task', task.id, 'due_reminder', task.due_at, strOrNull(task.due_timezone) ?? 'UTC');
    }
  }
  const events = await db.getAllAsync<{
    id: string; start_at: number; all_day: number; offset_minutes: number; timezone: string;
  }>(`SELECT e.id, e.start_at, e.all_day, e.timezone, r.offset_minutes
      FROM calendar_events e JOIN event_reminders r ON r.event_id = e.id
      WHERE e.deleted_at IS NULL AND r.deleted_at IS NULL AND r.enabled = 1`);
  for (const event of events) {
    const fireAt = computeEventReminderFireTime(event.start_at, event.all_day === 1, event.offset_minutes);
    if (fireAt !== null) await add('calendar_event', event.id, 'event_reminder', fireAt, event.timezone);
  }
}

// Atomically replace Phase 1 records from a verified backup payload, then check integrity.
export async function applyVerifiedRestore(
  session: ValidatedRestoreSession
): Promise<ActionResult<void>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  const checked = validateBackupPayloadStructure(session.payload);
  if (!checked.ok) return checked;
  const tables = session.payload.tables;
  const now = Date.now();

  const txResult = await runInTransaction(db, async (txn) => {
    // 1. Clear Phase 4 vault/favorites, Phase 3 medicine, Phase 2 finance, then Phase 1 child tables.
    await clearVaultAndFavoritesInTxn(txn);
    await clearMedicineTablesInTxn(txn);
    await clearFinanceTablesInTxn(txn);
    await txn.execAsync(`
      DELETE FROM record_links;
      DELETE FROM folder_memberships;
      DELETE FROM event_reminders;
      DELETE FROM task_checklist_items;
      DELETE FROM note_revisions;
      DELETE FROM notification_jobs;
      DELETE FROM folders;
      DELETE FROM calendar_events;
      DELETE FROM tasks;
      DELETE FROM notes;
      DELETE FROM app_settings;
    `);

    // 2. Restore app_settings.
    for (const row of asRowArray(tables.app_settings)) {
      if (typeof row.key !== 'string' || typeof row.value_json !== 'string') {
        throw new Error('Invalid record in backup.');
      }
      await txn.runAsync(
        'INSERT INTO app_settings (key, value_json, updated_at) VALUES (?, ?, ?);',
        row.key,
        row.value_json,
        numOrDefault(row.updated_at, now)
      );
    }

    // 3. Restore notes & note_revisions.
    for (const row of asRowArray(tables.notes)) {
      if (typeof row.id !== 'string') throw new Error('Invalid record in backup.');
      await txn.runAsync(
        `INSERT INTO notes (
           id, created_at, updated_at, deleted_at,
           title, body, format, is_pinned, last_edited_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        row.id,
        numOrDefault(row.created_at, now),
        numOrDefault(row.updated_at, now),
        numOrNull(row.deleted_at),
        typeof row.title === 'string' ? row.title : '',
        typeof row.body === 'string' ? row.body : '',
        row.format === 'plain' ? 'plain' : 'markdown',
        numOrDefault(row.is_pinned, 0) === 1 ? 1 : 0,
        numOrDefault(row.last_edited_at, now)
      );
    }

    for (const row of asRowArray(tables.note_revisions)) {
      if (typeof row.id !== 'string' || typeof row.note_id !== 'string') {
        throw new Error('Invalid record in backup.');
      }
      await txn.runAsync(
        'INSERT INTO note_revisions (id, note_id, title, body, captured_at) VALUES (?, ?, ?, ?, ?);',
        row.id,
        row.note_id,
        typeof row.title === 'string' ? row.title : '',
        typeof row.body === 'string' ? row.body : '',
        numOrDefault(row.captured_at, now)
      );
    }

    // 4. Two-pass restore for tasks (handles self-referencing parent_task_id safely).
    const taskRows = asRowArray(tables.tasks);
    for (const row of taskRows) {
      if (typeof row.id !== 'string' || typeof row.title !== 'string') throw new Error('Invalid record in backup.');
      await txn.runAsync(
        `INSERT INTO tasks (
           id, created_at, updated_at, deleted_at,
           title, description, status, priority,
           due_at, due_timezone, completed_at, sort_order, parent_task_id
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL);`,
        row.id,
        numOrDefault(row.created_at, now),
        numOrDefault(row.updated_at, now),
        numOrNull(row.deleted_at),
        row.title,
        strOrNull(row.description),
        typeof row.status === 'string' ? row.status : 'open',
        numOrDefault(row.priority, 0),
        numOrNull(row.due_at),
        strOrNull(row.due_timezone),
        numOrNull(row.completed_at),
        numOrDefault(row.sort_order, 0)
      );
    }

    for (const row of taskRows) {
      if (typeof row.id === 'string' && typeof row.parent_task_id === 'string') {
        await txn.runAsync(
          'UPDATE tasks SET parent_task_id = ? WHERE id = ?;',
          row.parent_task_id,
          row.id
        );
      }
    }

    // 5. Restore task_checklist_items.
    for (const row of asRowArray(tables.task_checklist_items)) {
      if (
        typeof row.id !== 'string' ||
        typeof row.task_id !== 'string' ||
        typeof row.label !== 'string'
      ) {
        throw new Error('Invalid record in backup.');
      }
      await txn.runAsync(
        `INSERT INTO task_checklist_items (
           id, created_at, updated_at, deleted_at,
           task_id, label, is_done, sort_order
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
        row.id,
        numOrDefault(row.created_at, now),
        numOrDefault(row.updated_at, now),
        numOrNull(row.deleted_at),
        row.task_id,
        row.label,
        numOrDefault(row.is_done, 0) === 1 ? 1 : 0,
        numOrDefault(row.sort_order, 0)
      );
    }

    // 6. Restore calendar_events & event_reminders.
    for (const row of asRowArray(tables.calendar_events)) {
      if (typeof row.id !== 'string' || typeof row.title !== 'string') throw new Error('Invalid record in backup.');
      await txn.runAsync(
        `INSERT INTO calendar_events (
           id, created_at, updated_at, deleted_at,
           title, description, start_at, end_at,
           timezone, all_day, location_text, recurrence_rule
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        row.id,
        numOrDefault(row.created_at, now),
        numOrDefault(row.updated_at, now),
        numOrNull(row.deleted_at),
        row.title,
        strOrNull(row.description),
        numOrDefault(row.start_at, now),
        numOrDefault(row.end_at, now),
        typeof row.timezone === 'string' ? row.timezone : 'UTC',
        numOrDefault(row.all_day, 0) === 1 ? 1 : 0,
        strOrNull(row.location_text),
        strOrNull(row.recurrence_rule)
      );
    }

    for (const row of asRowArray(tables.event_reminders)) {
      if (typeof row.id !== 'string' || typeof row.event_id !== 'string') {
        throw new Error('Invalid record in backup.');
      }
      await txn.runAsync(
        `INSERT INTO event_reminders (
           id, created_at, updated_at, deleted_at,
           event_id, offset_minutes, enabled
         ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
        row.id,
        numOrDefault(row.created_at, now),
        numOrDefault(row.updated_at, now),
        numOrNull(row.deleted_at),
        row.event_id,
        numOrDefault(row.offset_minutes, 0),
        numOrDefault(row.enabled, 1) === 1 ? 1 : 0
      );
    }

    // 7. Two-pass restore for folders & folder_memberships.
    const folderRows = asRowArray(tables.folders);
    for (const row of folderRows) {
      if (typeof row.id !== 'string' || typeof row.name !== 'string') throw new Error('Invalid record in backup.');
      await txn.runAsync(
        `INSERT INTO folders (
           id, created_at, updated_at, deleted_at,
           name, parent_folder_id, sort_order, color_token
         ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?);`,
        row.id,
        numOrDefault(row.created_at, now),
        numOrDefault(row.updated_at, now),
        numOrNull(row.deleted_at),
        row.name,
        numOrDefault(row.sort_order, 0),
        strOrNull(row.color_token)
      );
    }

    for (const row of folderRows) {
      if (
        typeof row.id === 'string' &&
        typeof row.parent_folder_id === 'string'
      ) {
        await txn.runAsync(
          'UPDATE folders SET parent_folder_id = ? WHERE id = ?;',
          row.parent_folder_id,
          row.id
        );
      }
    }

    for (const row of asRowArray(tables.folder_memberships)) {
      if (
        typeof row.id !== 'string' ||
        typeof row.folder_id !== 'string' ||
        typeof row.target_type !== 'string' ||
        typeof row.target_id !== 'string'
      ) {
        throw new Error('Invalid record in backup.');
      }
      await txn.runAsync(
        `INSERT OR IGNORE INTO folder_memberships (
           id, folder_id, target_type, target_id, sort_order, created_at
         ) VALUES (?, ?, ?, ?, ?, ?);`,
        row.id,
        row.folder_id,
        row.target_type,
        row.target_id,
        numOrDefault(row.sort_order, 0),
        numOrDefault(row.created_at, now)
      );
    }

    // 8. Restore record_links.
    for (const row of asRowArray(tables.record_links)) {
      if (
        typeof row.id !== 'string' ||
        typeof row.source_type !== 'string' ||
        typeof row.source_id !== 'string' ||
        typeof row.target_type !== 'string' ||
        typeof row.target_id !== 'string'
      ) {
        throw new Error('Invalid record in backup.');
      }
      await txn.runAsync(
        `INSERT OR IGNORE INTO record_links (
           id, source_type, source_id, target_type, target_id, relation, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
        row.id,
        row.source_type,
        row.source_id,
        row.target_type,
        row.target_id,
        typeof row.relation === 'string' ? row.relation : 'related',
        numOrDefault(row.created_at, now)
      );
    }

    // 9. Restore Phase 2 finance, Phase 3 medicine, and Phase 4 vault/favorites in FK-safe order.
    await restoreFinanceTablesInTxn(txn, tables, now);
    await restoreMedicineTablesInTxn(txn, tables, now);
    await restoreVaultAndFavoritesInTxn(txn, tables, now);

    await restoreReminders(txn, taskRows, now);

    // 10. Validate domain invariants BEFORE commit so invalid backups roll back completely.
    const financeCheck = await verifyFinanceIntegrity(txn);
    if (!financeCheck.ok) {
      throw new Error(financeCheck.error);
    }

    const medicineCheck = await verifyMedicineIntegrity(txn);
    if (!medicineCheck.ok) {
      throw new Error(medicineCheck.error);
    }

    // 11. Record succeeded restore in restore_history.
    await txn.runAsync(
      `INSERT INTO restore_history (
         id, created_at, updated_at, deleted_at,
         backup_hash, format_version, result, restored_at, failure_code
       ) VALUES (?, ?, ?, NULL, ?, ?, 'succeeded', ?, NULL);`,
      createRecordId(),
      now,
      now,
      session.archiveHash,
      BACKUP_FORMAT_VERSION,
      now
    );
  });

  if (!txResult.ok) {
    await recordRestoreHistoryEvent(session.archiveHash, 'failed', 'TX_FAILED');
    return txResult;
  }

  const integrityResult = await verifyDatabaseIntegrity(db);
  if (!integrityResult.ok) {
    return integrityResult;
  }

  const financeIntegrity = await verifyFinanceIntegrity(db);
  if (!financeIntegrity.ok) {
    return financeIntegrity;
  }

  const medicineIntegrity = await verifyMedicineIntegrity(db);
  if (!medicineIntegrity.ok) {
    return medicineIntegrity;
  }

  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  await cleanupOrphanFavorites().catch(() => {});
  await reconcileRemindersOnUnlock().catch(() => {});
  return ok();
}

export async function listBackupAndRestoreHistory(): Promise<
  ActionResult<{
    backups: BackupHistoryEntry[];
    restores: RestoreHistoryEntry[];
  }>
> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  try {
    const [backupRows, restoreRows] = await Promise.all([
      db.getAllAsync<BackupHistoryRow>(
        `SELECT id, display_name, result, file_size_bytes, created_at
         FROM backup_history
         WHERE deleted_at IS NULL
         ORDER BY created_at DESC LIMIT 8;`
      ),
      db.getAllAsync<RestoreHistoryRow>(
        `SELECT id, backup_hash, result, created_at
         FROM restore_history
         WHERE deleted_at IS NULL
         ORDER BY created_at DESC LIMIT 8;`
      ),
    ]);

    return ok({
      backups: backupRows.map((row) => ({
        id: row.id,
        displayName: row.display_name,
        result: row.result,
        fileSizeBytes: row.file_size_bytes,
        createdAt: row.created_at,
      })),
      restores: restoreRows.map((row) => ({
        id: row.id,
        backupHash: row.backup_hash,
        result: row.result,
        createdAt: row.created_at,
      })),
    });
  } catch {
    return fail('Could not load backup history.');
  }
}
