import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';

import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
  type NotificationPermissionState,
} from '../notifications/permissions';

function goBackHome() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/(tabs)');
  }
}

export function useSettings() {
  const isFocused = useIsFocused();
  const {
    biometricAvailable,
    biometricEnabled,
    toggleBiometrics,
    lockNow,
  } = useAuth();

  const {
    preferences,
    palette,
    isDark,
    setThemeMode,
    setLargeText,
    setReduceMotion,
    setMaskNotifications,
  } = usePreferences();

  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermissionState>('undetermined');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshPermissions() {
    const current = await getNotificationPermissionStatus();
    setNotificationPermission(current);
  }

  useEffect(() => {
    if (!isFocused) return;
    refreshPermissions();

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refreshPermissions();
      }
    });

    return () => subscription.remove();
  }, [isFocused]);

  async function handleToggleBiometrics(nextValue: boolean) {
    setErrorMessage(null);
    setStatusMessage(null);

    const result = await toggleBiometrics(nextValue);
    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    setStatusMessage(
      nextValue ? 'Biometric unlock enabled.' : 'Biometric unlock turned off.'
    );
  }

  async function handleRequestNotifications() {
    setErrorMessage(null);
    const updated = await requestNotificationPermission();
    setNotificationPermission(updated);

    if (updated === 'denied') {
      setErrorMessage(
        'Notifications are blocked by Android. Tap "Open System Settings" to enable them.'
      );
    } else if (updated === 'granted') {
      setStatusMessage('Notification permission granted.');
    }
  }

  async function handleOpenSystemSettings() {
    await Linking.openSettings().catch(() => {
      setErrorMessage('Could not open Android system settings.');
    });
  }

  const permissionBadgeLabel =
    notificationPermission === 'granted'
      ? 'Granted'
      : notificationPermission === 'denied'
        ? 'Denied in OS'
        : 'Not requested';

  return {
    preferences,
    palette,
    isDark,
    biometricAvailable,
    biometricEnabled,
    notificationPermission,
    permissionBadgeLabel,
    statusMessage,
    errorMessage,
    setThemeMode,
    setLargeText,
    setReduceMotion,
    setMaskNotifications,
    handleToggleBiometrics,
    handleRequestNotifications,
    handleOpenSystemSettings,
    openBackupRestore: () => router.push('/settings/backup'),
    lockNow,
    goBackHome,
  };
}
