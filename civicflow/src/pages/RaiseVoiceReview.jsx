/**
 * CivicFlow — Raise Your Voice: Step 4/4 Review & Submit.
 * Live report-card preview (exact feed appearance), sensitive-location privacy
 * toggle (defaults per category — Health/Others → rounded), consent, AI
 * classification result (auto/pending/manual per confidence thresholds), and a
 * success confirmation with report ID + tracking link.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import StepIndicator from '../components/StepIndicator.jsx';
import ReportCard from '../components/ReportCard.jsx';
import LeafletIssueMap from '../components/LeafletIssueMap.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useDraft } from '../context/DraftContext.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { coarseLocation } from '../services/mapHelpers.js';
import { toast } from '../components/Toast.jsx';

export default function RaiseVoiceReview() {
  const { t } = useLanguage();
  const { draft, setDraft, resetDraft } = useDraft();
  const { submitReport } = useReports();
  const { user, signInAs } = useAuth();
  const navigate = useNavigate();

  const [consentError, setConsentError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { reportId, ai }

  const loc = draft.location;
  const isSensitive = draft.type === 'others' || draft.privacy === 'rounded';
  const previewCoords = draft.privacy === 'exact' ? loc : coarseLocation(loc?.lat ?? 0, loc?.lng ?? 0);

  const previewReport = {
    id: 'CF-NEW',
    status: 'new',
    priority: draft.priority,
    category: draft.type,
    title: { en: draft.title, np: draft.title },
    description: { en: draft.description, np: draft.description },
    place: loc?.place || t('ryvLocSelected'),
    district: loc?.district || 'Kathmandu',
    reportedAt: new Date().toISOString(),
    support: 0,
    urgent: 0,
    images: draft.files.filter((f) => f.type.startsWith('image/')).map((f) => f.url),
    author: {
      name: { en: user?.displayName || 'You', np: 'तपाईं' },
      verified: true,
    },
    privacy: draft.privacy,
  };

  const submit = async () => {
    if (!draft.consent) {
      setConsentError(true);
      toast(t('ryvConsentError'), 'error');
      return;
    }
    setConsentError(false);
    setSubmitting(true);
    try {
      const res = await submitReport({
        title: draft.title,
        description: draft.description,
        type: draft.type,
        priority: draft.priority,
        lat: loc.lat,
        lng: loc.lng,
        place: loc.place,
        district: loc.district,
        municipality: loc.municipality?.en,
        ward: loc.ward,
        attachments: draft.files.map((f) => f.name),
        privacy: draft.privacy,
      });
      setResult(res);
      resetDraft();
      window.scrollTo(0, 0);
    } catch (e) {
      toast('Submission failed — please retry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Success state ───────────────────────────────────────────────────────
  if (result) {
    return (
      <div className="card text-center" style={{ maxWidth: 620, margin: '0 auto', padding: 'var(--sp-8)' }}>
        <span className="verify-pending-icon" style={{ background: 'var(--color-success-soft)', color: 'var(--color-success)' }}>
          <Icon name="checkCircle" size={40} />
        </span>
        <h1 className="h2 mb-1">{t('ryvSuccessTitle')}</h1>
        <p className="text-secondary">{t('ryvSuccessBody')}</p>

        <div className="card card--flat mt-3" style={{ background: 'var(--surface-2)', display: 'inline-block', padding: 'var(--sp-4) var(--sp-6)' }}>
          <span className="micro">{t('mrColId')}</span>
          <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--color-citizen)' }}>{result.reportId}</div>
        </div>

        {result.ai && (
          <div className="card card--flat mt-3" style={{ background: 'var(--color-info-soft)', textAlign: 'left' }}>
            <h3 className="h4 mb-1" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="zap" size={18} style={{ color: 'var(--color-citizen)' }} /> {t('aiSuggestion')}
            </h3>
            <p className="meta" style={{ marginBottom: 6 }}>
              Sector: <b>{result.ai.sector}</b> · {t('ryvPrioLabel')}: <b>{result.ai.priority}</b> · {t('aiConfidence')}: {(result.ai.confidence * 100).toFixed(0)}%
            </p>
            <AiStatusPill status={result.ai.status} />
          </div>
        )}

        <div className="row mt-4" style={{ justifyContent: 'center' }}>
          <Link to={`/reports/${result.reportId}`} className="btn btn--primary">
            <Icon name="track" size={16} /> {t('ryvTrackNow')}
          </Link>
          <Link to="/" className="btn btn--secondary">{t('ryvBackToDashboard')}</Link>
        </div>
      </div>
    );
  }

  // ── Guard: no draft → redirect back to start ────────────────────────────
  if (!loc || !draft.type) {
    return (
      <div className="card text-center" style={{ padding: 'var(--sp-7)' }}>
        <Icon name="clipboard" size={36} style={{ color: 'var(--text-tertiary)', margin: '0 auto 10px' }} />
        <p className="text-secondary">{t('mrEmptyCta')}</p>
        <Link to="/report/new/type" className="btn btn--primary mt-1">{t('navRaiseVoice')}</Link>
      </div>
    );
  }

  return (
    <div className="wizard">
      <StepIndicator current={4} />

      <header className="mb-3">
        <h1 className="h2 mb-1">{t('ryvReviewTitle')}</h1>
        <p className="text-secondary">{t('ryvReviewSub')}</p>
      </header>

      <div className="grid">
        <div className="col-7">
          <ReportCard report={previewReport} variant="preview" />

          <div className="card mt-3" aria-label={t('ryvPrivacy')}>
            <h3 className="h4 mb-2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="lock" size={20} style={{ color: 'var(--color-citizen)' }} /> {t('ryvPrivacy')}
            </h3>
            <div className="stack" style={{ gap: 'var(--sp-2)' }}>
              <label className="checkbox-row" style={{ alignItems: 'center' }}>
                <input
                  type="radio"
                  name="privacy"
                  checked={draft.privacy === 'exact'}
                  onChange={() => setDraft({ privacy: 'exact' })}
                />
                <span style={{ fontSize: 'var(--fs-body-sm)' }}>{t('ryvPrivacyExact')}</span>
              </label>
              <label className="checkbox-row" style={{ alignItems: 'center' }}>
                <input
                  type="radio"
                  name="privacy"
                  checked={draft.privacy === 'rounded'}
                  onChange={() => setDraft({ privacy: 'rounded' })}
                />
                <span style={{ fontSize: 'var(--fs-body-sm)' }}>{t('ryvPrivacyRounded')}</span>
              </label>
              {isSensitive && (
                <span className="pill pill--review" style={{ alignSelf: 'flex-start' }}>
                  <Icon name="lock" size={12} /> {t('ryvPrivacyRounded')}
                </span>
              )}
              <div className="meta">
                {draft.privacy === 'exact'
                  ? `Exact: ${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}`
                  : `Public: ${previewCoords.lat.toFixed(2)}, ${previewCoords.lng.toFixed(2)} (precise coords retained for officials)`}
              </div>
            </div>
          </div>

          <div className="card mt-3">
            <h3 className="h4 mb-2">Map preview</h3>
            <LeafletIssueMap mode="pick" initialLocation={previewCoords} onLocationChange={() => {}} height={300} showSearch={false} />
            {draft.privacy === 'rounded' && (
              <p className="meta mt-1" style={{ color: 'var(--text-secondary)' }}>
                <Icon name="lock" size={13} /> {t('rdSensitiveNote')}
              </p>
            )}
          </div>
        </div>

        <aside className="col-5 stack">
          <div className="card" aria-label={t('ryvAfterTitle')}>
            <h3 className="h4 mb-2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="info" size={18} /> {t('ryvAfterTitle')}
            </h3>
            <ul className="stack" style={{ gap: 'var(--sp-2)', listStyle: 'none' }}>
              {[1, 2, 3].map((i) => (
                <li key={i} className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
                  <Icon name="checkCircle" size={16} style={{ color: 'var(--color-government)', flexShrink: 0, marginTop: 2 }} />
                  <span className="meta">{t(`ryvAfter${i}`)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={draft.consent}
                onChange={(e) => {
                  setDraft({ consent: e.target.checked });
                  setConsentError(false);
                }}
                aria-invalid={consentError}
              />
              <span>{t('ryvConsent')}</span>
            </label>
            {consentError && (
              <p className="field__error" role="alert">{t('ryvConsentError')}</p>
            )}
            {!user && (
              <button className="btn btn--secondary btn--sm mt-1" style={{ width: '100%' }} onClick={() => signInAs('citizen')}>
                <Icon name="login" size={15} /> {t('authDemoCitizen')}
              </button>
            )}
            <button className="btn btn--primary btn--lg btn--block mt-2" onClick={submit} disabled={submitting}>
              {submitting ? <><span className="skeleton" style={{ width: 18, height: 18, borderRadius: '50%' }} /> {t('ryvSubmitting')}</> : <><Icon name="send" size={17} /> {t('ryvSubmitBtn')}</>}
            </button>
          </div>
        </aside>
      </div>

      <div className="wizard-foot">
        <button className="btn btn--secondary" onClick={() => navigate('/report/new/location')}>
          <Icon name="arrowLeft" size={16} /> {t('back')}
        </button>
      </div>
    </div>
  );
}

function AiStatusPill({ status }) {
  const { t } = useLanguage();
  const map = {
    auto: { cls: 'conf-badge--auto', label: t('aiAutoApplied') },
    pending: { cls: 'conf-badge--pending', label: t('aiPending') },
    manual: { cls: 'conf-badge--manual', label: t('aiManualReview') },
    unavailable: { cls: 'conf-badge--pending', label: t('aiUnavailable') },
  };
  const m = map[status] || map.pending;
  return <span className={`conf-badge ${m.cls}`}>{m.label}</span>;
}
