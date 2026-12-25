import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AnimatedBurgerButton } from './AnimatedBurgerButton';
import { FinanceGreeting } from './finance/FinanceGreeting';
import { MuniCustomizer } from './finance/MuniCustomizer';
import { usePreferences } from '../context/PreferencesContext';
import type { DashboardCounts } from '../logic/dashboard/dashboardCounts';
import { getDashboardMuniScene } from '../logic/mascot/muniLooks';
import { useLocalWeather } from '../logic/weather/useLocalWeather';
import { triggerHaptic } from '../logic/utils/haptics';
import { scaleFontSize } from '../styles/theme';

export type DashboardHeroProps = {
  message: string;
  counts: DashboardCounts;
  sidebarOpen?: boolean;
  hideMascot?: boolean;
  onOpenSidebar: () => void;
  onOpenVault: () => void;
  onOpenNotes: () => void;
  onOpenTasks: () => void;
};

export function DashboardHero({
  message,
  counts,
  sidebarOpen = false,
  hideMascot = false,
  onOpenSidebar,
  onOpenNotes,
  onOpenTasks,
  onOpenVault,
}: DashboardHeroProps) {
  const [customizing, setCustomizing] = useState(false);
  const { preferences } = usePreferences();
  const { atmosphere } = useLocalWeather();
  const { look } = getDashboardMuniScene(
    preferences.muniLook, preferences.muniBackground, atmosphere,
  );
  // Night/rainy scenes (and dark-foreground day scenes) need light ink on the shortcuts bar.
  const isNightLike = atmosphere === 'night' || atmosphere === 'rainy';
  const darkScene = isNightLike || ['hong-kong', 'taiwan'].includes(preferences.muniBackground);
  const ink = darkScene ? '#FFFFFF' : '#10091F';
  const nightTint = 'rgba(10,5,22,0.65)';
  const dayTint = darkScene ? 'rgba(10,5,22,0.2)' : 'rgba(255,255,255,0.2)';
  const tint = isNightLike ? nightTint : dayTint;
  const textColor = { color: ink, textShadowColor: darkScene ? '#10091F' : '#FFFFFF' };
  const size = (v: number) => scaleFontSize(v, preferences.largeText);
  const metrics = [
    { label: 'Credentials', value: counts.vaultItems, onPress: onOpenVault },
    { label: 'Notes', value: counts.savedNotes, onPress: onOpenNotes },
    { label: 'Tasks', value: counts.openTasks, onPress: onOpenTasks },
  ];

  return (
    <FinanceGreeting
      overlayFooter
      message={message}
      mascotImage={look.image}
      hideMascot={hideMascot}
      onCustomize={() => { triggerHaptic('light'); setCustomizing(true); }}
      headerAction={
        <AnimatedBurgerButton open={sidebarOpen} onPress={onOpenSidebar} />
      }
    >
      <View style={[styles.metricsBar, { backgroundColor: tint, borderColor: ink + '40' }]}>
        {metrics.map((metric, idx) => (
          <Pressable
            key={metric.label}
            accessibilityRole="button"
            accessibilityLabel={`${metric.value} ${metric.label}`}
            onPress={() => { triggerHaptic('light'); metric.onPress(); }}
            style={({ pressed }) => [
              styles.metricCell,
              idx > 0 && { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: ink + '40' },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.metricText, styles.metricValue, textColor, { fontSize: size(18) }]}>
              {metric.value}
            </Text>
            <Text
              style={[styles.metricText, textColor, { fontSize: size(11) }]}
              numberOfLines={1}
            >
              {metric.label}
            </Text>
          </Pressable>
        ))}
      </View>
      {customizing && <MuniCustomizer onClose={() => setCustomizing(false)} />}
    </FinanceGreeting>
  );
}

const styles = StyleSheet.create({
  metricsBar: { flexDirection: 'row', borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  metricCell: { flex: 1, alignItems: 'center', paddingVertical: 12, gap: 2 },
  metricText: {
    fontWeight: '700', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 3,
  },
  metricValue: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  pressed: { opacity: 0.72 },
});
