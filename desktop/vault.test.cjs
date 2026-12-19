const assert = require('node:assert/strict');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { openEncryptedDatabase } = require('./database.cjs');
const { createWorkspace } = require('./workspace.cjs');

test('desktop Vault creates, edits, masks, and gates secrets behind the master password', () => {
  const directory = fs.mkdtempSync(join(tmpdir(), 'tinipigan-vault-test-'));
  const workspace = createWorkspace(directory);
  const masterPassword = 'vault-master-password-1';

  try {
    workspace.setup(masterPassword);
    assert.throws(() => workspace.saveVaultEntry({
      id: '', title: '   ', username: 'user@example.com', secret: 's3cr3t', notes: '',
    }), /valid Vault entry/);
    assert.throws(() => workspace.saveVaultEntry({
      id: '', title: 'GitHub', username: 'user@example.com', secret: '   ', notes: '',
    }), /non-empty secret/);

    const created = workspace.saveVaultEntry({
      id: '', title: ' GitHub ', username: ' dev@example.com ',
      secret: '  initial-secret-value!  ', notes: 'Recovery codes stored safely',
    });
    assert.equal(created.title, 'GitHub');
    assert.equal(created.username, 'dev@example.com');
    assert.equal('secret' in created, false);

    const listed = workspace.listVaultEntries();
    assert.deepEqual(listed, [created]);
    assert.equal('secret' in listed[0], false);

    assert.throws(() => workspace.readVaultSecret(created.id, 'wrong-password'), /Incorrect master password/);
    assert.throws(() => workspace.readVaultSecret(created.id, ''), /Incorrect master password/);
    assert.equal(workspace.readVaultSecret(created.id, masterPassword), '  initial-secret-value!  ');

    const editedMetadataOnly = workspace.saveVaultEntry({
      id: created.id, title: 'GitHub Work', username: 'work@example.com',
      secret: null, notes: 'Updated notes',
    });
    assert.equal(editedMetadataOnly.title, 'GitHub Work');
    assert.equal(workspace.readVaultSecret(created.id, masterPassword), '  initial-secret-value!  ');

    workspace.saveVaultEntry({
      id: created.id, title: 'GitHub Work', username: 'work@example.com',
      secret: 'rotated-secret-2026', notes: 'Rotated',
    });
    assert.equal(workspace.readVaultSecret(created.id, masterPassword), 'rotated-secret-2026');

    workspace.lock();
    assert.throws(() => workspace.listVaultEntries(), /Unlock Tinipigan first/);
    assert.throws(() => workspace.readVaultSecret(created.id, masterPassword), /Unlock Tinipigan first/);

    const dbBytes = fs.readFileSync(join(directory, 'tinipigan-desktop.db'));
    assert.equal(dbBytes.includes('rotated-secret-2026'), false);
    assert.equal(dbBytes.includes('GitHub Work'), false);
  } finally {
    workspace.lock();
    fs.rmSync(join(directory, 'tinipigan-desktop.db'), { force: true });
    fs.rmdirSync(directory);
  }
});

test('desktop backup includes Vault entries, encrypts secrets, and restores into a fresh workspace', () => {
  const directory = fs.mkdtempSync(join(tmpdir(), 'tinipigan-vault-backup-test-'));
  const backupPath = join(directory, 'vault.tinipigan-backup');
  const sourcePath = join(directory, 'source');
  const restoredPath = join(directory, 'restored');
  const source = createWorkspace(sourcePath);
  const restored = createWorkspace(restoredPath);
  const sourcePassword = 'source-master-password';
  const restoredPassword = 'fresh-master-password';
  const backupPassword = 'vault-backup-password';

  try {
    source.setup(sourcePassword);
    const entry = source.saveVaultEntry({
      id: '', title: 'Banking Portal', username: 'me@bank.example',
      secret: 'top-secret-vault-token-99', notes: 'PIN hint',
    });
    assert.equal(source.exportBackup(backupPath, backupPassword), 1);

    const backupBytes = fs.readFileSync(backupPath);
    assert.notEqual(backupBytes.subarray(0, 16).toString(), 'SQLite format 3\0');
    assert.equal(backupBytes.includes('top-secret-vault-token-99'), false);
    assert.equal(backupBytes.includes('Banking Portal'), false);

    restored.setup(restoredPassword);
    const tampered = openEncryptedDatabase(backupPath, backupPassword, { fileMustExist: true });
    try {
      tampered.prepare('UPDATE vault_entries SET secret = ?').run('   ');
    } finally {
      tampered.close();
    }
    assert.throws(() => restored.restoreBackup(backupPath, backupPassword), /Invalid Vault entry in backup/);
    assert.deepEqual(restored.listVaultEntries(), []);

    assert.equal(source.exportBackup(backupPath, backupPassword), 1);
    assert.equal(restored.restoreBackup(backupPath, backupPassword), 1);
    restored.lock();
    restored.unlock(restoredPassword);

    assert.deepEqual(restored.listVaultEntries(), [entry]);
    assert.throws(() => restored.readVaultSecret(entry.id, sourcePassword), /Incorrect master password/);
    assert.equal(restored.readVaultSecret(entry.id, restoredPassword), 'top-secret-vault-token-99');
    assert.throws(() => restored.restoreBackup(backupPath, backupPassword), /empty workspace/);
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
