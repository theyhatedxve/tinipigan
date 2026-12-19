const fs = require('node:fs');
const { dirname, join } = require('node:path');
const { openEncryptedDatabase } = require('./database.cjs');

const BACKUP_EXTENSION = 'tinipigan-backup';
const APPLICATION_ID = 0x544e424b;
const BACKUP_VERSION = 1;

function exportBackup(path, password, notes) {
  const staging = fs.mkdtempSync(join(dirname(path), '.tinipigan-backup-'));
  const stagedPath = join(staging, 'backup');
  try {
    const db = openEncryptedDatabase(stagedPath, password);
    let count = 0;
    try {
      db.exec(`
        PRAGMA application_id = ${APPLICATION_ID};
        PRAGMA user_version = ${BACKUP_VERSION};
        CREATE TABLE backup_notes (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          body TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        ) STRICT;
      `);
      const insert = db.prepare('INSERT INTO backup_notes VALUES (?, ?, ?, ?)');
      db.transaction(() => {
        for (const note of notes) {
          insert.run(note.id, note.title, note.body, note.updated_at);
          count += 1;
        }
      })();
    } finally {
      db.close();
    }

    // Replace the chosen destination only after the encrypted file is complete.
    fs.renameSync(stagedPath, path);
    return count;
  } finally {
    if (fs.existsSync(stagedPath)) fs.unlinkSync(stagedPath);
    fs.rmdirSync(staging);
  }
}

function readBackup(path, password, restoreNotes) {
  const db = openEncryptedDatabase(path, password, { readonly: true, fileMustExist: true });
  try {
    const table = db.prepare(
      "SELECT type FROM pragma_table_list('backup_notes') WHERE schema = 'main'"
    ).get();
    if (db.pragma('application_id', { simple: true }) !== APPLICATION_ID ||
        db.pragma('user_version', { simple: true }) !== BACKUP_VERSION ||
        table?.type !== 'table' || db.pragma('integrity_check(1)', { simple: true }) !== 'ok') {
      throw new Error('Invalid Tinipigan desktop backup.');
    }

    const notes = db.prepare('SELECT id, title, body, updated_at FROM backup_notes');
    return restoreNotes(notes.iterate());
  } finally {
    db.close();
  }
}

module.exports = { BACKUP_EXTENSION, exportBackup, readBackup };
