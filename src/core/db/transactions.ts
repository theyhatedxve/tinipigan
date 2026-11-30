import type * as SQLite from 'expo-sqlite';

import { createAppError, err, ok, type Result } from '../errors/app-error';

export async function runInTransaction<T>(
  db: SQLite.SQLiteDatabase,
  work: (txn: SQLite.SQLiteDatabase) => Promise<T>
): Promise<Result<T>> {
  try {
    let output!: T;
    await db.withExclusiveTransactionAsync(async (txn) => {
      output = await work(txn);
    });
    return ok(output);
  } catch (cause) {
    return err(
      createAppError(
        'STORAGE_ERROR',
        'Database transaction failed and was rolled back.',
        cause
      )
    );
  }
}
