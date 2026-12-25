import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  type DimensionValue,
  type ViewStyle,
} from 'react-native';

import { usePreferences } from '../context/PreferencesContext';

export function SkeletonBox({
  width = '100%',
  height = 14,
  borderRadius = 8,
  style,
}: {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}) {
  const { isDark, preferences } = usePreferences();
  const [pulse] = useState(() => new Animated.Value(preferences.reduceMotion ? 0.75 : 0.45));
  const bg = isDark ? '#261C3B' : '#EAE2F8';

  useEffect(() => {
    if (preferences.reduceMotion) {
      pulse.setValue(0.75);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 680,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.42,
          duration: 680,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [preferences.reduceMotion, pulse]);

  return (
    <Animated.View
      style={[
        { width, height, borderRadius, backgroundColor: bg, opacity: pulse },
        style,
      ]}
    />
  );
}

export function SkeletonListCard({ rows = 4 }: { rows?: number }) {
  const { palette } = usePreferences();
  return (
    <View
      accessibilityLabel="Loading"
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <View key={idx}>
          {idx > 0 ? (
            <View style={[styles.divider, { borderTopColor: palette.border }]} />
          ) : null}
          <View style={styles.row}>
            <SkeletonBox width={36} height={36} borderRadius={11} />
            <View style={styles.rowBody}>
              <SkeletonBox width="58%" height={13} borderRadius={6} />
              <SkeletonBox width="36%" height={10} borderRadius={5} />
            </View>
            <SkeletonBox width={42} height={14} borderRadius={7} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  const { palette } = usePreferences();
  return (
    <View accessibilityLabel="Loading" style={styles.grid}>
      {Array.from({ length: count }).map((_, idx) => (
        <View
          key={idx}
          style={[
            styles.gridCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <SkeletonBox width={38} height={38} borderRadius={11} />
          <View style={styles.gridBody}>
            <SkeletonBox width="70%" height={13} borderRadius={6} />
            <SkeletonBox width="45%" height={10} borderRadius={5} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function SkeletonCards({ count = 3 }: { count?: number }) {
  const { palette } = usePreferences();
  return (
    <View accessibilityLabel="Loading" style={styles.stack}>
      {Array.from({ length: count }).map((_, idx) => (
        <View
          key={idx}
          style={[
            styles.panel,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.panelHeader}>
            <SkeletonBox width={34} height={34} borderRadius={10} />
            <View style={styles.rowBody}>
              <SkeletonBox width="52%" height={13} borderRadius={6} />
              <SkeletonBox width="32%" height={10} borderRadius={5} />
            </View>
            <SkeletonBox width={54} height={22} borderRadius={11} />
          </View>
          <SkeletonBox width="100%" height={10} borderRadius={5} />
          <SkeletonBox width="76%" height={10} borderRadius={5} />
        </View>
      ))}
    </View>
  );
}

export function SkeletonDashboard() {
  const { palette } = usePreferences();
  return (
    <View accessibilityLabel="Loading dashboard" style={styles.stack}>
      <View style={styles.twoCol}>
        {[0, 1].map((idx) => (
          <View
            key={idx}
            style={[
              styles.kpiCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <SkeletonBox width="48%" height={12} borderRadius={6} />
            <SkeletonBox width="72%" height={22} borderRadius={7} />
            <SkeletonBox width="100%" height={42} borderRadius={10} />
          </View>
        ))}
      </View>
      <SkeletonListCard rows={3} />
      <SkeletonGrid count={4} />
    </View>
  );
}

export function SkeletonFinance() {
  const { palette } = usePreferences();
  return (
    <View accessibilityLabel="Loading finance data" style={styles.stack}>
      <View
        style={[
          styles.panel,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <SkeletonBox width="36%" height={11} borderRadius={5} />
        <SkeletonBox width="62%" height={28} borderRadius={8} />
        <View style={styles.twoCol}>
          <SkeletonBox width="47%" height={36} borderRadius={12} />
          <SkeletonBox width="47%" height={36} borderRadius={12} />
        </View>
      </View>
      <View style={styles.twoCol}>
        {[0, 1].map((idx) => (
          <View
            key={idx}
            style={[
              styles.kpiCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <SkeletonBox width="50%" height={11} borderRadius={5} />
            <SkeletonBox width="68%" height={20} borderRadius={7} />
          </View>
        ))}
      </View>
      <SkeletonListCard rows={4} />
    </View>
  );
}

export function SkeletonCalendar() {
  const { palette } = usePreferences();
  return (
    <View accessibilityLabel="Loading calendar" style={styles.stack}>
      <View
        style={[
          styles.panel,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <View style={styles.panelHeader}>
          <SkeletonBox width={30} height={30} borderRadius={15} />
          <SkeletonBox width="44%" height={16} borderRadius={7} />
          <SkeletonBox width={30} height={30} borderRadius={15} />
        </View>
        <View style={styles.calGrid}>
          {Array.from({ length: 28 }).map((_, idx) => (
            <SkeletonBox key={idx} width="12.2%" height={32} borderRadius={10} />
          ))}
        </View>
      </View>
      <SkeletonListCard rows={3} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    marginLeft: 62,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  rowBody: {
    flex: 1,
    gap: 7,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridCard: {
    width: '48.4%',
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 15,
    gap: 14,
  },
  gridBody: {
    gap: 7,
  },
  stack: {
    gap: 12,
  },
  panel: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 15,
    gap: 12,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    gap: 10,
  },
  calGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
});
