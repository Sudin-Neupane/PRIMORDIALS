/**
 * CivicFlow — Government Item Detail: evidence gallery, Leaflet map, routing
 * history, AI tags/confidence, duplicate cluster, public update field,
 * complete audit trail.
 */

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../../components/icons.jsx';
import { StatusPill, PriorityPill, Field, Skeleton } from '../../components/common.jsx';
import LeafletIssueMap from '../../components/LeafletIssueMap.jsx';
import StatusTimeline from '../../components/StatusTimeline.jsx';
import { useReports } from '../../context/ReportContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { toast } from '../../components/Toast.jsx';

export default function GovItemDetail() {
  const { id } = useParams();
  const { t, lang, pick } = useLanguage();
  const { reports, loading, updateStatus } = useReports();
  const [updateText, setUpdateText] = useState('');
  const report = reports.find((r) => r.id.toLowerCase() === String(id).toLowerCase());

  if (loading) {
    return (
      <div className="stack">
        <Skeleton style={{ height: 60, width: '50%' }} />
        <Skeleton style={{ height: 300, borderRadius: 'var(--radius-lg)' }} />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="card text-center" style={{ padding: 'var(--sp-7)' }}>
        <h1 className="h3 mb-1">Report {id} not found</h1>
        <Link to="/gov/queue" className="btn btn--government mt-1">{t('govIssueQueue')}</Link>
      </div>
    );
  }

  const ai = report.ai;
  const conf = Math.round((ai?.confidence || 0) * 100);
  const confCls = conf >= 85 ? 'conf-badge--auto' : conf >= 50 ? 'conf-badge--pending' : 'conf-badge--manual';
  const confLabel = conf >= 85 ? t('aiAutoApplied') : conf >= 50 ? t('aiPending') : t('aiManualReview');

  const publishUpdate = async () => {
    if (!updateText.trim()) return;
    await updateStatus(report.id, { officialComment: updateText.trim() });
    setUpdateText('');
    toast('Public update published to timeline', 'success');
  };

  return (
    <div className="stack">
      <nav className="row" aria-label="Breadcrumb" style={{ gap: 6 }}>
        <Link to="/gov" className="meta">{t('govOverview')}</Link>
        <span className="meta">/</span>
        <Link to="/gov/queue" className="meta">{t('govIssueQueue')}</Link>
        <span className="meta">/</span>
        <span className="meta"><b>{report.id}</b></span>
      </nav>

      <header className="card">
        <div className="row row--wrap" style={{ gap: 10 }}>
          <StatusPill status={report.status} />
          <PriorityPill priority={report.priority} />
          <span className="pill pill--neutral"><Icon name="location" size={12} /> {report.place || report.district} · Ward {report.ward}</span>
          <span className="pill pill--neutral">{report.support || 0} {t('support').toLowerCase()} · {report.urgent || 0} {t('urgent').toLowerCase()}</span>
        </div>
        <h1 className="h2 mt-2 mb-1">{pick(report.title, lang)}</h1>
        <p className="text-secondary">{pick(report.description, lang)}</p>
      </header>

      <div className="grid">
        <div className="col-7 stack">
          <section className="card">
            <h2 className="h4 mb-2">{t('govAIInsights')}</h2>
            <div className="row row--wrap" style={{ gap: 10 }}>
              <span className="pill pill--neutral">sector: <b>{ai?.sector || '—'}</b></span>
              <span className="pill pill--neutral">subcategory: <b>{ai?.subcategory || '—'}</b></span>
              <span className="pill pill--neutral">priority: <b>{ai?.priority || report.priority}</b></span>
              {ai?.sensitive && <span className="pill pill--rejected"><Icon name="alert" size={12} /> sensitive — {t('aiManualReview')}</span>}
            </div>
            <div className="mt-2">
              <div className="row row--between mb-1">
                <span className="meta">{t('aiConfidence')}</span>
                <span className={`conf-badge ${confCls}`}>{confLabel} · {conf}%</span>
              </div>
              <div className="confidence-bar" role="img" aria-label={`Confidence ${conf}%`}>
                <span style={{ width: `${conf}%`, background: conf >= 85 ? '#388E3C' : conf >= 50 ? '#F57F17' : '#D32F2F' }} />
              </div>
              <div className="row row--wrap mt-2" style={{ gap: 6 }}>
                {(ai?.tags || []).map((tag) => (
                  <span key={tag} className="ai-tag">{tag}</span>
                ))}
                {ai?.explanation?.length > 0 && (
                  <span className="meta">· {t('ryvTypeSub')} keywords: {ai.explanation.join(', ')}</span>
                )}
              </div>
            </div>
          </section>

          <section className="card">
            <h2 className="h4 mb-2"><Icon name="mapPin" size={17} style={{ color: 'var(--color-citizen)' }} /> Map — exact coords (officials only)</h2>
            <LeafletIssueMap mode="view" reports={[{ ...report, privacy: 'exact' }]} height={320} showSearch />
            <p className="meta mt-1">{report.lat.toFixed(5)}, {report.lng.toFixed(5)} — protected access</p>
          </section>

          <section className="card">
            <h2 className="h4 mb-2">{t('govRoutingHistory')}</h2>
            <StatusTimeline entries={report.timeline} />
          </section>

          <section className="card">
            <h2 className="h4 mb-2">{t('govDuplicateCluster')}</h2>
            <div className="card card--flat" style={{ background: 'var(--surface-2)', padding: 'var(--sp-3)' }}>
              <p className="meta" style={{ margin: 0 }}>
                No near-duplicates found for this item (text + map proximity + time window).{' '}
                {ai?.duplicateCandidates?.length ? `Candidates: ${ai.duplicateCandidates.join(', ')}` : 'Master thread: this report.'}
              </p>
            </div>
          </section>

          <section className="card">
            <h2 className="h4 mb-2">{t('govAuditTrail')}</h2>
            <div>
              {(report.timeline || []).map((e, i) => (
                <div className="audit-item" key={i}>
                  <span className="audit-item__time">{new Date(e.at).toLocaleString()}</span>
                  <span className="audit-item__actor">{pick(e.by, lang)}</span>
                  <span className="grow">{pick(e.note, lang)}</span>
                </div>
              ))}
              <div className="audit-item">
                <span className="audit-item__time">{new Date(report.reportedAt).toLocaleString()}</span>
                <span className="audit-item__actor">AI pipeline</span>
                <span className="grow">
                  classify: {ai?.sector} ({ai?.confidence}) — status {ai?.status} · model {ai?.model || 'rule'}
                </span>
              </div>
            </div>
          </section>
        </div>

        <div className="col-5 stack">
          <section className="card">
            <h2 className="h4 mb-2">{t('govPublicUpdate')}</h2>
            <Field htmlFor="gov-update">
              <textarea id="gov-update" className="textarea" style={{ minHeight: 110 }} placeholder={t('govPublicUpdatePh')} value={updateText} onChange={(e) => setUpdateText(e.target.value)} />
            </Field>
            <button className="btn btn--government btn--block" onClick={publishUpdate}>
              <Icon name="send" size={15} /> {t('govPublicUpdate')}
            </button>
          </section>

          <section className="card">
            <h2 className="h4 mb-2">{t('rdEvidence')}</h2>
            {report.images?.length ? (
              <div className="gallery" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
                {report.images.map((img, i) => (
                  <img key={i} src={img} alt={`Evidence ${i + 1}`} style={{ aspectRatio: '1' }} />
                ))}
              </div>
            ) : (
              <p className="meta">{t('govRequestEvidence')}</p>
            )}
          </section>

          {report.flags?.length > 0 && (
            <section className="card">
              <h2 className="h4 mb-2"><Icon name="flag" size={17} style={{ color: 'var(--color-danger)' }} /> {t('postMenuReport')} ({report.flags.length})</h2>
              {report.flags.map((fl, i) => (
                <div className="audit-item" key={i}>
                  <span className="audit-item__time">{new Date(fl.at).toLocaleString()}</span>
                  <span className="audit-item__actor">{pick(fl.by, lang)}</span>
                  <span className="grow">{t(`reason${fl.reason.charAt(0).toUpperCase()}${fl.reason.slice(1)}`)}</span>
                </div>
              ))}
              <p className="meta mt-1" style={{ marginBottom: 0 }}>{t('reportReasonHint')}</p>
            </section>
          )}

          <section className="card">
            <h2 className="h4 mb-2">{t('rdComments')}</h2>
            {report.comments?.length ? (
              report.comments.map((c) => (
                <div className="meta mb-1" key={c.id}>
                  <b>{pick(c.author, lang)}:</b> {pick(c.text, lang)}
                </div>
              ))
            ) : (
              <p className="meta">{t('rdNoComments')}</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
