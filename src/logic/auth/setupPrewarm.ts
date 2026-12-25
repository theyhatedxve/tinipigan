import type * as SQLite from 'expo-sqlite';

import {
  generateDatabaseKeyHex,
  wrapDatabaseKey,
  type WrappedKeyEnvelope,
} from '../crypto/keyDerivation';
import {
  prepareEncryptedDatabase,
  resetOrphanedDatabase,
} from '../database/connection';

export type PrewarmedSetup = {
  dbKeyHex: string;
  envelope: WrappedKeyEnvelope;
  db: SQLite.SQLiteDatabase;
};

type PrewarmEntry = {
  password: string;
  promise: Promise<PrewarmedSetup | null>;
};

let activePrewarm: PrewarmEntry | null = null;

// Pre-computes master password wrapping and SQLCipher init while the user finishes security questions.
export function prewarmSetup(password: string): void {
  if (!password || activePrewarm?.password === password) return;
  void cancelPrewarmedSetup();

  const promise = (async (): Promise<PrewarmedSetup | null> => {
    let db: SQLite.SQLiteDatabase | null = null;
    try {
      const dbKeyHex = await generateDatabaseKeyHex();
      const [envelope, dbRes] = await Promise.all([
        wrapDatabaseKey(dbKeyHex, password),
        resetOrphanedDatabase().then(() => prepareEncryptedDatabase(dbKeyHex)),
      ]);
      if (!dbRes.ok) return null;
      db = dbRes.data;
      if (activePrewarm?.password !== password) {
        await db.closeAsync().catch(() => {});
        return null;
      }
      return { dbKeyHex, envelope, db };
    } catch {
      if (db) await db.closeAsync().catch(() => {});
      return null;
    }
  })();

  activePrewarm = { password, promise };
}

export async function consumePrewarmedSetup(password: string): Promise<PrewarmedSetup | null> {
  const entry = activePrewarm;
  if (!entry || entry.password !== password) {
    await cancelPrewarmedSetup();
    return null;
  }
  activePrewarm = null;
  return entry.promise;
}

export async function cancelPrewarmedSetup(): Promise<void> {
  const entry = activePrewarm;
  activePrewarm = null;
  if (!entry) return;
  const ready = await entry.promise.catch(() => null);
  if (ready) {
    await ready.db.closeAsync().catch(() => {});
  }
}
