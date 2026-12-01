import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import { useAuth } from '../../context/AuthContext';
import {
  EMPTY_DASHBOARD_COUNTS,
  loadDashboardCounts,
  type DashboardCounts,
} from './dashboardCounts';
import { dashboardModules, formatModuleStatus } from './dashboardModules';

export function useDashboard() {
  const { lockNow } = useAuth();
  const isFocused = useIsFocused();
  const [counts, setCounts] = useState<DashboardCounts>(EMPTY_DASHBOARD_COUNTS);

  useEffect(() => {
    if (!isFocused) return;

    let isMounted = true;

    async function refreshCounts() {
      const latestCounts = await loadDashboardCounts();
      if (isMounted) {
        setCounts(latestCounts);
      }
    }

    refreshCounts();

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

  function openSettings() {
    router.push('/settings');
  }

  return {
    counts,
    cards,
    openSettings,
    lockNow,
  };
}
