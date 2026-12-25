import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, ChevronRight, Circle, HardDriveDownload, ShieldAlert, ShieldCheck } from 'lucide-react-native';

import { usePreferences } from '../context/PreferencesContext';
import { scaleFontSize } from '../styles/theme';

export type ProtectionCheckItem = {
  label: string;
  detail: string;
  ready: boolean;
  onPress: () => void;
};

export type DashboardProtectionCardProps = {
  checks: ProtectionCheckItem[];
  readyCount: number;
  onOpenBackup: () => void;
};

export function DashboardProtectionCard({
  checks,
  readyCount,
  onOpenBackup,
}: DashboardProtectionCardProps) {
  const { palette, isDark, preferences } = usePreferences();
  const readyFg = isDark ? '#4ADE80' : '#15803D';
  const readyBg = isDark ? '#133122' : '#E7F7EE';
  const warnFg = isDark ? '#FBBF24' : '#B45309';
  const warnBg = isDark ? '#352610' : '#FEF3DC';
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const allReady = readyCount === checks.length;
  const ShieldIcon = allReady ? ShieldCheck : ShieldAlert;

  return (
    <View style={styles.section}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: isDark ? '#1C142D' : palette.surface,
            borderColor: allReady ? (isDark ? '#244A37' : '#CBEAD8') : palette.border,
          },
        ]}
      >
        <View style={[styles.banner, { backgroundColor: allReady ? readyBg : (isDark ? '#251B3A' : '#F4EEFC') }]}>
          <View style={[styles.shieldBadge, { backgroundColor: allReady ? readyFg + '22' : palette.primary + '1F' }]}>
            <ShieldIcon size={20} color={allReady ? readyFg : palette.primary} strokeWidth={2.2} />
          </View>
          <View style={styles.bannerCopy}>
            <Text style={[styles.title, { color: palette.text, fontSize: size(16) }]}>
              Vault protection
            </Text>
            <Text style={[styles.subtitle, { color: allReady ? readyFg : palette.muted, fontSize: size(12) }]}>
              {allReady ? 'All security checks active' : `${readyCount} of ${checks.length} protections ready`}
            </Text>
          </View>
          <View style={[styles.scorePill, { backgroundColor: allReady ? readyFg : warnBg }]}>
            <Text style={[styles.scoreText, { color: allReady ? '#FFFFFF' : warnFg, fontSize: size(11) }]}>
              {readyCount}/{checks.length}
            </Text>
          </View>
        </View>

        <View style={styles.segments}>
          {checks.map((item) => (
            <View
              key={item.label}
              style={[
                styles.segment,
                { backgroundColor: item.ready ? (allReady ? readyFg : palette.primary) : palette.border },
              ]}
            />
          ))}
        </View>

        <View style={styles.list}>
          {checks.map((item, idx) => (
            <View key={item.label}>
              {idx > 0 ? <View style={[styles.divider, { borderTopColor: palette.border }]} /> : null}
              <Pressable
                accessibilityRole="button"
                onPress={item.onPress}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                {item.ready ? (
                  <CheckCircle2 size={18} color={readyFg} strokeWidth={2.2} />
                ) : (
                  <Circle size={18} color={warnFg} strokeWidth={2.1} />
                )}
                <View style={styles.rowBody}>
                  <Text style={[styles.label, { color: palette.text, fontSize: size(14) }]} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <Text style={[styles.detail, { color: item.ready ? palette.muted : warnFg, fontSize: size(12) }]} numberOfLines={1}>
                    {item.detail}
                  </Text>
                </View>
                <ChevronRight size={15} color={palette.muted} />
              </Pressable>
            </View>
          ))}
        </View>

        <View style={styles.ctaWrap}>
          <Pressable
            accessibilityRole="button"
            onPress={onOpenBackup}
            style={({ pressed }) => [
              styles.backupBtn,
              { backgroundColor: allReady ? palette.primaryLight : palette.primary },
              pressed && styles.pressed,
            ]}
          >
            <HardDriveDownload
              size={16}
              color={allReady ? palette.primary : palette.primaryText}
              strokeWidth={2.2}
            />
            <Text
              style={[
                styles.backupText,
                { color: allReady ? palette.primary : palette.primaryText, fontSize: size(14) },
              ]}
            >
              Create backup
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 4 },
  card: { borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  shieldBadge: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  bannerCopy: { flex: 1, gap: 2 },
  title: { fontWeight: '800', letterSpacing: -0.3 },
  subtitle: { fontWeight: '600' },
  scorePill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10 },
  scoreText: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  segments: { flexDirection: 'row', gap: 6, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4 },
  segment: { flex: 1, height: 5, borderRadius: 3 },
  list: { paddingTop: 4 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, marginLeft: 44 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  rowBody: { flex: 1, gap: 1 },
  label: { fontWeight: '700' },
  detail: { fontWeight: '500' },
  ctaWrap: { paddingHorizontal: 14, paddingTop: 6, paddingBottom: 14 },
  backupBtn: {
    minHeight: 46, borderRadius: 14, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  backupText: { fontWeight: '700' },
  pressed: { opacity: 0.72 },
});
