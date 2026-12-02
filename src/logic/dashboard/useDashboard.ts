import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import { useAuth } from '../../context/AuthContext';
import {
  EMPTY_DASHBOARD_COUNTS,
  loadDashboardCounts,
  loadDashboardUpNext,
  type DashboardCounts,
  type DashboardUpNextItem,
} from './dashboardCounts';
import { dashboardModules, formatModuleStatus } from './dashboardModules';

function formatTodayEyebrow(): string {
  const formatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  return `TODAY · ${formatted.toUpperCase()}`;
}

export function useDashboard() {
  const { lockNow } = useAuth();
  const isFocused = useIsFocused();
  const [counts, setCounts] = useState<DashboardCounts>(EMPTY_DASHBOARD_COUNTS);
  const [upNext, setUpNext] = useState<DashboardUpNextItem[]>([]);

  useEffect(() => {
    if (!isFocused) return;

    let isMounted = true;

    async function refreshDashboard() {
      const [latestCounts, latestUpNext] = await Promise.all([
        loadDashboardCounts(),
        loadDashboardUpNext(),
      ]);
      if (isMounted) {
        setCounts(latestCounts);
        setUpNext(latestUpNext);
      }
    }

    void refreshDashboard();

    return () => {
      isMounted = false;
    };
  }, [isFocused]);

  const cards = dashboardModules.map((module) => {
    const targetRoute = module.route;

    return {
      key: module.key,
      icon: module.icon,
      title: module.title,
      description: module.description,
      statusText: formatModuleStatus(module.key, counts),
      onPress: targetRoute ? () => router.navigate(targetRoute) : undefined,
    };
  });

  const taskText =
    counts.openTasks === 1 ? '1 open task' : `${counts.openTasks} open tasks`;
  const eventText =
    counts.upcomingEvents === 1
      ? '1 upcoming event'
      : `${counts.upcomingEvents} upcoming events`;

  return {
    todayEyebrow: formatTodayEyebrow(),
    daySummary: `${taskText} · ${eventText}`,
    counts,
    upNext,
    cards,
    openTodayTasks: () => router.navigate('/(tabs)/tasks'),
    openSettings: () => router.push('/settings'),
    lockNow,
  };
}
