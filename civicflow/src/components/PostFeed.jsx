/**
 * CivicFlow — PostFeed (Dashboard "Recent Reports" feed).
 * FACEBOOK-STYLE PAGE SCROLL: posts stack in the page flow and you scroll the
 * window (no inner scroll box). Infinite scroll pre-fetches the next batch as
 * the sentinel nears the viewport (root: null = window). Pull-to-refresh works
 * off the page scroll position (drag down at the top). The "New Reports" toast
 * appears if a report publishes while you're scrolled down; tapping it returns
 * to the top and loads the newest items.
 *
 * Category chips = the 6 canonical categories (+ All); Priority and Ward are a
 * SEPARATE secondary control.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './icons.jsx';
import ReportCard from './ReportCard.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import * as api from '../services/api.js';
import { classifyReport } from '../services/aiClient.js';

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
const INITIAL = 3;
const BATCH = 5;

/** Demo-only pool for the "new report published" simulation. */
const DEMO_NEW_POOL = [
  {
    title: 'New pothole forming near Baneshwor roundabout',
    description: 'A fresh pothole is opening up right at the Baneshwor roundabout exit. Small now, but with monsoon rain it will deepen fast. Please mark for patching.',
    type: 'road', priority: 'medium', lat: 27.6887, lng: 85.3389,
    place: 'Baneshwor', district: 'Kathmandu', municipality: 'Kathmandu Metropolitan City', ward: 10,
    privacy: 'exact', author: { name: { en: 'Priya K.C.', np: 'प्रिया के.सी.' }, verified: true, role: 'citizen' },
    images: ['/assets/img/report-pothole.jpg'],
  },
  {
    title: 'Water tanker supply late again in Pokhara ward 6',
    description: 'The community water tanker has been arriving three hours late all week. Households in ward 6 are missing the window and going without water. Requesting a stable schedule.',
    type: 'water', priority: 'high', lat: 28.2131, lng: 83.9822,
    place: 'Pokhara Lakeside', district: 'Kaski', municipality: 'Pokhara Metropolitan City', ward: 6,
    privacy: 'exact', author: { name: { en: 'Suman Adhikari', np: 'सुमन अधिकारी' }, verified: true, role: 'citizen' },
    images: ['/assets/img/report-waterleak.jpg'],
  },
  {
    title: 'Streetlight flickering on Birtamod main road',
    description: 'The LED streetlight near the Birtamod bus park flickers every night, then stays dark. The crossing becomes unsafe after 8 PM.',
    type: 'electricity', priority: 'medium', lat: 26.6288, lng: 87.9899,
    place: 'Birtamod', district: 'Jhapa', municipality: 'Birtamod Municipality', ward: 3,
    privacy: 'exact', author: { name: { en: 'Nisha Rai', np: 'निशा राई' }, verified: true, role: 'citizen' },
    images: ['/assets/img/report-streetlight.jpg'],
  },
];

