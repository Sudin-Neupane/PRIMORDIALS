/**
 * CivicFlow — WatchlistContext.
 * The single source of truth for "reports a user is following" (the Track
 * action). Surfaced in the right-rail "Track Your Report" widget and the My
 * Reports "Tracked" tab — one data source, no parallel tracking lists.
 * Persisted to localStorage (per-user demo store).
 */

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

const LS_WATCH = 'civicflow.watchlist.v1';

function readWatchlist() {
  try {
    const raw = localStorage.getItem(LS_WATCH);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

const WatchlistContext = createContext(null);

export function WatchlistProvider({ children }) {
  const [ids, setIds] = useState(readWatchlist);

  useEffect(() => {
    try {
      localStorage.setItem(LS_WATCH, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
  }, [ids]);

  const toggleWatch = useCallback((id) => {
    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }, []);

  const addWatch = useCallback((id) => {
    setIds((prev) => (prev.includes(id) ? prev : [id, ...prev]));
  }, []);

  const removeWatch = useCallback((id) => {
    setIds((prev) => prev.filter((x) => x !== id));
  }, []);

  const value = useMemo(
    () => ({
      watchlist: ids,
      isPinned: (id) => ids.includes(id),
      toggleWatch,
      addWatch,
      removeWatch,
    }),
    [ids, toggleWatch, addWatch, removeWatch]
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export const useWatchlist = () => {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error('useWatchlist must be used inside WatchlistProvider');
  return ctx;
};
