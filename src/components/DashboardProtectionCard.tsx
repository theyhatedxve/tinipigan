import { Pressable, Text, View } from 'react-native';

import type { getDashboardStyles } from '../styles/dashboard.styles';

type DashboardStyles = ReturnType<typeof getDashboardStyles>;

export type ProtectionCheckItem = {
  label: string;
  detail: string;
  ready: boolean;
  onPress: () => void;
};

export type DashboardProtectionCardProps = {
  checks: ProtectionCheckItem[];
  readyCount: number;
  styles: DashboardStyles;
  onOpenBackup: () => void;
};

export function DashboardProtectionCard({
  checks,
  readyCount,
  styles,
  onOpenBackup,
}: DashboardProtectionCardProps) {
  const total = Math.max(1, checks.length);
  const progressPct = Math.round((readyCount / total) * 100);
  const allReady = readyCount === checks.length;

  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Vault Protection</Text>
        <Text style={styles.liveLabel}>
          {allReady ? 'All ready' : 'Needs setup'}
        </Text>
      </View>

      <View style={styles.protectionSummaryRow}>
        <Text style={styles.protectionStatusText}>
          {readyCount} of {checks.length} ready
        </Text>
        <View style={styles.protectionTrack}>
          <View
            style={[styles.protectionFill, { width: `${progressPct}%` }]}
          />
        </View>
      </View>

      <View style={styles.listWrap}>
        {checks.map((item, idx) => (
          <Pressable
            key={item.label}
            accessibilityRole="button"
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.listRow,
              idx > 0 && styles.listRowDivider,
              pressed && styles.pressed,
            ]}
          >
            <View
              style={
                item.ready ? styles.checkDotReady : styles.checkDotPending
              }
            />
            <Text style={[styles.rowTitle, { flex: 1 }]}>{item.label}</Text>
            <Text style={styles.rowSubtitle}>{item.detail}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onOpenBackup}
        style={({ pressed }) => [
          styles.backupCta,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.backupCtaLabel}>Create Backup</Text>
      </Pressable>
    </View>
  );
}
