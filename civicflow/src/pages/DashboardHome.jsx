/**
 * CivicFlow — Dashboard (Home).
 * Focused on live content — no duplicates of the nav bar or the floating CTA:
 *   - Four-card header (ad + Kathmandu / Pokhara / Jhapa location cards)
 *   - Search & stats section
 *   - Recent Reports scrollable post feed (the primary content)
 *   - News & Updates
 * "How It Works" lives on the About page; Impact Stories lives under /impact
 * (nav item); the only "Raise Your Voice" entry point is the floating CTA.
 * Right utility rail keeps Track Your Report, Trending Sectors, Most Voted
 * Issues, Impact Overview and Government Dashboards.
 */

import { useState } from 'react';
import { Icon } from '../components/icons.jsx';
import { SectionHead } from '../components/common.jsx';
import PostFeed from '../components/PostFeed.jsx';
import HighlightCards from '../components/HighlightCards.jsx';
import AdModal from '../components/AdModal.jsx';
import { useDashboard } from '../context/DashboardContext.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function DashboardHome() {
  const { t } = useLanguage();
  const [adOpen, setAdOpen] = useState(false);
  const { stats } = useDashboard();
  const { stories } = useReports();
  return (
    <>
      {/* ── 1. Ad card + Highlight cards (Notices · Solved · Alerts) ───────── */}
      <section className="hl-top" aria-label="Featured">
        <article
          className="dash-card dash-card--ad"
          aria-label={t('adTitle')}
          role="button"
          tabIndex={0}
          onClick={() => setAdOpen(true)}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setAdOpen(true)}
        >
          <span className="ad-card__tag">
            {t('adLabel')} · <span style={{ textTransform: 'none' }}>{t('demoAsset')}</span>
          </span>
          <div className="ad-card__body">
            <span className="ad-card__icon" aria-hidden="true"><Icon name="bag" size={22} /></span>
            <h2 className="ad-card__title">{t('adTitle')}</h2>
            <p className="ad-card__sub" style={{ margin: 0 }}>{t('adSubtitle')}</p>
            <button type="button" className="ad-card__cta" onClick={() => setAdOpen(true)}>
              {t('shopNow')} <Icon name="arrowRight" size={15} />
            </button>
          </div>
        </article>
        <HighlightCards />
      </section>

      {/* ── 2. Search & stats ─────────────────────────────────────────────── */}
      <section className="card card-pad-lg" aria-label={t('search')} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
        <div className="dash-stats" aria-label="Civic statistics">
          <div className="dash-stat">
            <span className="dash-stat__icon"><Icon name="report" size={19} /></span>
            <span>
              <span className="dash-stat__num">{stats.total || 0}</span>{' '}
              <span className="dash-stat__label">{t('reportsInLast30')}</span>
            </span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__icon dash-stat__icon--gov"><Icon name="checkCircle" size={19} /></span>
            <span>
              <span className="dash-stat__num">{stats.resolved || 0}</span>{' '}
              <span className="dash-stat__label">{t('resolvedThisMonth')}</span>
            </span>
          </div>
          <div className="dash-stat">
            <span className="dash-stat__icon" style={{ background: 'var(--color-warning-soft)', color: '#9A4F00' }}><Icon name="impact" size={19} /></span>
            <span>
              <span className="dash-stat__num">{stories.length}</span>{' '}
              <span className="dash-stat__label">{t('verifiedStories')}</span>
            </span>
          </div>
        </div>
      </section>

      {/* ── 3. Recent Reports — scrollable post feed (canonical §17.1 categories) ── */}
      <section aria-label={t('recentReports')} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' }}>
        <SectionHead title={t('recentReports')} icon="layers" more={t('viewAll')} moreTo="/reports" />
        <PostFeed />
      </section>

      <AdModal open={adOpen} onClose={() => setAdOpen(false)} />
    </>
  );
}
