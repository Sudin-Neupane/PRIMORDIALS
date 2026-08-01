/**
 * CivicFlow — CitizenLayout: canonical 3-column shell (TopHeader + LeftSidebar
 * + central content + RightUtilityRail + Footer) with responsive collapse per
 * the exact breakpoints. The right rail is optional per page.
 */

import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import TopHeader from '../components/TopHeader.jsx';
import LeftSidebar from '../components/LeftSidebar.jsx';
import RightUtilityRail from '../components/RightUtilityRail.jsx';
import Footer from '../components/Footer.jsx';
import BottomDock from '../components/BottomDock.jsx';
import FloatingCta from '../components/FloatingCta.jsx';
import SavedDrawer from '../components/SavedDrawer.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

export default function CitizenLayout({ withRail = true }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { demoMode } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  // Right rail only on the dashboard + list-ish pages (analytics has own charts).
  const hideRailRoutes = ['/analytics', '/reports', '/news', '/my-reports'];
  const showRail = withRail && !hideRailRoutes.some((r) => location.pathname.startsWith(r));

  return (
    <div className="app-shell">
      {demoMode && (
        <div className="demo-banner" role="note">
          <b>Demo mode:</b> {t('authDemoBanner')}
        </div>
      )}
      <TopHeader onMenuClick={() => setSidebarOpen(true)} />
      <div className={`app-body ${showRail ? '' : 'app-body--no-rail'}`}>
        <LeftSidebar
          open={sidebarOpen}
          onNavigate={() => setSidebarOpen(false)}
        />
        <main id="main" className="main-content" tabIndex={-1} style={{ outline: 'none' }}>
          <Outlet />
        </main>
        {showRail && <RightUtilityRail />}
      </div>
      <Footer />
      <BottomDock />
      <FloatingCta />
      <SavedDrawer />
    </div>
  );
}
