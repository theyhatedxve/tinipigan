import { useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import { useSettings } from '../logic/settings/useSettings';
import { getSettingsStyles } from '../styles/settings.styles';

export function SettingsScreen() {
  const { isDark } = usePreferences();
  const {
    preferences,
    palette,
    biometricAvailable,
    biometricEnabled,
    notificationPermission,
    permissionBadgeLabel,
    statusMessage,
    errorMessage,
    integrityReport,
    runningDiagnostics,
    setThemeMode,
    setLargeText,
    setReduceMotion,
    setMaskNotifications,
    handleToggleBiometrics,
    handleRequestNotifications,
    handleOpenSystemSettings,
    handleRunIntegrityCheck,
    handleReconcileReminders,
    handleResetApp,
    openBackupRestore,
    lockNow,
    goBackHome,
  } = useSettings();

  const styles = getSettingsStyles(palette, preferences.largeText, isDark);

  const [showAutoLock, setShowAutoLock] = useState(false);
  const [showAppearance, setShowAppearance] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
          onPress={goBackHome}
          style={styles.backIconButton}
        >
          <AppIcon name="arrow-left" color={palette.primary} size={20} />
        </Pressable>

        <Text accessibilityRole="header" style={styles.headerTitle}>
          Settings
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {statusMessage ? (
          <View style={styles.infoBanner} accessibilityLiveRegion="polite">
            <Text style={styles.infoBannerText}>{statusMessage}</Text>
          </View>
        ) : null}

        {errorMessage ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        <View style={styles.sectionBlock}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Privacy &amp; security
          </Text>

          <View style={styles.menuCard}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Lock Tinipigan now"
              onPress={lockNow}
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.menuRowPressed,
              ]}
            >
              <View style={styles.menuIconTile}>
                <AppIcon name="lock" color={palette.primary} size={20} />
              </View>
              <View style={styles.menuTextWrap}>
                <Text style={styles.menuTitle}>Lock Tinipigan</Text>
                <Text style={styles.menuSubtitle}>
                  Hide your records until you unlock
                </Text>
              </View>
              <AppIcon name="chevron-right" color={palette.muted} size={18} />
            </Pressable>
          </View>

          <View style={styles.menuCard}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowAutoLock((open) => !open)}
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.menuRowPressed,
              ]}
            >
              <View style={styles.menuIconTile}>
                <AppIcon name="lock" color={palette.primary} size={20} />
              </View>
              <View style={styles.menuTextWrap}>
                <Text style={styles.menuTitle}>Auto-lock</Text>
                <Text style={styles.menuSubtitle}>
                  After 60 seconds in the background
                </Text>
              </View>
              <AppIcon
                name={showAutoLock ? 'chevron-down' : 'chevron-right'}
                color={palette.muted}
                size={18}
              />
            </Pressable>

            {showAutoLock ? (
              <View style={styles.expandedBody}>
                <View style={[styles.settingRow, styles.firstSettingRow]}>
                  <View style={styles.settingTextWrap}>
                    <Text style={styles.settingTitle}>Background auto-lock</Text>
                    <Text style={styles.settingHint}>
                      Locks after 60s in background and masks recents previews.
                    </Text>
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>60s Active</Text>
                  </View>
                </View>

                {biometricAvailable ? (
                  <View style={styles.settingRow}>
                    <View style={styles.settingTextWrap}>
                      <Text style={styles.settingTitle}>Biometric unlock</Text>
                      <Text style={styles.settingHint}>
                        Optional quick unlock alongside master password.
                      </Text>
                    </View>
                    <Switch
                      accessibilityLabel="Enable biometric unlock"
                      onValueChange={handleToggleBiometrics}
                      trackColor={{
                        false: palette.border,
                        true: palette.primary,
                      }}
                      value={biometricEnabled}
                    />
                  </View>
                ) : null}

                <View style={styles.settingRow}>
                  <View style={styles.settingTextWrap}>
                    <Text style={styles.settingTitle}>Mask reminder text</Text>
                    <Text style={styles.settingHint}>
                      Hides private task and calendar titles on the lock screen.
                    </Text>
                  </View>
                  <Switch
                    accessibilityLabel="Mask reminder notification text"
                    onValueChange={setMaskNotifications}
                    trackColor={{
                      false: palette.border,
                      true: palette.primary,
                    }}
                    value={preferences.maskNotifications}
                  />
                </View>

                <View style={styles.settingRow}>
                  <View style={styles.settingTextWrap}>
                    <Text style={styles.settingTitle}>Local notifications</Text>
                    <Text style={styles.settingHint}>
                      Offline reminders on this device.
                    </Text>
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{permissionBadgeLabel}</Text>
                  </View>
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={
                    notificationPermission === 'granted' ||
                    notificationPermission === 'denied'
                      ? handleOpenSystemSettings
                      : handleRequestNotifications
                  }
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    pressed && styles.actionButtonPressed,
                  ]}
                >
                  <Text style={styles.secondaryButtonLabel}>
                    {notificationPermission === 'granted'
                      ? 'Manage in Android Settings'
                      : notificationPermission === 'denied'
                        ? 'Open System Settings'
                        : 'Allow Notifications'}
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            Preferences
          </Text>

          <View style={styles.menuCard}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowAppearance((open) => !open)}
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.menuRowPressed,
              ]}
            >
              <View style={styles.menuIconTile}>
                <AppIcon name="settings" color={palette.primary} size={20} />
              </View>
              <View style={styles.menuTextWrap}>
                <Text style={styles.menuTitle}>Appearance</Text>
                <Text style={styles.menuSubtitle}>Light and dark themes</Text>
              </View>
              <AppIcon
                name={showAppearance ? 'chevron-down' : 'chevron-right'}
                color={palette.muted}
                size={18}
              />
            </Pressable>

            {showAppearance ? (
              <View style={styles.expandedBody}>
                <View style={styles.themeRow}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: preferences.themeMode === 'light',
                    }}
                    onPress={() => setThemeMode('light')}
                    style={[
                      styles.themeOption,
                      preferences.themeMode === 'light' &&
                        styles.themeOptionActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.themeOptionLabel,
                        preferences.themeMode === 'light' &&
                          styles.themeOptionLabelActive,
                      ]}
                    >
                      Purple Light
                    </Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: preferences.themeMode === 'dark',
                    }}
                    onPress={() => setThemeMode('dark')}
                    style={[
                      styles.themeOption,
                      preferences.themeMode === 'dark' &&
                        styles.themeOptionActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.themeOptionLabel,
                        preferences.themeMode === 'dark' &&
                          styles.themeOptionLabelActive,
                      ]}
                    >
                      Purple Dark
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.settingRow}>
                  <View style={styles.settingTextWrap}>
                    <Text style={styles.settingTitle}>Larger text</Text>
                    <Text style={styles.settingHint}>
                      Scales interface labels up for easier reading.
                    </Text>
                  </View>
                  <Switch
                    accessibilityLabel="Larger text"
                    onValueChange={setLargeText}
                    trackColor={{
                      false: palette.border,
                      true: palette.primary,
                    }}
                    value={preferences.largeText}
                  />
                </View>

                <View style={styles.settingRow}>
                  <View style={styles.settingTextWrap}>
                    <Text style={styles.settingTitle}>Reduce motion</Text>
                    <Text style={styles.settingHint}>
                      Minimizes non-essential visual motion.
                    </Text>
                  </View>
                  <Switch
                    accessibilityLabel="Reduce motion"
                    onValueChange={setReduceMotion}
                    trackColor={{
                      false: palette.border,
                      true: palette.primary,
                    }}
                    value={preferences.reduceMotion}
                  />
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.menuCard}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open Encrypted Backup and Restore"
              onPress={openBackupRestore}
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.menuRowPressed,
              ]}
            >
              <View style={styles.menuIconTile}>
                <AppIcon name="folders" color={palette.primary} size={20} />
              </View>
              <View style={styles.menuTextWrap}>
                <Text style={styles.menuTitle}>Backups</Text>
                <Text style={styles.menuSubtitle}>
                  Encrypted export and restore
                </Text>
              </View>
              <AppIcon name="chevron-right" color={palette.muted} size={18} />
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text accessibilityRole="header" style={styles.sectionHeading}>
            System
          </Text>

          <View style={styles.menuCard}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowDiagnostics((open) => !open)}
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.menuRowPressed,
              ]}
            >
              <View style={styles.menuIconTile}>
                <AppIcon name="vault" color={palette.primary} size={20} />
              </View>
              <View style={styles.menuTextWrap}>
                <Text style={styles.menuTitle}>Diagnostics &amp; integrity</Text>
                <Text style={styles.menuSubtitle}>
                  Verify local database and reminders
                </Text>
              </View>
              <AppIcon
                name={showDiagnostics ? 'chevron-down' : 'chevron-right'}
                color={palette.muted}
                size={18}
              />
            </Pressable>

            {showDiagnostics ? (
              <View style={styles.expandedBody}>
                <Pressable
                  accessibilityRole="button"
                  disabled={runningDiagnostics}
                  onPress={() => {
                    void handleRunIntegrityCheck();
                  }}
                  style={({ pressed }) => [
                    styles.actionButton,
                    pressed && styles.actionButtonPressed,
                  ]}
                >
                  <Text style={styles.actionButtonLabel}>
                    {runningDiagnostics ? 'Checking…' : 'Run Integrity Check'}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  disabled={runningDiagnostics}
                  onPress={() => {
                    void handleReconcileReminders();
                  }}
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    pressed && styles.actionButtonPressed,
                  ]}
                >
                  <Text style={styles.secondaryButtonLabel}>
                    Reconcile Local Reminders
                  </Text>
                </Pressable>

                {integrityReport ? (
                  <View>
                    {integrityReport.checks.map((item) => (
                      <View key={item.name} style={styles.settingRow}>
                        <View style={styles.settingTextWrap}>
                          <Text style={styles.settingTitle}>{item.name}</Text>
                          <Text style={styles.settingHint}>{item.detail}</Text>
                        </View>
                        <View style={styles.badge}>
                          <Text style={styles.badgeText}>
                            {item.passed ? 'PASS' : 'FAIL'}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>

          <View style={styles.menuCard}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Reset Tinipigan to start"
              disabled={runningDiagnostics}
              onPress={() => {
                Alert.alert(
                  'Reset Tinipigan?',
                  'This permanently erases your master password and all local notes, tasks, finance, medicine, and vault records on this device, then returns you to password setup.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Reset Everything',
                      style: 'destructive',
                      onPress: () => {
                        void handleResetApp();
                      },
                    },
                  ]
                );
              }}
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.menuRowPressed,
              ]}
            >
              <View style={styles.menuIconTileDanger}>
                <AppIcon name="trash" color={palette.danger} size={20} />
              </View>
              <View style={styles.menuTextWrap}>
                <Text style={styles.menuTitleDanger}>Reset app to start</Text>
                <Text style={styles.menuSubtitle}>
                  Erase local data and restart password setup
                </Text>
              </View>
              <AppIcon name="chevron-right" color={palette.muted} size={18} />
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
