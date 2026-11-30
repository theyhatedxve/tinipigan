import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { createAppError, err, ok, type Result } from '../errors/app-error';
import {
  ensureAndroidNotificationChannels,
  NOTIFICATION_CHANNELS,
  type NotificationChannelKey,
} from './channels';
import { getNotificationPermissionStatus } from './permissions';

export type ScheduleReminderInput = {
  readonly channel: NotificationChannelKey;
  readonly fireAtMs: number;
  readonly jobId: string;
  readonly title?: string;
  readonly body?: string;
  readonly maskContent?: boolean;
};

const MASKED_TITLE = 'Tinipigan Reminder';
const MASKED_BODY = 'Open Tinipigan to view your reminder.';

export async function scheduleLocalReminder(
  input: ScheduleReminderInput
): Promise<Result<string>> {
  if (input.fireAtMs <= Date.now()) {
    return err(
      createAppError(
        'VALIDATION_ERROR',
        'Reminder time must be in the future.'
      )
    );
  }

  const permission = await getNotificationPermissionStatus();
  if (permission !== 'granted') {
    return err(
      createAppError(
        'PERMISSION_DENIED',
        'Notification permission is not granted.'
      )
    );
  }

  try {
    await ensureAndroidNotificationChannels();

    const shouldMask = input.maskContent ?? true;
    const channelId = NOTIFICATION_CHANNELS[input.channel];

    const osNotificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: shouldMask ? MASKED_TITLE : (input.title ?? MASKED_TITLE),
        body: shouldMask ? MASKED_BODY : (input.body ?? MASKED_BODY),
        data: { jobId: input.jobId },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(input.fireAtMs),
        ...(Platform.OS === 'android' ? { channelId } : {}),
      },
    });

    return ok(osNotificationId);
  } catch (cause) {
    return err(
      createAppError(
        'UNKNOWN_ERROR',
        'Could not schedule local reminder.',
        cause
      )
    );
  }
}

export async function cancelLocalReminder(
  osNotificationId: string
): Promise<Result<void>> {
  try {
    await Notifications.cancelScheduledNotificationAsync(osNotificationId);
    return ok(undefined);
  } catch (cause) {
    return err(
      createAppError(
        'UNKNOWN_ERROR',
        'Could not cancel scheduled reminder.',
        cause
      )
    );
  }
}
