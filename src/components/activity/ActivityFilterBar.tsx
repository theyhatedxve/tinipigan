import { Pressable, ScrollView, Text, View } from 'react-native';

import { AppIcon } from '../AppIcon';
import type { ActivityCategory } from '../../logic/activity/activityLogRepository';
import type { ActivityLogStyles } from '../../styles/activityLog.styles';
import type { ThemeColors } from '../../styles/theme';
import { ACTIVITY_FILTERS } from './activityVisuals';

type ActivityFilterBarProps = {
  activeFilter: ActivityCategory;
  counts: Record<ActivityCategory, number>;
  onSelect: (category: ActivityCategory) => void;
  palette: ThemeColors;
  styles: ActivityLogStyles;
};

export function ActivityFilterBar({
  activeFilter,
  counts,
  onSelect,
  palette,
  styles,
}: ActivityFilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filterScroll}
    >
      {ACTIVITY_FILTERS.map((item) => {
        const active = activeFilter === item.id;
        const count = counts[item.id] ?? 0;

        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${item.label}, ${count} ${count === 1 ? 'event' : 'events'}`}
            onPress={() => onSelect(item.id)}
            style={({ pressed }) => [
              styles.filterChip,
              active && styles.filterChipActive,
              pressed && styles.pressed,
            ]}
          >
            <AppIcon
              name={item.icon}
              size={14}
              color={active ? palette.primary : palette.muted}
              strokeWidth={active ? 2.2 : 1.9}
            />
            <Text
              style={[
                styles.filterChipText,
                active && styles.filterChipTextActive,
              ]}
            >
              {item.label}
            </Text>
            {count > 0 ? (
              <View
                style={[
                  styles.filterCountPill,
                  active && styles.filterCountPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterCountText,
                    active && styles.filterCountTextActive,
                  ]}
                >
                  {count}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
