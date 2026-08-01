/**
 * CivicFlow — TopHeader: logo, global search, primary nav (Home / Reports /
 * Track / Analytics / Impact / About), language selector, notifications bell,
 * user avatar menu (canonical per the dashboard reference).
 */

import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Icon } from './icons.jsx';
import { uiBus } from './uiBus.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { pick } from '../data/i18n.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Drawer } from './common.jsx';
import { SEED_NOTIFICATIONS } from '../data/seed.js';

export default function TopHeader({ onMenuClick }) {
  const { t, lang, setLang } = useLanguage();
  const { user, signOut, isVerified } = useAuth();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [q, setQ] = useState('');
  const userMenuRef = useRef(null);

  // Sidebar "Notifications" item opens the same drawer as the bell.
  useEffect(() => {
    const off = uiBus.on('open-notifications', () => setNotifOpen(true));
    return off;
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const unread = SEED_NOTIFICATIONS.filter((n) => !n.read).length;

  const submitSearch = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    navigate(`/reports?q=${encodeURIComponent(term)}`);
  };

  const nav = [
    { to: '/', label: t('navHome'), end: true },
    { to: '/reports', label: t('navReports') },
    { to: '/my-reports', label: t('navTrack') },
    { to: '/analytics', label: t('navAnalytics') },
    { to: '/impact', label: t('navImpact') },
    { to: '/about', label: t('navAbout') },
  ];

  return (
    <header className="top-header">
      <a href="#main" className="skip-link">Skip to main content</a>
      <div className="top-header__inner">
        <button className="btn--icon sidebar-toggle-btn" style={{ display: 'none' }} onClick={onMenuClick} aria-label="Toggle menu">
          <Icon name="menu" />
        </button>

        <Link to="/" className="brand" aria-label="CivicFlow home">
          <img src="/favicon.svg" alt="" className="brand__logo" />
          <span className="brand__name">
            Civic<em>Flow</em>
          </span>
        </Link>

        <nav className="header-nav" aria-label="Primary">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => (isActive ? 'active' : '')}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <form className="global-search" role="search" onSubmit={submitSearch}>
          <label className="sr-only" htmlFor="global-search">Global search</label>
          <input
            id="global-search"
            type="search"
            placeholder={t('searchPlaceholder')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <span className="search-icon"><Icon name="search" size={18} /></span>
        </form>

        <div className="header-actions">
          <div className="lang-switch" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
            <button type="button" aria-pressed={lang === 'np'} onClick={() => setLang('np')}>ने</button>
          </div>

          <button
            className="header-action"
            aria-label={`${t('notifications')} (${unread} unread)`}
            onClick={() => setNotifOpen(true)}
          >
            <Icon name="bell" />
            {unread > 0 && <span className="icon-btn-badge">{unread}</span>}
          </button>

          {user ? (
            <div ref={userMenuRef} style={{ position: 'relative' }}>
              <button className="user-menu" onClick={() => setUserOpen((v) => !v)} aria-haspopup="menu" aria-expanded={userOpen}>
                <span className="avatar avatar--sm" aria-hidden="true">
                  {(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                </span>
                <span className="user-menu__meta">
                  <span className="user-menu__name">
                    {user.displayName || user.email}
                    {isVerified && user.role === 'official' && ' • ' + t('pfVerifiedOfficial')}
                  </span>
                  <span className="user-menu__role">{user.role === 'official' ? t('navGovDashboards') : t('pfVerifiedCitizen')}</span>
                </span>
                <Icon name="chevronDown" size={14} />
              </button>
              {userOpen && (
                <div
                  className="card card-pad-sm"
                  style={{ position: 'absolute', right: 0, top: 'calc(100% + 6px)', minWidth: 220, zIndex: 950, padding: 8 }}
                  role="menu"
                >
                  <NavLink to="/profile" className="side-link" onClick={() => setUserOpen(false)}>
                    <Icon name="user" size={18} /> {t('profile')}
                  </NavLink>
                  <NavLink to="/profile" className="side-link" onClick={() => setUserOpen(false)}>
                    <Icon name="settings" size={18} /> {t('settings')}
                  </NavLink>
                  {user.role === 'official' && (
                    <NavLink to="/gov" className="side-link" onClick={() => setUserOpen(false)}>
                      <Icon name="shield" size={18} /> {t('navGovDashboards')}
                    </NavLink>
                  )}
                  <button className="side-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={() => { setUserOpen(false); signOut(); navigate('/'); }}>
                    <Icon name="logout" size={18} /> {t('logout')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn--secondary btn--sm">
              {t('login')}
            </Link>
          )}
        </div>
      </div>

      <Drawer open={notifOpen} onClose={() => setNotifOpen(false)} title={t('notifications')}>
        {SEED_NOTIFICATIONS.map((n) => (
          <div className="notif-item" key={n.id}>
            <span className="notif-item__icon"><Icon name={n.kind === 'badge' ? 'award' : n.kind === 'urgent' ? 'alert' : n.kind === 'news' ? 'newspaper' : 'bell'} size={18} /></span>
            <div>
              <div className="notif-item__text" style={{ fontWeight: n.read ? 'normal' : 'var(--fw-semibold)' }}>
                {pick(n.title, lang)}
              </div>
              <div className="notif-item__text">{pick(n.body, lang)}</div>
              <div className="notif-item__time">{new Date(n.at).toLocaleDateString()}</div>
            </div>
          </div>
        ))}
      </Drawer>
    </header>
  );
}
