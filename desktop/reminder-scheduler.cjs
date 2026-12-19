const CLOCK_CHECK_MS = 60_000;

function createReminderScheduler(workspace, showNotification) {
  let timer;

  function stop() {
    clearTimeout(timer);
    timer = undefined;
  }

  function refresh() {
    stop();
    if (workspace.status() !== 'unlocked') return;

    try {
      let reminder = workspace.nextTaskReminder();
      while (reminder && reminder.remindAt <= Date.now()) {
        if (!showNotification()) {
          timer = setTimeout(refresh, CLOCK_CHECK_MS);
          return;
        }
        workspace.markTaskReminderDelivered(reminder);
        reminder = workspace.nextTaskReminder();
      }
      if (reminder) {
        const delay = Math.max(0, reminder.remindAt - Date.now());
        timer = setTimeout(refresh, Math.min(delay, CLOCK_CHECK_MS));
      }
    } catch {
      console.warn('Tinipigan could not process a task reminder.');
      timer = setTimeout(refresh, CLOCK_CHECK_MS);
    }
  }

  return { refresh, stop };
}

module.exports = { createReminderScheduler };
