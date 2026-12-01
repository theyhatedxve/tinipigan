import { Pressable, Text, View } from 'react-native';
import {
  formatEventScheduleLabel,
  formatReminderBadge,
  type CalendarEventSummary,
} from '../logic/calendar/calendarLogic';
import { calendarStyles as styles } from '../styles/calendar.styles';

export type EventCardProps = {
  event: CalendarEventSummary;
  onOpen: (id: string) => void;
  onDelete: (event: CalendarEventSummary) => void;
};

export function EventCard({ event, onOpen, onDelete }: EventCardProps) {
  const scheduleLabel = formatEventScheduleLabel(
    event.startAt,
    event.endAt,
    event.allDay
  );
  const reminderLabel = formatReminderBadge(event.reminderOffsetMinutes);

  return (
    <View style={styles.card}>
      <View style={styles.accentStripe} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit event ${event.title}. ${scheduleLabel}`}
        onPress={() => onOpen(event.id)}
        style={({ pressed }) => [
          styles.cardMainArea,
          pressed && styles.cardPressed,
        ]}
      >
        <Text style={styles.cardTitle} numberOfLines={2}>
          {event.title}
        </Text>

        <Text style={styles.scheduleText}>{scheduleLabel}</Text>

        {event.locationText || reminderLabel ? (
          <View style={styles.metaRow}>
            {event.locationText ? (
              <Text style={styles.metaText} numberOfLines={1}>
                📍 {event.locationText}
              </Text>
            ) : null}

            {reminderLabel ? (
              <View style={styles.reminderBadge}>
                <Text style={styles.reminderBadgeText}>{reminderLabel}</Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Delete ${event.title}`}
        onPress={() => onDelete(event)}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteText}>✕</Text>
      </Pressable>
    </View>
  );
}
