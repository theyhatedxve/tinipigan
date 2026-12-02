import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettings } from '../logic/settings/useSettings';
import { getSettingsStyles } from '../styles/settings.styles';

export function SettingsScreen() {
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

  const styles = getSettingsStyles(palette, preferences.largeText);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
          onPress={goBackHome}
          style={styles.backButton}
        >
          <Text style={styles.backButtonLabel}>← Back</Text>
        </Pressable>

        <Text accessibilityRole="header" style={styles.topBarTitle}>
          Settings
        </Text>

        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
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

        <View style={styles.sectionCard}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Appearance
          </Text>
          <Text style={styles.settingHint}>
            Choose your purple theme mode. Saved locally in SQLite.
          </Text>

          <View style={styles.themeRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                selected: preferences.themeMode === 'light',
              }}
              onPress={() => setThemeMode('light')}
              style={[
                styles.themeOption,
                preferences.themeMode === 'light' && styles.themeOptionActive,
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
                preferences.themeMode === 'dark' && styles.themeOptionActive,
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
        </View>

        <View style={styles.sectionCard}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Accessibility
          </Text>

          <View style={[styles.settingRow, styles.firstSettingRow]}>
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

        <View style={styles.sectionCard}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Security & Privacy
          </Text>

          <View style={[styles.settingRow, styles.firstSettingRow]}>
            <View style={styles.settingTextWrap}>
              <Text style={styles.settingTitle}>Background auto-lock</Text>
              <Text style={styles.settingHint}>
                Locks automatically after 60 seconds in the background and masks
                app switcher previews.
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
                  Optional quick unlock; master password stays required as
                  fallback.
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

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Lock Tinipigan now"
            onPress={lockNow}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.actionButtonPressed,
            ]}
          >
            <Text style={styles.actionButtonLabel}>Lock Space Now</Text>
          </Pressable>
        </View>

        <View style={styles.sectionCard}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Permissions
          </Text>

          <View style={[styles.settingRow, styles.firstSettingRow]}>
            <View style={styles.settingTextWrap}>
              <Text style={styles.settingTitle}>Local notifications</Text>
              <Text style={styles.settingHint}>
                Used only for offline task and calendar reminders on this
                device.
              </Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{permissionBadgeLabel}</Text>
            </View>
          </View>

          {notificationPermission !== 'granted' ? (
            <Pressable
              accessibilityRole="button"
              onPress={
                notificationPermission === 'denied'
                  ? handleOpenSystemSettings
                  : handleRequestNotifications
              }
              style={({ pressed }) => [
                styles.actionButton,
                pressed && styles.actionButtonPressed,
              ]}
            >
              <Text style={styles.actionButtonLabel}>
                {notificationPermission === 'denied'
                  ? 'Open System Settings'
                  : 'Allow Notifications'}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={handleOpenSystemSettings}
              style={({ pressed }) => [
                styles.actionButton,
                pressed && styles.actionButtonPressed,
              ]}
            >
              <Text style={styles.actionButtonLabel}>
                Manage in Android Settings
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.sectionCard}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Encrypted Backup & Restore
          </Text>
          <Text style={styles.settingHint}>
            Export an AES-256-GCM encrypted backup or preview and restore a
            saved archive offline.
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open Encrypted Backup and Restore"
            onPress={openBackupRestore}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.actionButtonPressed,
            ]}
          >
            <Text style={styles.actionButtonLabel}>
              Open Backup & Restore
            </Text>
          </Pressable>
        </View>

        <View style={styles.sectionCard}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Diagnostics & Integrity
          </Text>
          <Text style={styles.settingHint}>
            Verify SQLite foreign keys, schema v4, finance ledger balance, and
            medication invariants offline.
          </Text>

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
              styles.actionButton,
              pressed && styles.actionButtonPressed,
            ]}
          >
            <Text style={styles.actionButtonLabel}>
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

        <View style={styles.sectionCard}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Reset App
          </Text>
          <Text style={styles.settingHint}>
            Erase all local data and your master password on this device to
            start fresh at password setup. Export an encrypted backup first if
            you want to keep your records.
          </Text>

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
              styles.dangerButton,
              pressed && styles.actionButtonPressed,
            ]}
          >
            <Text style={styles.dangerButtonLabel}>Reset App to Start</Text>
          </Pressable>
        </View>

        <View style={styles.sectionCard}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            About Tinipigan
          </Text>
          <Text style={styles.aboutText}>
            Version 1.0.0 · Offline-first Personal OS. All notes, tasks,
            events, folders, finance, medicine, vault, favorites, and
            preferences stay encrypted on this device with SQLCipher.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
