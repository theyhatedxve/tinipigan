import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '../components/AppIcon';
import { EventCard } from '../components/EventCard';
import { usePreferences } from '../context/PreferencesContext';
import type {
  CalendarEventSummary,
  CalendarFilter,
} from '../logic/calendar/calendarLogic';
import { useCalendar } from '../logic/calendar/useCalendar';
import { getCalendarStyles } from '../styles/calendar.styles';

const FILTER_OPTIONS: { key: CalendarFilter; label: string }[] = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'today', label: 'Today' },
  { key: 'all', label: 'All' },
  { key: 'past', label: 'Past' },
];

type DaySection = {
  key: string;
  heading: string;
  dateLabel: string;
  items: CalendarEventSummary[];
};

function groupEventsByDay(events: CalendarEventSummary[]): DaySection[] {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();

  const map = new Map<string, DaySection>();

  for (const event of events) {
    const start = new Date(event.startAt);
    const dayStart = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate()
    ).getTime();
    const key = `${start.getFullYear()}-${start.getMonth()}-${start.getDate()}`;

    if (!map.has(key)) {
      const diffDays = Math.round(
        (dayStart - startOfToday) / (24 * 60 * 60 * 1000)
      );
      const shortDate = start.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });

      let heading = start.toLocaleDateString('en-US', {
        weekday: 'long',
      });
      if (diffDays === 0) heading = 'Today';
      else if (diffDays === 1) heading = 'Tomorrow';
      else if (diffDays === -1) heading = 'Yesterday';

      map.set(key, {
        key,
        heading,
        dateLabel: shortDate,
        items: [],
      });
    }

    map.get(key)?.items.push(event);
  }

  return Array.from(map.values());
}

export function CalendarScreen() {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getCalendarStyles(palette, isDark, preferences.largeText);

  const {
    events,
    filter,
    setFilter,
    isLoading,
    errorMessage,
    openNewEvent,
    openEvent,
  } = useCalendar();

  const monthHeading = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const sections = groupEventsByDay(events);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextGroup}>
            <Text accessibilityRole="header" style={styles.headerTitle}>
              Calendar
            </Text>
            <Text style={styles.headerSubtitle}>{monthHeading}</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create new event"
            onPress={openNewEvent}
            style={({ pressed }) => [
              styles.primaryAction,
              pressed && styles.primaryActionPressed,
            ]}
          >
            <Text style={styles.primaryActionLabel}>+ New event</Text>
          </Pressable>
        </View>

        <View style={styles.filterRow}>
          {FILTER_OPTIONS.map((option) => {
            const active = filter === option.key;
            return (
              <Pressable
                key={option.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(option.key)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipLabel,
                    active && styles.filterChipLabelActive,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {errorMessage ? (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator color={palette.primary} size="large" />
          </View>
        ) : events.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconTile}>
              <AppIcon name="calendar" color={palette.primary} size={24} />
            </View>
            <Text style={styles.emptyTitle}>
              {filter === 'all' ? 'No events yet' : 'No events in this view'}
            </Text>
            <Text style={styles.emptyMessage}>
              {filter === 'all'
                ? 'Schedule an event or reminder to keep track of your days.'
                : 'Switch to all events or add a new one.'}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={filter === 'all' ? openNewEvent : () => setFilter('all')}
              style={({ pressed }) => [
                styles.emptyCtaButton,
                pressed && styles.primaryActionPressed,
              ]}
            >
              <Text style={styles.primaryActionLabel}>
                {filter === 'all' ? 'Create event' : 'Show all events'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {sections.map((section) => (
              <View key={section.key} style={styles.sectionBlock}>
                <View style={styles.sectionHeaderRow}>
                  <Text
                    accessibilityRole="header"
                    style={styles.sectionHeading}
                  >
                    {section.heading}
                  </Text>
                  <Text style={styles.sectionDateLabel}>
                    {section.dateLabel}
                  </Text>
                </View>
                {section.items.map((item) => (
                  <EventCard key={item.id} event={item} onOpen={openEvent} />
                ))}
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}
