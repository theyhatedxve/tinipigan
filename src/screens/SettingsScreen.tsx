import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system/legacy';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon, type AppIconName } from '../components/AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import {
  changeMasterPassword,
  regenerateRecoveryCode,
} from '../logic/auth/authService';
import type { FontSizePreset } from '../logic/settings/settingsRepository';
import { useSettings } from '../logic/settings/useSettings';
import {
  formatMegabytes,
  GITHUB_REPO_NAME,
  GITHUB_REPO_OWNER,
} from '../logic/updates/githubUpdater';
import { useAppUpdater } from '../logic/updates/useAppUpdater';
import {
  exportVaultToCsv,
  importVaultFromCsv,
  VAULT_CSV_TEMPLATE,
} from '../logic/vault/vaultCsv';
import { getSettingsStyles } from '../styles/settings.styles';
import { ACCENT_PRESETS } from '../styles/theme';

export type SettingsSection =
  | 'account'
  | 'appearance'
  | 'security'
  | 'data'
  | 'about';

const SECTION_META: Record<
  SettingsSection,
  { title: string; subtitle: string; icon: AppIconName }
> = {
  account: {
    title: 'Account',
    subtitle: 'Profile picture and display name on this device.',
    icon: 'home',
  },
  appearance: {
    title: 'Appearance',
    subtitle: 'Theme, accent color, font size, and website icons.',
    icon: 'sun',
  },
  security: {
    title: 'Security',
    subtitle: 'Auto-lock, clipboard safety, recovery code, and master password.',
    icon: 'shield-check',
  },
  data: {
    title: 'Data',
    subtitle: 'Encrypted backup, CSV tools, updates, and vault reset.',
    icon: 'download',
  },
  about: {
    title: 'About',
    subtitle: 'Version, developer, and project information.',
    icon: 'notes',
  },
};

const AVATAR_COLORS = [
  '#7525D8',
  '#2563EB',
  '#0891B2',
  '#16A34A',
  '#D97706',
  '#DB2777',
  '#3F3F46',
] as const;

const FONT_SIZES: { id: FontSizePreset; label: string }[] = [
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large', label: 'Large' },
];

