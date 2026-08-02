/**
 * CivicFlow — Government News / Source Moderation: approve/remove/stale
 * controls over the seeded news items; published news stays clearly separate
 * from citizen reports.
 */

import { useState } from 'react';
import { Icon } from '../../components/icons.jsx';
import { useNews } from '../../context/NewsContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { pick } from '../../data/i18n.js';
import { toast } from '../../components/Toast.jsx';

export default function GovNewsModeration() {
  const { t, lang } = useLanguage();
  const { news, moderation, moderate } = useNews();
  const [tab, setTab] = useState('all');

  const visible = news.filter((n) => (tab === 'removed' ? moderation.find((m) => m.id === n.id)?.removed : true));

  const act = (id, action) => {
    moderate(id, action);
    toast(`${action}: ${id}`, 'success');
  };

  return (
    <>
      <header className="mb-2">
        <h1 className="h2">{t('govNewsModeration')}</h1>
        <p className="text-secondary">
          Approved publishers only (see handoff/news_sources.md). News is always kept separate from citizen reports.
        </p>
      </header>

      <div className="card card-pad-sm mb-2">
        <div className="row row--wrap" style={{ gap: 12, justifyContent: 'space-between' }}>
          <div className="chip-row" role="group">
            <button className="chip chip--gov" aria-pressed={tab === 'all'} onClick={() => setTab('all')}>{t('all')}</button>
            <button className="chip chip--gov" aria-pressed={tab === 'removed'} onClick={() => setTab('removed')}>{t('govRemove')}</button>
          </div>
          <span className="pill pill--government">
            <Icon name="newspaper" size={13} /> {news.length} {t('navNews').toLowerCase()} · {news.length} {t('govApproveSource').toLowerCase()}
          </span>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table" style={{ minWidth: 860 }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>{t('navNews')}</th>
              <th>{t('viewSource')}</th>
              <th>{t('date')}</th>
              <th>{t('govVerdict')}</th>
              <th><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {visible.map((n) => {
              const v = moderation.find((m) => m.id === n.id);
              return (
                <tr key={n.id}>
                  <td><b>{n.id}</b></td>
                  <td style={{ minWidth: 300 }}>
                    <b>{pick(n.headline, lang)}</b>
                    <div className="meta">{pick(n.summary, lang)}</div>
                  </td>
                  <td>{pick(n.source, lang)}</td>
                  <td className="nowrap">{new Date(n.publishedAt).toLocaleDateString()}</td>
                  <td>
                    {v?.removed ? (
                      <span className="pill pill--rejected">{t('govRemove')}</span>
                    ) : v?.stale ? (
                      <span className="pill pill--review">stale</span>
                    ) : (
                      <span className="pill pill--resolved">{t('govApproved')}</span>
                    )}
                  </td>
                  <td>
                    <div className="gov-actions">
                      {v?.removed ? (
                        <button className="btn btn--secondary btn--sm" onClick={() => act(n.id, 'approve')}>{t('govApproveSource')}</button>
                      ) : (
                        <>
                          <button className="btn btn--secondary btn--sm" onClick={() => act(n.id, 'stale')}>{t('govMarkStale')}</button>
                          <button className="btn btn--danger btn--sm" onClick={() => act(n.id, 'remove')}>{t('govRemove')}</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr><td colSpan={6}><div className="table__empty">{t('govNoPendingNews')}</div></td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="card card--flat mt-2" style={{ background: 'var(--surface-2)' }}>
        <p className="meta" style={{ margin: 0 }}>
          <b>Integration point:</b> real source adapters (RSS/API), refresh schedule ({'30'} min placeholder) and
          moderation queue plug in at <code>src/services/newsClient.js</code>. Never fabricate incidents beyond approved seeds.
        </p>
      </div>
    </>
  );
}
