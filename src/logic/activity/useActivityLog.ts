import { router, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { triggerHaptic } from '../utils/haptics';
import {
  clearActivityLog,
  listActivityLog,
  type ActivityCategory,
  type ActivityLogEntry,
} from './activityLogRepository';

export type ActivityDateGroup = {
  key: string;
  label: string;
  count: number;
  data: ActivityLogEntry[];
};

const ALL_CATEGORIES: ActivityCategory[] = [
  'all',
  'security',
  'vault',
  'folders',
  'notes',
  'tasks',
  'finance',
  'backup',
];

export function formatRelativeTime(timestampMs: number, now = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((now - timestampMs) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(timestampMs).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatTimeOfDay(timestampMs: number): string {
  return new Date(timestampMs).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function startOfLocalDay(timestampMs: number): number {
  const d = new Date(timestampMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function getDateGroupMeta(
  timestampMs: number,
  now = Date.now()
): { key: string; label: string } {
  const dayStart = startOfLocalDay(timestampMs);
  const todayStart = startOfLocalDay(now);
  const diffDays = Math.round((todayStart - dayStart) / 86_400_000);

  if (diffDays <= 0) {
    return { key: 'today', label: 'Today' };
  }
  if (diffDays === 1) {
    return { key: 'yesterday', label: 'Yesterday' };
  }

  const entryDate = new Date(timestampMs);
  const nowDate = new Date(now);
  const sameYear = entryDate.getFullYear() === nowDate.getFullYear();
  const label = entryDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });

  return { key: `day_${dayStart}`, label };
}

export function groupEntriesByDate(
  entries: ActivityLogEntry[],
  now = Date.now()
): ActivityDateGroup[] {
  const groups: ActivityDateGroup[] = [];
  const indexByKey = new Map<string, number>();

  for (const entry of entries) {
    const { key, label } = getDateGroupMeta(entry.timestampMs, now);
    const existingIdx = indexByKey.get(key);
    if (existingIdx !== undefined) {
      const group = groups[existingIdx];
      group.data.push(entry);
      group.count = group.data.length;
    } else {
      indexByKey.set(key, groups.length);
      groups.push({
        key,
        label,
        count: 1,
        data: [entry],
      });
    }
  }

  return groups;
}

export function useActivityLog() {
  const focused = useIsFocused();
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [filter, setFilterState] = useState<ActivityCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadedAt, setLoadedAt] = useState(() => Date.now());
  const [error, setError] = useState<string | null>(null);

  const loadEntries = useCallback(async (mode: 'initial' | 'refresh') => {
    if (mode === 'initial') setIsLoading(true);
    else setIsRefreshing(true);

    const res = await listActivityLog();
    if (res.ok) {
      setEntries(res.data);
      setLoadedAt(Date.now());
      setError(null);
    } else {
      setError(res.error);
    }

    if (mode === 'initial') setIsLoading(false);
    else setIsRefreshing(false);
  }, []);

  const refresh = useCallback(() => {
    triggerHaptic('light');
    void loadEntries('refresh');
  }, [loadEntries]);

  useEffect(() => {
    if (!focused) return;
    const t = setTimeout(() => {
      void loadEntries('initial');
    }, 0);
    return () => clearTimeout(t);
  }, [focused, loadEntries]);

  const setFilter = useCallback((next: ActivityCategory) => {
    triggerHaptic('selection');
    setFilterState(next);
  }, []);

  const clearFilters = useCallback(() => {
    triggerHaptic('light');
    setFilterState('all');
    setSearchQuery('');
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = Object.fromEntries(
      ALL_CATEGORIES.map((cat) => [cat, 0])
    ) as Record<ActivityCategory, number>;
    counts.all = entries.length;
    for (const entry of entries) {
      counts[entry.category] += 1;
    }
    return counts;
  }, [entries]);

  const todayCount = useMemo(() => {
    const todayStart = startOfLocalDay(loadedAt);
    let count = 0;
    for (const entry of entries) {
      if (entry.timestampMs >= todayStart) count += 1;
    }
    return count;
  }, [entries, loadedAt]);

  const filteredEntries = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== 'all' && entry.category !== filter) return false;
      if (!trimmed) return true;
      return (
        entry.title.toLowerCase().includes(trimmed) ||
        entry.detail.toLowerCase().includes(trimmed) ||
        entry.category.toLowerCase().includes(trimmed) ||
        entry.action.toLowerCase().includes(trimmed)
      );
    });
  }, [entries, filter, searchQuery]);

  const groupedEntries = useMemo(
    () => groupEntriesByDate(filteredEntries, loadedAt),
    [filteredEntries, loadedAt]
  );

  const hasActiveFilters = filter !== 'all' || searchQuery.trim().length > 0;

  function confirmClear() {
    triggerHaptic('warning');
    Alert.alert(
      'Clear Activity Log?',
      'This hides all current local activity entries. Your notes, tasks, vault items, and backups stay untouched.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Log',
          style: 'destructive',
          onPress: async () => {
            const res = await clearActivityLog();
            if (!res.ok) {
              setError(res.error);
              return;
            }
            triggerHaptic('success');
            await loadEntries('initial');
          },
        },
      ]
    );
  }

  return {
    entries: filteredEntries,
    groupedEntries,
    totalCount: entries.length,
    todayCount,
    categoryCounts,
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    hasActiveFilters,
    clearFilters,
    isLoading,
    isRefreshing,
    refresh,
    error,
    confirmClear,
    goBack: () => {
      if (router.canGoBack()) router.back();
      else router.replace('/(tabs)');
    },
  };
}
