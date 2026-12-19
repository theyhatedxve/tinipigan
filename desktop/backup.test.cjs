const assert = require('node:assert/strict');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { openEncryptedDatabase } = require('./database.cjs');
const { createWorkspace } = require('./workspace.cjs');

test('desktop backup restores encrypted notes into a fresh workspace without replacing saved notes', () => {
  const directory = fs.mkdtempSync(join(tmpdir(), 'tinipigan-backup-test-'));
  const backupPath = join(directory, 'test.tinipigan-backup');
  const sourcePath = join(directory, 'source');
  const restoredPath = join(directory, 'restored');
  const source = createWorkspace(sourcePath);
  const restored = createWorkspace(restoredPath);
  const backupPassword = 'backup-words-for-test';
  const restoredPassword = 'new-workspace-password';

  try {
    source.setup('original-workspace-password');
    const note = source.saveNote({ id: '', title: 'Test note', body: 'Private desktop note — 🔒' });
    assert.equal(source.exportBackup(backupPath, backupPassword), 1);
    const bytes = fs.readFileSync(backupPath);
    assert.notEqual(bytes.subarray(0, 16).toString(), 'SQLite format 3\0');
    assert.equal(bytes.includes(note.body), false);

    restored.setup(restoredPassword);
    assert.throws(() => restored.restoreBackup(backupPath, 'wrong-backup-password'));
    assert.deepEqual(restored.listNotes(), []);

    const alteredBackup = openEncryptedDatabase(backupPath, backupPassword, { fileMustExist: true });
    try {
      alteredBackup.prepare('INSERT INTO backup_notes VALUES (?, ?, ?, ?)').run('invalid-id', 'Title', 'Body', 1);
    } finally {
      alteredBackup.close();
    }
    assert.throws(() => restored.restoreBackup(backupPath, backupPassword), /Invalid note in backup/);
    assert.deepEqual(restored.listNotes(), []);

    assert.equal(source.exportBackup(backupPath, backupPassword), 1);
    assert.equal(restored.restoreBackup(backupPath, backupPassword), 1);
    restored.lock();
    restored.unlock(restoredPassword);
    assert.deepEqual(restored.listNotes(), [note]);
    assert.throws(() => restored.restoreBackup(backupPath, backupPassword), /empty workspace/);
    assert.deepEqual(restored.listNotes(), [note]);
    restored.lock();
    assert.throws(() => restored.exportBackup(backupPath, backupPassword), /Unlock Tinipigan first/);
  } finally {
    source.lock();
    restored.lock();
    fs.rmSync(backupPath, { force: true });
    for (const profile of [sourcePath, restoredPath]) {
      fs.rmSync(join(profile, 'tinipigan-desktop.db'), { force: true });
      if (fs.existsSync(profile)) fs.rmdirSync(profile);
    }
    fs.rmdirSync(directory);
  }
});
