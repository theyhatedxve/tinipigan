import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  confirmEventDelete,
  isEventOnToday,
  type CalendarEventSummary,
  type CalendarFilter,
} from './calendarLogic';
import {
  listCalendarEvents,
  softDeleteCalendarEvent,
} from './calendarRepository';

export function useCalendar() {
  const isFocused = useIsFocused();
  const [events, setEvents] = useState<CalendarEventSummary[]>([]);
  const [filter, setFilter] = useState<CalendarFilter>('upcoming');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshEvents() {
    const result = await listCalendarEvents();
    if (!result.ok) {
      setErrorMessage(result.error);
      setIsLoading(false);
      return;
    }

    setErrorMessage(null);
    setEvents(result.data);
    setIsLoading(false);
  }

  useEffect(() => {
    if (!isFocused) return;

    let isMounted = true;

    async function load() {
      const result = await listCalendarEvents();
      if (!isMounted) return;

      if (!result.ok) {
        setErrorMessage(result.error);
      } else {
        setErrorMessage(null);
        setEvents(result.data);
      }
      setIsLoading(false);
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [isFocused]);

  function openNewEvent() {
    router.push('/calendar/new');
  }

  function openEvent(eventId: string) {
    router.push(`/calendar/${eventId}`);
  }

  function handleRequestDelete(event: CalendarEventSummary) {
    confirmEventDelete(event.title, async () => {
      const result = await softDeleteCalendarEvent(event.id);
      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }
      await refreshEvents();
    });
  }

  const now = Date.now();
  const filteredEvents = events.filter((event) => {
    if (filter === 'upcoming') return event.endAt >= now;
    if (filter === 'today') return isEventOnToday(event.startAt, event.endAt, now);
    if (filter === 'past') return event.endAt < now;
    return true;
  });

  const upcomingCount = events.filter((event) => event.endAt >= now).length;
  const todayCount = events.filter((event) =>
    isEventOnToday(event.startAt, event.endAt, now)
  ).length;

  return {
    events: filteredEvents,
    filter,
    setFilter,
    isLoading,
    errorMessage,
    upcomingCount,
    todayCount,
    openNewEvent,
    openEvent,
    handleRequestDelete,
  };
}
