import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EventCard } from '../components/EventCard';
import type { CalendarFilter } from '../logic/calendar/calendarLogic';
import { useCalendar } from '../logic/calendar/useCalendar';
import { calendarStyles as styles } from '../styles/calendar.styles';
import { colors } from '../styles/theme';

const FILTER_OPTIONS: { key: CalendarFilter; label: string }[] = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'today', label: 'Today' },
  { key: 'all', label: 'All' },
  { key: 'past', label: 'Past' },
];

export function CalendarScreen() {
  const {
    events,
    filter,
    setFilter,
    isLoading,
    errorMessage,
    upcomingCount,
    todayCount,
    openNewEvent,
    openEvent,
    handleRequestDelete,
  } = useCalendar();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContainer}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextGroup}>
            <Text accessibilityRole="header" style={styles.headerTitle}>
              Calendar
            </Text>
            <Text style={styles.headerSubtitle}>
              {todayCount} today · {upcomingCount} upcoming
            </Text>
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
            <Text style={styles.primaryActionLabel}>+ New</Text>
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
            <ActivityIndicator color={colors.primary} size="large" />
          </View>
        ) : events.length === 0 ? (
          <View style={styles.centerState}>
            <Text style={styles.emptyEmoji}>▦</Text>
            <Text style={styles.emptyTitle}>No events in this view</Text>
            <Text style={styles.emptyMessage}>
              Tap "+ New" to schedule an event or local reminder.
            </Text>
          </View>
        ) : (
          <FlatList
            data={events}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <EventCard
                event={item}
                onOpen={openEvent}
                onDelete={handleRequestDelete}
              />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
