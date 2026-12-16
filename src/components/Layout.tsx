import React, { useEffect, useRef } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Header from './Header';
import Footer from './Footer';
import CookieConsent from './CookieConsent';
import ScrollToTop from './ScrollToTop';
import ScrollProgress from './ScrollProgress';
import AIChatbot from './AIChatbot';
import ErrorBoundary from './ErrorBoundary';
import { showsPriceTicker } from '@/lib/priceTicker';
import AdBanner from './AdBanner';
import type { SponsorSlotName } from '@/data/sponsors';
import { attachGlobalSfx, sfx } from '@/lib/sound';
import { useSeo } from '@/hooks/useSeo';
import { useLanguage } from '@/i18n/LanguageContext';

const Layout: React.FC = () => {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { lang, cleanPath } = useLanguage();
  const path = cleanPath(location.pathname);

  useSeo({ lang });
  // Capture the outlet element itself. AnimatePresence keeps the previous child
  // element during the exit animation; if that child were a live <Outlet /> it
  // would re-read the router and show the *incoming* page twice.
  const outlet = useOutlet();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Los enlaces internos no llevan prefijo de idioma: si la URL lo pierde al
  // navegar, se le vuelve a poner para que /fr/academy siga siendo /fr/academy.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const { pathname, search, hash } = window.location;
    const target = lang === 'en' ? path : `/${lang}${path === '/' ? '' : path}`;
    if (target !== pathname) {
      window.history.replaceState(null, '', `${target}${search}${hash}`);
    }
  }, [lang, location.pathname, path]);

  // One pair of delegated listeners gives every link, pill, button and card its
  // hover/click cue — components stay untouched.
  useEffect(() => attachGlobalSfx(), []);

  // Cue for entering a new scene. Skipped on first paint: there is no gesture yet,
  // so the browser would refuse to start audio anyway.
  useEffect(() => {
    if (previousPath.current === null) {
      previousPath.current = location.pathname;
      return;
    }
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    sfx.navigate();
  }, [location.pathname]);

  const bgMap: Record<string, string> = {
    '/': "/lovable-uploads/EMWBack.png",
    '/about': "/lovable-uploads/AboutBG.png",
    '/alien-trip': "/lovable-uploads/BGRCM.png",
    '/contact': "/lovable-uploads/BGVL.png",
    '/academy': "/lovable-uploads/AcademyBG.png",
    '/clubs': "/lovable-uploads/ClubsBG.png",
    '/conetworking': "/lovable-uploads/CoNetWorKingBG.png",
  };

  const bgImage = bgMap[path] || "/lovable-uploads/EMWBack.png";

  // En Clubs y CoNetWorKing el header fijo crece con la franja del ticker. La
  // clase reserva barra + regla + la altura medida del widget (--af-ticker-h).
  const hasPriceTicker = showsPriceTicker(path);

  // Un solo espacio patrocinado, solo en las dos páginas comerciales y después
  // del contenido: nunca interrumpe la lectura ni aparece en Academy o AlienTrip.
  const sponsorSlot: SponsorSlotName | null =
    path === '/clubs'
      ? 'clubs'
      : path === '/conetworking'
        ? 'conetworking'
        : null;

  return (
    <div className="flex flex-col min-h-screen relative">
      {/* Primer elemento enfocable de la página: con Tab se muestra sobre la
          cabecera y, con Enter, lleva el foco al contenido principal. */}
      <div className="fixed left-4 top-4 z-[100]">
        <a
          href="#main-content"
          onClick={(event) => {
            event.preventDefault();
            const main = document.getElementById('main-content');
            if (!main) return;
            main.focus({ preventScroll: true });
            main.scrollIntoView({
              behavior: prefersReducedMotion ? 'auto' : 'smooth',
              block: 'start',
            });
          }}
          className="sr-only focus:not-sr-only focus:inline-block focus:outline-none"
        >
          <span className="inline-flex items-center rounded-sm border border-alien-gold bg-af-chrome px-4 py-2.5 text-sm font-semibold tracking-wide text-alien-gold shadow-[0_0_24px_rgba(240,216,130,0.35)]">
            Saltar al contenido
          </span>
        </a>
      </div>

      <ScrollProgress />

      <div
        className="fixed inset-0 -z-30 pointer-events-none bg-cover bg-center bg-no-repeat bg-fixed scale-110"
        style={{ backgroundImage: `url('${bgImage}')` }}
      />
      {/* Viñeta que disuelve los bordes de la imagen: el fondo se lee como una
          escena continua, no como un cuadrado flotando tras el contenido. */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{ zIndex: -25, background: 'radial-gradient(ellipse at center, transparent 42%, rgba(2,6,23,0.55) 78%, #020617 100%)' }}
      />
      <div className="fixed inset-0 -z-20 pointer-events-none bg-alien-space-dark/75" />
      <div className="fixed inset-0 -z-10 pointer-events-none depth-gradient" />

      <Header />

      <main
        id="main-content"
        tabIndex={-1}
        style={{ outline: 'none' }}
        className={`flex-1 relative z-10 ${hasPriceTicker ? 'af-main--ticker' : 'pt-20 lg:pt-24'}`}
      >
        {/* Page transition. mode="wait" lets the outgoing scene finish before the
            next one arrives, so navigating reads as travelling rather than a cut.
            Motion is dropped (not merely shortened) when the visitor asked for
            reduced motion. */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.12 }
                : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
            }
          >
            <ErrorBoundary>{outlet}</ErrorBoundary>
          </motion.div>
        </AnimatePresence>

        {/* Scene-change cues: a dark wash that lifts off the new page plus a HUD
            scan line sweeping down behind the fixed header. */}
        {!prefersReducedMotion && (
          <>
            <motion.div
              key={`wash-${location.pathname}`}
              className="pointer-events-none fixed inset-0 z-30 bg-alien-space-dark"
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              aria-hidden="true"
            />
            <motion.div
              key={`scan-${location.pathname}`}
              className="pointer-events-none fixed inset-x-0 z-40 h-px"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(240,216,130,0.55), rgba(34,197,94,0.35), transparent)',
              }}
              initial={{ top: '10vh', opacity: 0.9 }}
              animate={{ top: '100vh', opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              aria-hidden="true"
            />
          </>
        )}
      </main>

      {sponsorSlot && (
        <div className="container relative z-10 mx-auto px-4 lg:px-6 pb-10">
          <AdBanner slot={sponsorSlot} />
        </div>
      )}

      <Footer />
      <CookieConsent />
      <ScrollToTop />
      <AIChatbot />
    </div>
  );
};

export default Layout;
