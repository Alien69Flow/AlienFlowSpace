import { academyPartnersIndex } from './academyCatalog';
import {
  artFlow,
  bioFlow,
  codeFlow,
  coldWallets,
  deSciFlow,
  energyFlow,
  hotWallets,
  metaFlow,
  quantumComputing,
  reFlow,
  socialFlow,
  weedFlow,
  xFlow,
  type Platform,
} from './partners';
import { clubAnchorId } from '@/lib/clubAnchor';

export type SearchKind = 'page' | 'club' | 'partner';

export interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  keywords: string;
  path: string;
  kind: SearchKind;
  /** Clave de traducción opcional para el título (se resuelve con t()). */
  titleKey?: string;
  /** Clave de traducción opcional para el subtítulo (se resuelve con t()). */
  subtitleKey?: string;
}

const PAGES: SearchEntry[] = [
  { id: 'page-home', title: 'Home', subtitle: 'AlienFlowSpace DAO', keywords: 'home inicio dao web3 defi ecosystem', path: '/', kind: 'page', titleKey: 'nav.home', subtitleKey: 'search.sub.home' },
  { id: 'page-about', title: 'About Us', subtitle: 'DAO mission, Web 3/4/5 and governance', keywords: 'about nosotros dao mission governance', path: '/about', kind: 'page', titleKey: 'nav.about', subtitleKey: 'search.sub.about' },
  { id: 'page-academy', title: 'Academy', subtitle: 'Learning modules and platform catalogue', keywords: 'academy academia learn courses platforms education', path: '/academy', kind: 'page', titleKey: 'nav.academy', subtitleKey: 'search.sub.academy' },
  { id: 'page-clubs', title: 'Clubs', subtitle: 'Specialized community hubs', keywords: 'clubs comunidades rwa privacy aiflow cashflow', path: '/clubs', kind: 'page', titleKey: 'nav.clubs', subtitleKey: 'search.sub.clubs' },
  { id: 'page-conetworking', title: 'CoNetWorKing', subtitle: 'DeFi services, DEX and partner network', keywords: 'conetworking networking defi dex partners dao', path: '/conetworking', kind: 'page', titleKey: 'nav.conetworking', subtitleKey: 'search.sub.conetworking' },
  { id: 'page-alientrip', title: 'AlienTrip', subtitle: 'Ecosystem experiences and tools', keywords: 'alientrip trip travel experiences', path: '/alien-trip', kind: 'page', titleKey: 'nav.alienTrip', subtitleKey: 'search.sub.alientrip' },
  { id: 'page-contact', title: 'Contact', subtitle: 'Support, channels and sponsorships', keywords: 'contact contacto support sponsorship patrocinio', path: '/contact', kind: 'page', titleKey: 'nav.contact', subtitleKey: 'search.sub.contact' },
  { id: 'page-privacy', title: 'Privacy Policy', subtitle: 'Data protection and cookies', keywords: 'privacy privacidad policy cookies legal', path: '/privacy-policy', kind: 'page', titleKey: 'footer.privacy', subtitleKey: 'search.sub.privacy' },
  { id: 'page-terms', title: 'Terms of Service', subtitle: 'Terms for using the site and DAO services', keywords: 'terms terminos service legal', path: '/terms-of-service', kind: 'page', titleKey: 'footer.terms', subtitleKey: 'search.sub.terms' },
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
  { name: 'Δ RWAFlow', category: 'RWA', keywords: 'rwa real world assets tokenized treasuries real estate' },
  { name: 'Δ PrivacyFlow', category: 'Privacy', keywords: 'privacy private security encryption vpn anonymous' },
];

const EXTRA_GROUPS: Array<{ club: string; partners: Platform[] }> = [
  { club: 'Δ ArtFlow', partners: artFlow },
  { club: 'Δ BioFlow', partners: bioFlow },
  { club: 'Δ CashFlow', partners: [...coldWallets, ...hotWallets] },
  { club: 'Δ CodeFlow', partners: codeFlow },
  { club: 'Δ DeSciFlow', partners: deSciFlow },
  { club: 'Δ EnergyFlow', partners: energyFlow },
  { club: 'Δ MetaFlow', partners: metaFlow },
  { club: 'Δ QuantumFlow', partners: quantumComputing },
  { club: 'Δ ReFlow', partners: reFlow },
  { club: 'Δ SocialFlow', partners: socialFlow },
  { club: 'Δ WeedFlow', partners: weedFlow },
  { club: 'Δ XFlow (+NSFW)', partners: xFlow },
];

const entries: SearchEntry[] = [...PAGES];
const seenPartnerKeys = new Set<string>();
const keyOf = (partner: Pick<Platform, 'name' | 'url'>) => `${partner.name}|${partner.url ?? ''}`;

for (const club of CLUBS) {
  entries.push({
    id: `club-${clubAnchorId(club.name)}`,
    title: club.name,
    subtitle: `${club.category} club`,
    keywords: `${club.name} ${club.category} ${club.keywords} clubs`,
    path: `/clubs#${clubAnchorId(club.name)}`,
    kind: 'club',
  });
}

for (const entry of academyPartnersIndex) {
  const { partner, category, slug } = entry;
  seenPartnerKeys.add(keyOf(partner));
  entries.push({
    id: `partner-${slug}`,
    title: partner.name,
    subtitle: `${category.label}${partner.description ? ` · ${partner.description}` : ''}`,
    keywords: `${partner.name} ${partner.description ?? ''} ${partner.domain ?? ''} ${category.label} academy`,
    path: `/academy/${slug}`,
    kind: 'partner',
  });
}

for (const group of EXTRA_GROUPS) {
  const anchor = clubAnchorId(group.club);
  for (const partner of group.partners) {
    const key = keyOf(partner);
    if (seenPartnerKeys.has(key)) continue;
    seenPartnerKeys.add(key);
    entries.push({
      id: `partner-club-${anchor}-${partner.name}`,
      title: partner.name,
      subtitle: `${group.club.replace(/^Δ\s*/, '')}${partner.description ? ` · ${partner.description}` : ''}`,
      keywords: `${partner.name} ${partner.description ?? ''} ${partner.domain ?? ''} ${group.club} clubs`,
      path: `/clubs#${anchor}`,
      kind: 'partner',
    });
  }
}

export const SEARCH_ENTRIES: SearchEntry[] = entries;

export const searchEntries = (raw: string, limit = 30): SearchEntry[] => {
  const query = raw.trim().toLowerCase();
  if (!query) {
    return SEARCH_ENTRIES.filter((entry) => entry.kind !== 'partner').slice(0, 12);
  }
  const tokens = query.split(/\s+/).filter(Boolean);
  return SEARCH_ENTRIES
    .map((entry) => {
      const title = entry.title.toLowerCase();
      const haystack = `${title} ${entry.subtitle} ${entry.keywords}`.toLowerCase();
      if (!tokens.every((token) => haystack.includes(token))) return null;
      let score = 0;
      if (title === query) score += 100;
      else if (title.startsWith(query)) score += 60;
      else if (title.includes(query)) score += 40;
      if (entry.kind === 'page') score += 8;
      if (entry.kind === 'club') score += 5;
      return { entry, score };
    })
    .filter((item): item is { entry: SearchEntry; score: number } => Boolean(item))
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map((item) => item.entry);
};