/**
 * CivicFlow — SavedDrawer.
 * Lists the reports the user has Saved (bookmark action) — opened from the
 * sidebar "Saved" item. Same SavedContext data source as every other Saved
 * surface; not a parallel list.
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './icons.jsx';
import { StatusPill } from './common.jsx';
import { uiBus } from './uiBus.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useSaved } from '../context/SavedContext.jsx';
import { useReports } from '../context/ReportContext.jsx';

export default function SavedDrawer({ open, onClose }) {
  const { t, lang, pick } = useLanguage();
  const { saved } = useSaved();
  const { reports } = useReports();
  const [internalOpen, setInternalOpen] = useState(open);

  useEffect(() => {
    const off = uiBus.on('open-saved', () => setInternalOpen(true));
    return off;
  }, []);

  useEffect(() => {
    if (open !== undefined) setInternalOpen(open);
  }, [open]);

  useEffect(() => {
    if (!internalOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setInternalOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [internalOpen]);

  if (!internalOpen) return null;

  const savedReports = saved.map((id) => reports.find((r) => r.id === id)).filter(Boolean);

  return (
    <>
      <div className="drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setInternalOpen(false)} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={t('navSaved')}>
        <div className="drawer__head">
          <h3 className="h4" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="bookmark" size={18} style={{ color: 'var(--color-citizen)' }} /> {t('navSaved')}
          </h3>
          <button className="btn--icon" onClick={() => setInternalOpen(false)} aria-label={t('close')}>
            <Icon name="close" />
          </button>
        </div>
        <div className="drawer__body">
          {savedReports.length ? (
            <div className="stack" style={{ gap: 'var(--sp-3)' }}>
              {savedReports.map((r) => (
                <Link to={`/reports/${r.id}`} className="card card-pad-sm" key={r.id} onClick={() => setInternalOpen(false)}>
                  <div className="row row--between" style={{ marginBottom: 6 }}>
                    <b className="meta">{r.id}</b>
                    <StatusPill status={r.status} />
                  </div>
                  <div className="meta" style={{ fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)' }}>
                    {pick(r.title, lang)}
                  </div>
                  <div className="meta">{r.place || r.district}</div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center" style={{ padding: 'var(--sp-5) 0' }}>
              <Icon name="bookmark" size={30} style={{ color: 'var(--text-tertiary)', margin: '0 auto 8px' }} />
              <p className="meta" style={{ margin: 0 }}>{t('savedEmpty')}</p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
