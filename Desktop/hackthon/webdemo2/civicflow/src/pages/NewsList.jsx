/**
 * CivicFlow — News & Updates list view (lightweight, per §17.4).
 * Reuses NewsCard; never mixes news with citizen report statuses.
 */

import { Icon } from '../components/icons.jsx';
import NewsCard from '../components/NewsCard.jsx';
import { SkeletonCards } from '../components/common.jsx';
import { useNews } from '../context/NewsContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function NewsList() {
  const { t } = useLanguage();
  const { news, loading, moderation } = useNews();

  return (
    <>
      <header className="mb-2">
        <h1 className="h2 mb-1" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Icon name="newspaper" size={26} style={{ color: '#B23A48' }} /> {t('navNews')}
        </h1>
        <p className="text-secondary">
          {t('helpSearch')}: source-labelled incidents only — see handoff/news_sources.md for the feed policy.
        </p>
      </header>

      {loading ? (
        <SkeletonCards n={3} />
      ) : (
        <div className="stack" style={{ maxWidth: 860 }}>
          {news.filter((n) => !moderation.find((m) => m.id === n.id)?.removed).map((n) => (
            <NewsCard key={n.id} item={n} moderation={moderation} />
          ))}
          <div className="card card--flat text-center meta" style={{ background: 'var(--surface-2)' }}>
            {t('footSourceNote')} — {t('loadMore')} available once the real feed adapter is connected in services/newsClient.js.
          </div>
        </div>
      )}
    </>
  );
}
