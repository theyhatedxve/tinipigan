const { queryRows } = require('./database.cjs');
const latestReminder = Date.UTC(9999, 11, 30, 23, 59, 59, 999);

function isReminderTime(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= latestReminder;
}

function createReminderTable(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS task_reminders (
    task_id TEXT PRIMARY KEY NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    remind_at INTEGER NOT NULL,
    delivered INTEGER NOT NULL DEFAULT 0 CHECK (delivered IN (0, 1))
  ) STRICT`);
}

function setTaskReminder(db, taskId, remindAt) {
  if (remindAt === null) {
    db.prepare('DELETE FROM task_reminders WHERE task_id = ?').run(taskId);
  } else {
    db.prepare(`INSERT INTO task_reminders (task_id, remind_at) VALUES (?, ?)
      ON CONFLICT(task_id) DO UPDATE SET remind_at = excluded.remind_at, delivered = 0
      WHERE task_reminders.remind_at <> excluded.remind_at`).run(taskId, remindAt);
  }
}

function nextReminder(db) {
  return db.prepare(`SELECT r.task_id AS taskId, r.remind_at AS remindAt
    FROM task_reminders r JOIN tasks t ON t.id = r.task_id
    WHERE r.delivered = 0 AND t.completed = 0 ORDER BY r.remind_at, r.task_id LIMIT 1`).get();
}

function markReminderDelivered(db, { taskId, remindAt }) {
  db.prepare('UPDATE task_reminders SET delivered = 1 WHERE task_id = ? AND remind_at = ?')
    .run(taskId, remindAt);
}

function reminderRows(db) {
  return queryRows(db, 'SELECT task_id, remind_at, delivered FROM task_reminders');
}

function insertReminderRows(db, rows) {
  const insert = db.prepare('INSERT INTO task_reminders (task_id, remind_at, delivered) VALUES (?, ?, ?)');
  for (const { task_id, remind_at, delivered } of rows) {
    if (typeof task_id !== 'string' || !isReminderTime(remind_at) || (delivered !== 0 && delivered !== 1)) {
      throw new Error('Invalid task reminder in backup.');
    }
    insert.run(task_id, remind_at, delivered);
  }
}

module.exports = {
  isReminderTime, createReminderTable, setTaskReminder, nextReminder,
  markReminderDelivered, reminderRows, insertReminderRows,
};
