/**
 * CivicFlow — ReportCard (feed card DNA — SINGLE implementation).
 * The one card used by Home feed, Reports list, My Reports and the wizard
 * preview — a change here updates every screen (no per-screen duplicates).
 *
 * Canonical anatomy (Image 2):
 *   header (avatar, name, verified badge, timestamp · status badge top-right,
 *           bookmark, ⋯ menu) → category tag → title + description →
 *   full-width photo (or static map thumbnail) → small map chip →
 *   AI suggestion banner (authority + confidence % + band label) →
 *   reaction bar (Support/Urgent/Agree/Disagree/Comment, live counts) →
 *   comment preview (1 recent + View all).
 *
 * ⋯ post menu (per viewer):
 *   guest      → "Log in to take action" (never silent)
 *   own post   → Edit (locked once past status "new") · Delete (confirm, soft)
 *   other user → Report (reason picker → existing moderation/verifier queue)
 */

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { Icon, CATEGORY_ICONS, CATEGORY_META } from './icons.jsx';
import { StatusPill, PriorityPill, Avatar, Modal, Field } from './common.jsx';
import ReactionButtons from './ReactionButtons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useWatchlist } from '../context/WatchlistContext.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { SUGGEST_UNIT } from '../data/routing.js';
import { toast } from './Toast.jsx';

const CATEGORY_KEY = {
  road: 'catRoad',
  electricity: 'catElectricity',
  water: 'catWater',
  sanitation: 'catSanitation',
  environment: 'catEnvironment',
  others: 'catOthers',
};

