import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import {
  EMPTY_DASHBOARD_COUNTS,
  loadDashboardCounts,
  type DashboardCounts,
} from './dashboardCounts';
import { dashboardModules, formatModuleStatus } from './dashboardModules';
import {
  EMPTY_DASHBOARD_OVERVIEW,
  loadDashboardOverview,
  type DashboardOverviewData,
} from './dashboardOverview';
import { useMuniHomeMessage } from './useMuniHomeMessage';
import { hasSeenMuniTour, markMuniTourSeen } from '../mascot/muniTourStorage';
import {
  DEFAULT_WORLD_CLOCKS,
  WORLD_CLOCK_CATALOG,
  formatWorldClockReading,
  loadWorldClocks,
  saveWorldClocks,
  type WorldClockCity,
} from './worldClocks';

export function useDashboard() {
  const { lockNow } = useAuth();
  const { preferences } = usePreferences();
  const isFocused = useIsFocused();
  const [counts, setCounts] = useState<DashboardCounts>(EMPTY_DASHBOARD_COUNTS);
  const [overview, setOverview] = useState<DashboardOverviewData>(
    EMPTY_DASHBOARD_OVERVIEW
  );
  const [now, setNow] = useState<Date>(() => new Date());
  const muniMessage = useMuniHomeMessage(isFocused, overview, preferences.displayName, now);
  const localDay = now.toDateString();
  const [clockCities, setClockCities] = useState<WorldClockCity[]>(
    DEFAULT_WORLD_CLOCKS
  );
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [showMuniTour, setShowMuniTour] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isFocused) return;

    let isMounted = true;

    async function refreshDashboard() {
      try {
        const [latestCounts, latestOverview, savedClocks, tourSeen] = await Promise.all([
          loadDashboardCounts(),
          loadDashboardOverview(),
          loadWorldClocks(),
          hasSeenMuniTour(),
        ]);
        if (isMounted) {
          setCounts(latestCounts);
          setOverview(latestOverview);
          setClockCities(savedClocks);
          if (!tourSeen) setShowMuniTour(true);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void refreshDashboard();

    return () => {
      isMounted = false;
    };
  }, [isFocused, localDay]);

  // Live 1-second tick for World Clocks while Dashboard is focused.
  useEffect(() => {
    if (!isFocused) return;
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, [isFocused]);

  function addClockCity(city: WorldClockCity) {
    setClockCities((prev) => {
      if (prev.some((c) => c.id === city.id)) return prev;
      const next = [...prev, city];
      void saveWorldClocks(next);
      return next;
    });
  }

  function removeClockCity(cityId: string) {
    setClockCities((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((c) => c.id !== cityId);
      void saveWorldClocks(next);
      return next;
    });
  }

  const availableCities = WORLD_CLOCK_CATALOG.filter(
    (extra) => !clockCities.some((c) => c.id === extra.id)
  );

  const worldClocks = clockCities.map((city) =>
    formatWorldClockReading(city, now)
  );

  function formatBackupDetail(
    lastBackupAt: number | null,
    nowMs: number
  ): string {
    if (!lastBackupAt) return 'Not backed up yet';
    const diffDays = Math.max(
      0,
      Math.floor((nowMs - lastBackupAt) / (24 * 60 * 60 * 1000))
    );
    if (diffDays === 0) return 'Backed up today';
    if (diffDays === 1) return 'Backed up 1 day ago';
    return `Backed up ${diffDays} days ago`;
  }

  const autoLockMins = preferences.autoLockMinutes ?? 5;
  const protectionChecks = [
    {
      label: 'Backup',
      detail: formatBackupDetail(overview.lastBackupAt, now.getTime()),
      ready: overview.lastBackupAt !== null,
      onPress: () => router.push('/settings/backup'),
    },
    {
      label: 'Auto-lock',
      detail: `Locks after ${autoLockMins} ${autoLockMins === 1 ? 'min' : 'mins'}`,
      ready: autoLockMins > 0,
      onPress: () => router.push('/settings/security'),
    },
    {
      label: 'Recovery',
      detail: overview.hasRecoveryCode ? 'Code is ready' : 'Not set up yet',
      ready: overview.hasRecoveryCode,
      onPress: () => router.push('/settings/security'),
    },
  ];
  const readyCheckCount = protectionChecks.filter((c) => c.ready).length;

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

  function finishMuniTour() {
    setShowMuniTour(false);
    void markMuniTourSeen();
  }

  return {
    isLoading,
    showMuniTour,
    finishMuniTour,
    counts,
    overview,
    muniMessage,
    worldClocks,
    availableCities,
    showCityPicker,
    setShowCityPicker,
    addClockCity,
    removeClockCity,
    protectionChecks,
    readyCheckCount,
    cards,
    openTasks: () => router.navigate('/(tabs)/tasks'),
    openNotes: () => router.navigate('/(tabs)/notes'),
    openVault: () => router.push('/vault'),
    openFinance: () => router.push('/finance'),
    openBackup: () => router.push('/settings/backup'),
    openSettings: () => router.push('/settings'),
    openTaskById: (id: string) => router.push(`/tasks/${id}`),
    lockNow,
  };
}
