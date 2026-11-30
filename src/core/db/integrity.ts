import type * as SQLite from 'expo-sqlite';

import { createAppError, err, ok, type Result } from '../errors/app-error';

export async function verifyDatabaseIntegrity(
  db: SQLite.SQLiteDatabase
): Promise<Result<void>> {
  try {
    const integrity = await db.getFirstAsync<{ integrity_check: string }>(
      'PRAGMA integrity_check;'
    );
    if (!integrity || integrity.integrity_check !== 'ok') {
      return err(
        createAppError(
          'STORAGE_ERROR',
          'Database integrity check failed.',
          integrity
        )
      );
    }

    const fkViolations = await db.getAllAsync<Record<string, unknown>>(
      'PRAGMA foreign_key_check;'
    );
    if (fkViolations.length > 0) {
      return err(
        createAppError(
          'STORAGE_ERROR',
          `Found ${fkViolations.length} foreign key violation(s).`,
          fkViolations
        )
      );
    }

    return ok(undefined);
  } catch (cause) {
    return err(
      createAppError(
        'STORAGE_ERROR',
        'Failed to run database integrity checks.',
        cause
      )
    );
  }
}
