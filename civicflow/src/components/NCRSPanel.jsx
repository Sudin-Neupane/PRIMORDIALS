/**
 * CivicFlow — NCRSPanel: National Civic Reputation Score — computed from
 * verified reports, volunteer hours, community endorsements, accuracy &
 * quality, issue-resolution impact, participation. Shows the six factors with
 * weighted bars, a score ring, level label, and the reversibility policy note.
 */

import { Icon } from './icons.jsx';
import { NCRS_FACTORS, NCRS_LEVELS, getNcrsLevel, REVERSAL_REASONS } from '../data/badges.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function computeScore(factors) {
  return Math.round(
    NCRS_FACTORS.reduce((sum, f) => sum + (factors[f.id] || 0) * f.weight, 0)
  );
}

export default function NCRSPanel({ profile: profileOverride }) {
  const { t, pick } = useLanguage();
  const { profile: authProfile } = useAuth();
  const profile = profileOverride || authProfile;
  const factors = profile.ncrs || {};
  const score = computeScore(factors);
  const level = getNcrsLevel(score);
  const R = 54;
  const C = 2 * Math.PI * R;
  const pct = Math.min(100, score);

  return (
    <div className="card card--flat" style={{ background: 'var(--surface-2)' }}>
      <div className="row" style={{ gap: 'var(--sp-6)', alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="ncrs-score-ring" style={{ width: 128, height: 128 }}>
          <svg viewBox="0 0 128 128" width="128" height="128" aria-hidden="true">
            <circle cx="64" cy="64" r={R} fill="none" stroke="var(--border)" strokeWidth="10" />
            <circle
              cx="64"
              cy="64"
              r={R}
              fill="none"
              stroke={level.color}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(pct / 100) * C} ${C}`}
              transform="rotate(-90 64 64)"
            />
          </svg>
          <div className="ncrs-score-ring__label">
            <span className="ncrs-score-ring__num" style={{ color: level.color }}>{score}</span>
            <span className="ncrs-score-ring__cap">{t('pfNCRS')}</span>
          </div>
        </div>
        <div className="grow" style={{ minWidth: 240 }}>
          <h4 className="h4 mb-1">{t('pfNCRS')}</h4>
          <p className="meta mb-2">{t('pfNCRSSub')}</p>
          <span className="pill" style={{ background: `${level.color}22`, color: level.color, border: `1px solid ${level.color}66` }}>
            <Icon name="star" size={13} /> {level.en} — {level.np}
          </span>
        </div>
      </div>

      <div className="ncrs-factors mt-3">
        {NCRS_FACTORS.map((f) => {
          const val = factors[f.id] || 0;
          return (
            <div className="ncrs-factor" key={f.id}>
              <div className="ncrs-factor__row">
                <span className="row" style={{ gap: 8 }}>
                  <Icon name={f.icon} size={15} style={{ color: 'var(--color-citizen)' }} />
                  {f.en}
                </span>
                <b>{val}%</b>
              </div>
              <div className="ncrs-bar" role="img" aria-label={`${f.en}: ${val}%`}>
                <span style={{ width: `${val}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="card--flat mt-3" style={{ background: 'var(--surface)', border: '1px dashed var(--border-strong)', borderRadius: 'var(--radius)', padding: 'var(--sp-3)' }}>
        <div className="meta" style={{ fontWeight: 'var(--fw-bold)', marginBottom: 6 }}>
          <Icon name="refresh" size={13} style={{ color: 'var(--color-danger)' }} /> {t('ncrsReversible')}
        </div>
        <p className="meta" style={{ marginBottom: 8 }}>{t('ncrsReversibleBody')}</p>
        <div className="row row--wrap" style={{ gap: 6 }}>
          {REVERSAL_REASONS.map((r) => (
            <span key={r.id} className="pill pill--outline">{r.en}</span>
          ))}
        </div>
      </div>

      <div className="row row--wrap mt-2" aria-label="NCRS levels">
        {NCRS_LEVELS.map((l) => (
          <span key={l.min} className="meta" style={{ color: l.color, fontWeight: 'var(--fw-bold)' }}>
            {l.min}+ {l.en} {l.min === 800 ? '🏆' : ''}
          </span>
        ))}
      </div>
    </div>
  );
}
