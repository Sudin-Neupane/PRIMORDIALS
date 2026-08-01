/**
 * CivicFlow — GovernmentLayout: official operations workspace shell
 * (desktop-first). Green government identity, gov nav + sidebar, content.
 */

import { NavLink, Outlet } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Icon } from '../components/icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { toast } from '../components/Toast.jsx';

const GOV_NAV = [
  { to: '/gov', label: 'govOverview', icon: 'dashboard', end: true },
  { to: '/gov/queue', label: 'govIssueQueue', icon: 'clipboard' },
  { to: '/gov/analytics', label: 'govAnalytics', icon: 'analytics' },
  { to: '/gov/impact-approval', label: 'govImpactApproval', icon: 'impact' },
  { to: '/gov/news', label: 'govNewsModeration', icon: 'newspaper' },
];

export default function GovernmentLayout() {
  const { t } = useLanguage();
  const { user, signInAs } = useAuth();

  const notOfficial = !user || user.role !== 'official';

  if (notOfficial) {
    return (
      <div className="gov-shell">
        <div className="demo-banner" role="note">
          <b>Demo mode:</b> {t('authDemoBanner')}
        </div>
        <div className="gov-body">
          <div className="card text-center" style={{ maxWidth: 520, margin: '80px auto', padding: 'var(--sp-7)' }}>
            <Icon name="shield" size={44} style={{ color: 'var(--color-government)', margin: '0 auto 12px' }} />
            <h1 className="h3 mb-1">{t('govOnly')}</h1>
            <p className="text-secondary mb-3">{t('govOnlyBody')}</p>
            <div className="row" style={{ justifyContent: 'center' }}>
              <button
                className="btn btn--government"
                onClick={() => {
                  signInAs('official');
                  toast('Signed in as demo government official', 'success');
                }}
              >
                <Icon name="login" size={16} /> {t('authDemoOfficial')}
              </button>
              <Link to="/" className="btn btn--secondary">{t('backHome')}</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="gov-shell">
      <header className="gov-header">
        <div className="gov-header__inner">
          <Link to="/" className="brand" aria-label="CivicFlow home">
            <img src="/favicon.svg" alt="" className="brand__logo" />
            <span className="brand__name">
              Civic<em>Flow</em>
            </span>
          </Link>
          <span className="gov-mode-tag">{t('navGovDashboards')}</span>
          <nav className="gov-header__nav" aria-label="Government navigation">
            {GOV_NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => (isActive ? 'active' : '')}>
                {t(n.label)}
              </NavLink>
            ))}
          </nav>
          <Link to="/" className="btn btn--secondary btn--sm" style={{ marginLeft: 'auto', background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'rgba(255,255,255,.35)' }}>
            {t('navDashboard')}
          </Link>
        </div>
      </header>

      <div className="app-body app-body--no-rail" style={{ gridTemplateColumns: '240px minmax(0,1fr)' }}>
        <nav className="left-sidebar gov-side" aria-label="Government sidebar" style={{ position: 'sticky' }}>
          {GOV_NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => (isActive ? 'active' : '')}>
              <Icon name={n.icon} size={19} />
              {t(n.label)}
            </NavLink>
          ))}
          <div className="card card-pad-sm mt-2" style={{ background: 'var(--color-government-soft)' }}>
            <div className="meta" style={{ fontWeight: 'var(--fw-bold)', color: 'var(--color-government-dark)' }}>
              {user.displayName}
            </div>
            <div className="meta">{t('pfVerifiedOfficial')}</div>
          </div>
        </nav>
        <main id="main" className="main-content" tabIndex={-1} style={{ outline: 'none' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
