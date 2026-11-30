import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const NOTIFICATION_CHANNELS = {
  reminders: 'tinipigan-reminders',
  medication: 'tinipigan-medication',
  bills: 'tinipigan-bills',
} as const;

export type NotificationChannelKey = keyof typeof NOTIFICATION_CHANNELS;

export async function ensureAndroidNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;

  const baseConfig = {
    importance: Notifications.AndroidImportance.HIGH,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
    vibrationPattern: [0, 200, 150, 200],
  };

  await Notifications.setNotificationChannelAsync(
    NOTIFICATION_CHANNELS.reminders,
    { ...baseConfig, name: 'Tasks & Calendar Reminders' }
  );

  await Notifications.setNotificationChannelAsync(
    NOTIFICATION_CHANNELS.medication,
    { ...baseConfig, name: 'Medication Reminders' }
  );

  await Notifications.setNotificationChannelAsync(
    NOTIFICATION_CHANNELS.bills,
    { ...baseConfig, name: 'Recurring Bill Reminders' }
  );
}
