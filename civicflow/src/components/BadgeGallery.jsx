/**
 * CivicFlow — BadgeGallery: full catalogue of 20 core badges (3 categories ×
 * 4 progressive levels) + 6 prestige awards. Shows earned vs locked states
 * with points, purposes and accessibility labels.
 */

import { useState } from 'react';
import { Icon } from './icons.jsx';
import BadgeIcon from './BadgeIcon.jsx';
import { BADGE_CATEGORIES, CORE_BADGES, PRESTIGE_BADGES, BADGE_LEVELS } from '../data/badges.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function BadgeGallery({ profile: profileOverride }) {
  const { t, pick } = useLanguage();
  const { profile: authProfile } = useAuth();
  const profile = profileOverride || authProfile;
  const [filterCat, setFilterCat] = useState('all');

  const earnedLevels = profile.earnedBadgeLevels || {};
  const earnedPrestige = profile.earnedPrestige || [];

  const cats = [{ id: 'all', en: t('all'), np: t('all') }, ...BADGE_CATEGORIES];
  const filtered = filterCat === 'all' ? CORE_BADGES : CORE_BADGES.filter((b) => b.cat === filterCat);

  return (
    <div className="stack">
      <div className="chip-row" role="group" aria-label={t('pfBadgeGallery')}>
        {cats.map((c) => (
          <button
            key={c.id}
            className="chip"
            aria-pressed={filterCat === c.id}
            onClick={() => setFilterCat(c.id)}
          >
            {c.id === 'all' ? c.en : c.en}
          </button>
        ))}
      </div>

      {filterCat === 'all' && (
        <section aria-label={t('pfPrestige')}>
          <h4 className="h4 mb-2"><Icon name="star" size={18} style={{ color: '#B8860B' }} /> {t('pfPrestige')}</h4>
          <div className="grid">
            {PRESTIGE_BADGES.map((b) => {
              const earned = earnedPrestige.includes(b.id);
              return (
                <div key={b.id} className={`badge-tile col-2 ${earned ? 'badge-tile--earned' : 'badge-tile--locked'}`} title={pick(b.purpose, 'en')}>
                  <BadgeIcon id={b.id} size="md" title={pick(b.purpose, 'en')} locked={!earned} />
                  <span className="badge-tile__name">{pick(b, 'en')}</span>
                  <span className="badge-tile__level">{earned ? t('pfBadgesEarned') : t('pfBadgeGallery')}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {filterCat === 'all' ? (
        BADGE_CATEGORIES.map((cat) => {
          const list = CORE_BADGES.filter((b) => b.cat === cat.id);
          return (
            <section key={cat.id} aria-label={cat.en}>
              <h4 className="h4 mb-2">{cat.en}</h4>
              <div className="grid">
                {list.map((b) => {
                  const earnedLevel = earnedLevels[b.id];
                  const points = b.points[earnedLevel || 'pahad'];
                  return (
                    <div key={b.id} className={`badge-tile col-4 ${earnedLevel ? 'badge-tile--earned' : 'badge-tile--locked'}`} title={pick(b.purpose, 'en')}>
                      <BadgeIcon id={b.id} level={earnedLevel || 'pahad'} size="md" title={pick(b.purpose, 'en')} locked={!earnedLevel} />
                      <span className="badge-tile__name">{pick(b, 'en')}</span>
                      <span className="badge-tile__level">
                        {earnedLevel
                          ? `${BADGE_LEVELS.find((l) => l.id === earnedLevel)?.en} • ${points} ${t('pfStatsPoints')}`
                          : `${points} ${t('pfStatsPoints')} • ${t('pfBadgeGallery')}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })
      ) : (
        <div className="grid">
          {filtered.map((b) => {
            const earnedLevel = earnedLevels[b.id];
            return (
              <div key={b.id} className={`badge-tile col-3 ${earnedLevel ? 'badge-tile--earned' : 'badge-tile--locked'}`} title={pick(b.purpose, 'en')}>
                <BadgeIcon id={b.id} level={earnedLevel || 'pahad'} size="md" locked={!earnedLevel} />
                <span className="badge-tile__name">{pick(b, 'en')}</span>
                <span className="badge-tile__level">{earnedLevel ? BADGE_LEVELS.find((l) => l.id === earnedLevel)?.en : t('pfBadgeGallery')}</span>
              </div>
            );
          })}
        </div>
      )}

      <section className="card card--flat mt-2" style={{ background: 'var(--surface-2)' }} aria-label={t('pfBadgeLevels')}>
        <h4 className="h4 mb-2">{t('pfBadgeLevels')}</h4>
        <div className="row row--wrap" style={{ gap: 'var(--sp-3)' }}>
          {BADGE_LEVELS.map((l) => (
            <div key={l.id} className="row" style={{ gap: 8 }}>
              <span className="pill" style={{ background: `${l.color}22`, color: l.color, border: `1px solid ${l.color}66` }}>
                {l.en} — {l.enLabel}
              </span>
              <span className="meta">{l.min}+ {t('pfStatsPoints')}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
