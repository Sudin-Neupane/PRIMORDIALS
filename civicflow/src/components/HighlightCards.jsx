/**
 * CivicFlow — HighlightCards (Dashboard top section).
 * Three category cards — Notices (civic blue) · Solved (implemented green) ·
 * Alerts (critical red).
 *
 * Behavior:
 *  A. Staggered auto-rotation — each card rotates its own top-3 posts on an
 *     independent timer (Notices 10s · Solved 12s · Alerts 14s).
 *  B. Hover/touch pause — per-card timers; pausing one never affects others.
 *  C. TAP = NAVIGATION (replaces the earlier bottom-sheet behavior): the whole
 *     card (no separate "View All") navigates to the Reports page pre-filtered
 *     to that category (?hl=notices|solved|alerts). Landing chip is pre-selected.
 * Counts are live, derived from the report store.
 */

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from './icons.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { pick } from '../data/i18n.js';

const INTERVALS = { notices: 10000, solved: 12000, alerts: 14000 };
const HL_ROUTES = { notices: '/reports?hl=notices', solved: '/reports?hl=solved', alerts: '/reports?hl=alerts' };

function timeAgo(iso, lang) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor(diff / 3600000);
  if (days > 30) return new Date(iso).toLocaleDateString(lang === 'np' ? 'ne-NP' : 'en-GB');
  if (days >= 1) return `${days}d ago`;
  if (hours >= 1) return `${hours}h ago`;
  return `${Math.max(1, Math.floor(diff / 60000))}m ago`;
}

export function useHighlightBuckets() {
  const { publicReports: reports } = useReports();
  return useMemo(() => {
    const byRecency = (a, b) => new Date(b.reportedAt) - new Date(a.reportedAt);
    const notices = reports.filter((r) => r.kind === 'notice').sort(byRecency);
    const solved = reports.filter((r) => !r.kind && r.status === 'resolved').sort(byRecency);
    const alerts = reports.filter((r) => r.kind === 'alert').sort(byRecency);
    return {
      notices: { id: 'notices', posts: notices.slice(0, 3), count: notices.length, allFallback: notices.length > 0 && notices.every((p) => p.demoFallback) },
      solved: { id: 'solved', posts: solved.slice(0, 3), count: solved.length, allFallback: false },
      alerts: { id: 'alerts', posts: alerts.slice(0, 3), count: alerts.length, allFallback: alerts.length > 0 && alerts.every((p) => p.demoFallback) },
    };
  }, [reports]);
}

const BUCKET_META = {
  notices: { key: 'hlNotices', desc: 'hlNoticesDesc', countLabel: 'hlNewNotices', icon: 'bell', color: 'var(--color-citizen)', soft: 'var(--color-citizen-soft)' },
  solved: { key: 'hlSolved', desc: 'hlSolvedDesc', countLabel: 'hlProblemsSolved', icon: 'checkCircle', color: 'var(--status-resolved)', soft: 'var(--color-success-soft)' },
  alerts: { key: 'hlAlerts', desc: 'hlAlertsDesc', countLabel: 'hlActiveAlerts', icon: 'alert', color: 'var(--status-rejected)', soft: 'var(--color-danger-soft)' },
};

/** Per-card rotation: independent timer, pausable per card. */
function useRotation(count, intervalMs) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || count < 2) return undefined;
    const t = setInterval(() => setIdx((i) => (i + 1) % count), intervalMs);
    return () => clearInterval(t);
  }, [paused, count, intervalMs]);
  return { idx, paused, setPaused };
}

export default function HighlightCards() {
  const { t } = useLanguage();
  const buckets = useHighlightBuckets();
  const navigate = useNavigate();

  return (
    <>
      {(['notices', 'solved', 'alerts']).map((id) => {
        const meta = BUCKET_META[id];
        const bucket = buckets[id];
        const rot = useRotation(bucket.posts.length, INTERVALS[id]);
        const post = bucket.posts[rot.idx % Math.max(1, bucket.posts.length)];

        return (
          <article
            key={id}
            className={`hl-card hl-card--${id}`}
            style={{ '--hl': meta.color }}
            onMouseEnter={() => rot.setPaused(true)}
            onMouseLeave={() => rot.setPaused(false)}
            onTouchStart={() => rot.setPaused(true)}
            onTouchEnd={() => rot.setPaused(false)}
            onClick={() => navigate(HL_ROUTES[id])}
            role="link"
            tabIndex={0}
            aria-label={`${t(meta.key)} — ${t(meta.countLabel)}`}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && navigate(HL_ROUTES[id])}
          >
            <div className="hl-card__bg" aria-hidden="true">
              {post?.images?.[0] ? (
                <img src={post.images[0]} alt="" />
              ) : (
                <span className="hl-card__bgicon"><Icon name={meta.icon} size={44} /></span>
              )}
            </div>

            <span className="hl-card__badge" style={{ background: meta.color }}>
              <Icon name={meta.icon} size={13} /> {t(meta.key)}
            </span>
            {bucket.allFallback && (
              <span className="hl-card__demo pill" style={{ position: 'absolute', top: 'var(--sp-4)', right: 'var(--sp-4)', zIndex: 2 }}>
                {t('demoAsset')}
              </span>
            )}

            <div className="hl-card__body">
              {post ? (
                <>
                  <h3 className="hl-card__title">{pick(post.title, 'en')}</h3>
                  <p className="hl-card__meta">
                    {post.place || post.district} · {timeAgo(post.reportedAt, 'en')}
                  </p>
                </>
              ) : (
                <>
                  <h3 className="hl-card__title">{t(meta.desc)}</h3>
                  <p className="hl-card__meta">{t('hlEmpty')}</p>
                </>
              )}
            </div>

            <div className="hl-card__foot">
              <span className="hl-card__count">
                <Icon name={meta.icon} size={15} />
                <b>{bucket.count}</b> {t(meta.countLabel)}
              </span>
              <span className="hl-card__go" aria-hidden="true">
                {t('viewAll')} <Icon name="chevronRight" size={14} />
              </span>
            </div>
          </article>
        );
      })}
    </>
  );
}
