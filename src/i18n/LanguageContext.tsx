import React, { createContext, useContext, useCallback, useEffect } from 'react';
import { DEFAULT_LANG, type SupportedLang } from '@/lib/seo';


interface LanguageContextValue {
  lang: SupportedLang;
  t: (key: string) => string;
  /** Ruta sin el prefijo de idioma (p. ej. /es/clubs -> /clubs). */
  cleanPath: (pathname: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * El sitio se publica solo en inglés. El selector de idioma se retiró porque
 * las páginas nunca se tradujeron: los títulos prometían es/pt/fr/zh/hi/ja y el
 * contenido seguía en inglés. Las rutas antiguas se redirigen a la ruta limpia
 * (ver App.tsx y vercel.json) y las cadenas de interfaz viven aquí.
 */
const translations: Record<string, string> = {
    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.academy': 'Academy',
    'nav.clubs': 'Clubs',
    'nav.conetworking': 'CoNetWorKing',
    'nav.alienTrip': 'AlienTrip',
    'nav.contact': 'Contact',
    'menu.menu': 'Menu',
    'menu.spaces': 'Spaces',
    'menu.ecosystemSpaces': 'Ecosystem spaces',
    'menu.navigate': 'Navigate',
    'menu.preferences': 'Preferences',
    'menu.search': 'Search',
    'menu.interface': 'Interface',
    'menu.appsWallet': 'Apps & wallet',
    'menu.closeMenu': 'Close menu',
    'menu.openMenu': 'Open navigation menu',
    'space.academy.short': 'Master blockchain, DeFi and sustainability with learning platforms and tools',
    'space.clubs.short': 'Join specialized communities for crypto, gaming, music and more',
    'space.conetworking.short': 'Connect with aligned people and projects to build together',
    'sound.label': 'Interface sound',
    'sound.on': 'Turn interface sound on',
    'sound.off': 'Turn interface sound off',
    'footer.tagline': 'Uniting diverse blockchain domains under a cosmic governance structure. Building the future of decentralized finance across the multiverse.',
    'footer.navigation': 'Navigation',
    'footer.resources': 'Resources',
    'footer.documentation': 'Documentation',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',
    'footer.poweredBy': 'Powered by',
    'footer.rights': 'All rights reserved',
    'cta.joinDao': 'Join the DAO',
    'cta.connectWallet': 'Connect Wallet',
    'cta.exploreEcosystem': 'Explore the Ecosystem',
    'cta.getStarted': 'Get Started',
    'newsletter.title': 'Join the Cosmic Newsletter',
    'newsletter.subtitle': 'Get the latest DAO updates, token news and ecosystem insights',
    'newsletter.placeholder': 'Your email address',
    'newsletter.submit': 'Subscribe',
};

const LANG_PREFIX = /^\/(en|es|pt|fr|zh|hi|ja)(?=\/|$)/;

/** Ruta sin el prefijo de idioma: /es/clubs -> /clubs, /ja -> /. */
export function stripLangFromPath(pathname: string): string {
  const clean = pathname.replace(LANG_PREFIX, '/');
  return clean.startsWith('/') ? clean : `/${clean}`;
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const lang: SupportedLang = DEFAULT_LANG;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    document.documentElement.lang = DEFAULT_LANG;
    try {
      window.localStorage.removeItem('af-lang');
    } catch {
      /* private mode */
    }
    const { pathname, search, hash } = window.location;
    const clean = stripLangFromPath(pathname);
    if (clean !== pathname) {
      window.history.replaceState(null, '', `${clean}${search}${hash}`);
    }
  }, []);

  const t = useCallback((key: string): string => translations[key] || key, []);
  const cleanPath = useCallback((pathname: string) => stripLangFromPath(pathname), []);

  return (
    <LanguageContext.Provider value={{ lang, t, cleanPath }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
