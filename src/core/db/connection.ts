import * as SQLite from 'expo-sqlite';

import { isValidDatabaseKeyHex } from '../crypto/key-derivation';
import { createAppError, err, ok, type Result } from '../errors/app-error';
import { runMigrations } from './migrations/migration-runner';

export const DATABASE_NAME = 'tinipigan.db';

let activeDatabase: SQLite.SQLiteDatabase | null = null;

export function getActiveDatabase(): SQLite.SQLiteDatabase | null {
  return activeDatabase;
}

export async function openEncryptedDatabase(
  dbKeyHex: string
): Promise<Result<SQLite.SQLiteDatabase>> {
  if (!isValidDatabaseKeyHex(dbKeyHex)) {
    return err(createAppError('CRYPTO_ERROR', 'Invalid database key.'));
  }

  let db: SQLite.SQLiteDatabase | null = null;
  try {
    db = await SQLite.openDatabaseAsync(DATABASE_NAME);

    // PRAGMA key MUST be the first statement on a SQLCipher connection.
    await db.execAsync(`PRAGMA key = "x'${dbKeyHex}'";`);
    await db.execAsync('PRAGMA foreign_keys = ON;');

    // Verify decryption succeeded; fails on wrong key or corrupted file.
    await db.getFirstAsync<{ count: number }>(
      'SELECT count(*) AS count FROM sqlite_master;'
    );

    const migrationResult = await runMigrations(db);
    if (!migrationResult.ok) {
      await db.closeAsync().catch(() => {});
      activeDatabase = null;
      return migrationResult;
    }

    activeDatabase = db;
    return ok(db);
  } catch (cause) {
    if (db) {
      await db.closeAsync().catch(() => {});
    }
    activeDatabase = null;
    return err(
      createAppError(
        'CRYPTO_ERROR',
        'Could not unlock the local database.',
        cause
      )
    );
  }
}

export async function closeEncryptedDatabase(): Promise<void> {
  if (!activeDatabase) return;

  const db = activeDatabase;
  activeDatabase = null;
  await db.closeAsync().catch(() => {});
}
