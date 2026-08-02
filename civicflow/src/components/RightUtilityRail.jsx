/**
 * CivicFlow — RightUtilityRail.
 *   - Track Your Report → the Watchlist view (pinned reports the user is
 *     following), pulled from the same WatchlistContext that powers the My
 *     Reports "Tracked" tab — one data source, not a second tracking list.
 *   - Trending Sectors → real aggregation (sector-split chart source) with
 *     count + ↑/↓ trend indicator.
 *   - Most Voted Issues · Impact Overview · Government Dashboards (unchanged).
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon, CATEGORY_ICONS, CATEGORY_META } from './icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useDashboard } from '../context/DashboardContext.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useWatchlist } from '../context/WatchlistContext.jsx';
import { StatusPill } from './common.jsx';
import { DonutChart } from './Charts.jsx';
import { sectorTrend } from '../services/analytics.js';

const CATEGORY_KEY = {
  road: 'catRoad',
  electricity: 'catElectricity',
  water: 'catWater',
  sanitation: 'catSanitation',
  environment: 'catEnvironment',
  others: 'catOthers',
};

export default function RightUtilityRail() {
  const { t, lang, pick } = useLanguage();
  const navigate = useNavigate();
  const { voted, donut, stats } = useDashboard();
  const { publicReports, getReport } = useReports();
  const { watchlist, addWatch } = useWatchlist();
  const [trackId, setTrackId] = useState('');

  const pinnedReports = watchlist.map((id) => getReport(id)).filter((r) => r && !r.deleted);
  const trendData = sectorTrend(publicReports, 7).slice(0, 5);

  const track = (e) => {
    e.preventDefault();
    const id = trackId.trim().toUpperCase();
    if (!id) return;
    const report = getReport(id);
    if (report) {
      addWatch(report.id);
      navigate(`/reports/${report.id}`);
    } else {
      navigate(`/my-reports?q=${encodeURIComponent(id)}`);
    }
  };

  return (
    <aside className="right-rail" aria-label="Utility rail">
      {/* Track Your Report = Watchlist */}
      <section className="rail-card" aria-label={t('trackYourReport')}>
        <h3 className="rail-card__title">
          <Icon name="bookmark" size={18} style={{ color: 'var(--color-citizen)' }} /> {t('trackYourReport')}
        </h3>
        {pinnedReports.length ? (
          <div className="watchlist">
            {pinnedReports.map((r) => (
              <Link to={`/reports/${r.id}`} className="watchlist-item" key={r.id}>
                <span className="watchlist-item__id">{r.id}</span>
                <span className="watchlist-item__title">{pick(r.title, lang)}</span>
                <StatusPill status={r.status} />
              </Link>
            ))}
          </div>
        ) : (
          <p className="meta" style={{ margin: 0 }}>{t('watchlistEmpty')}</p>
        )}
        <form className="track-form mt-2" onSubmit={track}>
          <label className="sr-only" htmlFor="track-id">{t('trackYourReportHint')}</label>
          <input
            id="track-id"
            className="input"
            placeholder={t('trackYourReportHint')}
            value={trackId}
            onChange={(e) => setTrackId(e.target.value)}
            aria-label={t('trackYourReportHint')}
          />
          <button className="btn btn--primary btn--sm" type="submit" aria-label={t('track')}>
            <Icon name="plus" size={16} />
          </button>
        </form>
      </section>

      {/* Trending Sectors — real aggregation with trend */}
      <section className="rail-card" aria-label={t('trendingSectors')}>
        <h3 className="rail-card__title">
          <Icon name="analytics" size={18} style={{ color: 'var(--color-citizen)' }} /> {t('trendingSectors')}
        </h3>
        <div className="trend-list">
          {trendData.map((s) => {
            const icon = CATEGORY_ICONS[s.name] || 'grid';
            const color = CATEGORY_META[s.name]?.color || 'var(--color-citizen)';
            return (
              <Link to={`/reports?q=${encodeURIComponent(s.name)}`} className="trend-item" key={s.name}>
                <span className="trend-item__icon" style={{ background: `${color}1f`, color }}>
                  <Icon name={icon} size={16} />
                </span>
                <span className="trend-item__name">{CATEGORY_KEY[s.name] ? t(CATEGORY_KEY[s.name]) : s.name}</span>
                <span className="trend-item__count">{s.value}</span>
                {s.delta > 0 ? (
                  <Icon name="arrowUp" size={14} className="trend-item__up" aria-label={`↑ ${s.delta}`} />
                ) : s.delta < 0 ? (
                  <Icon name="arrowDown" size={14} className="trend-item__down" aria-label={`↓ ${Math.abs(s.delta)}`} />
                ) : (
                  <Icon name="dot" size={14} style={{ color: 'var(--text-tertiary)' }} aria-label="→ flat" />
                )}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rail-card" aria-label={t('mostVotedIssues')}>
        <h3 className="rail-card__title">
          <Icon name="votes" size={18} style={{ color: 'var(--color-citizen)' }} /> {t('mostVotedIssues')}
        </h3>
        <div>
          {voted.map((r, i) => (
            <Link to={`/reports/${r.id}`} className="most-voted-item" key={r.id}>
              <span className="most-voted-item__rank">{i + 1}</span>
              <span>
                <span className="most-voted-item__title">{pick(r.title, lang)}</span>
                <span className="most-voted-item__meta" style={{ display: 'block' }}>
                  {r.support} {t('support').toLowerCase()} • {pick(r.location, lang) || r.place || r.district}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rail-card" aria-label={t('impactOverview')}>
        <h3 className="rail-card__title">
          <Icon name="impact" size={18} style={{ color: 'var(--color-government)' }} /> {t('impactOverview')}
        </h3>
        <DonutChart data={donut} height={170} showLegend={false} />
        <div className="meta" style={{ marginTop: 8, textAlign: 'center' }}>
          {stats.total} {t('reportsInLast30')}
        </div>
      </section>

      <section className="rail-card" aria-label={t('navGovDashboards')}>
        <h3 className="rail-card__title">
          <Icon name="shield" size={18} style={{ color: 'var(--color-government)' }} /> {t('navGovDashboards')}
        </h3>
        <div className="gov-links">
          <Link to="/gov" className="gov-link"><Icon name="dashboard" size={16} /> {t('govOverview')}</Link>
          <Link to="/gov/queue" className="gov-link"><Icon name="clipboard" size={16} /> {t('govIssueQueue')}</Link>
          <Link to="/gov/impact-approval" className="gov-link"><Icon name="impact" size={16} /> {t('govImpactApproval')}</Link>
        </div>
      </section>
    </aside>
  );
}
