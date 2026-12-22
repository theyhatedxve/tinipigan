const { randomUUID } = require('node:crypto');
const { queryRows } = require('./database.cjs');

const VAULT_ID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
const TITLE_LIMIT = 120;
const USERNAME_LIMIT = 200;
const SECRET_LIMIT = 2000;
const NOTES_LIMIT = 2000;

function isVaultId(value) {
  return typeof value === 'string' && VAULT_ID.test(value);
}

function isVaultTitle(value) {
  return typeof value === 'string' && value.length <= TITLE_LIMIT && value.trim().length > 0;
}

function isVaultSecret(value) {
  return typeof value === 'string' && value.length <= SECRET_LIMIT && value.trim().length > 0;
}

function isOptionalText(value, limit) {
  return typeof value === 'string' && value.length <= limit;
}

function createVaultTable(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS vault_entries (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    username TEXT NOT NULL,
    secret TEXT NOT NULL,
    notes TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  ) STRICT`);
}

function listVaultEntries(db) {
  return db.prepare(
    'SELECT id, title, username, notes FROM vault_entries ORDER BY updated_at DESC, id'
  ).all();
}

function writeVaultEntry(db, entry) {
  if (!entry || typeof entry.id !== 'string' || (entry.id !== '' && !isVaultId(entry.id)) ||
      !isVaultTitle(entry.title) || !isOptionalText(entry.username, USERNAME_LIMIT) ||
      !isOptionalText(entry.notes, NOTES_LIMIT)) {
    throw new Error('Enter a valid Vault entry title, username, and notes.');
  }

  const updatingSecret = entry.secret !== null && entry.secret !== undefined;
  if ((!entry.id && !updatingSecret) || (updatingSecret && !isVaultSecret(entry.secret))) {
    throw new Error('Enter a non-empty secret for this Vault entry.');
  }

  const title = entry.title.trim();
  const username = entry.username.trim();
  const notes = entry.notes;
  const now = Date.now();

  if (entry.id) {
    const result = updatingSecret
      ? db.prepare(
        'UPDATE vault_entries SET title = ?, username = ?, secret = ?, notes = ?, updated_at = ? WHERE id = ?'
      ).run(title, username, entry.secret, notes, now, entry.id)
      : db.prepare(
        'UPDATE vault_entries SET title = ?, username = ?, notes = ?, updated_at = ? WHERE id = ?'
      ).run(title, username, notes, now, entry.id);
    if (result.changes !== 1) throw new Error('The Vault entry no longer exists.');
    return { id: entry.id, title, username, notes };
  }

  const id = randomUUID();
  db.prepare(
    'INSERT INTO vault_entries (id, title, username, secret, notes, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, title, username, entry.secret, notes, now);
  return { id, title, username, notes };
}

function readVaultSecret(db, id) {
  if (!isVaultId(id)) throw new Error('Choose a valid Vault entry.');
  const row = db.prepare('SELECT secret FROM vault_entries WHERE id = ?').get(id);
  if (!row) throw new Error('The Vault entry no longer exists.');
  return row.secret;
}

function vaultRows(db) {
  return queryRows(db, 'SELECT id, title, username, secret, notes, updated_at FROM vault_entries');
}

function insertVaultRows(db, rows) {
  const insert = db.prepare(
    'INSERT INTO vault_entries (id, title, username, secret, notes, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  let count = 0;
  for (const { id, title, username, secret, notes, updated_at } of rows) {
    if (!isVaultId(id) || !isVaultTitle(title) || !isOptionalText(username, USERNAME_LIMIT) ||
        !isVaultSecret(secret) || !isOptionalText(notes, NOTES_LIMIT) ||
        !Number.isSafeInteger(updated_at) || updated_at < 0) {
      throw new Error('Invalid Vault entry in backup.');
    }
    insert.run(id, title, username, secret, notes, updated_at);
    count += 1;
  }
  return count;
}

module.exports = {
  createVaultTable, listVaultEntries, writeVaultEntry, readVaultSecret, vaultRows, insertVaultRows,
};
