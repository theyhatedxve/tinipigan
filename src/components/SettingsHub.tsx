import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ChevronRight,
  Download,
  Info,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { usePreferences } from '../context/PreferencesContext';
import { getMuniScene } from '../logic/mascot/muniLooks';
import { useLocalWeather } from '../logic/weather/useLocalWeather';
import { scaleFontSize } from '../styles/theme';
import { AppUpdateCard } from './AppUpdateCard';

export type SettingsHubProps = {
  appVersion: string;
  onLockNow: () => void;
};

export function SettingsHub({ appVersion, onLockNow }: SettingsHubProps) {
  const { palette, isDark, preferences } = usePreferences();
  const { atmosphere } = useLocalWeather();
  const { background } = getMuniScene(
    preferences.muniLook, preferences.muniBackground, atmosphere,
  );
  const size = (v: number) => scaleFontSize(v, preferences.largeText);

  const featureTiles = [
    {
      key: 'appearance',
      title: 'Appearance',
      value: `${isDark ? 'Dark' : 'Light'} · ${preferences.fontSize}`,
      bg: isDark ? '#3B2D12' : '#FEF3C7',
      color: isDark ? '#FBBF24' : '#B45309',
      route: '/settings/appearance' as const,
      icon: isDark ? Moon : Sun,
    },
    {
      key: 'security',
      title: 'Security',
      value: `Auto-lock ${preferences.autoLockMinutes}m`,
      bg: isDark ? '#122B1E' : '#E6F7ED',
      color: isDark ? '#4ADE80' : '#15803D',
      route: '/settings/security' as const,
      icon: ShieldCheck,
    },
  ];

  const workspaceRows = [
    {
      key: 'data',
      title: 'Data & backups',
      sub: 'Encrypted JSON export & import',
      bg: isDark ? '#172554' : '#EFF6FF',
      color: isDark ? '#60A5FA' : '#2563EB',
      route: '/settings/data' as const,
      icon: Download,
    },
    {
      key: 'about',
      title: 'About Tinipigan',
      sub: `Version ${appVersion} · Project info`,
      bg: isDark ? '#27272A' : '#F4F4F5',
      color: isDark ? '#D4D4D8' : '#52525B',
      route: '/settings/about' as const,
      icon: Info,
    },
  ];

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Edit account profile"
        onPress={() => router.push('/settings/account')}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        <View style={styles.profileCard}>
          <Image
            accessible={false}
            source={background.image}
            resizeMode="cover"
            resizeMethod="resize"
            style={styles.profileBg}
          />
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id="settingsHeroFade" x1="0%" x2="100%" y1="0%" y2="100%">
                  <Stop offset="0%" stopColor="#120822" stopOpacity={0.35} />
                  <Stop offset="100%" stopColor="#120822" stopOpacity={0.78} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#settingsHeroFade)" />
            </Svg>
          </View>

          <View style={styles.profileTop}>
            <View style={[styles.avatar, { backgroundColor: preferences.avatarColor }]}>
              {preferences.avatarUri ? (
                <Image source={{ uri: preferences.avatarUri }} style={styles.avatarImg} resizeMode="cover" />
              ) : (
                <Text style={[styles.avatarText, { fontSize: size(20) }]}>
                  {preferences.avatarInitials}
                </Text>
              )}
            </View>
            <View style={styles.profileMeta}>
              <Text style={[styles.profileName, { fontSize: size(20) }]} numberOfLines={1}>
                {preferences.displayName}
              </Text>
              <View style={styles.vaultBadge}>
                <ShieldCheck size={13} color="#D8BDFF" strokeWidth={2.2} />
                <Text style={[styles.profileSub, { fontSize: size(12) }]} numberOfLines={1}>
                  Encrypted local vault
                </Text>
              </View>
            </View>
            <View style={styles.editPill}>
              <Text style={[styles.editText, { fontSize: size(12) }]}>Profile</Text>
              <ChevronRight size={14} color="#FFFFFF" strokeWidth={2.3} />
            </View>
          </View>
        </View>
      </Pressable>

      <View style={styles.tileGrid}>
        {featureTiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <Pressable
              key={tile.key}
              accessibilityRole="button"
              onPress={() => router.push(tile.route)}
              style={({ pressed }) => [
                styles.featureTile,
                { backgroundColor: palette.surface, borderColor: palette.border },
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.tileTop}>
                <View style={[styles.iconBox, { backgroundColor: tile.bg }]}>
                  <Icon size={18} color={tile.color} strokeWidth={2.1} />
                </View>
                <ChevronRight size={16} color={palette.muted} />
              </View>
              <Text style={[styles.tileTitle, { color: palette.text, fontSize: size(15) }]} numberOfLines={1}>
                {tile.title}
              </Text>
              <Text style={[styles.tileValue, { color: palette.muted, fontSize: size(12) }]} numberOfLines={1}>
                {tile.value}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.text, fontSize: size(15) }]}>
          Workspace
        </Text>
        <View style={[styles.group, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          {workspaceRows.map((row, idx) => {
            const Icon = row.icon;
            return (
              <View key={row.key}>
                {idx > 0 ? <View style={[styles.divider, { borderTopColor: palette.border }]} /> : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push(row.route)}
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                  <View style={[styles.iconBox, { backgroundColor: row.bg }]}>
                    <Icon size={18} color={row.color} strokeWidth={2.1} />
                  </View>
                  <View style={styles.rowBody}>
                    <Text style={[styles.rowTitle, { color: palette.text, fontSize: size(15) }]}>
                      {row.title}
                    </Text>
                    <Text style={[styles.rowSub, { color: palette.muted, fontSize: size(12) }]} numberOfLines={1}>
                      {row.sub}
                    </Text>
                  </View>
                  <ChevronRight size={16} color={palette.muted} />
                </Pressable>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.text, fontSize: size(15) }]}>
          Updates
        </Text>
        <AppUpdateCard />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onLockNow}
        style={({ pressed }) => [
          styles.lockCard,
          {
            backgroundColor: isDark ? '#221738' : palette.primaryLight,
            borderColor: palette.primary + '38',
          },
          pressed && styles.pressed,
        ]}
      >
        <View style={[styles.iconBox, { backgroundColor: palette.primary + '20' }]}>
          <Lock size={18} color={palette.primary} strokeWidth={2.2} />
        </View>
        <View style={styles.rowBody}>
          <Text style={[styles.lockTitle, { color: palette.primary, fontSize: size(15) }]}>
            Lock Tinipigan
          </Text>
          <Text style={[styles.rowSub, { color: palette.muted, fontSize: size(12) }]}>
            Require master password to reopen
          </Text>
        </View>
        <ChevronRight size={16} color={palette.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 18 },
  profileCard: {
    borderRadius: 24, padding: 18, backgroundColor: '#170B28', overflow: 'hidden',
  },
  profileBg: { ...StyleSheet.absoluteFill, width: undefined, height: undefined, opacity: 0.48 },
  profileTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.28)',
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarText: { color: '#FFFFFF', fontWeight: '800' },
  profileMeta: { flex: 1, gap: 4 },
  profileName: { color: '#FFFFFF', fontWeight: '800', letterSpacing: -0.3 },
  vaultBadge: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  profileSub: { color: '#F4EDFF', fontWeight: '500' },
  editPill: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999,
  },
  editText: { color: '#FFFFFF', fontWeight: '700' },
  tileGrid: { flexDirection: 'row', gap: 10 },
  featureTile: {
    flex: 1, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 6,
  },
  tileTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  tileTitle: { fontWeight: '700', letterSpacing: -0.2 },
  tileValue: { fontWeight: '500', fontVariant: ['tabular-nums'] },
  section: { gap: 10 },
  sectionTitle: { fontWeight: '800', letterSpacing: -0.2, paddingHorizontal: 2 },
  group: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, marginLeft: 64 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  rowBody: { flex: 1, gap: 2 },
  iconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontWeight: '700' },
  rowSub: { fontWeight: '500' },
  lockCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14, paddingVertical: 13,
  },
  lockTitle: { fontWeight: '800' },
  pressed: { opacity: 0.74 },
});
