/**
 * CivicFlow — LeftSidebar: primary nav (Raise Your Voice CTA, Dashboard, My
 * Reports, Track, Notifications, Saved, Community Votes, Impact, Analytics),
 * quick links (Help, Medical, Gov Dashboards, News) and a compact mini-profile
 * with level label + Badges Earned preview grid (per the dashboard reference).
 * The mini-profile is always visible: signed-in users see their level/badges,
 * guests see a sign-in prompt. Notifications & Saved open their drawers.
 */

import { NavLink, Link } from 'react-router-dom';
import { Icon } from './icons.jsx';
import { uiBus } from './uiBus.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useReports } from '../context/ReportContext.jsx';
import { CORE_BADGES } from '../data/badges.js';
import BadgeIcon from './BadgeIcon.jsx';

export default function LeftSidebar({ open, onNavigate }) {
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const { myReports } = useReports();

  const primary = [
    { to: '/', label: t('navDashboard'), icon: 'dashboard', end: true },
    { to: '/my-reports', label: t('navMyReports'), icon: 'report', badge: user ? myReports.length : undefined },
    { to: '/my-reports?tab=in-progress', label: t('navTrackStatus'), icon: 'track' },
    { action: 'notifications', label: t('navNotifications'), icon: 'bell' },
    { action: 'saved', label: t('navSaved'), icon: 'bookmark' },
    { to: '/analytics', label: t('navAnalytics'), icon: 'analytics' },
    { to: '/impact', label: t('navImpactStories'), icon: 'impact' },
  ];

  const secondary = [
    { to: '/reports', label: t('navReports'), icon: 'clipboard' },
    { to: '/my-reports?tab=all&voted=1', label: t('navCommunityVotes'), icon: 'votes' },
  ];

  const quick = [
    { to: '/help', label: t('navHelp'), icon: 'help' },
    { to: '/medical', label: t('navMedical'), icon: 'medical' },
    { to: '/gov', label: t('navGovDashboards'), icon: 'shield' },
    { to: '/news', label: t('navNews'), icon: 'newspaper' },
  ];

  const earned = CORE_BADGES.filter((b) => profile.earnedBadgeLevels?.[b.id]).slice(0, 5);
  const earnedCount = Object.keys(profile.earnedBadgeLevels || {}).length;

  const handleAction = (action) => {
    onNavigate?.();
    uiBus.emit(action === 'notifications' ? 'open-notifications' : 'open-saved');
  };

  return (
    <aside className="left-sidebar" aria-label="Primary sidebar">
      {open && <div className="sidebar-backdrop" onClick={onNavigate} aria-hidden="true" />}

      <div className="side-cta">
        <Link to="/report/new/type" className="btn btn--primary btn--block" onClick={onNavigate}>
          <Icon name="megaphone" size={18} /> {t('navRaiseVoice')}
        </Link>
      </div>

      {user ? (
        <Link to="/profile" className="mini-profile" onClick={onNavigate}>
          <span className="avatar" aria-hidden="true">
            {(user.displayName || profile.name.en).slice(0, 1).toUpperCase()}
          </span>
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="mini-profile__name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.displayName || profile.name.en}
            </div>
            <div className="mini-profile__level">
              {t('pfLevel')}: {profile.level === 'himal' ? 'Himal — Active' : profile.level} • {profile.points} {t('pfStatsPoints')}
            </div>
            <div className="mini-badges" aria-label={`${earnedCount} badges earned`}>
              {earned.map((b) => (
                <span key={b.id} className="badge-tile badge-tile--earned" title={b.en}>
                  <BadgeIcon id={b.id} level={profile.earnedBadgeLevels[b.id]} size="sm" />
                </span>
              ))}
              {earned.length === 0 && <span className="meta">—</span>}
            </div>
          </div>
          <Icon name="chevronRight" size={16} style={{ color: 'var(--text-tertiary)' }} />
        </Link>
      ) : (
        <div className="mini-profile mini-profile--guest">
          <span className="avatar" aria-hidden="true">G</span>
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="mini-profile__name">{t('sideGuestTitle')}</div>
            <div className="mini-profile__level">{t('sideGuestSub')}</div>
          </div>
          <Link to="/login" className="btn btn--secondary btn--sm" onClick={onNavigate}>
            {t('login')}
          </Link>
        </div>
      )}

      <nav className="sidebar-section" aria-label="Main">
        {primary.map((item) =>
          item.action ? (
            <button key={item.action} type="button" className="side-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={() => handleAction(item.action)}>
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
            </button>
          ) : (
            <NavLink key={item.label} to={item.to} end={item.end} onClick={onNavigate}
              className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.badge !== undefined && <span className="side-link__badge">{item.badge}</span>}
            </NavLink>
          )
        )}
      </nav>

      <nav className="sidebar-section" aria-label="Community">
        <span className="sidebar-label">{t('community')}</span>
        {secondary.map((item) => (
          <NavLink key={item.label} to={item.to} onClick={onNavigate}
            className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <nav className="sidebar-section" aria-label="Quick links">
        <span className="sidebar-label">{t('quickLinks')}</span>
        {quick.map((item) => (
          <NavLink key={item.label} to={item.to} onClick={onNavigate}
            className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
