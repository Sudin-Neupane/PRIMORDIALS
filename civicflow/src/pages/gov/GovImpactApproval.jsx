/**
 * CivicFlow — Government Impact Approval: compare original vs completion
 * evidence (before/after), verify location/time, approve the story and award
 * applicable badges. Stories are only published after approval.
 */

import { useState } from 'react';
import { Icon } from '../../components/icons.jsx';
import BeforeAfterCompare from '../../components/BeforeAfterCompare.jsx';
import { useReports } from '../../context/ReportContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { CORE_BADGES, REVERSAL_REASONS } from '../../data/badges.js';
import { toast } from '../../components/Toast.jsx';
import { pick } from '../../data/i18n.js';
import { Modal } from '../../components/common.jsx';

export default function GovImpactApproval() {
  const { t, lang } = useLanguage();
  const { stories, approveImpact } = useReports();
  const [approvedIds, setApprovedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('civicflow.gov.approved') || '[]');
    } catch {
      return [];
    }
  });
  const [rejectStory, setRejectStory] = useState(null);

  // Demo flow: seeded stories sit in the approval queue until the official
  // approves them here (badges awarded) — then they move to the published table.
  const pending = stories.filter((s) => !approvedIds.includes(s.id));
  const approved = stories.filter((s) => approvedIds.includes(s.id));

  const badgeSuggestions = (story) =>
    story.title.en.toLowerCase().includes('road') || story.title.en.toLowerCase().includes('landslide')
      ? ['infrastructure-watch', 'road-safety-champion']
      : story.title.en.toLowerCase().includes('irrigation') || story.title.en.toLowerCase().includes('water')
        ? ['water-guardian']
        : ['infrastructure-watch'];

  const doApprove = async (story) => {
    const badges = badgeSuggestions(story);
    await approveImpact(story.id, badges);
    const next = [...approvedIds, story.id];
    setApprovedIds(next);
    try {
      localStorage.setItem('civicflow.gov.approved', JSON.stringify(next));
    } catch {
      /* ignore */
    }
    toast(`${t('govApproved')}: ${story.reportId} — ${badges.length} ${t('govAwardBadge').toLowerCase()}`, 'success');
  };

  const doReject = (story, reason) => {
    setRejectStory(null);
    toast(`${t('govReject')}: ${story.reportId} — ${pick(reason, lang)} · ${t('ncrsReversible')}`, 'info');
  };

  return (
    <>
      <header className="mb-2">
        <h1 className="h2">{t('govImpactApproval')}</h1>
        <p className="text-secondary">{pending.length} {t('govPendingApproval').toLowerCase()} · {approved.length} {t('govApproved').toLowerCase()}</p>
      </header>

      {pending.length === 0 && (
        <div className="card text-center meta" style={{ padding: 'var(--sp-7)' }}>
          <Icon name="checkCircle" size={30} style={{ color: 'var(--color-success)', margin: '0 auto 8px' }} />
          {t('govNoPendingStories')}
        </div>
      )}

      <div className="stack">
        {pending.map((story) => (
          <article className="card" key={story.id}>
            <div className="row row--between mb-2" style={{ flexWrap: 'wrap' }}>
              <h2 className="h4">{pick(story.title, lang)}</h2>
              <span className="pill pill--review"><Icon name="clock" size={12} /> {t('govPendingApproval')}</span>
            </div>
            <BeforeAfterCompare
              beforeImage={story.images?.[0]}
              afterImage={story.images?.[1]}
              beforeLabel={t('imBefore')}
              afterLabel={t('imAfter')}
            />
            <div className="grid mt-2">
              <div className="col-6 card card--flat" style={{ background: 'var(--surface-2)' }}>
                <b className="meta">{t('imOriginalReport')}</b>
                <p className="meta" style={{ margin: '4px 0 0' }}>{story.reportId} · {pick(story.reportTitle, lang)}</p>
                <p className="meta" style={{ margin: '4px 0 0' }}>{pick(story.location, lang)}</p>
              </div>
              <div className="col-6 card card--flat" style={{ background: 'var(--surface-2)' }}>
                <b className="meta">{t('imResponsibleUnit')}</b>
                <p className="meta" style={{ margin: '4px 0 0' }}>{pick(story.unit, lang)}</p>
                <p className="meta" style={{ margin: '4px 0 0' }}>{t('imResolvedOn')}: {story.resolvedAt} · {t('imPeopleServed')}: {story.impact.people}</p>
              </div>
            </div>
            <div className="row row--wrap mt-2" style={{ gap: 8 }}>
              {badgeSuggestions(story).map((bid) => {
                const b = CORE_BADGES.find((x) => x.id === bid);
                return b && <span key={bid} className="pill pill--citizen"><Icon name="award" size={12} /> {b.en}</span>;
              })}
            </div>
            <div className="row mt-3" style={{ gap: 8 }}>
              <button className="btn btn--government" onClick={() => doApprove(story)}>
                <Icon name="checkCircle" size={16} /> {t('govApprove')}
              </button>
              <button className="btn btn--danger" onClick={() => setRejectStory(story)}>
                {t('govReject')}
              </button>
            </div>
          </article>
        ))}

        <div className="card">
          <h2 className="h4 mb-2">{t('govApproved')}</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>ID</th><th>{t('imOriginalReport')}</th><th>{t('imResponsibleUnit')}</th><th>{t('imResolvedOn')}</th><th>{t('govVerdict')}</th></tr>
              </thead>
              <tbody>
                {approved.map((s) => (
                  <tr key={s.id}>
                    <td><b>{s.reportId}</b></td>
                    <td>{pick(s.reportTitle, lang)}</td>
                    <td>{pick(s.unit, lang)}</td>
                    <td>{s.resolvedAt}</td>
                    <td><span className="pill pill--resolved"><Icon name="checkCircle" size={12} /> {t('govApproved')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {rejectStory && (
        <Modal open onClose={() => setRejectStory(null)} title={`${t('govReject')} — ${rejectStory.reportId}`} footer={
          <>
            <button className="btn btn--secondary" onClick={() => setRejectStory(null)}>{t('cancel')}</button>
            <button
              className="btn btn--danger"
              onClick={() => {
                const sel = document.getElementById('gov-reject-reason');
                doReject(rejectStory, REVERSAL_REASONS.find((r) => r.id === sel?.value) || REVERSAL_REASONS[0]);
              }}
            >
              {t('govReject')}
            </button>
          </>
        }>
          <p className="meta mb-2">{t('govRejectReasonHint')}</p>
          <label className="sr-only" htmlFor="gov-reject-reason">{t('govRejectReason')}</label>
          <select id="gov-reject-reason" className="select">
            {REVERSAL_REASONS.map((r) => (
              <option key={r.id} value={r.id}>{pick(r, lang)}</option>
            ))}
          </select>
        </Modal>
      )}
    </>
  );
}
