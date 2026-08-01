/**
 * CivicFlow — PostFeed (Dashboard "Recent Reports" feed).
 * Horizontal category chip row — All + the 6 canonical categories used
 * everywhere in the product (Road & Infrastructure, Electricity, Water Supply,
 * Sanitation, Environment, Others — per §17.1; no mixed taxonomy). Priority and
 * Ward/location are a SEPARATE secondary control (two compact selects), never
 * merged into the category row. Each filter state shows 2–3 relevant posts as
 * cards (ReportCard — avatar, title+desc, photo/map, AI banner, reactions,
 * comment preview); empty categories show the standard empty state.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './icons.jsx';
import ReportCard from './ReportCard.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const CATEGORY_FILTERS = [
  { id: 'all', key: 'all' },
  { id: 'road', key: 'catRoad' },
  { id: 'electricity', key: 'catElectricity' },
  { id: 'water', key: 'catWater' },
  { id: 'sanitation', key: 'catSanitation' },
  { id: 'environment', key: 'catEnvironment' },
  { id: 'others', key: 'catOthers' },
];

const PRIORITIES = ['all', 'critical', 'high', 'medium', 'low'];
const MAX = 3;

export default function PostFeed() {
  const { t } = useLanguage();
  const { reports, loading, error, refresh } = useReports();
  const { profile } = useAuth();
  const [active, setActive] = useState('all');
  const [priority, setPriority] = useState('all');
  const [ward, setWard] = useState('all'); // 'all' | 'mine'

  const categoryMatcher =
    active === 'all' ? null : (r) => r.category === active || r.ai?.sector === active;

  const items = reports
    .filter((r) => {
      if (categoryMatcher && !categoryMatcher(r)) return false;
      if (priority !== 'all' && r.priority !== priority) return false;
      if (ward === 'mine' && r.ward !== profile.ward) return false;
      return true;
    })
    .sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt))
    .slice(0, MAX);

  const count = reports.filter((r) => {
    if (categoryMatcher && !categoryMatcher(r)) return false;
    if (priority !== 'all' && r.priority !== priority) return false;
    if (ward === 'mine' && r.ward !== profile.ward) return false;
    return true;
  }).length;

  if (loading && reports.length === 0) {
    return (
      <div className="post-feed" aria-busy="true" aria-label={t('loading')}>
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton" style={{ height: 380, borderRadius: 'var(--radius-lg)' }} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="card text-center" style={{ padding: 'var(--sp-6)' }} role="alert">
        <p className="text-secondary">{error}</p>
        <button className="btn btn--secondary btn--sm mt-1" onClick={refresh}>
          <Icon name="refresh" size={14} /> {t('retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="post-feed-wrap">
      {/* Category chips — the 6 canonical categories only */}
      <div className="filter-bar" role="group" aria-label={t('recentReports') + ' — ' + t('category')}>
        {CATEGORY_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`chip ${active === f.id ? 'is-active' : ''}`}
            aria-pressed={active === f.id}
            onClick={() => setActive(f.id)}
          >
            {t(f.key)}
          </button>
        ))}
      </div>

      {/* Secondary filters — priority & ward, separate from category */}
      <div className="feed-filters" role="group" aria-label={t('filterBy')}>
        <div className="feed-filter">
          <label htmlFor="feed-priority">{t('priority')}</label>
          <select id="feed-priority" className="select" value={priority} onChange={(e) => setPriority(e.target.value)}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p === 'all' ? t('all') : t(`prio${p.charAt(0).toUpperCase()}${p.slice(1)}`)}
              </option>
            ))}
          </select>
        </div>
        <div className="feed-filter">
          <label htmlFor="feed-ward">{t('ward')}</label>
          <select id="feed-ward" className="select" value={ward} onChange={(e) => setWard(e.target.value)}>
            <option value="all">{t('anAllLocations')}</option>
            <option value="mine">{t('ward')} {profile.ward} ({t('navDashboard')})</option>
          </select>
        </div>
      </div>

      {items.length ? (
        <div className="post-feed">
          {items.map((r) => (
            <ReportCard key={r.id} report={r} />
          ))}
          {count > items.length && (
            <Link
              to={`/reports${active !== 'all' ? `?q=${encodeURIComponent(t(CATEGORY_FILTERS.find((f) => f.id === active).key))}` : ''}`}
              className="view-all-link"
              style={{ alignSelf: 'center', marginTop: 4 }}
            >
              {t('viewAll')} ({count}) <Icon name="chevronRight" size={14} />
            </Link>
          )}
        </div>
      ) : (
        <div className="card text-center" style={{ padding: 'var(--sp-7)' }}>
          <Icon name="search" size={30} style={{ color: 'var(--text-tertiary)', margin: '0 auto 8px' }} />
          <h3 className="h4 mb-1">{t('feedEmptyTitle')}</h3>
          <p className="meta" style={{ maxWidth: 380, margin: '0 auto' }}>{t('feedEmptyBody')}</p>
          <Link to="/report/new/type" className="btn btn--primary btn--sm mt-2">
            <Icon name="megaphone" size={15} /> {t('navRaiseVoice')}
          </Link>
        </div>
      )}
    </div>
  );
}
