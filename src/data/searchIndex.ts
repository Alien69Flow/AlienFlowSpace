import { academyPartnersIndex, slugifyPartner } from './academyCatalog';
import { clubPartnerPath } from './clubPartnerCatalog';
import { clubsCatalog } from './clubs';
import { communityPlatforms } from './communityPlatforms';
import type { Platform } from './partners';
import type { SupportedLang } from '@/lib/seo';
import { clubAnchorId } from '@/lib/clubAnchor';
import { clubCategoryLabel, partnerCategoryLabel } from '@/i18n/content';
import { translatePartnerDescription } from '@/i18n/partnerDescriptions';

export type SearchKind = 'page' | 'club' | 'partner';

export interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  keywords: string;
  path: string;
  kind: SearchKind;
}

interface PageDefinition {
  id: string;
  titleKey: string;
  subtitleKey: string;
  keywords: string;
  path: string;
  kind: 'page';
}

const PAGES: PageDefinition[] = [
  { id: 'page-home', titleKey: 'nav.home', subtitleKey: 'search.page.home', keywords: 'home inicio dao web3 defi ecosystem', path: '/', kind: 'page' },
  { id: 'page-about', titleKey: 'nav.about', subtitleKey: 'search.page.about', keywords: 'about nosotros dao mission governance', path: '/about', kind: 'page' },
  { id: 'page-academy', titleKey: 'nav.academy', subtitleKey: 'search.page.academy', keywords: 'academy academia learn courses platforms education', path: '/academy', kind: 'page' },
  { id: 'page-clubs', titleKey: 'nav.clubs', subtitleKey: 'search.page.clubs', keywords: 'clubs comunidades rwa privacy aiflow cashflow', path: '/clubs', kind: 'page' },
  { id: 'page-conetworking', titleKey: 'nav.conetworking', subtitleKey: 'search.page.conetworking', keywords: 'conetworking networking defi dex partners dao', path: '/conetworking', kind: 'page' },
  { id: 'page-alientrip', titleKey: 'nav.alienTrip', subtitleKey: 'search.page.alientrip', keywords: 'alientrip trip travel experiences', path: '/alien-trip', kind: 'page' },
  { id: 'page-contact', titleKey: 'nav.contact', subtitleKey: 'search.page.contact', keywords: 'contact contacto support sponsorship patrocinio', path: '/contact', kind: 'page' },
  { id: 'page-sponsors', titleKey: 'footer.sponsors', subtitleKey: 'search.page.sponsors', keywords: 'sponsor sponsors sponsorship advertise advertising rates tarifas precios patrocinio media kit slots', path: '/sponsors', kind: 'page' },
  { id: 'page-privacy', titleKey: 'footer.privacy', subtitleKey: 'search.page.privacy', keywords: 'privacy privacidad policy cookies legal', path: '/privacy-policy', kind: 'page' },
  { id: 'page-terms', titleKey: 'footer.terms', subtitleKey: 'search.page.terms', keywords: 'terms terminos service legal', path: '/terms-of-service', kind: 'page' },
];

const CLUBS: Array<{ name: string; category: string; keywords: string }> = [
  { name: 'Δ Academy', category: 'Academy', keywords: 'education learning courses' },
  { name: 'Δ AIFlow', category: 'AI', keywords: 'ai artificial intelligence tools assistants' },
  { name: 'Δ AdsFlow', category: 'Ads', keywords: 'advertising ads marketing' },
  { name: 'Δ ArtFlow', category: 'Music & Art NFTs', keywords: 'art music nft audio' },
  { name: 'Δ CashFlow', category: 'CashFlow', keywords: 'cash wallets defi earning staking' },
  { name: 'Δ EcoFlow', category: 'DAO', keywords: 'eco sustainability reft merchandise shop' },
  { name: 'Δ GameFlow', category: 'GameFi', keywords: 'games gaming esports gamefi' },
  { name: 'Δ WeedFlow', category: 'Wellness', keywords: 'cannabis wellness medical' },
  { name: 'Δ XFlow (+NSFW)', category: 'Adult', keywords: 'adult nsfw creators' },
  { name: 'Δ BioFlow', category: 'BioTech', keywords: 'biotech biology genomics' },
  { name: 'Δ CodeFlow', category: 'Development', keywords: 'code development developers open source' },
  { name: 'Δ DataFlow', category: 'Data Science', keywords: 'data analytics research science' },
  { name: 'Δ DeSciFlow', category: 'Science', keywords: 'desci science research open access' },
  { name: 'Δ EnergyFlow', category: 'Energy', keywords: 'energy renewable grid' },
  { name: 'Δ SocialFlow', category: 'Social', keywords: 'social networks community' },
  { name: 'Δ HealthFlow', category: 'Healthcare', keywords: 'health healthcare medical' },
  { name: 'Δ MetaFlow', category: 'Metaverse', keywords: 'metaverse vr ar virtual worlds' },
  { name: 'Δ SpaceFlow', category: 'Space', keywords: 'space cosmic astronomy science' },
  { name: 'Δ QuantumFlow', category: 'Quantum', keywords: 'quantum computing cryptography' },
  { name: 'Δ ReFlow', category: 'Sustainability', keywords: 'reft regeneration climate conservation' },
  { name: 'Δ RWA Flow', category: 'RWA', keywords: 'rwa real world assets tokenized treasuries real estate oro gold materias primas' },
  { name: 'Δ PrivacyFlow', category: 'Privacy', keywords: 'privacy private security encryption vpn anonymous' },
];

const keyOf = (partner: Pick<Platform, 'name' | 'url'>) => `${partner.name}|${partner.url ?? ''}`;