const AUTO_LOCK_PRESETS = [1, 5, 15, 30] as const;

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function SettingsScreen({ section }: { section?: SettingsSection } = {}) {
  const { isDark, updatePreferences } = usePreferences();
  const {
    preferences,
    palette,
    biometricAvailable,
    biometricEnabled,
    statusMessage,
    errorMessage,
    setThemeMode,
    setMaskNotifications,
    handleToggleBiometrics,
    handleResetApp,
    openBackupRestore,
    lockNow,
    goBackHome,
  } = useSettings();

  const styles = getSettingsStyles(palette, preferences.largeText, isDark);
  const updater = useAppUpdater();

  const [localStatus, setLocalStatus] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  // Account
  const [nameDraft, setNameDraft] = useState(preferences.displayName);

  // Security forms
  const [recoveryPassword, setRecoveryPassword] = useState('');
  const [generatedRecovery, setGeneratedRecovery] = useState<string | null>(
    null
  );
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityBusy, setSecurityBusy] = useState(false);

  // CSV Import Modal
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [csvBusy, setCsvBusy] = useState(false);

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const repoUrl = `https://github.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}`;

  function showOk(msg: string) {
    setLocalError(null);
    setLocalStatus(msg);
  }

  function showErr(msg: string) {
    setLocalStatus(null);
    setLocalError(msg);
  }

  async function handleSaveDisplayName() {
    const clean = nameDraft.trim() || 'Tinipigan User';
    await updatePreferences({
      displayName: clean,
      avatarInitials: computeInitials(clean),
    });
    showOk('Profile updated on this device.');
  }

  async function handlePickAvatarPhoto() {
    try {
      // Dynamic require so app stays crash-free before expo-image-picker native rebuild
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const ImagePicker = require('expo-image-picker') as {
        requestMediaLibraryPermissionsAsync: () => Promise<{
          granted: boolean;
        }>;
        launchImageLibraryAsync: (opts: {
          mediaTypes?: string[];
          allowsEditing?: boolean;
          aspect?: [number, number];
          quality?: number;
        }) => Promise<{
          canceled: boolean;
          assets?: { uri: string }[];
        }>;
      };

      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showErr('Allow photo library permission to choose a profile picture.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.[0]?.uri) return;

      const sourceUri = result.assets[0].uri;
      const destUri = `${FileSystem.documentDirectory ?? ''}profile-avatar-${Date.now()}.jpg`;
      let savedUri = sourceUri;
      if (FileSystem.documentDirectory) {
        await FileSystem.copyAsync({ from: sourceUri, to: destUri });
        savedUri = destUri;
      }

      await updatePreferences({ avatarUri: savedUri });
      showOk('Profile picture updated on this device.');
    } catch {
      showErr(
        'Install expo-image-picker and rebuild Android to pick photos from gallery.'
      );
    }
  }

  async function handleRemoveAvatarPhoto() {
    await updatePreferences({ avatarUri: null });
    showOk('Profile picture removed.');
  }

  async function handleRegenerateRecovery() {
    if (securityBusy) return;
    if (!recoveryPassword.trim()) {
      showErr('Enter your master password to generate a recovery code.');
      return;
    }
    setSecurityBusy(true);
    const res = await regenerateRecoveryCode(recoveryPassword);
    setSecurityBusy(false);
    if (!res.ok) {
      showErr(res.error);
      return;
    }
    setRecoveryPassword('');
    setGeneratedRecovery(res.data);
    showOk('New recovery code generated. Save it somewhere safe.');
  }

  async function handleChangeMasterPassword() {
    if (securityBusy) return;
    if (!currentPassword || !newPassword) {
      showErr('Enter both current and new master passwords.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showErr('New password and confirmation do not match.');
      return;
    }
    setSecurityBusy(true);
    const res = await changeMasterPassword(currentPassword, newPassword);
    setSecurityBusy(false);
    if (!res.ok) {
      showErr(res.error);
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showOk('Master password updated successfully.');
  }

  async function handleExportCsv() {
    const res = await exportVaultToCsv();
    if (!res.ok) {
      showErr(res.error);
      return;
    }
    await Share.share({
      title: 'Tinipigan Vault CSV Export',
      message: res.data,
    });
  }

  async function handleShareTemplate() {
    await Share.share({
      title: 'Tinipigan CSV Template',
      message: VAULT_CSV_TEMPLATE,
    });
  }

  async function handleImportCsv() {
    if (csvBusy) return;
    setCsvBusy(true);
    const res = await importVaultFromCsv(csvText);
    setCsvBusy(false);
    if (!res.ok) {
      showErr(res.error);
      return;
    }
    setCsvModalOpen(false);
    setCsvText('');
    showOk(
      `Imported ${res.data} ${res.data === 1 ? 'credential' : 'credentials'} into Vault.`
    );
  }

  function confirmResetVault() {
    Alert.alert(
      'Reset local vault?',
      'This permanently deletes all local Tinipigan data on this device and returns to setup. Export an encrypted backup first.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Vault',
          style: 'destructive',
          onPress: () => {
            void handleResetApp();
          },
        },
      ]
    );
  }

  const displayBannerStatus = localStatus ?? statusMessage;
  const displayBannerError = localError ?? errorMessage;
  const activeTab = section ?? null;

  const hubItems: {
    id: SettingsSection;
    title: string;
    subtitle: string;
    icon: AppIconName;
    tintBg: string;
    tintColor: string;
  }[] = [
    {
      id: 'account',
      title: 'Account',
      subtitle: `${preferences.displayName} · Profile picture & display name`,
      icon: 'home',
      tintBg: isDark ? '#2B1B46' : '#F3E8FF',
      tintColor: isDark ? '#C084FC' : '#7525D8',
    },
    {
      id: 'appearance',
      title: 'Appearance',
      subtitle: `${isDark ? 'Dark' : 'Light'} theme · ${preferences.accentColor} accent · ${preferences.fontSize} text`,
      icon: 'sun',
      tintBg: isDark ? '#3B2D12' : '#FEF3C7',
      tintColor: isDark ? '#FBBF24' : '#B45309',
    },
    {
      id: 'security',
      title: 'Security',
      subtitle: `Auto-lock ${preferences.autoLockMinutes} min · Recovery code · Master password`,
      icon: 'shield-check',
      tintBg: isDark ? '#122B1E' : '#ECFDF3',
      tintColor: isDark ? '#4ADE80' : '#15803D',
    },
    {
      id: 'data',
      title: 'Data',
      subtitle: 'Encrypted backup · CSV import/export · Reset vault',
      icon: 'download',
      tintBg: isDark ? '#172554' : '#EFF6FF',
      tintColor: isDark ? '#60A5FA' : '#2563EB',
    },
    {
      id: 'about',
      title: 'About',
      subtitle: `Tinipigan v${appVersion} · Developer & releases`,
      icon: 'notes',
      tintBg: isDark ? '#27272A' : '#F4F4F5',
      tintColor: isDark ? '#D4D4D8' : '#52525B',
    },
  ];

  function handleBackPress() {
    if (section) {
      if (router.canGoBack()) router.back();
      else router.replace('/settings');
      return;
    }
    goBackHome();
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={section ? 'Back to Settings' : 'Back to Home'}
          onPress={handleBackPress}
          style={({ pressed }) => [
            styles.backIconButton,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="arrow-left" color={palette.text} size={20} />
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text accessibilityRole="header" style={styles.headerTitle}>
            {section ? SECTION_META[section].title : 'Settings'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {section
              ? SECTION_META[section].subtitle
              : 'Manage account, appearance, security, data, and app info.'}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {displayBannerStatus ? (
          <View style={styles.infoBanner}>
            <Text style={styles.infoBannerText}>{displayBannerStatus}</Text>
          </View>
        ) : null}

        {displayBannerError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{displayBannerError}</Text>
          </View>
        ) : null}

        {/* MAIN SETTINGS HUB (Elevated Bento + Grouped Hierarchy) */}
        {!activeTab ? (
          <>
            {/* Signature Deep Purple Profile Hero */}
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/settings/account')}
              style={({ pressed }) => [
                styles.hubHeroCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.hubHeroOrb} />
              <View style={styles.hubHeroTop}>
                <View
                  style={[
                    styles.hubHeroAvatar,
                    {
                      backgroundColor: preferences.avatarColor,
                      overflow: 'hidden',
                    },
                  ]}
                >
                  {preferences.avatarUri ? (
                    <Image
                      source={{ uri: preferences.avatarUri }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={styles.avatarText}>
                      {preferences.avatarInitials}
                    </Text>
                  )}
                </View>
                <View style={styles.hubTextCol}>
                  <Text style={styles.hubHeroName} numberOfLines={1}>
                    {preferences.displayName}
                  </Text>
                  <Text style={styles.hubHeroSub} numberOfLines={1}>
                    Local encrypted vault
                  </Text>
                </View>
                <View style={styles.hubHeroEditPill}>
                  <Text style={styles.hubHeroEditText}>Edit</Text>
                  <AppIcon name="chevron-right" size={13} color="#FFFFFF" />
                </View>
              </View>

              <View style={styles.hubHeroStats}>
                <View style={styles.hubHeroStatCol}>
                  <Text style={styles.hubHeroStatLabel}>Theme</Text>
                  <Text style={styles.hubHeroStatVal}>
                    {isDark ? 'Dark' : 'Light'}
                  </Text>
                </View>
                <View style={styles.hubHeroStatCol}>
                  <Text style={styles.hubHeroStatLabel}>Auto-lock</Text>
                  <Text style={styles.hubHeroStatVal}>
                    {preferences.autoLockMinutes} min
                  </Text>
                </View>
                <View style={styles.hubHeroStatCol}>
                  <Text style={styles.hubHeroStatLabel}>Build</Text>
                  <Text style={styles.hubHeroStatVal}>v{appVersion}</Text>
                </View>
              </View>
            </Pressable>

            {/* Primary 2-Col Bento: Appearance & Security */}
            <Text style={styles.hubSectionLabel}>Personalize &amp; protect</Text>
            <View style={styles.hubBentoRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/settings/appearance')}
                style={({ pressed }) => [
                  styles.hubBentoCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.hubBentoTop}>
                  <View
                    style={[
                      styles.hubIconBox,
                      {
                        backgroundColor: isDark ? '#3B2D12' : '#FEF3C7',
                      },
                    ]}
                  >
                    <AppIcon
                      name={isDark ? 'moon' : 'sun'}
                      size={20}
                      color={isDark ? '#FBBF24' : '#B45309'}
                    />
                  </View>
                  <AppIcon
                    name="chevron-right"
                    size={16}
                    color={palette.muted}
                  />
                </View>
                <View>
                  <Text style={styles.hubTitle}>Appearance</Text>
                  <Text style={styles.hubSub} numberOfLines={1}>
                    {preferences.accentColor} · {preferences.fontSize}
                  </Text>
                </View>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/settings/security')}
                style={({ pressed }) => [
                  styles.hubBentoCard,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.hubBentoTop}>
                  <View
                    style={[
                      styles.hubIconBox,
                      {
                        backgroundColor: isDark ? '#122B1E' : '#ECFDF3',
                      },
                    ]}
                  >
                    <AppIcon
                      name="shield-check"
                      size={20}
                      color={isDark ? '#4ADE80' : '#15803D'}
                    />
                  </View>
                  <AppIcon
                    name="chevron-right"
                    size={16}
                    color={palette.muted}
                  />
                </View>
                <View>
                  <Text style={styles.hubTitle}>Security</Text>
                  <Text style={styles.hubSub} numberOfLines={1}>
                    Lock · Password · Code
                  </Text>
                </View>
              </Pressable>
            </View>

            {/* Grouped Workspace & System */}
            <Text style={styles.hubSectionLabel}>Workspace &amp; system</Text>
            <View style={styles.hubMenuGroup}>
              {hubItems
                .filter((item) => item.id === 'data' || item.id === 'about')
                .map((item, idx) => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    onPress={() => router.push(`/settings/${item.id}`)}
                    style={({ pressed }) => [
                      styles.hubMenuRow,
                      idx > 0 && styles.hubMenuDivider,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.hubIconBox,
                        { backgroundColor: item.tintBg },
                      ]}
                    >
                      <AppIcon
                        name={item.icon}
                        size={20}
                        color={item.tintColor}
                      />
                    </View>
                    <View style={styles.hubTextCol}>
                      <Text style={styles.hubTitle}>{item.title}</Text>
                      <Text style={styles.hubSub} numberOfLines={1}>
                        {item.subtitle}
                      </Text>
                    </View>
                    <AppIcon
                      name="chevron-right"
                      size={18}
                      color={palette.muted}
                    />
                  </Pressable>
                ))}
            </View>

            {/* Dedicated Session Lock Card */}
            <Pressable
              accessibilityRole="button"
              onPress={lockNow}
              style={({ pressed }) => [
                styles.hubLockCard,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.hubIconBox,
                  { backgroundColor: palette.primaryLight },
                ]}
              >
                <AppIcon name="lock" size={20} color={palette.primary} />
              </View>
              <View style={styles.hubTextCol}>
                <Text style={styles.hubTitle}>Lock Tinipigan</Text>
                <Text style={styles.hubSub}>
                  Hide records until master password unlock
                </Text>
              </View>
              <AppIcon name="chevron-right" size={18} color={palette.muted} />
            </Pressable>
          </>
        ) : null}

        {/* 1. ACCOUNT */}
        {activeTab === 'account' ? (
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>Profile picture</Text>
                <Text style={styles.rowSub}>
                  Shown in the sidebar and Settings. Stored only on this device.
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change profile picture"
                onPress={() => void handlePickAvatarPhoto()}
                style={({ pressed }) => [
                  styles.avatarCircle,
                  {
                    backgroundColor: preferences.avatarColor,
                    overflow: 'hidden',
                  },
                  pressed && styles.pressed,
                ]}
              >
                {preferences.avatarUri ? (
                  <Image
                    source={{ uri: preferences.avatarUri }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.avatarText}>
                    {preferences.avatarInitials}
                  </Text>
                )}
              </Pressable>
            </View>

            <View style={styles.chipRow}>
              <Pressable
                onPress={() => void handlePickAvatarPhoto()}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  { flex: 1 },
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="pencil" size={14} color={palette.primary} />
                <Text style={styles.secondaryBtnText}>Choose photo</Text>
              </Pressable>
              {preferences.avatarUri ? (
                <Pressable
                  onPress={() => void handleRemoveAvatarPhoto()}
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <AppIcon name="trash" size={14} color={palette.danger} />
                  <Text
                    style={[
                      styles.secondaryBtnText,
                      { color: palette.danger },
                    ]}
                  >
                    Remove
                  </Text>
                </Pressable>
              ) : null}
            </View>

            <View style={styles.avatarSwatchRow}>
              {AVATAR_COLORS.map((hex) => {
                const selected =
                  !preferences.avatarUri && preferences.avatarColor === hex;
                return (
                  <Pressable
                    key={hex}
                    onPress={() =>
                      void updatePreferences({
                        avatarColor: hex,
                        avatarUri: null,
                      })
                    }
                    style={[
                      styles.avatarSwatch,
                      { backgroundColor: hex },
                      selected && styles.avatarSwatchActive,
                    ]}
                  >
                    {selected ? (
                      <AppIcon name="check" size={15} color="#FFFFFF" />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.cardDivider, { gap: 10 }]}>
              <View>
                <Text style={styles.rowTitle}>Display name</Text>
                <Text style={styles.rowSub}>
                  Used in the sidebar and dashboard greeting.
                </Text>
              </View>
              <TextInput
                value={nameDraft}
                onChangeText={setNameDraft}
                placeholder="Your name"
                placeholderTextColor={palette.muted}
                style={styles.input}
                maxLength={40}
              />
              <Pressable
                onPress={() => void handleSaveDisplayName()}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>Save profile</Text>
              </Pressable>
            </View>

            <View style={styles.previewCard}>
              <View
                style={[
                  styles.avatarCircle,
                  {
                    backgroundColor: preferences.avatarColor,
                    overflow: 'hidden',
                  },
                ]}
              >
                {preferences.avatarUri ? (
                  <Image
                    source={{ uri: preferences.avatarUri }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.avatarText}>
                    {computeInitials(nameDraft || preferences.displayName)}
                  </Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.eyebrow}>Profile preview</Text>
                <Text style={styles.rowTitle} numberOfLines={1}>
                  {nameDraft.trim() || preferences.displayName}
                </Text>
                <View style={styles.localBadge}>
                  <AppIcon
                    name="shield-check"
                    size={12}
                    color={palette.primary}
                  />
                  <Text style={styles.localBadgeText}>
                    Stays only on this device
                  </Text>
                </View>
              </View>
            </View>
          </View>
        ) : null}

        {/* 2. APPEARANCE */}
        {activeTab === 'appearance' ? (
          <View style={styles.card}>
            <View style={{ gap: 10 }}>
              <Text style={styles.rowTitle}>Theme</Text>
              <View style={styles.chipRow}>
                <Pressable
                  onPress={() => void setThemeMode('light')}
                  style={[styles.chip, !isDark && styles.chipActive]}
                >
                  <AppIcon
                    name="sun"
                    size={15}
                    color={!isDark ? '#FFFFFF' : palette.text}
                  />
                  <Text
                    style={[styles.chipText, !isDark && styles.chipTextActive]}
                  >
                    Light
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => void setThemeMode('dark')}
                  style={[styles.chip, isDark && styles.chipActive]}
                >
                  <AppIcon
                    name="moon"
                    size={15}
                    color={isDark ? '#FFFFFF' : palette.text}
                  />
                  <Text
                    style={[styles.chipText, isDark && styles.chipTextActive]}
                  >
                    Dark
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={[styles.cardDivider, { gap: 10 }]}>
              <Text style={styles.rowTitle}>Accent color</Text>
              <View style={styles.chipRow}>
                {ACCENT_PRESETS.map((preset) => {
                  const active = preferences.accentColor === preset.id;
                  const dotColor = isDark
                    ? preset.darkPrimary
                    : preset.lightPrimary;
                  return (
                    <Pressable
                      key={preset.id}
                      onPress={() =>
                        void updatePreferences({ accentColor: preset.id })
                      }
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <View
                        style={[
                          styles.accentDot,
                          {
                            backgroundColor: active ? '#FFFFFF' : dotColor,
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {preset.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={[styles.cardDivider, { gap: 10 }]}>
              <Text style={styles.rowTitle}>Font size</Text>
              <View style={styles.chipRow}>
                {FONT_SIZES.map((fs) => {
                  const active = preferences.fontSize === fs.id;
                  return (
                    <Pressable
                      key={fs.id}
                      onPress={() =>
                        void updatePreferences({
                          fontSize: fs.id,
                          largeText: fs.id === 'large',
                        })
                      }
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {fs.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={[styles.cardDivider, { gap: 10 }]}>
              <View>
                <Text style={styles.rowTitle}>Website icons</Text>
                <Text style={styles.rowSub}>
                  Fetches site icons for saved URLs. Turn off for full offline
                  privacy.
                </Text>
              </View>
              <View style={styles.chipRow}>
                <Pressable
                  onPress={() => void updatePreferences({ websiteIcons: true })}
                  style={[
                    styles.chip,
                    preferences.websiteIcons && styles.chipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      preferences.websiteIcons && styles.chipTextActive,
                    ]}
                  >
                    On
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    void updatePreferences({ websiteIcons: false })
                  }
                  style={[
                    styles.chip,
                    !preferences.websiteIcons && styles.chipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      !preferences.websiteIcons && styles.chipTextActive,
                    ]}
                  >
                    Off
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        {/* 3. SECURITY */}
        {activeTab === 'security' ? (
          <>
            <View style={styles.card}>
              <View style={{ gap: 10 }}>
                <View>
                  <Text style={styles.rowTitle}>Auto-lock</Text>
                  <Text style={styles.rowSub}>
                    Lock Tinipigan automatically after inactivity.
                  </Text>
                </View>
                <View style={styles.chipRow}>
                  {AUTO_LOCK_PRESETS.map((mins) => {
                    const active = preferences.autoLockMinutes === mins;
                    return (
                      <Pressable
                        key={mins}
                        onPress={() =>
                          void updatePreferences({ autoLockMinutes: mins })
                        }
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {mins} min
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={[styles.cardDivider, styles.cardRow]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>Clipboard safety</Text>
                  <Text style={styles.rowSub}>
                    Clear copied secrets after 30 seconds automatically.
                  </Text>
                </View>
                <Switch
                  value={preferences.clipboardClearSeconds > 0}
                  onValueChange={(enabled) =>
                    void updatePreferences({
                      clipboardClearSeconds: enabled ? 30 : 0,
                    })
                  }
                  trackColor={{ false: palette.border, true: palette.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {biometricAvailable ? (
                <View style={[styles.cardDivider, styles.cardRow]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>Biometric unlock</Text>
                    <Text style={styles.rowSub}>
                      Quick unlock alongside your master password.
                    </Text>
                  </View>
                  <Switch
                    value={biometricEnabled}
                    onValueChange={handleToggleBiometrics}
                    trackColor={{
                      false: palette.border,
                      true: palette.primary,
                    }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              ) : null}

              <View style={[styles.cardDivider, styles.cardRow]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>Mask reminder text</Text>
                  <Text style={styles.rowSub}>
                    Hide private titles on lock-screen notifications.
                  </Text>
                </View>
                <Switch
                  value={preferences.maskNotifications}
                  onValueChange={setMaskNotifications}
                  trackColor={{ false: palette.border, true: palette.primary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <Pressable
                onPress={lockNow}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="lock" size={16} color={palette.primary} />
                <Text style={styles.secondaryBtnText}>Lock Tinipigan now</Text>
              </Pressable>
            </View>

            {/* Recovery Code */}
            <View style={styles.card}>
              <View>
                <Text style={styles.rowTitle}>Recovery code</Text>
                <Text style={styles.rowSub}>
                  Generating a new recovery code replaces any older code.
                </Text>
              </View>

              <TextInput
                value={recoveryPassword}
                onChangeText={setRecoveryPassword}
                placeholder="Master password"
                placeholderTextColor={palette.muted}
                secureTextEntry
                style={styles.input}
              />

              <Pressable
                disabled={securityBusy}
                onPress={() => void handleRegenerateRecovery()}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="refresh-cw" size={15} color={palette.primary} />
                <Text style={styles.secondaryBtnText}>
                  Regenerate recovery code
                </Text>
              </Pressable>

              {generatedRecovery ? (
                <View style={styles.recoveryCodeBox}>
                  <Text style={styles.eyebrow}>Save this recovery code</Text>
                  <Text selectable style={styles.recoveryCodeValue}>
                    {generatedRecovery}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Master Password */}
            <View style={styles.card}>
              <View>
                <Text style={styles.rowTitle}>Master password</Text>
                <Text style={styles.rowSub}>
                  Re-wraps your local encryption key with the new password.
                </Text>
              </View>

              <TextInput
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Current password"
                placeholderTextColor={palette.muted}
                secureTextEntry
                style={styles.input}
              />
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="New password (min 8 chars)"
                placeholderTextColor={palette.muted}
                secureTextEntry
                style={styles.input}
              />
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                placeholderTextColor={palette.muted}
                secureTextEntry
                style={styles.input}
              />

              <Pressable
                disabled={securityBusy}
                onPress={() => void handleChangeMasterPassword()}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="key-round" size={16} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>
                  Change master password
                </Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {/* 4. DATA */}
        {activeTab === 'data' ? (
          <>
            <View style={styles.card}>
              <Text style={styles.eyebrow}>Safe backup</Text>
              <View>
                <Text style={styles.rowTitle}>Encrypted backup</Text>
                <Text style={styles.rowSub}>
                  Single protected file for backing up Tinipigan or moving your
                  vault to another device.
                </Text>
              </View>
              <View style={styles.chipRow}>
                <Pressable
                  onPress={openBackupRestore}
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    { flex: 1 },
                    pressed && styles.pressed,
                  ]}
                >
                  <AppIcon name="download" size={15} color="#FFFFFF" />
                  <Text style={styles.primaryBtnText}>Export / Import</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.eyebrow}>Plain text tools</Text>
              <View>
                <Text style={styles.rowTitle}>CSV files</Text>
                <Text style={styles.rowSub}>
                  Export, import, or share a template. CSV is readable by anyone
                  with the file, including saved passwords.
                </Text>
              </View>
              <View style={styles.chipRow}>
                <Pressable
                  onPress={() => void handleExportCsv()}
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    { flex: 1 },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.secondaryBtnText}>Export CSV</Text>
                </Pressable>
                <Pressable
                  onPress={() => void handleShareTemplate()}
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    { flex: 1 },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.secondaryBtnText}>Template</Text>
                </Pressable>
              </View>
              <Pressable
                onPress={() => setCsvModalOpen(true)}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="plus" size={15} color={palette.primary} />
                <Text style={styles.secondaryBtnText}>Import CSV</Text>
              </Pressable>
            </View>

            {/* App Updates */}
            <View style={styles.card}>
              <Text style={styles.eyebrow}>App updates</Text>
              <View style={styles.cardRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>GitHub Releases</Text>
                  <Text style={styles.rowSub}>
                    Current v{updater.currentVersion}
                    {updater.release
                      ? ` · Latest v${updater.release.latestVersion}`
                      : ''}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Check for and download updates"
                  accessibilityState={{ disabled: updater.isBusy }}
                  disabled={updater.isBusy}
                  onPress={() => void updater.startAutoUpdate()}
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  {updater.phase === 'checking' ? (
                    <ActivityIndicator size="small" color={palette.primary} />
                  ) : (
                    <Text style={styles.secondaryBtnText}>Check &amp; update</Text>
                  )}
                </Pressable>
              </View>

              {updater.phase === 'up_to_date' ? (
                <Text style={styles.rowSub}>Tinipigan is up to date.</Text>
              ) : null}

              {updater.phase === 'downloading' ? (
                <Text style={styles.rowSub}>
                  Downloading update… {Math.round(updater.progress.fraction * 100)}%
                  {updater.release
                    ? ` (${formatMegabytes(updater.release.apkSizeBytes)})`
                    : ''}
                </Text>
              ) : null}

              {updater.phase === 'ready_to_install' ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void updater.installDownloadedApk()}
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <AppIcon name="download" size={16} color="#FFFFFF" />
                  <Text style={styles.primaryBtnText}>Open installer</Text>
                </Pressable>
              ) : null}

              {updater.errorMessage ? (
                <Text accessibilityRole="alert" style={styles.rowSub}>
                  {updater.errorMessage}
                </Text>
              ) : null}
            </View>

            {/* Danger Zone */}
            <View style={styles.card}>
              <Text style={[styles.eyebrow, { color: palette.danger }]}>
                Danger zone
              </Text>
              <View>
                <Text style={styles.rowTitle}>Reset vault</Text>
                <Text style={styles.rowSub}>
                  Permanently delete local Tinipigan data on this device and
                  return to setup.
                </Text>
              </View>
              <Pressable
                onPress={confirmResetVault}
                style={({ pressed }) => [
                  styles.dangerBtn,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="trash" size={16} color="#FFFFFF" />
                <Text style={styles.dangerBtnText}>Reset Vault</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {/* 5. ABOUT */}
        {activeTab === 'about' ? (
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  overflow: 'hidden',
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1,
                  borderColor: palette.border,
                }}
              >
                <Image
                  source={require('../../assets/analytics-ribbon-icon.png')}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>Tinipigan</Text>
                <Text style={styles.rowSub}>
                  Encrypted Personal Life OS · Local-first
                </Text>
              </View>
            </View>

            <View style={[styles.cardDivider, styles.cardRow]}>
              <Text style={styles.rowTitle}>Version</Text>
              <View style={styles.versionPill}>
                <Text style={styles.versionPillText}>v{appVersion}</Text>
              </View>
            </View>

            <View style={[styles.cardDivider, styles.cardRow]}>
              <Text style={styles.rowTitle}>Developer</Text>
              <Text style={styles.rowSub}>Christian Dave</Text>
            </View>

            <View style={[styles.cardDivider, { gap: 4 }]}>
              <Text style={styles.rowTitle}>Description</Text>
              <Text style={styles.rowSub}>
                Local-first encrypted password vault, tasks, notes, calendar,
                envelopes, and Personal Life OS.
              </Text>
            </View>

            <View style={[styles.cardDivider, { gap: 10 }]}>
              <View>
                <Text style={styles.rowTitle}>Project &amp; releases</Text>
                <Text style={styles.rowSub}>
                  View source, release notes, and documentation on GitHub.
                </Text>
              </View>
              <Pressable
                onPress={() => void Linking.openURL(repoUrl)}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <AppIcon name="link" size={15} color={palette.primary} />
                <Text style={styles.secondaryBtnText}>Open GitHub project</Text>
              </Pressable>
            </View>

            <Text style={styles.footerNote}>
              © 2026 Tinipigan. Local-first &amp; encrypted on device.
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* CSV Import Pop-Up Modal */}
      <Modal
        visible={csvModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCsvModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Import CSV credentials</Text>
              <Pressable onPress={() => setCsvModalOpen(false)}>
                <AppIcon name="x" size={18} color={palette.muted} />
              </Pressable>
            </View>
            <Text style={styles.rowSub}>
              Format: title,username,password,url,notes,tags
            </Text>
            <TextInput
              value={csvText}
              onChangeText={setCsvText}
              placeholder={VAULT_CSV_TEMPLATE}
              placeholderTextColor={palette.muted}
              multiline
              style={styles.multilineInput}
            />
            <View style={styles.chipRow}>
              <Pressable
                onPress={() => setCsvModalOpen(false)}
                style={[styles.secondaryBtn, { flex: 1 }]}
              >
                <Text style={styles.secondaryBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                disabled={csvBusy}
                onPress={() => void handleImportCsv()}
                style={[styles.primaryBtn, { flex: 1 }]}
              >
                <Text style={styles.primaryBtnText}>
                  {csvBusy ? 'Importing...' : 'Import'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
