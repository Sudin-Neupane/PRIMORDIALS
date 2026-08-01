/**
 * CivicFlow — Bottom action dock. Optional <768px fallback ONLY (per brief
 * §4.2: "bottom dock may be used as a responsive fallback, not the primary
 * specification"). Sidebar + top header remain canonical.
 */

import { NavLink, Link } from 'react-router-dom';
import { Icon } from './icons.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function BottomDock() {
  const { t } = useLanguage();
  const items = [
    { to: '/', label: t('navHome'), icon: 'home', end: true },
    { to: '/my-reports', label: t('navReports'), icon: 'report' },
    null, // CTA slot
    { to: '/impact', label: t('navImpact'), icon: 'impact' },
    { to: '/profile', label: t('profile'), icon: 'user' },
  ];
  return (
    <nav className="bottom-dock" aria-label="Mobile navigation">
      {items.map((item, i) =>
        item === null ? (
          <Link key="cta" to="/report/new/type" aria-label={t('navRaiseVoice')}>
            <span className="dock-cta"><Icon name="plus" size={22} /></span>
            {t('navRaiseVoice')}
          </Link>
        ) : (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'active' : '')}>
            <Icon name={item.icon} size={20} />
            {item.label}
          </NavLink>
        )
      )}
    </nav>
  );
}
