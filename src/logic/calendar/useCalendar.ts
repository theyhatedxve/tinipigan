import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import type { TaskSummary } from '../tasks/taskLogic';
import { listTasks } from '../tasks/taskRepository';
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
  const [dueTasks, setDueTasks] = useState<TaskSummary[]>([]);
  const [filter, setFilter] = useState<CalendarFilter>('upcoming');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshEvents() {
    const [eventsRes, tasksRes] = await Promise.all([
      listCalendarEvents(),
      listTasks(),
    ]);
    if (!eventsRes.ok) {
      setErrorMessage(eventsRes.error);
      setIsLoading(false);
      return;
    }

    setErrorMessage(null);
    setEvents(eventsRes.data);
    if (tasksRes.ok) {
      setDueTasks(
        tasksRes.data.filter((t) => t.status !== 'done' && t.dueAt !== null)
      );
    }
    setIsLoading(false);
  }

  useEffect(() => {
    if (!isFocused) return;

    let isMounted = true;

    async function load() {
      const [eventsRes, tasksRes] = await Promise.all([
        listCalendarEvents(),
        listTasks(),
      ]);
      if (!isMounted) return;

      if (!eventsRes.ok) {
        setErrorMessage(eventsRes.error);
      } else {
        setErrorMessage(null);
        setEvents(eventsRes.data);
        if (tasksRes.ok) {
          setDueTasks(
            tasksRes.data.filter((t) => t.status !== 'done' && t.dueAt !== null)
          );
        }
      }
      setIsLoading(false);
    }

    void load();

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

  function openTask(taskId: string) {
    router.push(`/tasks/${taskId}`);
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

  const [now] = useState(() => Date.now());
  const filteredEvents = events.filter((event) => {
    if (filter === 'upcoming') return event.endAt >= now;
    if (filter === 'today') return isEventOnToday(event.startAt, event.endAt, now);
    if (filter === 'past') return event.endAt < now;
    return true;
  });

  const filteredTasks = dueTasks.filter((task) => {
    if (task.dueAt === null) return false;
    if (filter === 'upcoming') return true; // includes overdue + upcoming open tasks
    if (filter === 'today') return isEventOnToday(task.dueAt, task.dueAt, now);
    if (filter === 'past') return task.dueAt < now;
    return true;
  });

  const upcomingCount = events.filter((event) => event.endAt >= now).length;
  const todayCount = events.filter((event) =>
    isEventOnToday(event.startAt, event.endAt, now)
  ).length;

  return {
    events: filteredEvents,
    dueTasks: filteredTasks,
    filter,
    setFilter,
    isLoading,
    errorMessage,
    upcomingCount,
    todayCount,
    openNewEvent,
    openEvent,
    openTask,
    handleRequestDelete,
  };
}
