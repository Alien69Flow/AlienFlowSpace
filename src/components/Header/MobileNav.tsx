import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import ConnectButton from '@/components/Header/ConnectButton';
import SoundToggle from '@/components/SoundToggle';
import { spacesByAlpha } from '@/data/spaces';

interface MobileNavProps {
  isMenuOpen: boolean;
  setIsMenuOpen: (isOpen: boolean) => void;
}

/**
 * Menú móvil: panel a pantalla completa debajo de la barra.
 *
 * Antes era una tarjeta corta: terminaba a media pantalla, dejaba ver la
 * página por debajo, escondía Academy, Clubs y CoNetWorKing dentro de
 * "Explore spaces", y no dejaba hueco para el área segura del iPhone. Ahora:
 * - va del borde inferior de la cabecera al borde inferior de la pantalla;
 *   `--af-sheet-top` lo mide el Header, así el ticker cuenta;
 * - las tres áreas principales están siempre a la vista, con icono y resumen;
 * - la cabecera y el pie del panel se quedan fijos y solo se desplaza el
 *   cuerpo, así "Apps & wallet" nunca se pierde;
 * - Escape cierra el panel y el foco entra en él al abrir.
 */
const MobileNav = ({ setIsMenuOpen }: MobileNavProps) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [setIsMenuOpen]);

  const close = () => setIsMenuOpen(false);

  const navLinks = [
    { to: '/about', label: 'About' },
    { to: '/alien-trip', label: 'AlienTrip' },
    { to: '/contact', label: 'Contact' },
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
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
        className="af-sheet lg:hidden"
      >
        <div className="af-sheet__head">
          <p className="af-menu-label">Menu</p>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            className="af-icon-btn"
            aria-label="Close menu"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="af-sheet__body" aria-label="Mobile">
          <p className="af-menu-label">Spaces</p>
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
                  <span className="af-sheet-space__name">{space.title}</span>
                  <span className="af-sheet-space__desc">{space.short}</span>
                </span>
              </NavLink>
            ))}
          </div>

          <p className="af-menu-label af-sheet__label">Navigate</p>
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

          <p className="af-menu-label af-sheet__label">Preferences</p>
          <SoundToggle showLabel className="af-sheet-toggle-row" />
        </nav>

        <div className="af-sheet__foot">
          <p className="af-menu-label mb-3">Apps &amp; wallet</p>
          <ConnectButton />
        </div>
      </motion.div>
    </>
  );
};

export default MobileNav;
