import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import { useAuth } from '../../context/AuthContext';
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
import {
  DEFAULT_WORLD_CLOCKS,
  EXTRA_WORLD_CLOCKS,
  formatWorldClockReading,
  type WorldClockCity,
} from './worldClocks';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning.';
  if (hour < 18) return 'Good afternoon.';
  return 'Good evening.';
}

export function useDashboard() {
  const { lockNow, biometricEnabled } = useAuth();
  const isFocused = useIsFocused();
  const [counts, setCounts] = useState<DashboardCounts>(EMPTY_DASHBOARD_COUNTS);
  const [overview, setOverview] = useState<DashboardOverviewData>(
    EMPTY_DASHBOARD_OVERVIEW
  );
  const [now, setNow] = useState<Date>(() => new Date());
  const [clockCities, setClockCities] = useState<WorldClockCity[]>(
    DEFAULT_WORLD_CLOCKS
  );
  const [showCityPicker, setShowCityPicker] = useState(false);

  useEffect(() => {
    if (!isFocused) return;

    let isMounted = true;

    async function refreshDashboard() {
      const [latestCounts, latestOverview] = await Promise.all([
        loadDashboardCounts(),
        loadDashboardOverview(),
      ]);
      if (isMounted) {
        setCounts(latestCounts);
        setOverview(latestOverview);
      }
    }

    void refreshDashboard();

    return () => {
      isMounted = false;
    };
  }, [isFocused]);

  // Live 1-second tick for World Clocks while Dashboard is focused.
  useEffect(() => {
    if (!isFocused) return;
    setNow(new Date());
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, [isFocused]);

  function addClockCity(city: WorldClockCity) {
    setClockCities((prev) => {
      if (prev.some((c) => c.id === city.id)) return prev;
      return [...prev, city];
    });
    setShowCityPicker(false);
  }

  function removeClockCity(cityId: string) {
    setClockCities((prev) =>
      prev.filter((c) => c.id !== cityId || c.isLocal)
    );
  }

  const availableCities = EXTRA_WORLD_CLOCKS.filter(
    (extra) => !clockCities.some((c) => c.id === extra.id)
  );

  const worldClocks = clockCities.map((city) =>
    formatWorldClockReading(city, now)
  );

  const protectionChecks = [
    {
      label: 'Encryption',
      detail: 'SQLCipher + AES-256-GCM',
      ready: true,
    },
    {
      label: 'Auto-lock',
      detail: 'Locks after 60s',
      ready: true,
    },
    {
      label: 'Biometrics',
      detail: biometricEnabled ? 'Quick unlock active' : 'Master password',
      ready: true,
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

  return {
    greeting: getGreeting(),
    counts,
    overview,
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
