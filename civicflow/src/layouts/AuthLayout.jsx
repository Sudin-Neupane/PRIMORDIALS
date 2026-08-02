/**
 * CivicFlow — AuthLayout: centered-card shell for Login / Signup /
 * Verification-Pending (header-less per §17.2), with brand panel.
 */

import { Link, Outlet } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function AuthLayout() {
  const { t } = useLanguage();
  return (
    <div className="auth-shell">
      <div className="auth-shell__brand">
        <div className="auth-brand">
          {/* Full lockup on a white chip so the dark wordmark reads on the gradient panel */}
          <span className="brand-chip">
            <img src="/assets/brand/logo-full.png" alt="CivicFlow — Report · Track · Impact" className="brand-chip__logo" />
          </span>
        </div>
        <div>
          <h1>{t('tagline')}</h1>
          <p>
            {t('heroSub')}
          </p>
          <div className="hero-stats" style={{ marginTop: 24 }}>
            <div className="hero-stat">
              <span className="hero-stat__num">12</span>
              <span className="hero-stat__label">{t('reportsInLast30')}</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat__num">20+</span>
              <span className="hero-stat__label">{t('pfCoreBadges')}</span>
            </div>
          </div>
        </div>
        <div className="meta" style={{ color: 'rgba(255,255,255,.7)' }}>
          Maps © OpenStreetMap · Tiles © CARTO (Voyager)
        </div>
      </div>
      <div className="auth-shell__form">
        <div style={{ width: '100%', maxWidth: 460 }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
