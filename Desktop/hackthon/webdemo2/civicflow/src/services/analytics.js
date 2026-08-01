/**
 * CivicFlow — Analytics helpers.
 * Pure aggregations over report arrays used by the citizen + government
 * Analytics pages and the dashboard Impact Overview donut.
 */

export const toLocalDate = (iso) => new Date(iso);

export const daysBetween = (a, b) =>
  Math.round((new Date(b) - new Date(a)) / 86400000);

export function summaryStats(reports, now = new Date('2026-08-01T09:00:00')) {
  const resolved = reports.filter((r) => r.status === 'resolved');
  const avgResolution =
    resolved.length === 0
      ? 0
      : resolved.reduce((sum, r) => sum + daysBetween(r.reportedAt, r.resolvedAt || r.timeline.at(-1)?.at || now), 0) /
        resolved.length;
  return {
    total: reports.length,
    inProgress: reports.filter((r) => r.status === 'in-progress').length,
    resolved: resolved.length,
    avgResolution: Math.round(avgResolution * 10) / 10,
    resolutionRate: reports.length
      ? Math.round((resolved.length / reports.length) * 100)
      : 0,
  };
}

export function byCategory(reports) {
  const map = {};
  reports.forEach((r) => {
    map[r.category] = (map[r.category] || 0) + 1;
  });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
}

export function byPriority(reports) {
  const order = ['critical', 'high', 'medium', 'low'];
  const map = {};
  reports.forEach((r) => {
    map[r.priority] = (map[r.priority] || 0) + 1;
  });
  return order.map((name) => ({ name, value: map[name] || 0 }));
}


export function byDistrict(reports) {
  const map = {};
  reports.forEach((r) => {
    map[r.district] = (map[r.district] || 0) + 1;
  });
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function byUnit(reports) {
  const map = {};
  reports.forEach((r) => {
    const unit = r.assignedTo ? (typeof r.assignedTo === 'object' ? r.assignedTo.en : r.assignedTo) : 'Unassigned';
    map[unit] = (map[unit] || 0) + 1;
  });
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

/** Daily trend over the last `days` days (0-filled). */
export function trend(reports, days = 30, now = new Date('2026-08-01T09:00:00')) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ date: key, label: key.slice(5), count: 0 });
  }
  reports.forEach((r) => {
    const key = new Date(r.reportedAt).toISOString().slice(0, 10);
    const slot = out.find((o) => o.date === key);
    if (slot) slot.count += 1;
  });
  return out;
}

export function mostVoted(reports, n = 4) {
  return [...reports]
    .sort((a, b) => (b.support || 0) - (a.support || 0))
    .slice(0, n);
}

/**
 * Sector trend for the Trending Sectors widget — count per category in the
 * current window vs the preceding window, so each sector shows ↑/↓/→.
 * Uses the same category aggregation that powers the sector-split charts.
 */
export function sectorTrend(reports, days = 7, now = new Date('2026-08-01T09:00:00')) {
  const windowStart = new Date(now);
  windowStart.setDate(windowStart.getDate() - days);
  const prevStart = new Date(windowStart);
  prevStart.setDate(prevStart.getDate() - days);

  const counts = {};
  const prevCounts = {};
  reports.forEach((r) => {
    const t = new Date(r.reportedAt).getTime();
    if (t >= windowStart.getTime() && t < now.getTime()) counts[r.category] = (counts[r.category] || 0) + 1;
    else if (t >= prevStart.getTime() && t < windowStart.getTime()) prevCounts[r.category] = (prevCounts[r.category] || 0) + 1;
  });

  const all = new Set([...Object.keys(counts), ...Object.keys(prevCounts)]);
  return [...all]
    .map((name) => ({
      name,
      value: counts[name] || 0,
      prev: prevCounts[name] || 0,
      delta: (counts[name] || 0) - (prevCounts[name] || 0),
    }))
    .sort((a, b) => b.value - a.value || b.delta - a.delta);
}
