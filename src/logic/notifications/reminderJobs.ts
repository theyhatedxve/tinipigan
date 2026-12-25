import { getActiveDatabase } from '../database/connection';
import { loadAppPreferences } from '../settings/settingsRepository';
import { createRecordId } from '../utils/id';
import { fail, ok, type ActionResult } from '../utils/result';
import { requestNotificationPermission } from './permissions';
import { cancelLocalReminder, scheduleLocalReminder } from './scheduler';

export type ReminderOwnerType =
  | 'task'
  | 'calendar_event'
  | 'dose_occurrence'
  | 'refill_rule';

type ActiveJobRow = {
  id: string;
  os_notification_id: string | null;
};

export type ReconcileReminderInput = {
  ownerType: ReminderOwnerType;
  ownerId: string;
  kind: string;
  fireAtMs: number | null;
  timezone: string;
  enabled: boolean;
  channel?: 'reminders' | 'medication' | 'bills';
  title?: string;
  body?: string;
};

export type ResolvedReminderContent = { title: string; body: string };

// Resolves a human-readable reminder title and body from the local encrypted database.
export async function resolveReminderContent(
  ownerType: string,
  ownerId: string,
  kind: string
): Promise<ResolvedReminderContent> {
  const db = getActiveDatabase();
  if (!db) return { title: 'Tinipigan Reminder', body: 'Open Tinipigan to view your reminder.' };

  try {
    if (ownerType === 'task') {
      const row = await db.getFirstAsync<{ title: string; priority: string }>(
        'SELECT title, priority FROM tasks WHERE id = ? LIMIT 1;',
        ownerId
      );
      if (row?.title) {
        return {
          title: row.priority === 'high' ? 'High priority task' : 'Task reminder',
          body: row.title,
        };
      }
    } else if (ownerType === 'calendar_event') {
      const row = await db.getFirstAsync<{ title: string; location: string | null }>(
        'SELECT title, location FROM calendar_events WHERE id = ? LIMIT 1;',
        ownerId
      );
      if (row?.title) {
        return {
          title: 'Upcoming event',
          body: row.location ? `${row.title} · ${row.location}` : row.title,
        };
      }
    } else if (ownerType === 'dose_occurrence') {
      const row = await db.getFirstAsync<{ name: string; strength: string | null; dose: string | null }>(
        `SELECT m.display_name AS name, m.strength AS strength, s.dose_label AS dose
         FROM dose_occurrences d
         JOIN medications m ON m.id = d.medication_id
         LEFT JOIN medication_schedules s ON s.id = d.schedule_id
         WHERE d.id = ? LIMIT 1;`,
        ownerId
      );
      if (row?.name) {
        const detail = [row.name, row.strength, row.dose].filter(Boolean).join(' · ');
        return {
          title: kind === 'dose_snooze' ? 'Snoozed medicine' : 'Time for your medicine',
          body: `Take ${detail}`,
        };
      }
    } else if (ownerType === 'refill_rule') {
      const row = await db.getFirstAsync<{ name: string; stock: number }>(
        `SELECT m.display_name AS name, m.stock_units AS stock
         FROM refill_rules r
         JOIN medications m ON m.id = r.medication_id
         WHERE r.id = ? LIMIT 1;`,
        ownerId
      );
      if (row?.name) {
        return {
          title: 'Medicine refill alert',
          body: `${row.name} is running low (${row.stock} left).`,
        };
      }
    }
  } catch {
    // Fall back to generic text if query fails.
  }
  return { title: 'Tinipigan Reminder', body: 'Open Tinipigan to view your reminder.' };
}

export type ReconcileReminderOutput = {
  scheduled: boolean;
  warning?: string;
};

export async function hasActiveOwnerReminder(
  ownerType: ReminderOwnerType,
  ownerId: string
): Promise<boolean> {
  const db = getActiveDatabase();
  if (!db) return false;

  try {
    const row = await db.getFirstAsync<{ id: string }>(
      `SELECT id FROM notification_jobs
       WHERE owner_type = ? AND owner_id = ?
         AND deleted_at IS NULL
         AND state IN ('pending', 'scheduled')
       LIMIT 1;`,
      ownerType,
      ownerId
    );
    return Boolean(row);
  } catch {
    return false;
  }
}

export async function cancelOwnerReminders(
  ownerType: ReminderOwnerType,
  ownerId: string
): Promise<ActionResult<void>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  try {
    const activeJobs = await db.getAllAsync<ActiveJobRow>(
      `SELECT id, os_notification_id FROM notification_jobs
       WHERE owner_type = ? AND owner_id = ?
         AND deleted_at IS NULL
         AND state IN ('pending', 'scheduled');`,
      ownerType,
      ownerId
    );

    for (const job of activeJobs) {
      if (job.os_notification_id) {
        await cancelLocalReminder(job.os_notification_id);
      }
    }

    if (activeJobs.length > 0) {
      await db.runAsync(
        `UPDATE notification_jobs
         SET state = 'cancelled', updated_at = ?
         WHERE owner_type = ? AND owner_id = ?
           AND deleted_at IS NULL
           AND state IN ('pending', 'scheduled');`,
        Date.now(),
        ownerType,
        ownerId
      );
    }

    return ok();
  } catch {
    return fail('Could not cancel previous reminders.');
  }
}

// Cancel any old OS reminder first so saving never creates duplicate alarms.
export async function reconcileOwnerReminder(
  input: ReconcileReminderInput
): Promise<ActionResult<ReconcileReminderOutput>> {
  const db = getActiveDatabase();
  if (!db) return fail('Database is locked.');

  const cancelResult = await cancelOwnerReminders(
    input.ownerType,
    input.ownerId
  );
  if (!cancelResult.ok) return cancelResult;

  if (!input.enabled || input.fireAtMs === null) {
    return ok({ scheduled: false });
  }

  if (input.fireAtMs <= Date.now()) {
    return ok({
      scheduled: false,
      warning: 'Due time is in the past, so no reminder was scheduled.',
    });
  }

  const jobId = createRecordId();
  const now = Date.now();

  try {
    const resolved =
      input.title && input.body
        ? { title: input.title, body: input.body }
        : await resolveReminderContent(input.ownerType, input.ownerId, input.kind);
    const payloadRef = JSON.stringify(resolved);

    await db.runAsync(
      `INSERT INTO notification_jobs (
         id, created_at, updated_at, deleted_at,
         owner_type, owner_id, kind, fire_at, timezone,
         payload_ref, os_notification_id, state, generation
       ) VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, NULL, 'pending', 1);`,
      jobId,
      now,
      now,
      input.ownerType,
      input.ownerId,
      input.kind,
      input.fireAtMs,
      input.timezone,
      payloadRef
    );

    const prefs = await loadAppPreferences();
    await requestNotificationPermission();
    const scheduleResult = await scheduleLocalReminder({
      channel: input.channel ?? 'reminders',
      fireAtMs: input.fireAtMs,
      jobId,
      title: resolved.title,
      body: resolved.body,
      maskContent: prefs.maskNotifications,
    });

    if (!scheduleResult.ok) {
      return ok({
        scheduled: false,
        warning: scheduleResult.error,
      });
    }

    await db.runAsync(
      `UPDATE notification_jobs
       SET os_notification_id = ?, state = 'scheduled', updated_at = ?
       WHERE id = ?;`,
      scheduleResult.data,
      Date.now(),
      jobId
    );

    return ok({ scheduled: true });
  } catch {
    return fail('Could not save reminder job.');
  }
}
