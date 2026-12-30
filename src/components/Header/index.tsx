import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useScroll } from '@/hooks/use-scroll';
import Logo from '@/components/Header/Logo';
import DesktopNav from '@/components/Header/DesktopNav';
import MobileNav from '@/components/Header/MobileNav';
import ConnectButton from '@/components/Header/ConnectButton';
import PriceTicker from '@/components/PriceTicker';
import { showsPriceTicker } from '@/lib/priceTicker';
import { useLanguage } from '@/i18n/LanguageContext';

/**
 * The hamburger switches at the same breakpoint as the desktop nav (`lg`), and
 * only in CSS. Previously the button was driven by `useIsMobile` (< 768px) while
 * the desktop nav starts at 1024px, so between 768px and 1023px there was no
 * navigation at all.
 */
const DESKTOP_QUERY = '(min-width: 1024px)';

const Header = () => {
  const isScrolled = useScroll();
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const location = useLocation();
  const headerRef = React.useRef<HTMLElement>(null);
  const headerBgRef = React.useRef<HTMLDivElement>(null);
  const burgerRef = React.useRef<HTMLButtonElement>(null);
  const showPriceTicker = showsPriceTicker(location.pathname);

  // A sheet left open would hide the page after navigating.
  React.useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Resizing up to desktop closes the sheet instead of leaving it behind the bar.
  React.useEffect(() => {
    const mql = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => {
      if (mql.matches) setIsMenuOpen(false);
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  // Lock the page while the sheet is open, and restore whatever was there before.
  // Marca el fondo (cabecera y página) como inerte para que el lector de
  // pantalla no pueda salir del panel del menú móvil.
  React.useEffect(() => {
    if (!isMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const background = headerBgRef.current;
    const main = document.querySelector<HTMLElement>('main');
    const footer = document.querySelector<HTMLElement>('footer');
    if (background) background.inert = true;
    if (main) main.inert = true;
    if (footer) footer.inert = true;
    return () => {
      document.body.style.overflow = previous;
      if (background) background.inert = false;
      if (main) main.inert = false;
      if (footer) footer.inert = false;
    };
  }, [isMenuOpen]);

  // El panel móvil empieza donde acaba la cabecera. La altura cambia al
  // hacer scroll y cuando entra el ticker, así que se mide y se guarda en
  // `--af-sheet-top`, que usa `.af-sheet` como `top`. La misma altura se
  // publica en `--af-header-h` para las barras sticky que deben quedar
  // pegadas justo debajo (los chips de categoría de CoNetWorKing).
  React.useEffect(() => {
    const element = headerRef.current;
    if (!element) return;
    const root = document.documentElement;
    const apply = () => {
      const height = `${Math.round(element.getBoundingClientRect().height)}px`;
      element.style.setProperty('--af-sheet-top', height);
      root.style.setProperty('--af-header-h', height);
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--af-header-h');
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 w-full z-[60] af-header ${
        isScrolled ? 'af-header--scrolled' : ''
      }`}
    >
      <div ref={headerBgRef} style={{ display: 'contents' }}>
      {/* `relative z-[60]` keeps the bar itself above the sheet scrim. */}
      <div className="container relative z-[60] mx-auto px-4 lg:px-6 af-header__bar justify-between gap-3">
        <Logo />

        <DesktopNav />

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center">
            <ConnectButton />
          </div>
          <button
            ref={burgerRef}
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="af-icon-btn af-burger"
            aria-label={isMenuOpen ? t('menu.closeMenu') : t('menu.openMenu')}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-haspopup="dialog"
            data-state={isMenuOpen ? 'open' : 'closed'}
          >
            {isMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className="af-header__ruler" aria-hidden="true" />

      {/* El ticker vive en la barra fija, pero solo en Clubs y CoNetWorKing: al
          entrar en Academy o Settings se pliega y la lectura queda limpia. No
          lleva borde propio porque la barra ya cierra con el suyo, y su altura
          la mide PriceTicker (--af-ticker-h) para que <main> reserve el hueco. */}
      <AnimatePresence initial={false}>
        {showPriceTicker && (
          <motion.div
            key="price-ticker"
            role="region"
            aria-label={t('menu.livePrices')}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
            }
            className="overflow-hidden bg-af-chrome"
          >
            <PriceTicker />
          </motion.div>
        )}
      </AnimatePresence>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <MobileNav
            isMenuOpen={isMenuOpen}
            setIsMenuOpen={setIsMenuOpen}
            triggerRef={burgerRef}
          />
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
