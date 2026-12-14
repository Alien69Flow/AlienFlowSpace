import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { ChevronDown, Sparkles } from 'lucide-react';
import ConnectButton from '@/components/Header/ConnectButton';
import SoundToggle from '@/components/SoundToggle';
import { spacesByAlpha } from '@/data/spaces';

interface MobileNavProps {
  isMenuOpen: boolean;
  setIsMenuOpen: (isOpen: boolean) => void;
}

/**
 * Mobile navigation sheet: an opaque full-height panel under the bar, with a
 * dimming scrim over the page. The page behind it is scroll-locked by the
 * Header. Interface sound lives here too, so the menu holds every control.
 */
const MobileNav = ({ setIsMenuOpen }: MobileNavProps) => {
  const [spacesExpanded, setSpacesExpanded] = useState(false);

  const navLinks = [
    { to: "/about", label: "About" },
    { to: "/alien-trip", label: "AlienTrip" },
    { to: "/contact", label: "Contact" }
  ];

  const spaceLinks = spacesByAlpha.map((s) => ({ to: s.link, label: s.title, desc: s.short }));

  return (
    <>
      {/* Scrim: dims the page and closes the sheet on tap. */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-40 af-sheet-scrim lg:hidden"
        onClick={() => setIsMenuOpen(false)}
        aria-hidden="true"
      />

      <motion.div
        id="mobile-menu"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
        className="absolute top-full left-0 w-full z-50 af-sheet lg:hidden max-h-[calc(100dvh-3.5rem)] overflow-y-auto"
      >
        <nav className="container mx-auto px-4 py-5" aria-label="Mobile">
          <p className="af-menu-label mb-1">Navigate</p>

          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className="af-sheet-link"
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}

          <div className="mt-5">
            <p className="af-menu-label mb-1">Spaces</p>
            <button
              type="button"
              onClick={() => setSpacesExpanded(!spacesExpanded)}
              className="af-sheet-row text-alien-green text-[12px] tracking-[0.14em] uppercase"
              aria-expanded={spacesExpanded}
            >
              <span className="flex items-center gap-2">
                <Sparkles size={15} className="text-alien-gold" aria-hidden="true" />
                Explore spaces
              </span>
              <motion.span animate={{ rotate: spacesExpanded ? 180 : 0 }} className="flex">
                <ChevronDown size={16} aria-hidden="true" />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {spacesExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden bg-white/[0.02]"
                >
                  {spaceLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      className="block px-3 py-3 border-b border-af-border-hairline last:border-0"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <h4 className="text-alien-gold text-sm">{link.label}</h4>
                      <p className="text-[11px] text-af-text-muted mt-1">{link.desc}</p>
                    </NavLink>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Interface sound — inside the menu, as requested. */}
          <div className="mt-5">
            <p className="af-menu-label mb-1">Interface</p>
            <SoundToggle showLabel className="af-sheet-toggle-row" />
          </div>

          <div className="mt-5 pt-4 border-t border-af-border-hairline flex justify-center">
            <ConnectButton />
          </div>
        </nav>
      </motion.div>
    </>
  );
};

export default MobileNav;
