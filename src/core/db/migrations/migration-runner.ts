import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import type * as SQLite from 'expo-sqlite';

import { systemClock, type Clock } from '../../clock/clock';
import { createAppError, err, ok, type Result } from '../../errors/app-error';
import { runInTransaction } from '../transactions';
import {
  migration0001CreateCoreTables,
  type Migration,
} from './0001_create_core_tables';

const ALL_MIGRATIONS: readonly Migration[] = [migration0001CreateCoreTables];

type AppliedMigrationRow = {
  version: number;
  name: string;
  checksum: string;
};

function hashSql(sql: string): string {
  return bytesToHex(sha256(utf8ToBytes(sql.trim())));
}

export async function runMigrations(
  db: SQLite.SQLiteDatabase,
  migrations: readonly Migration[] = ALL_MIGRATIONS,
  clock: Clock = systemClock
): Promise<Result<number>> {
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        checksum TEXT NOT NULL,
        applied_at INTEGER NOT NULL
      );
    `);

    const appliedRows = await db.getAllAsync<AppliedMigrationRow>(
      'SELECT version, name, checksum FROM schema_migrations ORDER BY version ASC;'
    );
    const appliedByVersion = new Map(
      appliedRows.map((row) => [row.version, row])
    );

    let appliedCount = 0;

    for (const migration of migrations) {
      const checksum = hashSql(migration.sql);
      const existing = appliedByVersion.get(migration.version);

      if (existing) {
        if (existing.checksum !== checksum) {
          return err(
            createAppError(
              'STORAGE_ERROR',
              `Migration checksum mismatch for version ${migration.version} (${migration.name}).`
            )
          );
        }
        continue;
      }

      const txResult = await runInTransaction(db, async (txn) => {
        await txn.execAsync(migration.sql);
        await txn.runAsync(
          'INSERT INTO schema_migrations (version, name, checksum, applied_at) VALUES (?, ?, ?, ?);',
          migration.version,
          migration.name,
          checksum,
          clock.now()
        );
      });

      if (!txResult.ok) return txResult;
      appliedCount += 1;
    }

    return ok(appliedCount);
  } catch (cause) {
    return err(
      createAppError('STORAGE_ERROR', 'Failed to apply database migrations.', cause)
    );
  }
}
