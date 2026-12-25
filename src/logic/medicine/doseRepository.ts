import { runSessionWrite } from '../auth/authService';
import { getActiveDatabase } from '../database/connection';
import {
  cancelOwnerReminders,
  hasActiveOwnerReminder,
  reconcileOwnerReminder,
} from '../notifications/reminderJobs';
import { createRecordId } from '../utils/id';
import { fail, ok, type ActionResult } from '../utils/result';
import {
  expandScheduleOccurrences,
  isDoseOverdueMissed,
  type DoseOccurrenceStatus,
} from './medicineRules';

export type DoseOccurrenceView = {
  id: string;
  scheduleId: string;
  medicationId: string;
  medicationName: string;
  doseLabel: string;
  doseUnits: number;
  scheduledAt: number;
  status: DoseOccurrenceStatus;
  resolvedAt: number | null;
  snoozeUntil: number | null;
};

export function formatClockTime(timestampMs: number): string {
  const date = new Date(timestampMs);
  return `${String(date.getHours()).padStart(2, '0')}:${String(
    date.getMinutes()
  ).padStart(2, '0')}`;
}

export async function syncUpcomingDoseOccurrences(
  nowMs = Date.now()
): Promise<ActionResult<{ createdCount: number; warning?: string }>> {
  const startOfToday = new Date(nowMs);
  startOfToday.setHours(0, 0, 0, 0);
  const windowStartMs = startOfToday.getTime();
  const windowEndMs = windowStartMs + 2 * 24 * 60 * 60 * 1000 - 1;

  const syncResult = await runSessionWrite<{
    createdCount: number;
    upcomingToSchedule: {
      occurrenceId: string;
      fireAtMs: number;
      timezone: string;
    }[];
  }>(async (db) => {
    const schedules = await db.getAllAsync<{
      id: string;
      scheduleRule: string;
      startDate: string;
      endDate: string | null;
      timezone: string;
      reminderLeadMinutes: number;
    }>(`
      SELECT s.id, s.schedule_rule AS scheduleRule, s.start_date AS startDate,
             s.end_date AS endDate, s.timezone,
             s.reminder_lead_minutes AS reminderLeadMinutes
      FROM medication_schedules s
      JOIN medications m ON m.id = s.medication_id
      WHERE s.is_active = 1
        AND s.deleted_at IS NULL
        AND m.is_active = 1
        AND m.deleted_at IS NULL;
    `);

    let createdCount = 0;

    for (const sched of schedules) {
      const expanded = expandScheduleOccurrences({
        scheduleRule: sched.scheduleRule,
        startDate: sched.startDate,
        endDate: sched.endDate,
        windowStartMs,
        windowEndMs,
      });
      if (!expanded.ok) continue;

      for (const scheduledAt of expanded.data) {
        const now = Date.now();
        const insert = await db.runAsync(
          `INSERT OR IGNORE INTO dose_occurrences (
             id, created_at, updated_at, schedule_id, scheduled_at, status, resolved_at
           ) VALUES (?, ?, ?, ?, ?, 'scheduled', NULL);`,
          createRecordId(),
          now,
          now,
          sched.id,
          scheduledAt
        );
        if (insert.changes === 1) {
          createdCount += 1;
        }
      }
    }

    const futureScheduled = await db.getAllAsync<{
      occurrenceId: string;
      scheduledAt: number;
      timezone: string;
      reminderLeadMinutes: number;
    }>(
      `SELECT o.id AS occurrenceId, o.scheduled_at AS scheduledAt,
              s.timezone, s.reminder_lead_minutes AS reminderLeadMinutes
       FROM dose_occurrences o
       JOIN medication_schedules s ON s.id = o.schedule_id
       WHERE o.status = 'scheduled'
         AND o.deleted_at IS NULL
         AND o.scheduled_at > ?
         AND o.scheduled_at <= ?;`,
      nowMs,
      windowEndMs
    );

    const upcomingToSchedule = futureScheduled.map((row) => ({
      occurrenceId: row.occurrenceId,
      fireAtMs: row.scheduledAt - row.reminderLeadMinutes * 60_000,
      timezone: row.timezone,
    }));

    return ok({ createdCount, upcomingToSchedule });
  });

  if (!syncResult.ok) return syncResult;

  let warning: string | undefined;
  for (const item of syncResult.data.upcomingToSchedule) {
    if (item.fireAtMs <= Date.now()) continue;
    const alreadyScheduled = await hasActiveOwnerReminder(
      'dose_occurrence',
      item.occurrenceId
    );
    if (alreadyScheduled) continue;

    const scheduled = await reconcileOwnerReminder({
      ownerType: 'dose_occurrence',
      ownerId: item.occurrenceId,
      kind: 'dose_due',
      fireAtMs: item.fireAtMs,
      timezone: item.timezone,
      enabled: true,
      channel: 'medication',
    });
    if (scheduled.ok && scheduled.data.warning && !warning) {
      warning = scheduled.data.warning;
    }
  }

  return ok({ createdCount: syncResult.data.createdCount, warning });
}

