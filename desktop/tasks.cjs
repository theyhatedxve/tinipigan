const { randomUUID } = require('node:crypto');
const { queryRows } = require('./database.cjs');
const { isReminderTime, setTaskReminder } = require('./task-reminders.cjs');

const TASK_ID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

function createTasksTable(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    due_date TEXT,
    completed INTEGER NOT NULL CHECK (completed IN (0, 1)),
    updated_at INTEGER NOT NULL
  ) STRICT`);
}

function isDueDate(value) {
  if (value === null) return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isTaskTitle(value) {
  return typeof value === 'string' && value.length <= 300 && Boolean(value.trim());
}

function readTasks(db) {
  return db.prepare(`SELECT t.id, t.title, t.due_date AS dueDate, t.completed, r.remind_at AS reminderAt
    FROM tasks t LEFT JOIN task_reminders r ON r.task_id = t.id ORDER BY t.updated_at DESC, t.id`)
    .all().map((row) => ({ ...row, completed: row.completed === 1 }));
}

function writeTask(db, task) {
  if (!task || typeof task.id !== 'string' || (task.id !== '' && !TASK_ID.test(task.id)) ||
      !isTaskTitle(task.title) || !isDueDate(task.dueDate) || typeof task.completed !== 'boolean') {
    throw new Error('Enter a task title and a valid due date.');
  }
  if (task.reminderAt != null && !isReminderTime(task.reminderAt)) {
    throw new Error('Enter a valid reminder date and time.');
  }

  const title = task.title.trim();
  const completed = Number(task.completed);
  const now = Date.now();
  const id = task.id || randomUUID();
  return db.transaction(() => {
    if (task.id) {
      const result = db.prepare('UPDATE tasks SET title = ?, due_date = ?, completed = ?, updated_at = ? WHERE id = ?')
        .run(title, task.dueDate, completed, now, id);
      if (result.changes !== 1) throw new Error('The task no longer exists.');
    } else {
      db.prepare('INSERT INTO tasks VALUES (?, ?, ?, ?, ?)').run(id, title, task.dueDate, completed, now);
    }
    if (task.reminderAt !== undefined) setTaskReminder(db, id, task.reminderAt);
    const reminder = db.prepare('SELECT remind_at FROM task_reminders WHERE task_id = ?').get(id);
    return { id, title, dueDate: task.dueDate, completed: task.completed, reminderAt: reminder?.remind_at ?? null };
  })();
}

function taskRows(db) {
  return queryRows(db, 'SELECT id, title, due_date, completed, updated_at FROM tasks');
}

function insertTaskRows(db, rows) {
  const insert = db.prepare('INSERT INTO tasks VALUES (?, ?, ?, ?, ?)');
  let count = 0;
  for (const { id, title, due_date, completed, updated_at } of rows) {
    if (typeof id !== 'string' || !TASK_ID.test(id) || !isTaskTitle(title) || !isDueDate(due_date) ||
        (completed !== 0 && completed !== 1) || !Number.isSafeInteger(updated_at) || updated_at < 0) {
      throw new Error('Invalid task in backup.');
    }
    insert.run(id, title, due_date, completed, updated_at);
    count += 1;
  }
  return count;
}

module.exports = { createTasksTable, readTasks, writeTask, taskRows, insertTaskRows };
