import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { getNextCalendarEvent, type UpcomingCalendarEvent } from '../calendar/calendarRepository';
import { listTodayDoseOccurrences, type DoseOccurrenceView } from '../medicine/doseRepository';
import type { DashboardOverviewData } from './dashboardOverview';
import { buildMuniHomeMessages } from './muniHomeMessages';

const rotationMs = 20_000;
const calendarLookaheadMs = 24 * 60 * 60_000;

export function useMuniHomeMessage(
  focused: boolean,
  overview: DashboardOverviewData,
  displayName: string,
  now: Date,
) {
  const [rotation, setRotation] = useState(0);
  const [calendarEvent, setCalendarEvent] = useState<UpcomingCalendarEvent | null>(null);
  const [doses, setDoses] = useState<DoseOccurrenceView[]>([]);

  useEffect(() => {
    if (!focused) return;
    let request = 0;
    let timer: ReturnType<typeof setInterval> | undefined;

    async function refresh(advance: boolean) {
      const current = ++request;
      const timestamp = Date.now();
      const [event, medicine] = await Promise.all([
        getNextCalendarEvent(timestamp, timestamp + calendarLookaheadMs),
        listTodayDoseOccurrences(timestamp),
      ]);
      if (current !== request) return;
      setCalendarEvent(event.ok ? event.data : null);
      setDoses(medicine.ok ? medicine.data : []);
      setRotation(previous => advance ? previous + 1 : 0);
    }

    function stop() {
      request += 1;
      clearInterval(timer);
    }

    function start() {
      stop();
      void refresh(false);
      timer = setInterval(() => void refresh(true), rotationMs);
    }

    if (AppState.currentState === 'active') start();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') start();
      else stop();
    });
    return () => {
      stop();
      subscription.remove();
    };
  }, [focused]);

  const messages = buildMuniHomeMessages({ overview, calendarEvent, doses, displayName, now });
  return messages[rotation % messages.length];
}
