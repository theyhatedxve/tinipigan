const { randomUUID } = require('node:crypto');
const { queryRows } = require('./database.cjs');

const FOLDER_NAME_LIMIT = 120;
const RECORD_ID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

function isRecordId(value) {
  return typeof value === 'string' && RECORD_ID.test(value);
}

function isFolderName(value) {
  return typeof value === 'string' && value.length <= FOLDER_NAME_LIMIT && value.trim().length > 0;
}

function createFolderTables(db, archive = false) {
  const notesTable = archive ? 'backup_notes' : 'notes';
  db.exec(`
    CREATE TABLE IF NOT EXISTS folders (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS folder_memberships (
      folder_id TEXT NOT NULL REFERENCES folders(id) ON DELETE CASCADE,
      note_id TEXT UNIQUE REFERENCES ${notesTable}(id) ON DELETE CASCADE,
      task_id TEXT UNIQUE REFERENCES tasks(id) ON DELETE CASCADE,
      CHECK ((note_id IS NULL) <> (task_id IS NULL))
    ) STRICT;
  `);
}

function listOrganization(db) {
  const folders = db.prepare('SELECT id, name FROM folders ORDER BY name COLLATE NOCASE, id').all();
  const memberships = db.prepare(`
    SELECT folder_id AS folderId, COALESCE(note_id, task_id) AS itemId,
           CASE WHEN note_id IS NOT NULL THEN 'note' ELSE 'task' END AS type
    FROM folder_memberships ORDER BY type, itemId
  `).all();
  return { folders, memberships };
}

function writeFolder(db, folder) {
  if (!folder || (folder.id !== '' && !isRecordId(folder.id)) || !isFolderName(folder.name)) {
    throw new Error(`Enter a folder name of up to ${FOLDER_NAME_LIMIT} characters.`);
  }
  const name = folder.name.trim();
  if (folder.id) {
    const result = db.prepare('UPDATE folders SET name = ? WHERE id = ?').run(name, folder.id);
    if (result.changes !== 1) throw new Error('The folder no longer exists.');
    return { id: folder.id, name };
  }
  const id = randomUUID();
  db.prepare('INSERT INTO folders (id, name) VALUES (?, ?)').run(id, name);
  return { id, name };
}

function changeFolderMembership(db, move) {
  if (!move || (move.type !== 'note' && move.type !== 'task') || !isRecordId(move.itemId) ||
      (move.folderId !== null && !isRecordId(move.folderId))) {
    throw new Error('Choose a valid item and folder.');
  }

  const column = move.type === 'note' ? 'note_id' : 'task_id';
  if (move.folderId === null) {
    db.prepare(`DELETE FROM folder_memberships WHERE ${column} = ?`).run(move.itemId);
    return;
  }
  db.prepare(`INSERT INTO folder_memberships (folder_id, ${column}) VALUES (?, ?)
    ON CONFLICT(${column}) DO UPDATE SET folder_id = excluded.folder_id`)
    .run(move.folderId, move.itemId);
}

function folderBackupRows(db) {
  return {
    folders: queryRows(db, 'SELECT id, name FROM folders'),
    memberships: queryRows(db, 'SELECT folder_id, note_id, task_id FROM folder_memberships'),
  };
}

function insertFolderRows(db, { folders, memberships }) {
  const insertFolder = db.prepare('INSERT INTO folders (id, name) VALUES (?, ?)');
  let count = 0;
  for (const { id, name } of folders) {
    if (!isRecordId(id) || !isFolderName(name)) throw new Error('Invalid folder in backup.');
    insertFolder.run(id, name);
    count += 1;
  }

  const insertMember = db.prepare('INSERT INTO folder_memberships (folder_id, note_id, task_id) VALUES (?, ?, ?)');
  for (const { folder_id, note_id, task_id } of memberships) {
    const validMember = (isRecordId(note_id) && task_id === null) || (note_id === null && isRecordId(task_id));
    if (!isRecordId(folder_id) || !validMember) throw new Error('Invalid folder membership in backup.');
    insertMember.run(folder_id, note_id, task_id);
  }
  return count;
}

module.exports = { createFolderTables, listOrganization, writeFolder, changeFolderMembership, folderBackupRows, insertFolderRows };