// Marks unresolved doses past the grace window as 'missed' without ever auto-marking taken.
export async function reconcileMissedDoses(
  nowMs = Date.now()
): Promise<ActionResult<number>> {
  const result = await runSessionWrite<string[]>(async (db) => {
    const candidates = await db.getAllAsync<{
      id: string;
      scheduledAt: number;
      snoozeUntil: number | null;
    }>(
      `SELECT o.id, o.scheduled_at AS scheduledAt,
              (SELECT e.snooze_until FROM dose_events e
               WHERE e.occurrence_id = o.id AND e.action = 'snoozed'
               ORDER BY e.acted_at DESC LIMIT 1) AS snoozeUntil
       FROM dose_occurrences o
       WHERE o.status = 'scheduled'
         AND o.deleted_at IS NULL
         AND o.scheduled_at < ?;`,
      nowMs
    );

    const missedIds: string[] = [];
    for (const row of candidates) {
      if (!isDoseOverdueMissed(row.scheduledAt, row.snoozeUntil, nowMs)) {
        continue;
      }
      const updated = await db.runAsync(
        `UPDATE dose_occurrences
         SET status = 'missed', resolved_at = ?, updated_at = ?
         WHERE id = ? AND status = 'scheduled';`,
        nowMs,
        nowMs,
        row.id
      );
      if (updated.changes === 1) {
        missedIds.push(row.id);
      }
    }
    return ok(missedIds);
  });

  if (!result.ok) return result;

  for (const id of result.data) {
    await cancelOwnerReminders('dose_occurrence', id);
  }
  return ok(result.data.length);
}

export type DoseHistoryFilter = 'all' | DoseOccurrenceStatus;

export type DoseHistoryEntry = {
  id: string;
  medicationName: string;
  doseLabel: string;
  scheduledAt: number;
  status: DoseOccurrenceStatus;
  resolvedAt: number | null;
};

export async function listDoseHistory(
  statusFilter: DoseHistoryFilter = 'all',
  limit = 80
): Promise<ActionResult<DoseHistoryEntry[]>> {
  const db = getActiveDatabase();
  if (!db) return fail('Unlock Tinipigan first.');

  const statusParam = statusFilter === 'all' ? null : statusFilter;

  try {
    const rows = await db.getAllAsync<DoseHistoryEntry>(
      `SELECT o.id, m.display_name AS medicationName,
              s.dose_label AS doseLabel, o.scheduled_at AS scheduledAt,
              o.status, o.resolved_at AS resolvedAt
       FROM dose_occurrences o
       JOIN medication_schedules s ON s.id = o.schedule_id
       JOIN medications m ON m.id = s.medication_id
       WHERE o.deleted_at IS NULL
         AND (? IS NULL OR o.status = ?)
       ORDER BY o.scheduled_at DESC, o.id DESC
       LIMIT ?;`,
      statusParam,
      statusParam,
      limit
    );
    return ok(rows);
  } catch {
    return fail('Could not load dose history.');
  }
}

