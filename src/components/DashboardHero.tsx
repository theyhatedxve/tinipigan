import { Pressable, Text, View } from 'react-native';

import type { DashboardCounts } from '../logic/dashboard/dashboardCounts';
import type { getDashboardStyles } from '../styles/dashboard.styles';
import { AppIcon } from './AppIcon';

type DashboardStyles = ReturnType<typeof getDashboardStyles>;

export type DashboardHeroProps = {
  greeting: string;
  dateLabel: string;
  counts: DashboardCounts;
  styles: DashboardStyles;
  onOpenSidebar: () => void;
  onOpenVault: () => void;
  onOpenNotes: () => void;
  onOpenTasks: () => void;
};

export function DashboardHero({
  greeting,
  dateLabel,
  counts,
  styles,
  onOpenSidebar,
  onOpenNotes,
  onOpenTasks,
  onOpenVault,
}: DashboardHeroProps) {
  const metrics = [
    { label: 'Credentials', value: counts.vaultItems, onPress: onOpenVault },
    { label: 'Notes', value: counts.savedNotes, onPress: onOpenNotes },
    { label: 'Tasks', value: counts.openTasks, onPress: onOpenTasks },
  ];

  return (
    <View style={styles.heroCard}>
      <View style={styles.heroTopRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open sidebar menu"
          hitSlop={8}
          onPress={onOpenSidebar}
          style={({ pressed }) => [
            styles.heroMenuBtn,
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="menu" color="#FFFFFF" size={22} />
        </Pressable>

        <Text style={styles.heroDateText}>{dateLabel}</Text>
      </View>

      <View style={styles.heroGreetingWrap}>
        <Text accessibilityRole="header" style={styles.greetingTitle}>
          {greeting}
        </Text>
        <Text style={styles.greetingSubtitle}>
          Your Life OS summary at a glance.
        </Text>
      </View>

      <View style={styles.totalsStrip}>
        {metrics.map((metric, idx) => (
          <Pressable
            key={metric.label}
            accessibilityRole="button"
            accessibilityLabel={`${metric.value} ${metric.label}`}
            onPress={metric.onPress}
            style={({ pressed }) => [
              styles.totalCell,
              idx > 0 && styles.totalCellBorder,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.totalCount}>{metric.value}</Text>
            <Text style={styles.totalLabel} numberOfLines={1}>
              {metric.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