export default function PostFeed() {
  const { t } = useLanguage();
  const { publicReports: reports, loading, error, refresh } = useReports();
  const { profile } = useAuth();
  const [active, setActive] = useState('all');
  const [priority, setPriority] = useState('all');
  const [ward, setWard] = useState('all');
  const [visible, setVisible] = useState(INITIAL);
  const [pull, setPull] = useState({ dist: 0, refreshing: false });
  const [newCount, setNewCount] = useState(0);
  const sentinelRef = useRef(null);
  const pullState = useRef({ startY: 0, pulling: false });
  const seenTop = useRef(new Set());

  const list = useMemo(() => {
    const catMatcher = active === 'all' ? null : (r) => r.category === active || r.ai?.sector === active;
    return reports
      .filter((r) => {
        if (catMatcher && !catMatcher(r)) return false;
        if (priority !== 'all' && r.priority !== priority) return false;
        if (ward === 'mine' && r.ward !== profile.ward) return false;
        return true;
      })
      .sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt));
  }, [reports, active, priority, ward, profile.ward]);

  // reset pagination + seen-top tracking when filters change
  useEffect(() => {
    setVisible(INITIAL);
    seenTop.current.clear();
    setNewCount(0);
  }, [active, priority, ward]);

  // detect newly published top reports (New Reports toast)
  const firstId = list[0]?.id;
  useEffect(() => {
    if (!firstId) return;
    if (!seenTop.current.has(firstId)) {
      const isInitial = seenTop.current.size === 0;
      seenTop.current.add(firstId);
      if (!isInitial && window.scrollY > 160) setNewCount((c) => c + 1);
    }
    if (seenTop.current.size > 80) seenTop.current.clear();
  }, [firstId]);

  // ── infinite scroll: observer on the sentinel with the WINDOW as root ──
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || visible >= list.length) return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        // Pause pre-fetch while a modal is open so the layout stays stable.
        if (entries[0].isIntersecting && !document.querySelector('.modal-backdrop')) setVisible((v) => v + BATCH);
      },
      { root: null, rootMargin: '300px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [visible, list.length, active, priority, ward]);

  // ── pull-to-refresh: window-level, only at the top of the page ─────────
  useEffect(() => {
    const onDown = (e) => {
      if (window.scrollY > 0) return;
      if (e.pointerType === 'touch' || e.button === 0) {
        pullState.current.startY = e.clientY;
        pullState.current.pulling = true;
      }
    };
    const onMove = (e) => {
      if (!pullState.current.pulling) return;
      const dy = e.clientY - pullState.current.startY;
      if (dy > 0) setPull({ dist: Math.min(96, dy * 0.5), refreshing: false });
      else setPull({ dist: 0 });
    };
    const onUp = async () => {
      if (!pullState.current.pulling) return;
      pullState.current.pulling = false;
      if (pull.dist >= 60) {
        setPull({ dist: 48, refreshing: true });
        try {
          navigator.vibrate?.(25);
        } catch {
          /* not supported */
        }
        await refresh();
        setVisible(INITIAL);
      }
      setPull({ dist: 0, refreshing: false });
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [pull.dist, refresh]);

  // ── demo hook: publish a new report (clearly demo-only) ─────────────────
  useEffect(() => {
    window.__civicFlowDemo = {
      _i: 0,
      publishReport: async () => {
        const src = DEMO_NEW_POOL[(window.__civicFlowDemo._i++) % DEMO_NEW_POOL.length];
        const ai = await classifyReport({ title: src.title, text: src.description, category: src.type });
        await api.createReport({ ...src, ai });
        await refresh();
        return { ok: true };
      },
    };
    return () => {
      delete window.__civicFlowDemo;
    };
  }, [refresh]);

  const loadNewest = () => {
    setNewCount(0);
    setVisible(INITIAL);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading && reports.length === 0) {
    return (
      <div className="stack" aria-busy="true" aria-label={t('loading')}>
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

  const shown = list.slice(0, visible);

  return (
    <div className="post-feed-wrap">
      {/* Category chips — the 6 canonical categories only */}
      <div className="filter-bar" role="group" aria-label={`${t('recentReports')} — ${t('category')}`}>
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
            <option value="mine">{t('ward')} {profile.ward}</option>
          </select>
        </div>
      </div>

      {shown.length ? (
        <div className="post-feed">
          {/* pull-to-refresh indicator */}
          <div
            className={`feed-pull ${pull.refreshing ? 'is-refreshing' : ''}`}
            style={{ transform: `translateY(${pull.dist}px)` }}
            aria-live="polite"
          >
            {pull.refreshing ? (
              <>
                <span className="spinner" aria-hidden="true" /> {t('refreshing')}
              </>
            ) : (
              <>
                <Icon name="chevronDown" size={14} /> {t('pullToRefresh')}
              </>
            )}
          </div>

          {shown.map((r) => (
            <ReportCard key={r.id} report={r} />
          ))}

          {visible < list.length ? (
            <div ref={sentinelRef} className="feed-sentinel" aria-hidden="true" />
          ) : (
            <p className="meta text-center" style={{ padding: 'var(--sp-3) 0 var(--sp-4)' }}>
              {t('feedCaughtUp')}
            </p>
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

      {/* New Reports toast — floating pill, top-center */}
      {newCount > 0 && (
        <button type="button" className="new-reports-toast" onClick={loadNewest} aria-live="polite">
          <Icon name="arrowUp" size={15} />
          {t('newReports')} ({newCount}) — <b>{t('navTrackStatus')}</b>
        </button>
      )}
    </div>
  );
}
