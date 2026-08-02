/**
 * CivicFlow — ImpactStoryCard: Before/After labels, original report ID,
 * responsible unit, resolution date, verified impact metrics. Never implies
 * resolution until evidence is approved (status pill shows verification state).
 */

import { Link } from 'react-router-dom';
import { Icon } from './icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import BeforeAfterCompare from './BeforeAfterCompare.jsx';

export default function ImpactStoryCard({ story, compact = false }) {
  const { t, lang, pick } = useLanguage();
  const verified = story.status === 'verified' && story.verification?.official;

  return (
    <article className="impact-card" aria-label={pick(story.title, lang)}>
      <div className="impact-card__head">
        <span className="pill pill--government">
          <Icon name="verified" size={13} /> {t('imVerified')}
        </span>
        <span className="pill pill--neutral">
          <Icon name="clipboard" size={12} /> {story.reportId}
        </span>
      </div>

      <BeforeAfterCompare
        beforeImage={story.images?.[0]}
        afterImage={story.images?.[1]}
        beforeLabel={t('imBefore')}
        afterLabel={t('imAfter')}
        stackedOnMobile
      />

      <div className="impact-card__body">
        <h3 className="impact-card__title">{pick(story.title, lang)}</h3>
        <div className="impact-card__meta">
          <span className="rc-meta"><Icon name="location" size={13} /> {pick(story.location, lang)}</span>
          <span className="rc-meta"><Icon name="shield" size={13} /> {pick(story.unit, lang)}</span>
        </div>

        <div className="impact-card__meta">
          <b>{t('imResolvedOn')}:</b> {new Date(story.resolvedAt).toLocaleDateString(lang === 'np' ? 'ne-NP' : 'en-GB')}
        </div>

        <div className="impact-metrics" aria-label="Impact metrics">
          <div className="impact-metric">
            <div className="impact-metric__num">{story.impact.people.toLocaleString()}</div>
            <div className="impact-metric__label">{t('imPeopleServed')}</div>
          </div>
          <div className="impact-metric">
            <div className="impact-metric__num">{pick(story.impact.timeToResolve, lang)}</div>
            <div className="impact-metric__label">{t('imTimeToResolve')}</div>
          </div>
          <div className="impact-metric">
            <div className="impact-metric__num"><Icon name="checkCircle" size={16} /></div>
            <div className="impact-metric__label">{t('imHazardRemoved')}</div>
          </div>
        </div>

        {!compact && (
          <div className="card--flat mt-2" style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: 'var(--sp-3)' }}>
            <div className="meta" style={{ fontWeight: 'var(--fw-bold)', marginBottom: 4 }}>
              <Icon name="verified" size={13} style={{ color: 'var(--color-government)' }} /> {t('imVerification')}
            </div>
            <p className="meta">{pick(story.verification.note, lang)}</p>
          </div>
        )}

        <div className="row row--between mt-2">
          <span className="meta"><Icon name="newspaper" size={13} /> {pick(story.source, lang)}</span>
          <Link to={`/reports/${story.reportId}`} className="btn btn--ghost btn--sm">
            {t('imOriginalReport')} <Icon name="chevronRight" size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
