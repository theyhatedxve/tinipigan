import * as Notifications from 'expo-notifications';

import { getActiveDatabase } from '../database/connection';
import {
  reconcileMissedDoses,
  syncUpcomingDoseOccurrences,
} from '../medicine/doseRepository';
import { loadAppPreferences } from '../settings/settingsRepository';
import {
  getNotificationPermissionStatus,
  type NotificationPermissionState,
} from './permissions';
import { resolveReminderContent } from './reminderJobs';
import { scheduleLocalReminder } from './scheduler';
import { syncHomeWidgets } from '../widgets/widgetSync';

type PendingJobRow = {
  id: string;
  owner_type: string;
  owner_id: string;
  kind: string;
  fire_at: number;
  payload_ref: string | null;
  os_notification_id: string | null;
};

export type UnlockReconcileSummary = {
  permissionStatus: NotificationPermissionState;
  rescheduledCount: number;
};

// Rebuilds missing OS alarms after reboot/force-stop and reconciles due/missed medication doses.
export async function reconcileRemindersOnUnlock(): Promise<UnlockReconcileSummary> {
  const permissionStatus = await getNotificationPermissionStatus();

  await reconcileMissedDoses().catch(() => {});
  await syncUpcomingDoseOccurrences().catch(() => {});
  void syncHomeWidgets();

  const db = getActiveDatabase();
  if (!db || permissionStatus !== 'granted') {
    return { permissionStatus, rescheduledCount: 0 };
  }

  try {
    const [scheduledInOs, dbJobs, prefs] = await Promise.all([
      Notifications.getAllScheduledNotificationsAsync(),
      db.getAllAsync<PendingJobRow>(
        `SELECT id, owner_type, owner_id, kind, fire_at, payload_ref, os_notification_id
         FROM notification_jobs
         WHERE deleted_at IS NULL
           AND state IN ('pending', 'scheduled')
           AND fire_at > ?;`,
        Date.now()
      ),
      loadAppPreferences(),
    ]);

    const activeOsIds = new Set(scheduledInOs.map((item) => item.identifier));
    let rescheduledCount = 0;

    for (const job of dbJobs) {
      if (job.os_notification_id && activeOsIds.has(job.os_notification_id)) {
        continue;
      }

      const channel =
        job.owner_type === 'dose_occurrence' ||
        job.owner_type === 'refill_rule' ||
        job.owner_type === 'medication_schedule'
          ? 'medication'
          : job.owner_type === 'recurring_occurrence'
            ? 'bills'
            : 'reminders';

      let parsedContent: { title?: string; body?: string } | null = null;
      if (job.payload_ref) {
        try {
          parsedContent = JSON.parse(job.payload_ref) as { title?: string; body?: string };
        } catch {
          parsedContent = null;
        }
      }
      const content =
        parsedContent?.title && parsedContent?.body
          ? { title: parsedContent.title, body: parsedContent.body }
          : await resolveReminderContent(job.owner_type, job.owner_id, job.kind);

      const rescheduled = await scheduleLocalReminder({
        channel,
        fireAtMs: job.fire_at,
        jobId: job.id,
        title: content.title,
        body: content.body,
        maskContent: prefs.maskNotifications,
      });

      if (rescheduled.ok) {
        await db.runAsync(
          `UPDATE notification_jobs
           SET os_notification_id = ?, state = 'scheduled',
               generation = generation + 1, updated_at = ?
           WHERE id = ?;`,
          rescheduled.data,
          Date.now(),
          job.id
        );
        rescheduledCount += 1;
      }
    }

    return { permissionStatus, rescheduledCount };
  } catch {
    return { permissionStatus, rescheduledCount: 0 };
  }
}
