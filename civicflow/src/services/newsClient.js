/**
 * CivicFlow — News client (STUB / INTEGRATION POINT).
 *
 * The real news ingestion pipeline (RSS/API adapters, refresh scheduler,
 * dedupe, moderation queue) is a backend integration. For this demo build we
 * serve the 5 approved real seed items from §6.11 only — never invented
 * incidents. See handoff/news_sources.md for the approved-source policy.
 *
 * ── TO PLUG IN A REAL FEED ────────────────────────────────────────────────
 * Replace the body of `fetchNews()` with a request to your aggregator, e.g.:
 *   const res = await fetch(`${process.env.REACT_APP_API_URL}/api/news?freshness=72h&page=1`);
 *   return res.json();   // normalised: { id, headline:{en,np}, summary, source,
 *                        // sourceUrl, publishedAt, location, category }
 * Keep the same shape so NewsContext / NewsCard need no changes.
 * ──────────────────────────────────────────────────────────────────────────
 */

import { SEED_NEWS } from '../data/seed.js';
import { getEnv } from './env.js';

export const NEWS_REFRESH_MINUTES = Number(getEnv('REACT_APP_NEWS_REFRESH_MINUTES', '30'));

/** Returns normalised, source-labelled news items sorted by recency. */
export async function fetchNews({ freshnessWindow = '30d' } = {}) {
  // Simulated latency
  await new Promise((r) => setTimeout(r, 350));
  const items = [...SEED_NEWS].sort(
    (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)
  );
  // freshnessWindow: '24h' | '72h' | '30d' — seed dates span ~25 days.
  if (freshnessWindow === '24h' || freshnessWindow === '72h') {
    const cutoff = Date.now() - (freshnessWindow === '24h' ? 24 : 72) * 3600 * 1000;
    return items.filter((n) => new Date(n.publishedAt).getTime() >= cutoff);
  }
  return items;
}

/** Stub — moderator actions in gov news moderation (local state only). */
export async function moderateNewsItem(id, action) {
  await new Promise((r) => setTimeout(r, 250));
  return { id, action, ok: true };
}
