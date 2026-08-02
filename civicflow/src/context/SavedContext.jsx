/**
 * CivicFlow — SavedContext.
 * The per-user "Saved" list (reports bookmarked via the Save action on map
 * popups / report detail). Surfaced through the sidebar "Saved" item → Saved
 * drawer. Persisted to localStorage. Distinct from the Watchlist (Track) —
 * Save = bookmark for later, Track = follow status updates.
 */

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

const LS_SAVED = 'civicflow.saved.v1';

function readSaved() {
  try {
    const raw = localStorage.getItem(LS_SAVED);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

const SavedContext = createContext(null);

export function SavedProvider({ children }) {
  const [ids, setIds] = useState(readSaved);

  useEffect(() => {
    try {
      localStorage.setItem(LS_SAVED, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
  }, [ids]);

  const toggleSave = useCallback((id) => {
    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }, []);

  const addSave = useCallback((id) => {
    setIds((prev) => (prev.includes(id) ? prev : [id, ...prev]));
  }, []);

  const value = useMemo(
    () => ({
      saved: ids,
      isSaved: (id) => ids.includes(id),
      toggleSave,
      addSave,
    }),
    [ids, toggleSave, addSave]
  );

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export const useSaved = () => {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error('useSaved must be used inside SavedProvider');
  return ctx;
};
