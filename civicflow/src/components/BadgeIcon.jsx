/**
 * CivicFlow — BadgeIcon (hand-coded SVG badge artwork).
 * Each of the 20 core badges has unique iconography; the 4 progressive levels
 * (Pahad/Himal/Sagarmatha/Rastriya Gaurav) tint the roundel. 6 prestige badges
 * use a gold laurel style. All badges are accessible (aria-label + title) and
 * vector-scalable — individual assets can be exported from this component.
 */

import { Icon } from './icons.jsx';
import { BADGE_LEVELS, badgeById } from '../data/badges.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const SIZE = { xs: 28, sm: 36, md: 56, lg: 84 };

export default function BadgeIcon({ id, level, size = 'md', title, locked }) {
  const { pick } = useLanguage();
  const badge = badgeById(id);
  const isPrestige = !!badge && badge.points === undefined; // core badges define points; prestige don't
  const px = SIZE[size] || SIZE.md;

  if (!badge) return null;

  const levelMeta = BADGE_LEVELS.find((l) => l.id === level) || BADGE_LEVELS[0];
  const name = pick(badge.en ? { en: badge.en, np: badge.np } : { en: id, np: id }, 'en');

  // Prestige: gold gradient medallion
  if (isPrestige) {
    return (
      <svg viewBox="0 0 64 64" width={px} height={px} role="img" aria-label={`${name} (${title || 'prestige'})`}>
        <defs>
          <linearGradient id={`pg-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F7D08A" />
            <stop offset="50%" stopColor="#FCE4B4" />
            <stop offset="100%" stopColor="#E9C46A" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" fill={`url(#pg-${id})`} stroke="#B8860B" strokeWidth="2" />
        <circle cx="32" cy="32" r="24" fill="#FFFDF5" stroke="#D4A843" strokeWidth="1.4" strokeDasharray="3 2" />
        <g transform="translate(20,20) scale(1)" style={{ color: '#8a6d1a' }}>
          <Icon name={badge.icon} size={24} strokeWidth={1.8} />
        </g>
        {locked && <path d="M20 40h24v8H20z" fill="rgba(255,255,255,0.7)" />}
      </svg>
    );
  }

  const c = levelMeta.color;
  const soft = `${c}22`;

  return (
    <svg viewBox="0 0 64 64" width={px} height={px} role="img" aria-label={`${name} — ${levelMeta.en} (${title || 'badge'})`}>
      <circle cx="32" cy="32" r="29" fill={soft} stroke={c} strokeWidth="2.2" />
      <circle cx="32" cy="32" r="23" fill="#FFFFFF" stroke={c} strokeWidth="1.2" />
      <g transform="translate(20,20)" style={{ color: c }}>
        <Icon name={badge.icon} size={24} strokeWidth={1.7} />
      </g>
      {/* level pips */}
      <g fill={c}>
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={20 + i * 8} cy="55" r={BADGE_LEVELS.findIndex((l) => l.id === level) >= i ? 2.6 : 2} fillOpacity={BADGE_LEVELS.findIndex((l) => l.id === level) >= i ? 1 : 0.25} />
        ))}
      </g>
      {locked && (
        <g>
          <rect x="26" y="30" width="12" height="10" rx="2" fill="#fff" stroke="#888" strokeWidth="1.4" />
          <path d="M29 30v-3a3 3 0 0 1 6 0v3" fill="none" stroke="#888" strokeWidth="1.4" />
        </g>
      )}
    </svg>
  );
}
