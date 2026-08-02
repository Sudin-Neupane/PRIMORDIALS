/**
 * CivicFlow — Impact Stories: All / Resolved / In Progress tabs, before/after
 * story cards with status pill, title, location, timestamp, Load More.
 * Stories are only ever shown as verified once evidence is approved.
 */

import { useMemo, useState } from 'react';
import { Icon } from '../components/icons.jsx';
import ImpactStoryCard from '../components/ImpactStoryCard.jsx';
import { EmptyState } from '../components/common.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const PAGE = 3;
const TABS = [
  { id: 'all', key: 'imTabAll' },
  { id: 'resolved', key: 'imTabResolved', status: 'resolved' },
  { id: 'in-progress', key: 'imTabInProgress', status: 'in-progress' },
];

export default function ImpactStories() {
  const { t } = useLanguage();
  const { stories } = useReports();
  const [tab, setTab] = useState('all');
  const [visible, setVisible] = useState(PAGE);

  const filtered = useMemo(() => {
    const active = TABS.find((x) => x.id === tab);
    if (!active?.status) return stories;
    if (active.status === 'resolved') return stories.filter((s) => s.resolutionStatus === 'resolved' || s.status === 'verified');
    return stories.filter((s) => s.resolutionStatus !== 'resolved' && s.status !== 'verified');
  }, [stories, tab]);

  const shown = filtered.slice(0, visible);

  return (
    <>
      <header className="mb-2">
        <h1 className="h2 mb-1">{t('impactTitle')}</h1>
        <p className="text-secondary">{t('imSub')}</p>
      </header>

      <div className="tabs" role="tablist" aria-label={t('impactTitle')}>
        {TABS.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={tab === x.id}
            className={`tab-btn ${tab === x.id ? 'active' : ''}`}
            onClick={() => {
              setTab(x.id);
              setVisible(PAGE);
            }}
          >
            {t(x.key)}
            <span className="tab-count">
              {x.id === 'all' ? stories.length : x.status === 'resolved' ? stories.filter((s) => s.status === 'verified').length : stories.filter((s) => s.status !== 'verified').length}
            </span>
          </button>
        ))}
      </div>

      <div className="stack mt-2">
        {shown.length ? (
          shown.map((s) => <ImpactStoryCard key={s.id} story={s} />)
        ) : (
          <EmptyState
            icon="impact"
            title={t('imEmptyTitle')}
            body={t('imEmptyBody')}
          />
        )}
        {filtered.length > visible && (
          <div className="text-center">
            <button className="btn btn--secondary" onClick={() => setVisible((v) => v + PAGE)}>
              <Icon name="chevronDown" size={15} /> {t('loadMore')}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
