import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Sparkles, ArrowRight, Search, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import SoundToggle from '@/components/SoundToggle';
import { spaceDescription, spacesByAlpha } from '@/data/spaces';
import { useLanguage, LANGUAGES } from '@/i18n/LanguageContext';

/**
 * Desktop navigation, built as one joined strip of bordered cells: a solid bar,
 * 1px hard edges, sharp corners and caps labels — the instrument-panel language
 * of the reference (https://gt-planar.com/), in AlienFlow's palette. Sound lives
 * inside this strip, so the whole interface is controlled from the menu.
 *
 */
const DesktopNav = () => {
  const location = useLocation();
  const { lang, setLang, t } = useLanguage();
  const currentLanguage = LANGUAGES.find((option) => option.lang === lang) ?? LANGUAGES[0];

  const navLinks = [
    { to: "/about", label: t('nav.about') },
    { to: "/alien-trip", label: t('nav.alienTrip') },
    { to: "/contact", label: t('nav.contact') }
  ];

  const spaceLinks = spacesByAlpha.map((s) => ({
    to: s.link,
    label: t(`nav.${s.id}`),
    desc: spaceDescription(s, t),
    icon: s.icon,
  }));

  const here = location.pathname;
  const inSpaces = spaceLinks.some((link) => link.to === here);

  return (
    <nav className="hidden lg:flex items-stretch af-nav" aria-label={t('menu.primaryNav')}>
      {/* Las tres áreas, a un clic cuando la barra tiene ancho para ellas. */}
      {spaceLinks.map((link) => (
        <span key={link.to} className="hidden xl:contents">
          <NavLink to={link.to} className="af-nav-cell">
            {link.label}
          </NavLink>
        </span>
      ))}

      {navLinks.map((link) => (
        <NavLink key={link.to} to={link.to} className="af-nav-cell">
          {link.label}
        </NavLink>
      ))}

      {/* En pantallas estrechas las tres áreas no caben: el desplegable las
          recoge y desaparece cuando ya están a la vista. */}
      <div className="flex xl:hidden">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="af-nav-cell"
            aria-current={inSpaces ? 'page' : undefined}
          >
            <Sparkles className="w-3 h-3 text-alien-gold" aria-hidden="true" />
            {/* The text label only appears when there is room for it. */}
            <span>{t('menu.spaces')}</span>
            <ChevronDown
              className="ml-1 h-3 w-3 opacity-60 transition-transform data-[state=open]:rotate-180"
              aria-hidden="true"
            />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          sideOffset={6}
          className="af-panel rounded-none p-0 w-[400px] z-[9999] border border-af-border-hairline shadow-[0_16px_48px_rgba(0,0,0,0.6)]"
        >
          <p className="px-4 pt-3 pb-2 text-[10px] font-nasalization tracking-[0.24em] uppercase text-af-text-muted border-b border-af-border-hairline">
            {t('menu.ecosystemSpaces')}
          </p>
          {spaceLinks.map((link) => (
            <DropdownMenuItem key={link.to} asChild>
              <NavLink
                to={link.to}
                className="group relative flex items-center gap-4 px-4 py-4 border-b border-af-border-hairline last:border-0 outline-none transition-colors duration-200 focus:bg-af-surface/40 data-[highlighted]:bg-af-surface/40"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 h-full w-[2px] bg-alien-green scale-y-0 transition-transform duration-200 group-data-[highlighted]:scale-y-100"
                />
                <img
                  src={link.icon}
                  alt=""
                  className="h-10 w-10 object-contain shrink-0 p-1.5 border border-af-border-hairline bg-af-surface/30 transition-colors duration-200 group-data-[highlighted]:border-alien-green/50"
                />
                <span className="flex-1 min-w-0">
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-alien-gold text-sm font-nasalization tracking-wide transition-colors duration-200 group-data-[highlighted]:text-alien-green">
                      {link.label}
                    </span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-alien-green opacity-0 -translate-x-1 transition-all duration-200 group-data-[highlighted]:opacity-100 group-data-[highlighted]:translate-x-0"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="block text-[11px] text-af-text-muted leading-relaxed mt-1">
                    {link.desc}
                  </span>
                </span>
              </NavLink>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      </div>

      {/* Selector de idioma: el planeta abre las siete lenguas con su bandera.
          Radix gestiona apertura con Enter/Espacio/flechas, navegación entre
          opciones, cierre con Escape y el retorno del foco al botón. */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="af-nav-cell af-nav-cell--icon !w-auto !px-2 gap-1.5"
            aria-label={`${t('menu.selectLanguage')}: ${currentLanguage.name}`}
            title={`${t('menu.selectLanguage')}: ${currentLanguage.name}`}
            data-testid="planet-language-button"
          >
            <img
              src="/lovable-uploads/ET.webp"
              alt=""
              aria-hidden="true"
              className="h-5 w-5 rounded-full object-cover"
            />
            <span className="text-[10px] font-nasalization leading-none text-alien-gold" aria-hidden="true">
              {currentLanguage.short}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={6}
          aria-label={t('menu.selectLanguage')}
          className="af-panel rounded-none p-0 w-60 z-[9999]"
        >
          <p className="px-4 pt-3 pb-2 text-[10px] font-nasalization tracking-[0.24em] uppercase text-af-text-muted border-b border-af-border-hairline">
            {t('menu.language')}
          </p>
          <p className="px-4 py-2.5 text-[10px] leading-relaxed text-af-text-muted border-b border-af-border-hairline">
            {t('menu.languageNote')}
          </p>
          {LANGUAGES.map((option) => (
            <DropdownMenuItem
              key={option.lang}
              onSelect={() => setLang(option.lang)}
              className={`flex items-center gap-3 p-2.5 border-b border-af-border-hairline last:border-0 cursor-pointer hover:bg-af-surface/40 focus:bg-af-surface/40 outline-none ${
                option.lang === lang ? 'bg-af-surface/40' : ''
              }`}
            >
              <img
                src={option.flag}
                className="w-5 h-3.5 object-cover rounded-sm border border-af-border-hairline shrink-0"
                alt=""
                width={20}
                height={14}
              />
              <span className="text-[11px] text-alien-gold flex-1">{option.name}</span>
              <span className="text-[10px] text-af-text-muted">{option.short}</span>
              {option.lang === lang && (
                <Check className="h-3.5 w-3.5 text-alien-green shrink-0" aria-hidden="true" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Buscador global (⌘K / Ctrl+K). */}
      <button
        type="button"
        className="af-nav-cell af-nav-cell--icon"
        aria-label={t('menu.search')}
        title={`${t('menu.search')} (Ctrl+K)`}
        onClick={() => window.dispatchEvent(new CustomEvent('af:open-search'))}
      >
        <Search className="w-4 h-4" aria-hidden="true" />
      </button>

      {/* Interface sound — inside the menu, as requested. */}
      <SoundToggle className="af-nav-cell af-nav-cell--icon" />
    </nav>
  );
};

export default DesktopNav;
