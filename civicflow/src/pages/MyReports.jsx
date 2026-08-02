/**
 * CivicFlow — My Reports: filterable/paginated table with tabs
 * (All / In Progress / Under Review / Resolved / Rejected) + counts,
 * columns ID / Issue / Location / Status / Reported On.
 */

import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import ReportTable from '../components/ReportTable.jsx';
import { EmptyState } from '../components/common.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useWatchlist } from '../context/WatchlistContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const TABS = [
  { id: 'all', key: 'mrTabAll', status: null },
  { id: 'tracked', key: 'trackedTab', status: 'tracked' },
  { id: 'in-progress', key: 'mrTabInProgress', status: 'in-progress' },
  { id: 'under-review', key: 'mrTabUnderReview', status: 'under-review' },
  { id: 'resolved', key: 'mrTabResolved', status: 'resolved' },
  { id: 'rejected', key: 'mrTabRejected', status: 'rejected' },
];

export default function MyReports() {
  const { t } = useLanguage();
  const { myReports, reports } = useReports();
  const { watchlist } = useWatchlist();
  const [params] = useSearchParams();
  const initialTab = params.get('tab') || 'all';
  const [tab, setTab] = useState(TABS.some((x) => x.id === initialTab) ? initialTab : 'all');

  const trackedReports = useMemo(
    () => watchlist.map((id) => reports.find((r) => r.id === id)).filter(Boolean),
    [watchlist, reports]
  );

  const counts = useMemo(() => {
    const c = { all: myReports.length, tracked: trackedReports.length };
    TABS.slice(2).forEach((x) => {
      c[x.id] = myReports.filter((r) => r.status === x.status).length;
    });
    return c;
  }, [myReports, trackedReports]);

  const active = TABS.find((x) => x.id === tab);
  const filtered =
    tab === 'tracked'
      ? trackedReports
      : active?.status
        ? myReports.filter((r) => r.status === active.status)
        : myReports;

  return (
    <>
      <header className="mb-2">
        <div className="row row--between" style={{ flexWrap: 'wrap', gap: 8 }}>
          <h1 className="h2">{t('myReports')}</h1>
          <Link to="/report/new/type" className="btn btn--primary btn--sm">
            <Icon name="plus" size={15} /> {t('mrReportNew')}
          </Link>
        </div>
      </header>

      <div className="tabs" role="tablist" aria-label={t('myReports')}>
        {TABS.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={tab === x.id}
            className={`tab-btn ${tab === x.id ? 'active' : ''}`}
            onClick={() => setTab(x.id)}
          >
            {t(x.key)}
            <span className="tab-count">{counts[x.id]}</span>
          </button>
        ))}
      </div>

      <div className="mt-2">
        {filtered.length ? (
          <ReportTable reports={filtered} />
        ) : (
          <EmptyState
            icon="report"
            title={t('mrEmpty')}
            body={t('mrEmptyCta')}
            action={<Link to="/report/new/type" className="btn btn--primary btn--sm">{t('navRaiseVoice')}</Link>}
          />
        )}
      </div>
    </>
  );
}
