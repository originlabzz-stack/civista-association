import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { EyeOff } from 'lucide-react';
import { VisibilityProvider, useVisibility } from './lib/visibility';
import { SiteConfigProvider } from './lib/siteConfig';
import Layout from './components/Layout';
import SmearPreloader from './components/SmearPreloader';
import HomePage from './pages/HomePage';
import NoticesPage from './pages/NoticesPage';
import AboutPage from './pages/AboutPage';
import CommitteePage from './pages/CommitteePage';
import FacultyPage from './pages/FacultyPage';
import LabsPage from './pages/LabsPage';
import TechFestPage from './pages/TechFestPage';
import TechFestRegisterPage from './pages/TechFestRegisterPage';
import RecruitersPage from './pages/RecruitersPage';
import LensfedPage from './pages/LensfedPage';
import UsefulLinksPage from './pages/UsefulLinksPage';
import FeedbackPage from './pages/FeedbackPage';
import GalleryPage from './pages/GalleryPage';

const AdminPage = lazy(() => import('./pages/AdminPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function HiddenSectionPage() {
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
      <div className="h-12 w-12 rounded-full bg-surface border border-border text-muted flex items-center justify-center mx-auto">
        <EyeOff className="h-5 w-5" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-semibold text-ink">Section currently hidden</h1>
      <p className="text-sm text-muted">
        This page has been temporarily hidden by the CIVISTA portal administrator.
      </p>
      <Link
        to="/"
        className="inline-flex items-center px-4 py-2 rounded-md bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors duration-200"
      >
        Return Home
      </Link>
    </div>
  );
}

function VisibleRoute({ pageKey, children }) {
  const { visibility } = useVisibility();
  if (visibility.pages[pageKey] === false) {
    return <HiddenSectionPage />;
  }
  return children;
}

function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
      <p className="text-xs font-medium text-accent-deep font-mono tabular-nums">
        404
      </p>
      <h1 className="text-2xl font-semibold text-ink">Page not found</h1>
      <p className="text-sm text-muted">
        The requested page does not exist on the CIVISTA Portal.
      </p>
      <Link
        to="/"
        className="inline-flex items-center px-4 py-2 rounded-md bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors duration-200"
      >
        Return Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <SiteConfigProvider>
      <VisibilityProvider>
        <BrowserRouter>
          <ScrollToTop />
          <SmearPreloader />
          <Layout>
            <Suspense
              fallback={
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
                  <div className="h-40 rounded-lg bg-surface border border-border animate-pulse" />
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route
                  path="/notices"
                  element={
                    <VisibleRoute pageKey="notices">
                      <NoticesPage />
                    </VisibleRoute>
                  }
                />
                <Route
                  path="/gallery"
                  element={
                    <VisibleRoute pageKey="gallery">
                      <GalleryPage />
                    </VisibleRoute>
                  }
                />
                <Route
                  path="/about"
                  element={
                    <VisibleRoute pageKey="about">
                      <AboutPage />
                    </VisibleRoute>
                  }
                />
                <Route
                  path="/committee"
                  element={
                    <VisibleRoute pageKey="committee">
                      <CommitteePage />
                    </VisibleRoute>
                  }
                />
                <Route
                  path="/faculty"
                  element={
                    <VisibleRoute pageKey="faculty">
                      <FacultyPage />
                    </VisibleRoute>
                  }
                />
                <Route
                  path="/labs"
                  element={
                    <VisibleRoute pageKey="labs">
                      <LabsPage />
                    </VisibleRoute>
                  }
                />
                <Route
                  path="/techfest"
                  element={
                    <VisibleRoute pageKey="techfest">
                      <TechFestPage />
                    </VisibleRoute>
                  }
                />
                <Route
                  path="/techfest/register"
                  element={
                    <VisibleRoute pageKey="techfest">
                      <TechFestRegisterPage />
                    </VisibleRoute>
                  }
                />
                <Route
                  path="/recruiters"
                  element={
                    <VisibleRoute pageKey="recruiters">
                      <RecruitersPage />
                    </VisibleRoute>
                  }
                />
                <Route
                  path="/lensfed"
                  element={
                    <VisibleRoute pageKey="lensfed">
                      <LensfedPage />
                    </VisibleRoute>
                  }
                />
                <Route
                  path="/links"
                  element={
                    <VisibleRoute pageKey="links">
                      <UsefulLinksPage />
                    </VisibleRoute>
                  }
                />
                <Route
                  path="/feedback"
                  element={
                    <VisibleRoute pageKey="feedback">
                      <FeedbackPage />
                    </VisibleRoute>
                  }
                />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
      </VisibilityProvider>
    </SiteConfigProvider>
  );
}
