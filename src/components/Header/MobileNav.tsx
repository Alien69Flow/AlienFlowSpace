import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link, NavLink } from 'react-router-dom';
import { X, Search, Check } from 'lucide-react';
import ConnectButton from '@/components/Header/ConnectButton';
import SoundToggle from '@/components/SoundToggle';
import { spaceDescription, spacesByAlpha } from '@/data/spaces';
import { clubCount, clubDescription, clubsByAlpha } from '@/data/clubs';
import { useLanguage, LANGUAGES } from '@/i18n/LanguageContext';

interface MobileNavProps {
  isMenuOpen: boolean;
  setIsMenuOpen: (isOpen: boolean) => void;
  /** Botón que abre el panel; recibe el foco al cerrarlo. */
  triggerRef?: { current: HTMLButtonElement | null };
}

/**
 * Menú móvil: panel a pantalla completa debajo de la barra.
 *
 * - va del borde inferior de la cabecera al borde inferior de la pantalla;
 *   `--af-sheet-top` lo mide el Header, así el ticker cuenta;
 * - las tres áreas principales están siempre a la vista, con icono y resumen;
 * - la cabecera y el pie del panel se quedan fijos y solo se desplaza el
 *   cuerpo, así "Apps & wallet" nunca se pierde;
 * - Escape y el botón de cierre cierran el panel; el foco entra en él al
 *   abrir y vuelve al botón de menú al cerrar.
 */
const MobileNav = ({ setIsMenuOpen, triggerRef }: MobileNavProps) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const { lang, setLang, t } = useLanguage();

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsMenuOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const inside = active instanceof Node && panel.contains(active);
      if (!inside) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      const trigger = triggerRef?.current;
      const target = trigger && trigger.getClientRects().length > 0 ? trigger : previous;
      if (target && document.contains(target) && target.getClientRects().length > 0) target.focus();
    };
  }, [setIsMenuOpen, triggerRef]);

  const close = () => setIsMenuOpen(false);

  const navLinks = [
    { to: '/about', label: t('nav.about') },
    { to: '/alien-trip', label: t('nav.alienTrip') },
    { to: '/contact', label: t('nav.contact') },
  ];

  return (
    <>
      {/* Scrim: dims the page and closes the sheet on tap. */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-40 af-sheet-scrim lg:hidden"
        onClick={close}
        aria-hidden="true"
      />

      <motion.div
        ref={panelRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t('menu.menu')}
        tabIndex={-1}
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
        className="af-sheet lg:hidden"
      >
        <div className="af-sheet__head">
          <p className="af-menu-label">{t('menu.menu')}</p>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            className="af-icon-btn"
            aria-label={t('menu.closeMenu')}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="af-sheet__body" aria-label={t('menu.mobileNav')}>
          <div className="af-sheet__col af-sheet__col--nav">
            <p className="af-menu-label">{t('menu.navigate')}</p>
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className="af-sheet-link"
                onClick={close}
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="af-sheet__col af-sheet__col--spaces">
            <p className="af-menu-label af-sheet__label">{t('menu.spaces')}</p>
            <div className="af-sheet__group">
              {spacesByAlpha.map((space) => (
                <NavLink
                  key={space.link}
                  to={space.link}
                  onClick={close}
                  className="af-sheet-space"
                >
                  <img src={space.icon} alt="" aria-hidden="true" width={36} height={36} />
                  <span className="af-sheet-space__text">
                    <span className="af-sheet-space__top">
                      <span className="af-sheet-space__name">{t(`nav.${space.id}`)}</span>
                      <span className="af-sheet-space__count">{space.partners}</span>
                    </span>
                    <span className="af-sheet-space__desc">{spaceDescription(space, t)}</span>
                  </span>
                </NavLink>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              close();
              window.dispatchEvent(new CustomEvent('af:open-search'));
            }}
            className="af-sheet-link af-sheet__search flex items-center gap-2.5 w-full text-left"
          >
            <Search className="h-4 w-4 text-alien-gold" aria-hidden="true" />
            {t('menu.search')}
          </button>

          <div className="af-sheet__col af-sheet__col--prefs">
            <p className="af-menu-label af-sheet__label">{t('menu.language')}</p>
            <div className="af-sheet__lang grid grid-cols-2 gap-2" role="group" aria-label={t('menu.selectLanguage')}>
              {LANGUAGES.map((option) => {
                const active = option.lang === lang;
                return (
                  <button
                    key={option.lang}
                    type="button"
                    onClick={() => {
                      setLang(option.lang);
                      close();
                    }}
                    aria-pressed={active}
                    aria-label={option.name}
                    title={option.name}
                    className={`flex items-center gap-2.5 border p-2 transition-colors ${
                      active
                        ? 'border-alien-green/60 bg-alien-green/10'
                        : 'border-af-border-hairline hover:border-alien-green/40 hover:bg-alien-green/10'
                    }`}
                  >
                    <span className="af-flag shrink-0 rounded-sm border border-af-border-hairline overflow-hidden">
                      <img
                        src={option.flag}
                        className="w-full h-full object-cover"
                        alt=""
                        width={34}
                        height={24}
                      />
                    </span>
                    <span className="af-sheet__lang-name text-[11px] text-alien-gold uppercase flex-1 text-left">{option.name}</span>
                    <span className="af-sheet__lang-short" aria-hidden="true">{option.short}</span>
                    {active && <Check size={13} className="text-alien-green shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-af-text-muted">{t('menu.languageNote')}</p>

            <p className="af-menu-label af-sheet__label">{t('menu.preferences')}</p>
            <SoundToggle showLabel className="af-sheet-toggle-row" />
          </div>

          <div className="af-sheet__col af-sheet__col--clubs">
            <p className="af-menu-label af-sheet__label">
              {t('nav.clubs')} <span className="af-sheet-clubs__total">{clubCount}</span>
            </p>
            <div className="af-sheet-clubs">
              {clubsByAlpha.map((club) => {
                const description = clubDescription(club, t);
                return (
                  <Link
                    key={club.id}
                    to={`/clubs#${club.anchorId}`}
                    onClick={close}
                    title={description}
                    className="af-sheet-club"
                  >
                    <span className="af-sheet-club__head">
                      <span className="af-sheet-club__name">{club.name.replace(/^Δ\s*/, '')}</span>
                      <span className="af-sheet-club__count">
                        {club.partnerCount} {t(club.partnerCount === 1 ? 'fc.platform' : 'fc.platforms')}
                      </span>
                    </span>
                    <span className="af-sheet-club__desc">{description}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="af-sheet__foot">
          <p className="af-menu-label mb-3">{t('menu.appsWallet')}</p>
          <ConnectButton showLabels />
        </div>
      </motion.div>
    </>
  );
};

export default MobileNav;
