const Database = require('better-sqlite3-multiple-ciphers');
const { Buffer } = require('node:buffer');

function openEncryptedDatabase(path, password, options = {}) {
  const db = new Database(path, options);
  try {
    db.pragma("cipher = 'sqlcipher'");
    if (db.pragma('cipher', { simple: true }) !== 'sqlcipher') {
      throw new Error('SQLCipher compatibility mode is unavailable.');
    }
    db.pragma('legacy = 4');
    const passwordBytes = Buffer.from(password, 'utf8');
    try {
      if (db.key(passwordBytes) !== 0) throw new Error('Could not apply the database key.');
    } finally {
      passwordBytes.fill(0);
    }
    db.pragma('trusted_schema = OFF');
    db.prepare('SELECT count(*) FROM sqlite_master').get();
    db.pragma('foreign_keys = ON');
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

// Open the SQLite cursor only when a caller consumes these rows.
function* queryRows(db, sql) {
  yield* db.prepare(sql).iterate();
}

module.exports = { openEncryptedDatabase, queryRows };
