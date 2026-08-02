/**
 * CivicFlow — App: providers + routing.
 * Citizen (12 pages), Auth (3 pages), Government (6 views) + about/news list.
 * All brands say CivicFlow; no legacy references.
 */

import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

import { LanguageProvider } from './context/LanguageContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { MapProvider } from './context/MapContext.jsx';
import { ReportProvider } from './context/ReportContext.jsx';
import { NewsProvider } from './context/NewsContext.jsx';
import { DashboardProvider } from './context/DashboardContext.jsx';
import { DraftProvider } from './context/DraftContext.jsx';
import { WatchlistProvider } from './context/WatchlistContext.jsx';
import { SavedProvider } from './context/SavedContext.jsx';

import { ToastHost } from './components/Toast.jsx';

import PublicLayout from './layouts/PublicLayout.jsx';
import CitizenLayout from './layouts/CitizenLayout.jsx';
import GovernmentLayout from './layouts/GovernmentLayout.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';

import DashboardHome from './pages/DashboardHome.jsx';
import RaiseVoiceType from './pages/RaiseVoiceType.jsx';
import RaiseVoiceDetails from './pages/RaiseVoiceDetails.jsx';
import RaiseVoiceLocation from './pages/RaiseVoiceLocation.jsx';
import RaiseVoiceReview from './pages/RaiseVoiceReview.jsx';
import MyReports from './pages/MyReports.jsx';
import ReportDetail from './pages/ReportDetail.jsx';
import ReportsList from './pages/ReportsList.jsx';
import Analytics from './pages/Analytics.jsx';
import ImpactStories from './pages/ImpactStories.jsx';
import HelpSupport from './pages/HelpSupport.jsx';
import MedicalDirectory from './pages/MedicalDirectory.jsx';
import ProfileSettings from './pages/ProfileSettings.jsx';
import NewsList from './pages/NewsList.jsx';
import AboutPage from './pages/AboutPage.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import VerifyPending from './pages/VerifyPending.jsx';
import NotFound from './pages/NotFound.jsx';

import GovOverview from './pages/gov/GovOverview.jsx';
import GovQueue from './pages/gov/GovQueue.jsx';
import GovItemDetail from './pages/gov/GovItemDetail.jsx';
import GovAnalytics from './pages/gov/GovAnalytics.jsx';
import GovImpactApproval from './pages/gov/GovImpactApproval.jsx';
import GovNewsModeration from './pages/gov/GovNewsModeration.jsx';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public / static */}
      <Route element={<PublicLayout />}>
        <Route path="/about" element={<AboutPage />} />
        <Route path="/news" element={<NewsList />} />
      </Route>

      {/* Citizen platform */}
      <Route element={<CitizenLayout />}>
        <Route path="/" element={<DashboardHome />} />
        <Route path="/reports" element={<ReportsList />} />
        <Route path="/reports/:id" element={<ReportDetail />} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/impact" element={<ImpactStories />} />
        <Route path="/help" element={<HelpSupport />} />
        <Route path="/medical" element={<MedicalDirectory />} />
        <Route path="/profile" element={<ProfileSettings />} />
      </Route>

      {/* Raise Your Voice wizard (no utility rail) */}
      <Route element={<CitizenLayout withRail={false} />}>
        <Route path="/report/new/type" element={<RaiseVoiceType />} />
        <Route path="/report/new/describe" element={<RaiseVoiceDetails />} />
        <Route path="/report/new/location" element={<RaiseVoiceLocation />} />
        <Route path="/report/new/review" element={<RaiseVoiceReview />} />
      </Route>

      {/* Auth */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-pending" element={<VerifyPending />} />
      </Route>

      {/* Government workspace */}
      <Route element={<GovernmentLayout />}>
        <Route path="/gov" element={<GovOverview />} />
        <Route path="/gov/queue" element={<GovQueue />} />
        <Route path="/gov/reports/:id" element={<GovItemDetail />} />
        <Route path="/gov/analytics" element={<GovAnalytics />} />
        <Route path="/gov/impact-approval" element={<GovImpactApproval />} />
        <Route path="/gov/news" element={<GovNewsModeration />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <MapProvider>
          <ReportProvider>
            <NewsProvider>
              <DashboardProvider>
                <DraftProvider>
                  <WatchlistProvider>
                    <SavedProvider>
                      <BrowserRouter>
                        <ScrollToTop />
                        <AppRoutes />
                        <ToastHost />
                      </BrowserRouter>
                    </SavedProvider>
                  </WatchlistProvider>
                </DraftProvider>
              </DashboardProvider>
            </NewsProvider>
          </ReportProvider>
        </MapProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
