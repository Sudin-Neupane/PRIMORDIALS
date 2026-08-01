/**
 * CivicFlow — Government Analytics: reports by category, district, ward,
 * priority, status, responsible unit, average resolution time.
 */

import { Icon } from '../../components/icons.jsx';
import { DonutChart, TrendLineChart, DistrictBarChart, StatusBarChart } from '../../components/Charts.jsx';
import { useReports } from '../../context/ReportContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { summaryStats, byCategory, byDistrict, byPriority, byUnit, trend } from '../../services/analytics.js';
import { pick } from '../../data/i18n.js';

const PRIORITY_COLORS = { critical: '#D32F2F', high: '#FB8C00', medium: '#FBC02D', low: '#616161' };

export default function GovAnalytics() {
  const { t, lang } = useLanguage();
  const { reports } = useReports();
  const stats = summaryStats(reports);

  const priorities = byPriority(reports).map((p) => ({ ...p, label: t(`prio${p.name.charAt(0).toUpperCase()}${p.name.slice(1)}`) }));
  const units = byUnit(reports).map((u) => ({ ...u, name: pick({ en: u.name, np: u.name }, lang) }));

  return (
    <>
      <header className="mb-2">
        <h1 className="h2">{t('govAnalytics')}</h1>
        <p className="text-secondary">{t('anDateRange')}: last 90 days · seeded dataset</p>
      </header>

      <div className="info-strip info-strip--3">
        <div className="stat-card">
          <div className="stat-card__label">{t('anTotalReports')}</div>
          <div className="stat-card__value">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">{t('anAvgResolution')}</div>
          <div className="stat-card__value">{stats.avgResolution}<span style={{ fontSize: 15 }}> {t('anDays')}</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">{t('anResolutionRate')}</div>
          <div className="stat-card__value" style={{ color: 'var(--color-success)' }}>{stats.resolutionRate}%</div>
        </div>
      </div>

      <div className="grid">
        <div className="col-5 chart-card">
          <h2 className="chart-card__title">{t('reportsByCategory')}</h2>
          <DonutChart data={byCategory(reports)} height={240} title={t('reportsByCategory')} />
        </div>
        <div className="col-7 chart-card">
          <h2 className="chart-card__title">{t('anByStatus')}</h2>
          <StatusBarChart data={[
            { name: 'new', value: reports.filter((r) => r.status === 'new').length },
            { name: 'under-review', value: reports.filter((r) => r.status === 'under-review').length },
            { name: 'in-progress', value: reports.filter((r) => r.status === 'in-progress').length },
            { name: 'resolved', value: reports.filter((r) => r.status === 'resolved').length },
            { name: 'rejected', value: reports.filter((r) => r.status === 'rejected').length },
          ]} />
        </div>
      </div>

      <div className="grid">
        <div className="col-6 chart-card">
          <h2 className="chart-card__title">{t('anByDistrict')}</h2>
          <DistrictBarChart data={byDistrict(reports)} height={250} vertical />
        </div>
        <div className="col-6 chart-card">
          <h2 className="chart-card__title">{t('anByPriority')}</h2>
          <div className="stack" style={{ gap: 'var(--sp-3)', paddingTop: 8 }}>
            {priorities.map((p) => (
              <div key={p.name} className="ncrs-factor">
                <div className="ncrs-factor__row">
                  <span>{p.label}</span>
                  <b>{p.value}</b>
                </div>
                <div className="ncrs-bar">
                  <span style={{ width: `${Math.max(4, (p.value / Math.max(1, priorities[0]?.value)) * 100)}%`, background: PRIORITY_COLORS[p.name] }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="chart-card">
        <h2 className="chart-card__title"><Icon name="shield" size={17} style={{ color: 'var(--color-government)' }} /> {t('anByUnit')}</h2>
        <DistrictBarChart data={units} height={250} vertical />
      </div>

      <div className="chart-card">
        <h2 className="chart-card__title">{t('anTrend')} (30d)</h2>
        <TrendLineChart data={trend(reports, 30)} height={240} />
      </div>
    </>
  );
}
