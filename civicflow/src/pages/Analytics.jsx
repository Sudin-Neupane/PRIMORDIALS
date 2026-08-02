/**
 * CivicFlow — Analytics: date-range + location filters, 4 summary stat cards,
 * Reports by Category donut, Reports Trend line, Reports by District bar,
 * Resolution Rate radial.
 */

import { useMemo, useState } from 'react';
import { Icon } from '../components/icons.jsx';
import { DonutChart, TrendLineChart, DistrictBarChart, ResolutionRadial, StatusBarChart } from '../components/Charts.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { summaryStats, byCategory, byDistrict, trend } from '../services/analytics.js';

const RANGES = [
  { id: '7d', key: 'anLast7', days: 7 },
  { id: '30d', key: 'anLast30', days: 30 },
  { id: '90d', key: 'anLast90', days: 90 },
];

const DISTRICTS = ['Kathmandu', 'Kaski', 'Jhapa'];

export default function Analytics() {
  const { t } = useLanguage();
  const { publicReports: reports } = useReports();
  const [range, setRange] = useState('30d');
  const [district, setDistrict] = useState('all');

  const filtered = useMemo(() => {
    const days = RANGES.find((r) => r.id === range)?.days || 30;
    const cutoff = Date.now() - days * 86400000;
    return reports.filter(
      (r) =>
        new Date(r.reportedAt).getTime() >= cutoff &&
        (district === 'all' || r.district === district)
    );
  }, [reports, range, district]);

  const stats = summaryStats(filtered);
  const donut = byCategory(filtered);
  const bars = byDistrict(filtered);
  const trendData = trend(filtered, RANGES.find((r) => r.id === range)?.days || 30);

  return (
    <>
      <header className="mb-2">
        <div className="row row--between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <h1 className="h2">{t('analytics')}</h1>
          <div className="row row--wrap" style={{ gap: 8 }}>
            <label className="sr-only" htmlFor="an-range">{t('anDateRange')}</label>
            <select id="an-range" className="select" style={{ minHeight: 40, width: 'auto' }} value={range} onChange={(e) => setRange(e.target.value)}>
              {RANGES.map((r) => (
                <option key={r.id} value={r.id}>{t(r.key)}</option>
              ))}
            </select>
            <label className="sr-only" htmlFor="an-district">{t('anLocation')}</label>
            <select id="an-district" className="select" style={{ minHeight: 40, width: 'auto' }} value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="all">{t('anAllLocations')}</option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <div className="info-strip">
        <div className="stat-card">
          <div className="stat-card__label">{t('anTotalReports')}</div>
          <div className="stat-card__value">{stats.total}</div>
          <div className="stat-card__delta stat-card__delta--up">▲ {t('anLast30')}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">{t('anInProgress')}</div>
          <div className="stat-card__value">{stats.inProgress}</div>
          <div className="stat-card__delta" style={{ color: 'var(--status-progress)' }}>{t('statusInProgress')}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">{t('anResolved')}</div>
          <div className="stat-card__value">{stats.resolved}</div>
          <div className="stat-card__delta stat-card__delta--up">{stats.resolutionRate}% rate</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">{t('anAvgResolution')}</div>
          <div className="stat-card__value">{stats.avgResolution}<span style={{ fontSize: 15, fontWeight: 600 }}> {t('anDays')}</span></div>
          <div className="stat-card__delta" style={{ color: 'var(--text-tertiary)' }}>median</div>
        </div>
      </div>

      <div className="grid">
        <div className="col-5 chart-card">
          <h2 className="chart-card__title"><Icon name="grid" size={18} style={{ color: 'var(--color-citizen)' }} /> {t('reportsByCategory')}</h2>
          <DonutChart data={donut} height={260} title={t('reportsByCategory')} />
        </div>
        <div className="col-7 chart-card">
          <h2 className="chart-card__title"><Icon name="analytics" size={18} style={{ color: 'var(--color-citizen)' }} /> {t('anTrend')}</h2>
          <TrendLineChart data={trendData} height={260} />
        </div>
      </div>

      <div className="grid">
        <div className="col-7 chart-card">
          <h2 className="chart-card__title"><Icon name="location" size={18} style={{ color: 'var(--color-government)' }} /> {t('anByDistrict')}</h2>
          <DistrictBarChart data={bars} height={260} />
        </div>
        <div className="col-5 chart-card">
          <h2 className="chart-card__title"><Icon name="checkCircle" size={18} style={{ color: 'var(--color-success)' }} /> {t('anResolutionRate')}</h2>
          <ResolutionRadial value={stats.resolutionRate} height={220} label={t('anResolutionRate')} />
          <div className="meta text-center mt-1">{stats.resolved} / {stats.total} {t('statusResolved').toLowerCase()}</div>
        </div>
      </div>

      <div className="chart-card">
        <h2 className="chart-card__title"><Icon name="filter" size={18} style={{ color: 'var(--color-citizen)' }} /> {t('anByStatus')}</h2>
        <StatusBarChart data={[
          { name: 'new', value: filtered.filter((r) => r.status === 'new').length },
          { name: 'under-review', value: filtered.filter((r) => r.status === 'under-review').length },
          { name: 'in-progress', value: filtered.filter((r) => r.status === 'in-progress').length },
          { name: 'resolved', value: filtered.filter((r) => r.status === 'resolved').length },
          { name: 'rejected', value: filtered.filter((r) => r.status === 'rejected').length },
        ]} />
      </div>
    </>
  );
}
