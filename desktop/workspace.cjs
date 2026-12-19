const fs = require('node:fs');
const { randomUUID } = require('node:crypto');
const { join } = require('node:path');
const { exportBackup, readBackup } = require('./backup.cjs');
const { openEncryptedDatabase } = require('./database.cjs');

function createWorkspace(directory) {
  const path = join(directory, 'tinipigan-desktop.db');
  let activeDatabase;

  function lock() {
    activeDatabase?.close();
    activeDatabase = undefined;
  }

  function requireDatabase() {
    if (!activeDatabase) throw new Error('Unlock Tinipigan first.');
    return activeDatabase;
  }

  return {
    status() {
      if (activeDatabase) return 'unlocked';
      return fs.existsSync(path) ? 'locked' : 'setup';
    },

    setup(password) {
      if (fs.existsSync(path)) throw new Error('Tinipigan is already set up.');
      fs.mkdirSync(directory, { recursive: true });
      const staging = fs.mkdtempSync(join(directory, 'setup-'));
      const stagedPath = join(staging, 'tinipigan.db');
      try {
        const db = openEncryptedDatabase(stagedPath, password);
        try {
          db.exec(`CREATE TABLE notes (
            id TEXT PRIMARY KEY NOT NULL,
            title TEXT NOT NULL,
            body TEXT NOT NULL,
            updated_at INTEGER NOT NULL
          )`);
        } finally {
          db.close();
        }
        // Publish the complete database without replacing an existing workspace.
        fs.linkSync(stagedPath, path);
      } finally {
        if (fs.existsSync(stagedPath)) fs.unlinkSync(stagedPath);
        fs.rmdirSync(staging);
      }
      activeDatabase = openEncryptedDatabase(path, password, { fileMustExist: true });
    },

    unlock(password) {
      lock();
      activeDatabase = openEncryptedDatabase(path, password, { fileMustExist: true });
    },

    lock,

    exportBackup(path, password) {
      const notes = requireDatabase().prepare('SELECT id, title, body, updated_at FROM notes');
      return exportBackup(path, password, notes.iterate());
    },

    restoreBackup(path, password) {
      const db = requireDatabase();
      return db.transaction(() => {
        if (db.prepare('SELECT 1 FROM notes LIMIT 1').get()) {
          throw new Error('Restore requires an empty workspace.');
        }

        const insert = db.prepare('INSERT INTO notes VALUES (?, ?, ?, ?)');
        return readBackup(path, password, (notes) => {
          let count = 0;
          for (const { id, title, body, updated_at } of notes) {
            if (typeof id !== 'string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) ||
                typeof title !== 'string' || !title.trim() || title.length > 300 ||
                typeof body !== 'string' || body.length > 200000 ||
                !Number.isSafeInteger(updated_at) || updated_at < 0) {
              throw new Error('Invalid note in backup.');
            }
            insert.run(id, title, body, updated_at);
            count += 1;
          }
          return count;
        });
      }).immediate();
    },

    listNotes() {
      return requireDatabase().prepare(
        'SELECT id, title, body FROM notes ORDER BY updated_at DESC, id'
      ).all();
    },

    saveNote({ id, title, body }) {
      const db = requireDatabase();
      const now = Date.now();
      if (id) {
        const result = db.prepare(
          'UPDATE notes SET title = ?, body = ?, updated_at = ? WHERE id = ?'
        ).run(title, body, now, id);
        if (result.changes !== 1) throw new Error('The note no longer exists.');
        return { id, title, body };
      }

      const newId = randomUUID();
      db.prepare('INSERT INTO notes VALUES (?, ?, ?, ?)').run(newId, title, body, now);
      return { id: newId, title, body };
    },
  };
}

module.exports = { createWorkspace };
