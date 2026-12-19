const fs = require('node:fs');
const { dirname, join } = require('node:path');
const { openEncryptedDatabase, queryRows } = require('./database.cjs');
const { createFolderTables, folderBackupRows, insertFolderRows } = require('./folders.cjs');
const { createTasksTable, insertTaskRows, taskRows } = require('./tasks.cjs');
const { createReminderTable, insertReminderRows, reminderRows } = require('./task-reminders.cjs');
const { createVaultTable, insertVaultRows, vaultRows } = require('./vault.cjs');

const BACKUP_EXTENSION = 'tinipigan-backup';
const APPLICATION_ID = 0x544e424b;
const BACKUP_VERSION = 5;

function exportBackup(path, password, { notes, tasks, organization, reminders, vaultEntries = [] }) {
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
      createTasksTable(db);
      createReminderTable(db);
      createFolderTables(db, true);
      createVaultTable(db);
      const insert = db.prepare('INSERT INTO backup_notes VALUES (?, ?, ?, ?)');
      db.transaction(() => {
        for (const note of notes) {
          insert.run(note.id, note.title, note.body, note.updated_at);
          count += 1;
        }
        count += insertTaskRows(db, tasks);
        count += insertFolderRows(db, organization);
        insertReminderRows(db, reminders);
        count += insertVaultRows(db, vaultEntries);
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

function readBackup(path, password, restoreRecords) {
  const db = openEncryptedDatabase(path, password, { readonly: true, fileMustExist: true });
  try {
    const version = db.pragma('user_version', { simple: true });
    const tableType = db.prepare("SELECT type FROM pragma_table_list(?) WHERE schema = 'main'");
    const requiredTables = ['backup_notes'];
    if (version >= 2) requiredTables.push('tasks');
    if (version >= 3) requiredTables.push('folders', 'folder_memberships');
    if (version >= 4) requiredTables.push('task_reminders');
    if (version >= 5) requiredTables.push('vault_entries');
    if (db.pragma('application_id', { simple: true }) !== APPLICATION_ID || version < 1 || version > BACKUP_VERSION ||
        requiredTables.some((name) => tableType.get(name)?.type !== 'table') ||
        db.pragma('integrity_check(1)', { simple: true }) !== 'ok') {
      throw new Error('Invalid Tinipigan desktop backup.');
    }

    return restoreRecords({
      notes: queryRows(db, 'SELECT id, title, body, updated_at FROM backup_notes'),
      tasks: version >= 2 ? taskRows(db) : [],
      organization: version >= 3 ? folderBackupRows(db) : { folders: [], memberships: [] },
      reminders: version >= 4 ? reminderRows(db) : [],
      vaultEntries: version >= 5 ? vaultRows(db) : [],
    });
  } finally {
    db.close();
  }
}

module.exports = { BACKUP_EXTENSION, exportBackup, readBackup };
