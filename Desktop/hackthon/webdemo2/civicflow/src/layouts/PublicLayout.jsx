/**
 * CivicFlow — PublicLayout: minimal chrome for public/static pages
 * (About, News list) — header + content + footer, no sidebar.
 */

import { Outlet } from 'react-router-dom';
import TopHeader from '../components/TopHeader.jsx';
import Footer from '../components/Footer.jsx';
import BottomDock from '../components/BottomDock.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function PublicLayout() {
  const { demoMode } = useAuth();
  const { t } = useLanguage();
  return (
    <div className="app-shell">
      {demoMode && (
        <div className="demo-banner" role="note">
          <b>Demo mode:</b> {t('authDemoBanner')}
        </div>
      )}
      <TopHeader />
      <div className="app-body--full">
        <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
          <Outlet />
        </main>
      </div>
      <Footer />
      <BottomDock />
    </div>
  );
}