export async function correctMissedDoseToTaken(
  occurrenceId: string
): Promise<ActionResult<string>> {
  const now = Date.now();
  return runSessionWrite(async (db) => {
    const occ = await db.getFirstAsync<{
      id: string;
      status: DoseOccurrenceStatus;
      medicationId: string;
      doseUnits: number;
    }>(
      `SELECT o.id, o.status, s.medication_id AS medicationId, s.dose_units AS doseUnits
       FROM dose_occurrences o
       JOIN medication_schedules s ON s.id = o.schedule_id
       WHERE o.id = ? AND o.deleted_at IS NULL;`,
      occurrenceId
    );
    if (!occ) return fail('Dose occurrence not found.');
    if (occ.status === 'taken') return ok(occ.id);
    if (occ.status !== 'missed') {
      return fail('Only missed doses can be corrected to taken.');
    }

    const eventId = createRecordId();
    const insertedEvent = await db.runAsync(
      `INSERT OR IGNORE INTO dose_events (
         id, occurrence_id, action, acted_at, snooze_until, notes, idempotency_key
       ) VALUES (?, ?, 'corrected', ?, NULL, 'Marked taken after missed window', ?);`,
      eventId,
      occ.id,
      now,
      `dose:${occ.id}:corrected:taken`
    );

    await db.runAsync(
      `UPDATE dose_occurrences
       SET status = 'taken', resolved_at = ?, updated_at = ?
       WHERE id = ? AND status = 'missed';`,
      now,
      now,
      occ.id
    );

    if (insertedEvent.changes === 1) {
      await db.runAsync(
        `INSERT OR IGNORE INTO medication_stock_movements (
           id, medication_id, change_units, movement_type,
           dose_event_id, occurred_at, note
         ) VALUES (?, ?, ?, 'consumed', ?, ?, 'Taken dose (late)');`,
        createRecordId(),
        occ.medicationId,
        -occ.doseUnits,
        eventId,
        now
      );
    }

    return ok(occ.id);
  });
}

export async function listTodayDoseOccurrences(
  nowMs = Date.now()
): Promise<ActionResult<DoseOccurrenceView[]>> {
  const db = getActiveDatabase();
  if (!db) return fail('Unlock Tinipigan first.');

  const startOfToday = new Date(nowMs);
  startOfToday.setHours(0, 0, 0, 0);
  const startMs = startOfToday.getTime();
  const endMs = startMs + 24 * 60 * 60 * 1000 - 1;

  try {
    const rows = await db.getAllAsync<DoseOccurrenceView>(
      `SELECT o.id, o.schedule_id AS scheduleId,
              m.id AS medicationId, m.display_name AS medicationName,
              s.dose_label AS doseLabel, s.dose_units AS doseUnits,
              o.scheduled_at AS scheduledAt, o.status, o.resolved_at AS resolvedAt,
              (SELECT e.snooze_until FROM dose_events e
               WHERE e.occurrence_id = o.id AND e.action = 'snoozed'
               ORDER BY e.acted_at DESC LIMIT 1) AS snoozeUntil
       FROM dose_occurrences o
       JOIN medication_schedules s ON s.id = o.schedule_id
       JOIN medications m ON m.id = s.medication_id
       WHERE o.deleted_at IS NULL
         AND o.scheduled_at >= ?
         AND o.scheduled_at <= ?
       ORDER BY o.scheduled_at ASC, m.display_name COLLATE NOCASE;`,
      startMs,
      endMs
    );
    return ok(rows);
  } catch {
    return fail('Could not load today’s doses.');
  }
}

