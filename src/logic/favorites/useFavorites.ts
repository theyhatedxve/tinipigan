import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  listFavorites,
  toggleFavorite,
  type FavoriteItemView,
  type FavoriteTargetType,
} from './favoritesRepository';

export function useFavorites() {
  const focused = useIsFocused();
  const [items, setItems] = useState<FavoriteItemView[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);

  const loadAll = useCallback(async () => {
    const result = await listFavorites();
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setItems(result.data);
  }, []);

  const reload = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      await loadAll();
    } catch {
      setError('Could not load favorites.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }, [loadAll]);

  useEffect(() => {
    if (focused) void reload();
  }, [focused, reload]);

  async function removeFavorite(
    targetType: FavoriteTargetType,
    targetId: string
  ) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await toggleFavorite(targetType, targetId);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      await loadAll();
    } catch {
      setError('Could not update favorites.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return {
    items,
    busy,
    error,
    removeFavorite,
  };
}