const REPORT_REASONS = ['spam', 'misinformation', 'duplicate', 'inappropriate', 'other'];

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
  const { user, profile } = useAuth();
  const { isPinned, toggleWatch } = useWatchlist();
  const { editReport, deleteReport, flagReportForModeration } = useReports();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', description: '', category: '' });
  const [reportReason, setReportReason] = useState('spam');
  const menuRef = useRef(null);

  const title = pick(report.title, lang) || report.title;
  const desc = pick(report.description, lang) || report.description;
  const author = report.author || {};
  const catIcon = CATEGORY_ICONS[report.category] || 'grid';
  const catColor = CATEGORY_META[report.category]?.color || '#616161';

  const previewMode = variant === 'preview';
  const pinned = isPinned(report.id);
  const isOwn = !!user && report.author?.id === profile.id;
  const editLocked = report.status !== 'new'; // decision: locked once past "New"

  // Close ⋯ menu on outside click / Escape.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const authority = report.assignedTo
    ? pick(report.assignedTo, lang)
    : report.ai?.responsibleUnit || SUGGEST_UNIT(report.category, report.district);
  const confidence = report.ai?.confidence != null ? Math.round(report.ai.confidence * 100) : null;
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

  const openEdit = () => {
    setMenuOpen(false);
    if (!user) {
      toast('Please log in. (Demo: use the demo citizen account.)', 'info');
      return;
    }
    setEditForm({
      title: pick(report.title, 'en'),
      description: pick(report.description, 'en'),
      category: report.category,
    });
    setEditOpen(true);
  };

  const saveEdit = async () => {
    if (editForm.title.trim().length < 8 || editForm.description.trim().length < 20) {
      toast('Title (8+) and description (20+) required.', 'error');
      return;
    }
    await editReport(report.id, { title: editForm.title.trim(), description: editForm.description.trim(), category: editForm.category });
    setEditOpen(false);
    toast(`${t('postMenuEdit')} ✓ — ${t('editReclassifyNote')}`, 'success');
  };

  const confirmDelete = async () => {
    await deleteReport(report.id, user?.displayName);
    setDeleteOpen(false);
    toast(`${t('postMenuDelete')} ✓ (${t('deletedLabel')})`, 'success');
  };

  const submitFlag = async () => {
    await flagReportForModeration(report.id, reportReason, { en: user?.displayName || 'Citizen', np: user?.displayName || 'नागरिक' });
    setReportOpen(false);
    toast(`${t('flagSubmitted')} — ${t(reportReason ? `reason${reportReason.charAt(0).toUpperCase()}${reportReason.slice(1)}` : 'reasonOther')}`, 'success');
  };

  return (
    <article className={`report-card feed-card ${report.deleted ? 'is-deleted' : ''}`} aria-label={`${t('navReports')}: ${title}`}>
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
            {report.edited && (
              <span className="pill pill--outline" style={{ fontSize: 10, padding: '1px 6px', flexShrink: 0 }} title={report.editedAt}>
                <Icon name="edit" size={10} /> {t('editedLabel')}
              </span>
            )}
          </div>
          <div className="meta">{timeAgo(report.reportedAt, lang)}</div>
        </div>
        {!previewMode && (
          <>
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
            <div className="card-menu" ref={menuRef}>
              <button
                type="button"
                className="btn--icon"
                onClick={() => setMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label={t('postMenuMore')}
              >
                <Icon name="more" size={18} />
              </button>
              {menuOpen && (
                <div className="card-menu__pop" role="menu" aria-label={t('postMenuMore')}>
                  {!user ? (
                    <button role="menuitem" onClick={() => navigate('/login')}>
                      <Icon name="login" size={15} /> {t('postMenuLogin')}
                    </button>
                  ) : isOwn ? (
                    <>
                      {editLocked ? (
                        <button role="menuitem" disabled title={t('editLocked')}>
                          <Icon name="edit" size={15} /> {t('postMenuEdit')} — <span className="meta">{t('editLocked')}</span>
                        </button>
                      ) : (
                        <button role="menuitem" onClick={openEdit}>
                          <Icon name="edit" size={15} /> {t('postMenuEdit')}
                        </button>
                      )}
                      <Link to={`/reports/${report.id}`} role="menuitem" onClick={() => setMenuOpen(false)}>
                        <Icon name="comment" size={15} /> {t('addUpdate')}
                      </Link>
                      <button role="menuitem" className="danger" onClick={() => { setMenuOpen(false); setDeleteOpen(true); }}>
                        <Icon name="trash" size={15} /> {t('postMenuDelete')}
                      </button>
                    </>
                  ) : (
                    <button role="menuitem" onClick={() => { setMenuOpen(false); setReportOpen(true); }}>
                      <Icon name="flag" size={15} /> {t('postMenuReport')}
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
        <StatusPill status={report.status} />
      </header>

      {/* 1b — category tag */}
      <div className="feed-card__cat">
        <span className="pill pill--neutral">
          <Icon name={catIcon} size={12} style={{ color: catColor }} />
          {CATEGORY_KEY[report.category] ? t(CATEGORY_KEY[report.category]) : report.category}
        </span>
      </div>

      {/* 2 — title + description */}
      <h3 className="feed-card__title">{title}</h3>
      <p className={`feed-card__desc ${previewMode ? 'feed-card__desc--full' : ''}`}>{desc}</p>

      {/* 3 — full-width photo or static map thumbnail */}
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
      </div>

      {/* 3b — small map thumbnail when the report has coordinates */}
      {!previewMode && report.lat != null && report.lng != null && (
        <Link to={`/reports/${report.id}`} className="feed-card__mapchip" aria-label={`${t('mapChipTitle')}: ${report.place || report.district}`}>
          <span className="feed-card__mapchip-box" aria-hidden="true">
            <Icon name="mapPin" size={14} style={{ color: 'var(--color-citizen)' }} />
          </span>
          <span className="feed-card__mapchip-txt">
            <b>{report.place || report.district}</b>
            <span className="meta">{report.lat?.toFixed(3)}, {report.lng?.toFixed(3)}</span>
          </span>
          <Icon name="chevronRight" size={14} style={{ color: 'var(--text-tertiary)' }} />
        </Link>
      )}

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
          {report.flags?.length > 0 && (
            <span className="pill pill--rejected"><Icon name="flag" size={12} /> {t('flaggedChip')} ({report.flags.length})</span>
          )}
          <Link to={`/reports/${report.id}`} className="btn btn--ghost btn--sm" style={{ marginLeft: 'auto' }}>
            {t('rdReportDetail')} <Icon name="chevronRight" size={14} />
          </Link>
        </div>
      )}

      {/* Modals are portaled to document.body — they must not live inside the
          card, whose overflow:hidden + hover transform would clip/scope them. */}
      {createPortal(
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={t('editPostTitle')} footer={
        <>
          <button className="btn btn--secondary" onClick={() => setEditOpen(false)}>{t('cancel')}</button>
          <button className="btn btn--primary" onClick={saveEdit}>{t('save')}</button>
        </>
      }>
        <div className="stack" style={{ gap: 'var(--sp-3)' }}>
          <p className="meta" style={{ margin: 0 }}>{t('editReclassifyNote')}</p>
          <Field label={t('ryvTitleLabel')} htmlFor={`edit-title-${report.id}`}>
            <input id={`edit-title-${report.id}`} className="input" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} />
          </Field>
          <Field label={t('ryvDescLabel')} htmlFor={`edit-desc-${report.id}`}>
            <textarea id={`edit-desc-${report.id}`} className="textarea" style={{ minHeight: 100 }} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
          </Field>
          <Field label={t('category')} htmlFor={`edit-cat-${report.id}`}>
            <select id={`edit-cat-${report.id}`} className="select" value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}>
              {Object.keys(CATEGORY_KEY).map((c) => (
                <option key={c} value={c}>{t(CATEGORY_KEY[c])}</option>
              ))}
            </select>
          </Field>
        </div>
      </Modal>,
      document.body)}

      {/* Delete confirmation (soft delete) */}
      {createPortal(
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title={t('deleteTitle')} footer={
        <>
          <button className="btn btn--secondary" onClick={() => setDeleteOpen(false)}>{t('cancel')}</button>
          <button className="btn btn--danger" onClick={confirmDelete}>{t('deleteConfirm')}</button>
        </>
      }>
        <p className="meta" style={{ margin: 0 }}>{t('deleteBody')}</p>
      </Modal>,
      document.body)}

      {/* Report → existing moderation/verifier queue */}
      {createPortal(
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title={t('reportTitle')} footer={
        <>
          <button className="btn btn--secondary" onClick={() => setReportOpen(false)}>{t('cancel')}</button>
          <button className="btn btn--danger" onClick={submitFlag}>{t('postMenuReport')}</button>
        </>
      }>
        <div className="stack" style={{ gap: 'var(--sp-3)' }}>
          <p className="meta" style={{ margin: 0 }}>{t('reportReasonHint')}</p>
          <Field label={t('reportReason')} htmlFor={`report-reason-${report.id}`}>
            <select id={`report-reason-${report.id}`} className="select" value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>{t(`reason${r.charAt(0).toUpperCase()}${r.slice(1)}`)}</option>
              ))}
            </select>
          </Field>
        </div>
      </Modal>,
      document.body)}
    </article>
  );
}
