/**
 * CivicFlow — NewsContext.
 * Loads the source-labelled news feed via services/newsClient.js (the marked
 * integration point) and exposes moderator actions for the gov moderation view.
 */

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { fetchNews, moderateNewsItem } from '../services/newsClient.js';
import { SEED_NEWS } from '../data/seed.js';

const NewsContext = createContext(null);

export function NewsProvider({ children }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moderation, setModeration] = useState(() =>
    SEED_NEWS.map((n) => ({ id: n.id, verdict: 'approved', stale: false }))
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const items = await fetchNews();
      setNews(items);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const moderate = useCallback(async (id, action) => {
    await moderateNewsItem(id, action);
    setModeration((prev) => {
      const next = prev.map((m) => {
        if (m.id !== id) return m;
        if (action === 'remove') return { ...m, removed: true };
        if (action === 'stale') return { ...m, stale: true };
        return { ...m, verdict: action, stale: false, removed: false };
      });
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      news,
      loading,
      refresh: load,
      moderation,
      moderate,
      getVerdict: (id) => moderation.find((m) => m.id === id),
    }),
    [news, loading, load, moderation, moderate]
  );

  return <NewsContext.Provider value={value}>{children}</NewsContext.Provider>;
}

export const useNews = () => {
  const ctx = useContext(NewsContext);
  if (!ctx) throw new Error('useNews must be used inside NewsProvider');
  return ctx;
};
