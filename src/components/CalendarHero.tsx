import { Pressable, Text, View } from 'react-native';

import type { ScheduleViewMode } from '../logic/calendar/useScheduleCalendar';
import type { getCalendarStyles } from '../styles/calendar.styles';
import { AppIcon } from './AppIcon';

type CalendarStyles = ReturnType<typeof getCalendarStyles>;

const VIEW_MODES: { key: ScheduleViewMode; label: string }[] = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
];

export type CalendarHeroProps = {
  viewMode: ScheduleViewMode;
  styles: CalendarStyles;
  primaryTextColor: string;
  onChangeViewMode: (mode: ScheduleViewMode) => void;
  onStepPeriod: (delta: -1 | 1) => void;
  onJumpToToday: () => void;
  onAddTask: () => void;
};

export function CalendarHero({
  viewMode,
  styles,
  primaryTextColor,
  onChangeViewMode,
  onStepPeriod,
  onJumpToToday,
  onAddTask,
}: CalendarHeroProps) {
  return (
    <View style={styles.heroCard}>
      <View style={styles.headerRow}>
        <View style={styles.headerTextGroup}>
          <Text accessibilityRole="header" style={styles.headerTitle}>
            Calendar
          </Text>
          <Text style={styles.headerSubtitle}>
            Tasks, income &amp; refills across your schedule.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add task from calendar"
          onPress={onAddTask}
          style={({ pressed }) => [
            styles.addIconButton,
            pressed && styles.primaryActionPressed,
          ]}
        >
          <AppIcon name="plus" color={primaryTextColor} size={20} />
        </Pressable>
      </View>

      <View style={styles.controlsRow}>
        <View style={styles.segmentedWrap}>
          {VIEW_MODES.map((m) => {
            const active = viewMode === m.key;
            return (
              <Pressable
                key={m.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => onChangeViewMode(m.key)}
                style={[
                  styles.segmentedBtn,
                  active && styles.segmentedBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.segmentedText,
                    active && styles.segmentedTextActive,
                  ]}
                >
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.navCluster}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous period"
            onPress={() => onStepPeriod(-1)}
            style={styles.navStepBtn}
          >
            <AppIcon name="chevron-left" color="#FFFFFF" size={16} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onJumpToToday}
            style={styles.todayBtn}
          >
            <Text style={styles.todayBtnText}>Today</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next period"
            onPress={() => onStepPeriod(1)}
            style={styles.navStepBtn}
          >
            <AppIcon name="chevron-right" color="#FFFFFF" size={16} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