export async function recordDoseAction(input: {
  occurrenceId: string;
  action: 'taken' | 'skipped' | 'snoozed';
  snoozeMinutes?: number;
  notes?: string;
  actedAtMs?: number;
}): Promise<ActionResult<{ occurrenceId: string; warning?: string }>> {
  const now = input.actedAtMs ?? Date.now();
  const snoozeMinutes = input.snoozeMinutes ?? 15;
  const notes = input.notes?.trim() || null;

  if (
    input.action === 'snoozed' &&
    (!Number.isSafeInteger(snoozeMinutes) || snoozeMinutes < 1 || snoozeMinutes > 240)
  ) {
    return fail('Snooze duration must be between 1 and 240 minutes.');
  }

  const writeResult = await runSessionWrite<{
    occurrenceId: string;
    timezone: string;
    snoozeUntil: number | null;
  }>(async (db) => {
    const occ = await db.getFirstAsync<{
      id: string;
      status: DoseOccurrenceStatus;
      timezone: string;
      medicationId: string;
      doseUnits: number;
    }>(
      `SELECT o.id, o.status, s.timezone,
              s.medication_id AS medicationId, s.dose_units AS doseUnits
       FROM dose_occurrences o
       JOIN medication_schedules s ON s.id = o.schedule_id
       WHERE o.id = ? AND o.deleted_at IS NULL;`,
      input.occurrenceId
    );

    if (!occ) return fail('Dose occurrence not found.');

    if (input.action === 'taken' || input.action === 'skipped') {
      if (occ.status === input.action) {
        return ok({
          occurrenceId: occ.id,
          timezone: occ.timezone,
          snoozeUntil: null,
        });
      }
      if (occ.status !== 'scheduled') {
        return fail(`This dose is already marked ${occ.status}.`);
      }

      const eventId = createRecordId();
      const idempotencyKey = `dose:${occ.id}:${input.action}`;
      const insertedEvent = await db.runAsync(
        `INSERT OR IGNORE INTO dose_events (
           id, occurrence_id, action, acted_at, snooze_until, notes, idempotency_key
         ) VALUES (?, ?, ?, ?, NULL, ?, ?);`,
        eventId,
        occ.id,
        input.action,
        now,
        notes,
        idempotencyKey
      );

      await db.runAsync(
        `UPDATE dose_occurrences
         SET status = ?, resolved_at = ?, updated_at = ?
         WHERE id = ? AND status = 'scheduled';`,
        input.action,
        now,
        now,
        occ.id
      );

      // Atomic stock decrement ONLY on newly confirmed Taken event (never on Skipped/Snoozed).
      if (input.action === 'taken' && insertedEvent.changes === 1) {
        await db.runAsync(
          `INSERT OR IGNORE INTO medication_stock_movements (
             id, medication_id, change_units, movement_type,
             dose_event_id, occurred_at, note
           ) VALUES (?, ?, ?, 'consumed', ?, ?, 'Taken dose');`,
          createRecordId(),
          occ.medicationId,
          -occ.doseUnits,
          eventId,
          now
        );
      }

      return ok({
        occurrenceId: occ.id,
        timezone: occ.timezone,
        snoozeUntil: null,
      });
    }

    if (occ.status !== 'scheduled') {
      return fail('Only scheduled doses can be snoozed.');
    }

    const snoozeUntil = now + snoozeMinutes * 60_000;
    await db.runAsync(
      `INSERT INTO dose_events (
         id, occurrence_id, action, acted_at, snooze_until, notes, idempotency_key
       ) VALUES (?, ?, 'snoozed', ?, ?, ?, ?);`,
      createRecordId(),
      occ.id,
      now,
      snoozeUntil,
      notes,
      `dose:${occ.id}:snooze:${snoozeUntil}`
    );

    return ok({
      occurrenceId: occ.id,
      timezone: occ.timezone,
      snoozeUntil,
    });
  });

  if (!writeResult.ok) return writeResult;

  if (input.action === 'taken' || input.action === 'skipped') {
    await cancelOwnerReminders('dose_occurrence', input.occurrenceId);
    return ok({ occurrenceId: input.occurrenceId });
  }

  const reminder = await reconcileOwnerReminder({
    ownerType: 'dose_occurrence',
    ownerId: input.occurrenceId,
    kind: 'dose_snooze',
    fireAtMs: writeResult.data.snoozeUntil,
    timezone: writeResult.data.timezone,
    enabled: true,
    channel: 'medication',
  });

  return ok({
    occurrenceId: input.occurrenceId,
    warning: reminder.ok ? reminder.data.warning : reminder.error,
  });
}
