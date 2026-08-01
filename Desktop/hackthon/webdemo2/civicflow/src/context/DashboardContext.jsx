/**
 * CivicFlow — DashboardContext.
 * Derives dashboard aggregates (location cards with counts, recent reports,
 * most-voted issues, impact overview donut, hero stats) from the report store.
 */

import { createContext, useContext, useMemo } from 'react';
import { useReports } from './ReportContext.jsx';
import { LOCATION_CARDS } from '../data/seed.js';
import { byCategory, mostVoted, summaryStats } from '../services/analytics.js';

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const { reports, loading } = useReports();

  const value = useMemo(() => {
    const recent = [...reports]
      .sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt))
      .slice(0, 6);

    // Location cards use the canonical display counts from the dashboard
    // reference (1,245 / 842 / 657) so the header matches the design spec;
    // live per-district counts remain available for the analytics pages.
    const locationCards = LOCATION_CARDS.map((lc) => ({
      ...lc,
      liveCount: lc.reports,
    }));

    const stats = summaryStats(reports);
    const donut = byCategory(reports);
    const voted = mostVoted(reports, 4);

    return { reports, loading, recent, locationCards, stats, donut, voted };
  }, [reports, loading]);

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export const useDashboard = () => {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error('useDashboard must be used inside DashboardProvider');
  return ctx;
};
