const assert = require('node:assert/strict');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { openEncryptedDatabase } = require('./database.cjs');
const { createFolderTables } = require('./folders.cjs');
const { createReminderTable } = require('./task-reminders.cjs');
const { createTasksTable } = require('./tasks.cjs');
const { createWorkspace } = require('./workspace.cjs');

test('desktop backup restores folders, notes, tasks, and memberships without replacing saved records', () => {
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
    const newTask = source.saveTask({ id: '', title: 'New task', dueDate: null, completed: false });
    assert.throws(() => source.saveTask({ ...newTask, dueDate: '2026-02-29' }), /valid due date/);
    const task = source.saveTask({ ...newTask, title: 'Private task', dueDate: '2028-02-29', completed: true,
      reminderAt: Date.UTC(2028, 1, 29, 12) });
    assert.throws(() => source.saveFolder({ id: '', name: '   ' }), /folder name/);
    const temporary = source.saveFolder({ id: '', name: 'Temporary' });
    const folder = source.saveFolder({ ...source.saveFolder({ id: '', name: 'Research' }), name: ' Private folder ' });
    assert.equal(folder.name, 'Private folder');
    source.moveFolderItem({ type: 'note', itemId: note.id, folderId: temporary.id });
    source.moveFolderItem({ type: 'note', itemId: note.id, folderId: folder.id });
    source.moveFolderItem({ type: 'task', itemId: task.id, folderId: temporary.id });
    source.moveFolderItem({ type: 'task', itemId: task.id, folderId: null });
    assert.deepEqual(source.listOrganization().memberships, [{ type: 'note', itemId: note.id, folderId: folder.id }]);
    source.moveFolderItem({ type: 'task', itemId: task.id, folderId: folder.id });
    const organization = source.listOrganization();
    assert.equal(organization.memberships.length, 2);
    assert.equal(source.exportBackup(backupPath, backupPassword), 4);
    const bytes = fs.readFileSync(backupPath);
    assert.notEqual(bytes.subarray(0, 16).toString(), 'SQLite format 3\0');
    assert.equal(bytes.includes(note.body), false);
    assert.equal(bytes.includes(task.title), false);
    assert.equal(bytes.includes(folder.name), false);

    restored.setup(restoredPassword);
    assert.throws(() => restored.restoreBackup(backupPath, 'wrong-backup-password'));
    assert.deepEqual(restored.listNotes(), []);
    assert.deepEqual(restored.listTasks(), []);
    assert.deepEqual(restored.listOrganization(), { folders: [], memberships: [] });

    const alteredBackup = openEncryptedDatabase(backupPath, backupPassword, { fileMustExist: true });
    try {
      alteredBackup.prepare('UPDATE tasks SET due_date = ?').run('2028-02-30');
    } finally {
      alteredBackup.close();
    }
    assert.throws(() => restored.restoreBackup(backupPath, backupPassword), /Invalid task in backup/);
    assert.deepEqual(restored.listNotes(), []);
    assert.deepEqual(restored.listTasks(), []);

    assert.equal(source.exportBackup(backupPath, backupPassword), 4);
    const brokenMembership = openEncryptedDatabase(backupPath, backupPassword, { fileMustExist: true });
    try {
      brokenMembership.pragma('foreign_keys = OFF');
      brokenMembership.prepare('UPDATE folder_memberships SET folder_id = ?').run('6c880781-6555-4f4c-9184-b15eb049b432');
    } finally {
      brokenMembership.close();
    }
    assert.throws(() => restored.restoreBackup(backupPath, backupPassword), /FOREIGN KEY constraint failed/);
    assert.deepEqual(restored.listNotes(), []);
    assert.deepEqual(restored.listTasks(), []);
    assert.deepEqual(restored.listOrganization(), { folders: [], memberships: [] });

    assert.equal(source.exportBackup(backupPath, backupPassword), 4);
    assert.equal(restored.restoreBackup(backupPath, backupPassword), 4);
    restored.lock();
    restored.unlock(restoredPassword);
    assert.deepEqual(restored.listNotes(), [note]);
    assert.deepEqual(restored.listTasks(), [task]);
    assert.deepEqual(restored.listOrganization(), organization);
    assert.equal(restored.nextTaskReminder(), undefined);
    restored.saveTask({ ...task, completed: false });
    assert.deepEqual(restored.nextTaskReminder(), { taskId: task.id, remindAt: task.reminderAt });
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

test('upgrades a Notes-only workspace and restores a version 1 backup', () => {
  const directory = fs.mkdtempSync(join(tmpdir(), 'tinipigan-legacy-test-'));
  const backupPath = join(directory, 'version-1.tinipigan-backup');
  const legacyPath = join(directory, 'legacy');
  const legacyDbPath = join(legacyPath, 'tinipigan-desktop.db');
  const restorePath = join(directory, 'restored');
  const legacy = createWorkspace(legacyPath);
  const restored = createWorkspace(restorePath);
  const password = 'test-legacy-password';
  const note = { id: '6c880781-6555-4f4c-9184-b15eb049b432', title: 'Legacy note', body: 'Still here' };

  try {
    fs.mkdirSync(legacyPath);
    const oldWorkspace = openEncryptedDatabase(legacyDbPath, password);
    try {
      oldWorkspace.exec('CREATE TABLE notes (id TEXT PRIMARY KEY NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, updated_at INTEGER NOT NULL)');
      oldWorkspace.prepare('INSERT INTO notes VALUES (?, ?, ?, ?)').run(note.id, note.title, note.body, 1);
    } finally {
      oldWorkspace.close();
    }

    legacy.unlock(password);
    assert.deepEqual(legacy.listNotes(), [note]);
    assert.deepEqual(legacy.listTasks(), []);
    const task = legacy.saveTask({ id: '', title: 'Task after update', dueDate: null, completed: false });
    assert.equal(legacy.saveTask({ ...task, completed: true }).completed, true);
    assert.equal(legacy.saveTask({ ...task, completed: false }).completed, false);

    const oldBackup = openEncryptedDatabase(backupPath, password);
    try {
      oldBackup.exec(`PRAGMA application_id = 1414414923;
        PRAGMA user_version = 1;
        CREATE TABLE backup_notes (id TEXT PRIMARY KEY NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, updated_at INTEGER NOT NULL) STRICT;`);
      oldBackup.prepare('INSERT INTO backup_notes VALUES (?, ?, ?, ?)').run(note.id, note.title, note.body, 1);
    } finally {
      oldBackup.close();
    }

    restored.setup(password);
    assert.equal(restored.restoreBackup(backupPath, password), 1);
    assert.deepEqual(restored.listNotes(), [note]);
    assert.deepEqual(restored.listTasks(), []);
  } finally {
    legacy.lock();
    restored.lock();
    fs.rmSync(backupPath, { force: true });
    for (const profile of [legacyPath, restorePath]) {
      fs.rmSync(join(profile, 'tinipigan-desktop.db'), { force: true });
      if (fs.existsSync(profile)) fs.rmdirSync(profile);
    }
    fs.rmdirSync(directory);
  }
});

for (const version of [2, 3, 4]) test(`upgrades a workspace and restores a version ${version} backup`, () => {
  const directory = fs.mkdtempSync(join(tmpdir(), 'tinipigan-v2-test-'));
  const backupPath = join(directory, 'version-2.tinipigan-backup');
  const legacyPath = join(directory, 'legacy');
  const restoredPath = join(directory, 'restored');
  const legacy = createWorkspace(legacyPath);
  const restored = createWorkspace(restoredPath);
  const password = 'test-v2-password';
  const note = { id: '7900a652-2fab-432c-ae4b-845300a42986', title: 'Existing note', body: 'Kept after upgrade' };
  const notesSchema = '(id TEXT PRIMARY KEY NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, updated_at INTEGER NOT NULL)';

  try {
    fs.mkdirSync(legacyPath);
    const oldWorkspace = openEncryptedDatabase(join(legacyPath, 'tinipigan-desktop.db'), password);
    const oldBackup = openEncryptedDatabase(backupPath, password);
    const task = { id: '5faa1187-65c9-4736-98e1-adb5889e9901', title: 'Existing task',
      dueDate: '2028-02-29', completed: false, reminderAt: null };
    try {
      oldWorkspace.exec(`CREATE TABLE notes ${notesSchema}`);
      oldWorkspace.prepare('INSERT INTO notes VALUES (?, ?, ?, ?)').run(note.id, note.title, note.body, 1);
      createTasksTable(oldWorkspace);
      oldWorkspace.prepare('INSERT INTO tasks VALUES (?, ?, ?, ?, ?)').run(task.id, task.title, task.dueDate, 0, 1);
      if (version >= 3) createFolderTables(oldWorkspace);
      if (version >= 4) createReminderTable(oldWorkspace);

      oldBackup.exec(`PRAGMA application_id = 1414414923;
        PRAGMA user_version = ${version};
        CREATE TABLE backup_notes ${notesSchema} STRICT;`);
      oldBackup.prepare('INSERT INTO backup_notes VALUES (?, ?, ?, ?)').run(note.id, note.title, note.body, 1);
      createTasksTable(oldBackup);
      oldBackup.prepare('INSERT INTO tasks VALUES (?, ?, ?, ?, ?)').run(task.id, task.title, task.dueDate, 0, 1);
      if (version >= 3) createFolderTables(oldBackup, true);
      if (version >= 4) createReminderTable(oldBackup);
    } finally {
      oldBackup.close();
      oldWorkspace.close();
    }

    legacy.unlock(password);
    assert.deepEqual(legacy.listNotes(), [note]);
    assert.deepEqual(legacy.listTasks(), [task]);
    assert.deepEqual(legacy.listOrganization(), { folders: [], memberships: [] });
    const folder = legacy.saveFolder({ id: '', name: 'After upgrade' });
    legacy.moveFolderItem({ type: 'note', itemId: note.id, folderId: folder.id });
    assert.equal(legacy.listOrganization().memberships[0].folderId, folder.id);
    assert.throws(() => legacy.restoreBackup(backupPath, password), /empty workspace/);

    restored.setup(password);
    assert.equal(restored.restoreBackup(backupPath, password), 2);
    assert.deepEqual(restored.listNotes(), [note]);
    assert.deepEqual(restored.listTasks(), [task]);
    assert.deepEqual(restored.listOrganization(), { folders: [], memberships: [] });
    assert.deepEqual(restored.listVaultEntries(), []);
  } finally {
    legacy.lock();
    restored.lock();
    fs.rmSync(backupPath, { force: true });
    for (const profile of [legacyPath, restoredPath]) {
      fs.rmSync(join(profile, 'tinipigan-desktop.db'), { force: true });
      if (fs.existsSync(profile)) fs.rmdirSync(profile);
    }
    fs.rmdirSync(directory);
  }
});