const buildEntries = (lang: SupportedLang, t: (key: string) => string): SearchEntry[] => {
  const entries: SearchEntry[] = PAGES.map((page) => {
    const title = t(page.titleKey);
    const subtitle = t(page.subtitleKey);
    return {
      id: page.id,
      title,
      subtitle,
      keywords: `${page.keywords} ${title} ${subtitle}`,
      path: page.path,
      kind: page.kind,
    };
  });

  const seenPartnerKeys = new Set<string>();

  for (const club of CLUBS) {
    const categoryLabel = clubCategoryLabel(t, club.category);
    const subtitle = t('search.clubSubtitle').replace('{category}', categoryLabel);
    entries.push({
      id: `club-${clubAnchorId(club.name)}`,
      title: club.name,
      subtitle,
      keywords: `${club.name} ${club.category} ${categoryLabel} ${subtitle} ${club.keywords} clubs`,
      path: `/clubs/${clubAnchorId(club.name)}`,
      kind: 'club',
    });
  }

  // Each Academy card has its own profile at /academy/<slug>.
  for (const entry of academyPartnersIndex) {
    const { partner, category, slug } = entry;
    seenPartnerKeys.add(keyOf(partner));
    const categoryLabel = partnerCategoryLabel(t, category.label);
    const description = translatePartnerDescription(partner.description, lang);
    entries.push({
      id: `partner-${slug}`,
      title: partner.name,
      subtitle: `${categoryLabel}${description ? ` · ${description}` : ''}`,
      keywords: `${partner.name} ${partner.description ?? ''} ${description} ${category.label} ${categoryLabel} ${partner.domain ?? ''} academy`,
      path: `/academy/${slug}`,
      kind: 'partner',
    });
  }

  // Every platform shown in Clubs, including club-only partners and eco products.
  // Partners already indexed through Academy keep their Academy card path.
  for (const club of clubsCatalog) {
    const anchor = club.anchorId;
    const clubLabel = club.name.replace(/^Δ\s*/, '');
    const categoryLabel = clubCategoryLabel(t, club.category);
    for (const section of club.sections) {
      for (const partner of section.platforms) {
        const key = keyOf(partner);
        if (seenPartnerKeys.has(key)) continue;
        seenPartnerKeys.add(key);
        const description = translatePartnerDescription(partner.description, lang);
        entries.push({
          id: `partner-club-${anchor}-${slugifyPartner(partner.name)}`,
          title: partner.name,
          subtitle: `${clubLabel}${description ? ` · ${description}` : ''}`,
          keywords: `${partner.name} ${partner.description ?? ''} ${description} ${partner.domain ?? ''} ${club.name} ${clubLabel} ${club.category} ${categoryLabel} clubs`,
          path: clubPartnerPath(partner) ?? `/clubs/${anchor}`,
          kind: 'partner',
        });
      }
    }
  }

  // Community platforms listed on CoNetWorKing.
  const communitySubtitle = t('search.communitySubtitle');
  for (const platform of communityPlatforms) {
    const key = keyOf(platform);
    if (seenPartnerKeys.has(key)) continue;
    seenPartnerKeys.add(key);
    const domain = platform.url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
    entries.push({
      id: `partner-community-${slugifyPartner(platform.name)}`,
      title: platform.name,
      subtitle: communitySubtitle,
      keywords: `${platform.name} ${domain} ${platform.url} ${communitySubtitle} community platform conetworking`,
      path: '/conetworking#community-platforms',
      kind: 'partner',
    });
  }

  return entries;
};

const entriesByLang = new Map<SupportedLang, SearchEntry[]>();

export const getSearchEntries = (lang: SupportedLang, t: (key: string) => string): SearchEntry[] => {
  const cached = entriesByLang.get(lang);
  if (cached) return cached;
  const built = buildEntries(lang, t);
  entriesByLang.set(lang, built);
  return built;
};

export interface SearchOptions {
  lang: SupportedLang;
  t: (key: string) => string;
  limit?: number;
}

export const searchEntries = (raw: string, { lang, t, limit = 30 }: SearchOptions): SearchEntry[] => {
  const entries = getSearchEntries(lang, t);
  const query = raw.trim().toLowerCase();
  if (!query) {
    return entries.filter((entry) => entry.kind !== 'partner').slice(0, 12);
  }
  const tokens = query.split(/\s+/).filter(Boolean);
  const hasWord = (text: string, token: string) =>
    new RegExp(`(^|[^\\p{L}\\p{N}])${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'u').test(text);
  return entries
    .map((entry) => {
      const title = entry.title.toLowerCase();
      const subtitle = entry.subtitle.toLowerCase();
      const keywords = entry.keywords.toLowerCase();
      const haystack = `${title} ${subtitle} ${keywords}`;
      if (!tokens.every((token) => haystack.includes(token))) return null;
      let score = 0;
      if (title === query) score += 100;
      else if (title.startsWith(query)) score += 60;
      else if (title.includes(query)) score += 40;
      // Las consultas de una o dos letras («IA», «AI») deben coincidir con
      // una palabra completa: así el club localizado sale antes que cualquier
      // título que solo contenga esas letras por casualidad.
      for (const token of tokens) {
        if (token.length > 2) continue;
        if (hasWord(title, token)) score += 100;
        else if (hasWord(subtitle, token) || hasWord(keywords, token)) score += 50;
      }
      if (entry.kind === 'page') score += 8;
      if (entry.kind === 'club') score += 5;
      return { entry, score };
    })
    .filter((item): item is { entry: SearchEntry; score: number } => Boolean(item))
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title, lang))
    .slice(0, limit)
    .map((item) => item.entry);
};
