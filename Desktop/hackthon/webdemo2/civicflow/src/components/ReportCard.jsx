/**
 * CivicFlow — ReportCard (feed card DNA).
 * Exact anatomy (matches the established post-card pattern):
 *   1. Header row — avatar, name, verified badge, timestamp, Track (watchlist)
 *      toggle, status badge top-right.
 *   2. Title + 2–3 line description.
 *   3. Full-width photo (or map thumbnail) — dominant visual.
 *   4. AI suggestion banner — sparkle icon + suggested authority + confidence %.
 *   5. Reaction bar — Support / Urgent / Agree / Disagree / Comments (icons,
 *      token colors, count order fixed).
 *   6. Comment preview — first 2 comments + "View all N comments" → detail.
 * Reused by the dashboard feed, the /reports grid, and the wizard live preview
 * (variant="preview" suppresses interactive sections pre-submission).
 */

import { Link } from 'react-router-dom';
import { Icon, CATEGORY_ICONS, CATEGORY_META } from './icons.jsx';
import { StatusPill, PriorityPill, Avatar } from './common.jsx';
import ReactionButtons from './ReactionButtons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useWatchlist } from '../context/WatchlistContext.jsx';
import { SUGGEST_UNIT } from '../data/routing.js';
import { toast } from './Toast.jsx';

function timeAgo(iso, lang) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor(diff / 3600000);
  if (days > 30) return new Date(iso).toLocaleDateString(lang === 'np' ? 'ne-NP' : 'en-GB');
  if (days >= 1) return `${days}d ago`;
  if (hours >= 1) return `${hours}h ago`;
  return `${Math.max(1, Math.floor(diff / 60000))}m ago`;
}

export default function ReportCard({ report, variant = 'feed' }) {
  const { t, lang, pick } = useLanguage();
  const { user } = useAuth();
  const { isPinned, toggleWatch } = useWatchlist();

  const title = pick(report.title, lang) || report.title;
  const desc = pick(report.description, lang) || report.description;
  const author = report.author || {};
  const catIcon = CATEGORY_ICONS[report.category] || 'grid';
  const catColor = CATEGORY_META[report.category]?.color || '#616161';

  const previewMode = variant === 'preview';
  const pinned = isPinned(report.id);

  // Authority for the AI banner: assigned unit, else AI suggestion, else routing rule.
  const authority = report.assignedTo
    ? pick(report.assignedTo, lang)
    : report.ai?.responsibleUnit || SUGGEST_UNIT(report.category, report.district);
  const confidence = report.ai?.confidence != null ? Math.round(report.ai.confidence * 100) : null;
  // Confidence-band label (§14): ≥0.85 auto-apply · 0.50–0.84 pending · <0.50 manual
  const bandLabel =
    confidence == null
      ? null
      : confidence >= 85
        ? t('aiAutoApplied')
        : confidence >= 50
          ? t('aiPending')
          : t('aiManualReview');

  const track = (e) => {
    e.preventDefault();
    if (!user) {
      toast('Please log in to track reports. (Demo: use the demo citizen account.)', 'info');
      return;
    }
    toggleWatch(report.id);
    toast(pinned ? `${t('unpin')}: ${report.id}` : `${t('track')}: ${report.id}`, 'success');
  };

  return (
    <article className="report-card feed-card" aria-label={`${t('navReports')}: ${title}`}>
      {/* 1 — header row */}
      <header className="feed-card__head">
        <Avatar name={pick(author.name, lang) || 'C'} size="sm" role={author.role} />
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="row" style={{ gap: 6 }}>
            <b className="meta" style={{ fontSize: 'var(--fs-body-sm)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {pick(author.name, lang) || 'Citizen'}
            </b>
            {author.verified && (
              <span className="pill pill--citizen" style={{ fontSize: 10, padding: '1px 6px', flexShrink: 0 }}>
                <Icon name="verified" size={11} /> {t('verified')}
              </span>
            )}
          </div>
          <div className="meta">{timeAgo(report.reportedAt, lang)}</div>
        </div>
        {!previewMode && (
          <button
            type="button"
            className="btn--icon"
            style={{ color: pinned ? 'var(--color-citizen)' : 'var(--text-tertiary)' }}
            onClick={track}
            aria-pressed={pinned}
            aria-label={pinned ? `${t('unpin')} ${report.id}` : `${t('track')} ${report.id}`}
            title={pinned ? `${t('unpin')} ${report.id}` : `${t('track')} ${report.id}`}
          >
            <Icon name="bookmark" size={17} fill={pinned ? 'currentColor' : 'none'} />
          </button>
        )}
        <StatusPill status={report.status} />
      </header>

      {/* 2 — title + description */}
      <h3 className="feed-card__title">{title}</h3>
      <p className={`feed-card__desc ${previewMode ? 'feed-card__desc--full' : ''}`}>{desc}</p>

      {/* 3 — full-width photo or map thumbnail */}
      <div className="feed-card__media">
        {report.images?.length ? (
          <img src={report.images[0]} alt={title} loading="lazy" />
        ) : (
          <div className="map-thumb" aria-label={`${title} — map pin`}>
            <span className="map-thumb__pin"><Icon name="mapPin" size={30} style={{ color: catColor }} /></span>
            <Icon name={catIcon} size={40} style={{ color: catColor, opacity: 0.4 }} />
            <span className="meta" style={{ position: 'absolute', bottom: 8, right: 12, color: 'var(--text-secondary)' }}>
              {report.lat?.toFixed(2)}, {report.lng?.toFixed(2)}
            </span>
          </div>
        )}
        <span className="demo-tag">{t('demoAsset')}</span>
      </div>

      {/* 4 — AI suggestion banner (sparkle icon + authority + confidence band) */}
      {!previewMode && (
        <div className="feed-card__ai" role="note">
          <Icon name="sparkles" size={16} className="feed-card__ai-icon" />
          <span className="feed-card__ai-text">
            <b>{t('aiSuggestedAuthority')}:</b> {authority}
            {confidence != null && (
              <>
                {' · '}
                <b>{confidence}% {t('aiConfidence')}</b>
              </>
            )}
            {bandLabel && <span className={`conf-badge ${confidence >= 85 ? 'conf-badge--auto' : confidence >= 50 ? 'conf-badge--pending' : 'conf-badge--manual'}`}>{bandLabel}</span>}
          </span>
        </div>
      )}

      {/* 5 — reaction bar */}
      {!previewMode && (
        <div className="feed-card__react">
          <ReactionButtons report={report} />
        </div>
      )}

      {/* 6 — comment preview (1 most-recent) */}
      {!previewMode && report.comments?.length > 0 && (
        <div className="feed-card__comments">
          {report.comments.slice(-1).map((c) => (
            <div className="feed-comment" key={c.id}>
              <b>{pick(c.author, lang)}</b> {pick(c.text, lang)}
            </div>
          ))}
          <Link to={`/reports/${report.id}`} className="view-all-link">
            {t('viewAllComments')} ({report.comments.length}) <Icon name="chevronRight" size={13} />
          </Link>
        </div>
      )}

      {!previewMode && (
        <div className="report-card__foot">
          <PriorityPill priority={report.priority} />
          <span className="rc-meta"><Icon name="location" size={13} /> {report.place || report.district}</span>
          <Link to={`/reports/${report.id}`} className="btn btn--ghost btn--sm" style={{ marginLeft: 'auto' }}>
            {t('rdReportDetail')} <Icon name="chevronRight" size={14} />
          </Link>
        </div>
      )}
    </article>
  );
}
