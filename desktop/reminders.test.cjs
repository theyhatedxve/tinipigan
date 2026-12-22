const assert = require('node:assert/strict');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { test } = require('node:test');
const { createReminderScheduler } = require('./reminder-scheduler.cjs');
const { createWorkspace } = require('./workspace.cjs');

test('saves, pauses, reopens, and catches up reminders without delivering them twice', (t) => {
  const now = Date.UTC(2030, 5, 1, 10);
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now });
  const directory = fs.mkdtempSync(join(tmpdir(), 'tinipigan-reminder-test-'));
  const workspace = createWorkspace(directory);
  const password = 'test-reminder-password';
  let delivered = 0;
  let supported = false;
  const scheduler = createReminderScheduler(workspace, () => {
    if (!supported) return false;
    delivered += 1;
    return true;
  });

  try {
    workspace.setup(password);
    const draft = { id: '', title: 'Test task', dueDate: null, completed: false, reminderAt: now + 1000 };
    assert.throws(() => workspace.saveTask({ ...draft, reminderAt: 'tomorrow' }), /valid reminder/);
    let task = workspace.saveTask(draft);
    scheduler.refresh();
    task = workspace.saveTask({ ...task, completed: true });
    scheduler.refresh();
    t.mock.timers.tick(1500);
    assert.equal(delivered, 0);
    assert.equal(workspace.nextTaskReminder(), undefined);

    task = workspace.saveTask({ ...task, completed: false, reminderAt: now + 3000 });
    scheduler.refresh();
    scheduler.stop();
    workspace.lock();
    t.mock.timers.tick(2000);
    assert.equal(delivered, 0);

    const reopened = createWorkspace(directory);
    reopened.unlock(password);
    try {
      assert.deepEqual(reopened.listTasks(), [task]);
      const resumed = createReminderScheduler(reopened, () => {
        if (!supported) return false;
        delivered += 1;
        return true;
      });
      try {
        resumed.refresh();
        assert.equal(delivered, 0);
        supported = true;
        t.mock.timers.tick(60_000);
        assert.equal(delivered, 1);

        task = reopened.saveTask({ ...task, title: 'Edited task' });
        resumed.refresh();
        assert.equal(delivered, 1);

        task = reopened.saveTask({ ...task, reminderAt: Date.now() + 2000 });
        resumed.refresh();
        t.mock.timers.tick(1000);
        assert.equal(delivered, 1);
        reopened.saveTask({ ...task, reminderAt: null });
        resumed.refresh();
        t.mock.timers.tick(2000);
        assert.equal(delivered, 1);
        assert.equal(reopened.nextTaskReminder(), undefined);
      } finally {
        resumed.stop();
      }
    } finally {
      reopened.lock();
    }
  } finally {
    scheduler.stop();
    workspace.lock();
    fs.rmSync(join(directory, 'tinipigan-desktop.db'), { force: true });
    fs.rmdirSync(directory);
  }
});
