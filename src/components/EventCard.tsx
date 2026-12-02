import { Pressable, Text, View } from 'react-native';

import { AppIcon } from './AppIcon';
import { usePreferences } from '../context/PreferencesContext';
import type { CalendarEventSummary } from '../logic/calendar/calendarLogic';
import { getCalendarStyles } from '../styles/calendar.styles';

export type EventCardProps = {
  event: CalendarEventSummary;
  onOpen: (id: string) => void;
  onDelete?: (event: CalendarEventSummary) => void;
};

function formatEventTimeRange(
  startAt: number,
  endAt: number,
  allDay: boolean
): string {
  if (allDay) return 'All day';

  const start = new Date(startAt);
  const end = new Date(endAt);

  const startHour = start.getHours();
  const endHour = end.getHours();
  const samePeriod = (startHour < 12) === (endHour < 12);

  const endText = end.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (samePeriod) {
    const startNoPeriod = start
      .toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })
      .replace(/\s?(AM|PM)$/i, '');
    return `${startNoPeriod}–${endText}`;
  }

  const startText = start.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${startText}–${endText}`;
}

export function EventCard({ event, onOpen }: EventCardProps) {
  const { palette, isDark, preferences } = usePreferences();
  const styles = getCalendarStyles(palette, isDark, preferences.largeText);

  const timeRange = formatEventTimeRange(
    event.startAt,
    event.endAt,
    event.allDay
  );
  const subtitle = event.locationText
    ? `${timeRange} · ${event.locationText}`
    : timeRange;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Edit event ${event.title}. ${subtitle}`}
      onPress={() => onOpen(event.id)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.cardIconTile}>
        <AppIcon name="calendar" color={palette.primary} size={20} />
      </View>

      <View style={styles.cardTextWrap}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {event.title}
        </Text>
        <Text style={styles.scheduleText} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      <AppIcon name="chevron-right" color={palette.muted} size={18} />
    </Pressable>
  );
}
