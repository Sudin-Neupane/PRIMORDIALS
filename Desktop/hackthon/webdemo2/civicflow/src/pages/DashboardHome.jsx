/**
 * CivicFlow — Dashboard (Home).
 * Enhanced layout per the dashboard enhancement spec:
 *   1. Four-card header — 1 promotional ad card + 3 location cards
 *      (Kathmandu / Pokhara / Jhapa) with city photo, numbered badge, count.
 *   2. Search & stats section (search bar below the cards + civic stats).
 *   3. Main content — Recent Reports, Trending Sectors, How It Works,
 *      Impact Stories, News & Updates.
 * Right utility rail keeps Track Your Report, Most Voted Issues, Impact
 * Overview and Government Dashboards.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import { SectionHead, SkeletonCards } from '../components/common.jsx';
import NewsCard from '../components/NewsCard.jsx';
import ImpactStoryCard from '../components/ImpactStoryCard.jsx';
import PostFeed from '../components/PostFeed.jsx';
import { useDashboard } from '../context/DashboardContext.jsx';
import { useNews } from '../context/NewsContext.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { SEED_HOW_IT_WORKS } from '../data/seed.js';
import { toast } from '../components/Toast.jsx';

const STEP_ICONS = { clipboard: 'clipboard', shield: 'shield', route: 'route', wrench: 'wrench', sparkles: 'sparkles' };

export default function DashboardHome() {
  const { t, lang, pick } = useLanguage();
  const navigate = useNavigate();
  const { locationCards, stats, loading } = useDashboard();
  const { news } = useNews();
  const { stories } = useReports();
  const [heroQuery, setHeroQuery] = useState('');

  const heroSearch = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/reports?q=${encodeURIComponent(q)}` : '/reports');
  };

  const adBadges = ['1', '2', '3', '4'];

  return (
    <>
      {/* Slim hero — preserves branding; search moved below the header cards */}
      <section className="hero" aria-label="CivicFlow hero" style={{ padding: 'var(--sp-6) var(--sp-7)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--sp-5)', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', zIndex: 1, minWidth: 0 }}>
          <h1 style={{ fontSize: 'clamp(28px, 3vw, 40px)' }}>{t('heroTitle')}</h1>
          <p className="hero__tag" style={{ margin: 'var(--sp-2) 0 0', maxWidth: '52ch' }}>{t('tagline')}</p>
        </div>
        <Link to="/report/new/type" className="btn" style={{ background: '#fff', color: 'var(--color-citizen-dark)', fontWeight: 800, position: 'relative', zIndex: 1 }}>
          <Icon name="megaphone" size={17} /> {t('navRaiseVoice')}
        </Link>
      </section>

      {/* ── 1. Four-card header: ad + 3 locations ─────────────────────────── */}
      <section className="dash-cards" aria-label="Featured">
        {/* Card 1 — Advertisement */}
        <article className="dash-card dash-card--ad" aria-label={t('adTitle')}>
          <span className="ad-card__tag">
            {t('adLabel')} · <span style={{ textTransform: 'none' }}>{t('demoAsset')}</span>
          </span>
          <div className="ad-card__body">
            <span className="location-card__badge location-card__badge--1" style={{ position: 'static', marginBottom: 2 }} aria-hidden="true">
              {adBadges[0]}
            </span>
            <span className="ad-card__icon" aria-hidden="true"><Icon name="bag" size={22} /></span>
            <h2 className="ad-card__title">{t('adTitle')}</h2>
            <p className="ad-card__sub" style={{ margin: 0 }}>{t('adSubtitle')}</p>
            <button
              type="button"
              className="ad-card__cta"
              onClick={() => toast(`${t('adLabel')}: ${t('visitMetroMart')} — ${t('demoAsset')} (external link placeholder)`, 'info')}
            >
              {t('shopNow')} <Icon name="arrowRight" size={15} />
            </button>
          </div>
        </article>

        {/* Cards 2–4 — Locations */}
        {locationCards.map((lc, i) => (
          <Link to={`/reports?district=${encodeURIComponent(lc.en)}`} className="location-card" key={lc.id}>
            <div className="location-card__photo">
              <img src={lc.photo} alt={pick(lc, lang)} loading="lazy" />
              <span className="demo-tag">{t('demoAsset')}</span>
              <span className={`location-card__badge location-card__badge--${i + 2}`} aria-hidden="true">
                {adBadges[i + 1]}
              </span>
            </div>
            <div className="location-card__body">
              <span className="location-card__name">
                {pick(lc, lang)}
                <span className="pill pill--neutral" style={{ marginLeft: 'auto', fontSize: 10 }}>{pick(lc.sub, lang)}</span>
              </span>
              <span className="location-card__count">{lc.liveCount.toLocaleString()}</span>
              <span className="location-card__sub">{t('reports')}</span>
            </div>
          </Link>
        ))}
      </section>

      {/* ── 2. Search & stats ─────────────────────────────────────────────── */}
      <section className="card card-pad-lg" aria-label={t('search')} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
        <form className="dash-search" onSubmit={heroSearch} role="search">
          <label className="sr-only" htmlFor="hero-search">Search reports</label>
          <input id="hero-search" type="search" placeholder={t('heroSearchPlaceholder')} value={heroQuery} onChange={(e) => setHeroQuery(e.target.value)} />
          <button className="btn btn--primary" type="submit">
            <Icon name="search" size={17} /> {t('search')}
          </button>
        </form>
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

      {/* ── How It Works ──────────────────────────────────────────────────── */}
      <section aria-label={t('howItWorks')}>
        <SectionHead title={t('howItWorks')} icon="sparkles" />
        <div className="how-strip">
          {SEED_HOW_IT_WORKS.map((s) => (
            <div className="how-step" key={s.step}>
              <span className="how-step__num" aria-hidden="true">{s.step}</span>
              <div className="how-step__title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Icon name={STEP_ICONS[s.icon] || 'dot'} size={16} style={{ color: 'var(--color-citizen)' }} />
                {t(s.titleKey)}
              </div>
              <div className="how-step__desc">{t(s.descKey)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Impact Stories row ────────────────────────────────────────────── */}
      <section aria-label={t('impactStories')}>
        <SectionHead title={t('impactStories')} icon="impact" more={t('viewAll')} moreTo="/impact" />
        <div className="grid">
          {stories.slice(0, 3).map((s) => (
            <div className="col-4" key={s.id}>
              <ImpactStoryCard story={s} compact />
            </div>
          ))}
        </div>
      </section>

      {/* ── News & Updates panel ──────────────────────────────────────────── */}
      <section aria-label={t('newsUpdates')}>
        <SectionHead title={t('newsUpdates')} icon="newspaper" more={t('viewAll')} moreTo="/news" />
        <div className="grid">
          {news.slice(0, 2).map((n) => (
            <div className="col-6" key={n.id}>
              <NewsCard item={n} />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
