import { useCallback, useEffect, useState } from 'react';

const WATCHLIST_KEY = 'mcu-saga-watchlist-v1';
const RECENT_KEY = 'mcu-saga-recent-v1';

function readIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<string[]>(() => readIds(WATCHLIST_KEY));
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() => readIds(RECENT_KEY));

  useEffect(() => {
    try {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
    } catch {
      /* ignore storage quota errors */
    }
  }, [watchlist]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentlyViewed));
    } catch {
      /* ignore storage quota errors */
    }
  }, [recentlyViewed]);

  const toggleWatchlist = useCallback((id: string) => {
    setWatchlist((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]));
  }, []);

  const isInWatchlist = useCallback((id: string) => watchlist.includes(id), [watchlist]);

  const markViewed = useCallback((id: string) => {
    setRecentlyViewed((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 12));
  }, []);

  const clearRecent = useCallback(() => setRecentlyViewed([]), []);

  return {
    watchlist,
    recentlyViewed,
    toggleWatchlist,
    isInWatchlist,
    markViewed,
    clearRecent,
  };
}
