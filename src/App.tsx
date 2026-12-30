import { Fragment, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { LEGACY_LANG_PREFIXES } from './lib/seo';
import Layout from './components/Layout';
import './index.css';

const Index = lazy(() => import('./pages/Index'));
const About = lazy(() => import('./pages/About'));
const Academy = lazy(() => import('./pages/Academy'));
const AcademyPartner = lazy(() => import('./pages/AcademyPartner'));
const AlienTrip = lazy(() => import('./pages/AlienTrip'));
const Clubs = lazy(() => import('./pages/Clubs'));
const ClubDetail = lazy(() => import('./pages/ClubDetail'));
const ClubPartner = lazy(() => import('./pages/ClubPartner'));
const CoNetWorKing = lazy(() => import('./pages/CoNetWorKing'));
const Contact = lazy(() => import('./pages/Contact'));
const Sponsors = lazy(() => import('./pages/Sponsors'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const NotFound = lazy(() => import('./pages/NotFound'));

/** Old /es, /fr, /pt… URLs go to the single canonical English path. */
function LanguageRedirect() {
  const location = useLocation();
  const pathname = location.pathname.replace(/^\/(en|es|pt|fr|zh|hi|ja)(?=\/|$)/, '') || '/';
  return <Navigate to={{ pathname, search: location.search, hash: location.hash }} replace />;
}

function App() {
  return (
    <Suspense fallback={null}>
      <LanguageProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Suspense fallback={null}><Index /></Suspense>} />
              <Route path="about" element={<Suspense fallback={null}><About /></Suspense>} />
              <Route path="academy" element={<Suspense fallback={null}><Academy /></Suspense>} />
              <Route path="academy/:slug" element={<Suspense fallback={null}><AcademyPartner /></Suspense>} />
              <Route path="alien-trip" element={<Suspense fallback={null}><AlienTrip /></Suspense>} />
              <Route path="clubs" element={<Suspense fallback={null}><Clubs /></Suspense>} />
              <Route path="clubs/partners/:slug" element={<Suspense fallback={null}><ClubPartner /></Suspense>} />
              <Route path="clubs/:slug" element={<Suspense fallback={null}><ClubDetail /></Suspense>} />
              <Route path="conetworking" element={<Suspense fallback={null}><CoNetWorKing /></Suspense>} />
              <Route path="contact" element={<Suspense fallback={null}><Contact /></Suspense>} />
              <Route path="sponsors" element={<Suspense fallback={null}><Sponsors /></Suspense>} />
              <Route path="privacy-policy" element={<Suspense fallback={null}><PrivacyPolicy /></Suspense>} />
              <Route path="terms-of-service" element={<Suspense fallback={null}><TermsOfService /></Suspense>} />
            </Route>
            {LEGACY_LANG_PREFIXES.map((prefix) => (
              <Fragment key={prefix}>
                <Route path={`/${prefix}`} element={<LanguageRedirect />} />
                <Route path={`/${prefix}/*`} element={<LanguageRedirect />} />
              </Fragment>
            ))}
            <Route path="*" element={<Layout />}>
              <Route path="*" element={<Suspense fallback={null}><NotFound /></Suspense>} />
            </Route>
          </Routes>
        </Router>
      </LanguageProvider>
    </Suspense>
  );
}

export default App;
