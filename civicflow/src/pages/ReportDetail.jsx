/**
 * CivicFlow — Report Detail (Tracking): full description, photo gallery,
 * map pin, status pill, priority, location, status timeline, official
 * updates, comments, Share + Add Comment + reactions.
 */

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import { StatusPill, PriorityPill, Avatar, VerifyBadge, Skeleton } from '../components/common.jsx';
import ReactionButtons from '../components/ReactionButtons.jsx';
import StatusTimeline from '../components/StatusTimeline.jsx';
import CommentSection from '../components/CommentSection.jsx';
import LeafletIssueMap from '../components/LeafletIssueMap.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useMap } from '../context/MapContext.jsx';
import { toast } from '../components/Toast.jsx';

export default function ReportDetail() {
  const { id } = useParams();
  const { t, lang, pick } = useLanguage();
  const { reports, loading } = useReports();
  const { publicCoordinates } = useMap();
  const [lightbox, setLightbox] = useState(null);

  const report = reports.find((r) => r.id.toLowerCase() === String(id).toLowerCase());

  if (loading) {
    return (
      <div className="stack">
        <Skeleton style={{ height: 64, width: '60%' }} />
        <Skeleton style={{ height: 320, borderRadius: 'var(--radius-lg)' }} />
        <Skeleton style={{ height: 180, borderRadius: 'var(--radius-lg)' }} />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="card text-center" style={{ padding: 'var(--sp-7)' }}>
        <h1 className="h3 mb-1">Report {id} not found</h1>
        <p className="text-secondary">{t('notFound')}</p>
        <Link to="/" className="btn btn--primary mt-1">{t('backHome')}</Link>
      </div>
    );
  }

  const coords = publicCoordinates(report);
  const title = pick(report.title, lang);
  const desc = pick(report.description, lang);
  const assignedTo = report.assignedTo ? pick(report.assignedTo, lang) : null;

  const share = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast(t('rdShareCopied'), 'success');
    } catch {
      toast(url, 'info');
    }
  };

  return (
    <div className="stack">
      <nav className="row" aria-label="Breadcrumb" style={{ gap: 6 }}>
        <Link to="/" className="meta">{t('navHome')}</Link>
        <span className="meta">/</span>
        <Link to="/reports" className="meta">{t('navReports')}</Link>
        <span className="meta">/</span>
        <span className="meta" aria-current="page"><b>{report.id}</b></span>
      </nav>

      <header className="card">
        <div className="row row--wrap" style={{ gap: 12 }}>
          <StatusPill status={report.status} />
          <PriorityPill priority={report.priority} />
          <span className="pill pill--neutral"><Icon name="mapPin" size={12} /> {report.place || report.district}</span>
          {report.privacy !== 'exact' && (
            <span className="pill pill--review"><Icon name="lock" size={12} /> {t('ryvPrivacyRounded')}</span>
          )}
          <span className="pill pill--neutral"><Icon name="clock" size={12} /> {new Date(report.reportedAt).toLocaleDateString(lang === 'np' ? 'ne-NP' : 'en-GB')}</span>
        </div>
        <h1 className="h2 mt-2 mb-1">{title}</h1>
        <p className="text-secondary" style={{ fontSize: 'var(--fs-body)' }}>{desc}</p>

        <div className="row row--wrap mt-2" style={{ gap: 12 }}>
          <span className="row" style={{ gap: 8 }}>
            <Avatar name={pick(report.author?.name, lang)} size="sm" />
            <span className="meta">
              <b>{t('rdReportedBy')}:</b> {pick(report.author?.name, lang) || 'Citizen'}
            </span>
          </span>
          {report.author?.verified && <VerifyBadge />}
          {assignedTo && (
            <span className="meta">
              <Icon name="shield" size={13} /> {t('rdAssignedTo')}: <b>{assignedTo}</b>
            </span>
          )}
          {report.targetDate && (
            <span className="meta">
              <Icon name="calendar" size={13} /> {t('rdTargetDate')}: <b>{report.targetDate}</b>
            </span>
          )}
        </div>

        <div className="row row--wrap mt-2" style={{ gap: 8 }}>
          <button className="btn btn--primary btn--sm" onClick={share}>
            <Icon name="share" size={15} /> {t('rdShare')}
          </button>
        </div>
      </header>

      <div className="grid">
        <div className="col-7 stack">
          {report.images?.length > 0 && (
            <section className="card" aria-label={t('rdEvidence')}>
              <h2 className="h4 mb-2">{t('rdEvidence')}</h2>
              <div className="gallery">
                {report.images.map((img, i) => (
                  <button key={i} type="button" style={{ border: 'none', padding: 0, background: 'none', borderRadius: 'var(--radius)' }} onClick={() => setLightbox(img)} aria-label={`Open image ${i + 1}`}>
                    <img src={img} alt={`${title} — evidence ${i + 1}`} loading="lazy" />
                  </button>
                ))}
              </div>
              <span className="demo-tag" style={{ position: 'static', display: 'inline-block', marginTop: 8 }}>{t('demoAsset')}</span>
            </section>
          )}

          <section className="card">
            <h2 className="h4 mb-2">
              <Icon name="mapPin" size={18} style={{ color: 'var(--color-citizen)' }} /> {t('rdReportDetail')} — Map
            </h2>
            <LeafletIssueMap mode="view" reports={[report]} height={340} showSearch />
            {report.privacy !== 'exact' && (
              <p className="meta mt-1"><Icon name="lock" size={13} /> {t('rdSensitiveNote')}</p>
            )}
          </section>

          <section className="card">
            <h2 className="h4 mb-2">{t('rdTimeline')}</h2>
            <StatusTimeline entries={report.timeline} />
          </section>
        </div>

        <div className="col-5 stack">
          <section className="card">
            <h2 className="h4 mb-2">{t('support')} &amp; {t('urgent')}</h2>
            <ReactionButtons report={report} />
          </section>

          <section className="card">
            <h2 className="h4 mb-2">{t('rdComments')} ({report.comments?.length || 0})</h2>
            <CommentSection report={report} />
          </section>
        </div>
      </div>

      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt={title} style={{ maxWidth: '90vw', maxHeight: '86vh', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)' }} />
          <button className="btn--icon" style={{ position: 'absolute', top: 16, right: 16, background: '#fff' }} onClick={() => setLightbox(null)} aria-label={t('close')}>
            <Icon name="close" />
          </button>
        </div>
      )}
    </div>
  );
}
