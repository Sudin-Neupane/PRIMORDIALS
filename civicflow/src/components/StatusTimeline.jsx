/**
 * CivicFlow — StatusTimeline: ordered status transitions with official
 * updates. Status colors are accompanied by text labels (non-color-only).
 */

import { Icon } from './icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { STATUS_META } from './common.jsx';

const STATUS_LABEL = {
  new: 'statusNew',
  'under-review': 'statusUnderReview',
  'in-progress': 'statusInProgress',
  resolved: 'statusResolved',
  rejected: 'statusRejected',
};

export default function StatusTimeline({ entries }) {
  const { t, lang, pick } = useLanguage();
  if (!entries?.length) return <p className="meta">{t('loading')}</p>;

  return (
    <ol className="timeline" style={{ listStyle: 'none' }}>
      {entries.map((e, i) => {
        const meta = STATUS_META[e.status] || STATUS_META.new;
        return (
          <li className="timeline__item" key={i}>
            <span className={`timeline__dot ${meta.dot}`} aria-hidden="true" />
            <div className="timeline__title">
              {t(STATUS_LABEL[e.status] || 'statusNew')}
              {i === 0 && <span className="pill pill--neutral">latest</span>}
            </div>
            <div className="timeline__meta">
              {pick(e.by, lang)} · {new Date(e.at).toLocaleString(lang === 'np' ? 'ne-NP' : 'en-GB')}
            </div>
            {e.note && <div className="timeline__body">{pick(e.note, lang)}</div>}
          </li>
        );
      })}
    </ol>
  );
}
