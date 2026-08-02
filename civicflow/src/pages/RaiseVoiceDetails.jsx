/**
 * CivicFlow — Raise Your Voice: Step 2/4 Describe Issue.
 * Title, description, priority dropdown, date/time, multi-file photo/video
 * upload (drag & drop), tips panel. Validates and persists to the draft store
 * (offline draft supported).
 */

import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import StepIndicator from '../components/StepIndicator.jsx';
import { Field } from '../components/common.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useDraft } from '../context/DraftContext.jsx';

const MAX_FILES = 5;
const MAX_SIZE = 10 * 1024 * 1024;

export default function RaiseVoiceDetails() {
  const { t } = useLanguage();
  const { draft, setDraft } = useDraft();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [errors, setErrors] = useState({});

  const addFiles = (list) => {
    const accepted = [];
    const rejected = [];
    Array.from(list).forEach((f) => {
      if (accepted.length + draft.files.length >= MAX_FILES) return;
      if (f.size > MAX_SIZE || !/^(image\/(jpeg|png|gif|webp)|video\/mp4)/.test(f.type)) {
        rejected.push(f.name);
        return;
      }
      accepted.push({
        name: f.name,
        size: f.size,
        type: f.type,
        url: URL.createObjectURL(f),
        demo: true,
      });
    });
    if (rejected.length) {
      setErrors((e) => ({ ...e, files: t('ryvUploadError') }));
    }
    if (accepted.length) {
      setErrors((e) => ({ ...e, files: null }));
      setDraft({ files: [...draft.files, ...accepted].slice(0, MAX_FILES) });
    }
  };

  const validate = () => {
    const e = {};
    if (draft.title.trim().length < 8) e.title = t('ryvTitleError');
    if (draft.description.trim().length < 20) e.description = t('ryvDescError');
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate()) return;
    navigate('/report/new/location');
  };

  return (
    <div className="wizard">
      <StepIndicator current={2} />

      <header className="mb-3">
        <h1 className="h2 mb-1">{t('ryvDescribeTitle')}</h1>
        <p className="text-secondary">{draft.type ? `Category: ${t(`cat${draft.type.charAt(0).toUpperCase() + draft.type.slice(1)}`)}` : ''}</p>
      </header>

      <div className="grid">
        <div className="col-8 stack">
          <div className="card">
            <Field label={t('ryvTitleLabel')} htmlFor="rv-title" error={errors.title}>
              <input
                id="rv-title"
                className="input"
                value={draft.title}
                placeholder={t('ryvTitlePlaceholder')}
                onChange={(e) => setDraft({ title: e.target.value })}
                aria-invalid={!!errors.title}
              />
            </Field>

            <Field label={t('ryvDescLabel')} htmlFor="rv-desc" error={errors.description}>
              <textarea
                id="rv-desc"
                className="textarea"
                value={draft.description}
                placeholder={t('ryvDescPlaceholder')}
                onChange={(e) => setDraft({ description: e.target.value })}
                aria-invalid={!!errors.description}
              />
            </Field>

            <div className="grid">
              <div className="col-6">
                <Field label={t('ryvPrioLabel')} htmlFor="rv-priority" hint={t('ryvPrioHint')}>
                  <select
                    id="rv-priority"
                    className="select"
                    value={draft.priority}
                    onChange={(e) => setDraft({ priority: e.target.value })}
                  >
                    <option value="low">{t('prioLow')}</option>
                    <option value="medium">{t('prioMedium')}</option>
                    <option value="high">{t('prioHigh')}</option>
                    <option value="critical">{t('prioCritical')}</option>
                  </select>
                </Field>
              </div>
              <div className="col-6">
                <Field label={t('date')} htmlFor="rv-datetime">
                  <input
                    id="rv-datetime"
                    className="input"
                    type="datetime-local"
                    value={draft.dateTime}
                    onChange={(e) => setDraft({ dateTime: e.target.value })}
                  />
                </Field>
              </div>
            </div>

            <Field
              label={t('ryvUploadLabel')}
              hint={t('ryvUploadHint')}
              error={errors.files}
            >
              <div
                className={`upload-zone ${drag ? 'upload-zone--drag' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
                aria-label={t('ryvUploadLabel')}
              >
                <Icon name="upload" size={30} style={{ color: 'var(--color-citizen)' }} />
                <b>{t('ryvUploadAdd')}</b>
                <span className="meta">{t('ryvUploadHint')}</span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/gif,image/webp,video/mp4"
                className="sr-only"
                onChange={(e) => addFiles(e.target.files)}
              />
              {draft.files.length > 0 && (
                <div className="upload-preview-grid">
                  {draft.files.map((f, i) => (
                    <div className="upload-preview" key={i}>
                      {f.type.startsWith('image/') ? (
                        <img src={f.url} alt={f.name} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1E2A38', color: '#fff' }}>
                          <Icon name="video" size={26} />
                        </div>
                      )}
                      <button
                        type="button"
                        className="upload-preview__rm"
                        aria-label={`Remove ${f.name}`}
                        onClick={() => setDraft({ files: draft.files.filter((_, j) => j !== i) })}
                      >
                        <Icon name="close" size={14} />
                      </button>
                      <span className="demo-tag" style={{ fontSize: 8.5, padding: '2px 5px' }}>Demo</span>
                    </div>
                  ))}
                </div>
              )}
            </Field>
          </div>
        </div>

        <aside className="col-4">
          <div className="card" aria-label={t('ryvTipsTitle')}>
            <h3 className="h4 mb-2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="bulb" size={20} style={{ color: '#F57F17' }} /> {t('ryvTipsTitle')}
            </h3>
            <ul className="stack" style={{ gap: 'var(--sp-3)', listStyle: 'none' }}>
              {[1, 2, 3].map((i) => (
                <li key={i} className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
                  <span className="pill pill--citizen" style={{ minWidth: 24, justifyContent: 'center', flexShrink: 0 }}>{i}</span>
                  <span className="meta">{t(`ryvTip${i}`)}</span>
                </li>
              ))}
            </ul>
          </div>
          {draft.hasDraft && (
            <div className="card card--flat mt-2" style={{ background: 'var(--color-info-soft)' }}>
              <span className="meta" style={{ color: 'var(--color-citizen-dark)', fontWeight: 'var(--fw-semibold)' }}>
                <Icon name="checkCircle" size={13} /> {t('offDraftSaved')}
              </span>
            </div>
          )}
        </aside>
      </div>

      <div className="wizard-foot">
        <button className="btn btn--secondary" onClick={() => navigate('/report/new/type')}>
          <Icon name="arrowLeft" size={16} /> {t('back')}
        </button>
        <button className="btn btn--primary" onClick={next}>
          {t('continue')} <Icon name="arrowRight" size={16} />
        </button>
      </div>
    </div>
  );
}
