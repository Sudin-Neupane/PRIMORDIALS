/**
 * CivicFlow — NewsCard: publisher/source, publication time, location, incident
 * category, short summary, External Source link. VISUALLY & TECHNICALLY SEPARATE
 * from ReportCard — news never shows report status or citizen reputation.
 */

import { Icon, CATEGORY_ICONS, CATEGORY_META } from './icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

function formatDate(iso, lang) {
  const d = new Date(iso);
  return d.toLocaleDateString(lang === 'np' ? 'ne-NP' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function NewsCard({ item, moderation }) {
  const { t, lang, pick } = useLanguage();
  const headline = pick(item.headline, lang);
  const summary = pick(item.summary, lang);
  const source = pick(item.source, lang);
  const location = pick(item.location, lang);
  const verdict = moderation?.find((m) => m.id === item.id);
  const isRemoved = verdict?.removed;

  if (isRemoved) return null;

  const icon = CATEGORY_ICONS[item.category] || 'newspaper';
  const color = CATEGORY_META[item.category]?.color || '#B23A48';

  return (
    <article className="news-card" aria-label={`${t('navNews')}: ${headline}`}>
      <div className="news-card__source">
        <span className="news-dot" aria-hidden="true" />
        <b>{source}</b>
        <span aria-hidden="true">•</span>
        <span>{formatDate(item.publishedAt, lang)}</span>
        {verdict?.stale && <span className="pill pill--review">stale</span>}
      </div>
      <h3 className="news-card__title">{headline}</h3>
      <p className="news-card__summary">{summary}</p>
      <div className="news-card__foot">
        <span className="news-card__loc">
          <Icon name="location" size={13} style={{ color }} /> {location}
        </span>
        <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="btn btn--secondary btn--sm">
          {t('viewSource')} <Icon name="external" size={13} />
        </a>
      </div>
    </article>
  );
}
