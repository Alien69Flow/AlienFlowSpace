import type { SupportedLang } from '@/lib/seo';
import enRaw from './en';
import esRaw from './es';
import ptRaw from './pt';
import frRaw from './fr';
import zhRaw from './zh';
import hiRaw from './hi';
import jaRaw from './ja';
import { homeTranslations } from './home';

/** Cada línea de los archivos de idioma es `clave|texto`. */
const parse = (raw: string): Record<string, string> => {
  const result: Record<string, string> = {};
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//')) continue;
    const separator = trimmed.indexOf('|');
    if (separator === -1) continue;
    result[trimmed.slice(0, separator).trim()] = trimmed.slice(separator + 1).trim();
  }
  return result;
};

export const contentTranslations: Record<SupportedLang, Record<string, string>> = {
  en: { ...parse(enRaw), ...homeTranslations.en },
  es: { ...parse(esRaw), ...homeTranslations.es },
  pt: { ...parse(ptRaw), ...homeTranslations.pt },
  fr: { ...parse(frRaw), ...homeTranslations.fr },
  zh: { ...parse(zhRaw), ...homeTranslations.zh },
  hi: { ...parse(hiRaw), ...homeTranslations.hi },
  ja: { ...parse(jaRaw), ...homeTranslations.ja },
};

/** Clave de resumen para cada etiqueta de categoría del muro de socios. */
const PARTNER_CATEGORY_SLUGS: Record<string, string> = {
  'ACADEMY PARTNERS': 'academy',
  Academy: 'academy',
  'AI FLOW': 'ai',
  AIFlow: 'ai',
  'ADS FLOW': 'ads',
  AdsFlow: 'ads',
  ArtFlow: 'art',
  CASHFLOW: 'cash',
  CashFlow: 'cash',
  DATAFLOW: 'data',
  DataFlow: 'data',
  ECOFLOW: 'eco',
  EcoFlow: 'eco',
  GAMEFLOW: 'game',
  GameFlow: 'game',
  GameFi: 'gamefi',
  HEALTHFLOW: 'health',
  HealthFlow: 'health',
  MetaFlow: 'meta',
  PRIVACYFLOW: 'privacy',
  QuantumFlow: 'quantum',
  RWAFLOW: 'rwa',
  RWAFlow: 'rwa',
  'RWA Flow': 'rwa',
  SPACEFLOW: 'space',
  SpaceFlow: 'space',
  WeedFlow: 'weed',
  XFlow: 'x',
};

export const partnerCategorySlug = (label: string): string | null =>
  PARTNER_CATEGORY_SLUGS[label] ?? null;

/** Etiqueta visible de una categoría de socios (las marcas se mantienen). */
export const partnerCategoryLabel = (t: (key: string) => string, label: string): string => {
  if (label === 'ACADEMY PARTNERS') return t('pw.academyPartners');
  if (label === 'Academy') return t('nav.academy');
  return label;
};

/** Clave de traducción para las categorías de las tarjetas de Clubs. */
export const CLUB_CATEGORY_KEYS: Record<string, string> = {
  Academy: 'cl.cat.academy',
  AI: 'cl.cat.ai',
  Ads: 'cl.cat.ads',
  'Music & Art NFTs': 'cl.cat.art',
  CashFlow: 'cl.cat.cash',
  DAO: 'cl.cat.dao',
  GameFi: 'cl.cat.gamefi',
  Wellness: 'cl.cat.wellness',
  Adult: 'cl.cat.adult',
  BioTech: 'cl.cat.biotech',
  Development: 'cl.cat.development',
  'Data Science': 'cl.cat.datascience',
  Science: 'cl.cat.science',
  Energy: 'cl.cat.energy',
  Social: 'cl.cat.social',
  Healthcare: 'cl.cat.healthcare',
  Metaverse: 'cl.cat.metaverse',
  Space: 'cl.cat.space',
  Quantum: 'cl.cat.quantum',
  Sustainability: 'cl.cat.sustainability',
  RWA: 'cl.cat.rwa',
  Privacy: 'cl.cat.privacy',
};

export const clubCategoryLabel = (t: (key: string) => string, category: string): string => {
  const key = CLUB_CATEGORY_KEYS[category];
  return key ? t(key) : category;
};
