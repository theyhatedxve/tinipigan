const assert = require('node:assert/strict');
const { Buffer } = require('node:buffer');
const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { openEncryptedDatabase } = require('./database.cjs');

function verifyEncryptedStorage() {
  const directory = fs.mkdtempSync(join(tmpdir(), 'tinipigan-storage-'));
  const path = join(directory, 'test.db');
  const key = randomBytes(32).toString('hex');
  const record = randomBytes(32).toString('hex');
  let db;

  try {
    db = openEncryptedDatabase(path, key);
    db.exec('CREATE TABLE test_note (body TEXT NOT NULL)');
    db.prepare('INSERT INTO test_note VALUES (?)').run(record);
    db.close();
    db = null;

    const contents = fs.readFileSync(path);
    assert.notEqual(contents.subarray(0, 16).toString(), 'SQLite format 3\0');
    assert.equal(contents.includes(Buffer.from(record)), false);
    assert.throws(() => openEncryptedDatabase(path, randomBytes(32).toString('hex'), { fileMustExist: true }), {
      code: 'SQLITE_NOTADB',
    });

    db = openEncryptedDatabase(path, key);
    assert.equal(db.prepare('SELECT body FROM test_note').get().body, record);
  } finally {
    db?.close();
    if (fs.existsSync(path)) fs.unlinkSync(path);
    fs.rmdirSync(directory);
  }
}

module.exports = { verifyEncryptedStorage };
