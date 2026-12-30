import {
  academyAllPartners,
  adsFlow,
  aiFlow,
  artFlow,
  bioFlow,
  cashChains,
  cashExchanges,
  codeFlow,
  coldWallets,
  dataFlow,
  deSciFlow,
  ecoEdu,
  ecoReFi,
  ecoStores,
  energyFlow,
  gameFi,
  gameFlow,
  healthFlow,
  hotWallets,
  metaFlow,
  privacyFlow,
  quantumComputing,
  reFlow,
  rwaFlow,
  socialFlow,
  spaceFlow,
  weedFlow,
  xFlow,
  type Platform,
} from './partners';
import { clubAnchorId } from '../lib/clubAnchor';

/**
 * Catálogo único de los clubs. Lo usan la página de Clubs (tarjetas, secciones,
 * contadores y búsqueda) y los accesos directos del menú móvil, para que el
 * nombre, la descripción y el número de plataformas no se dupliquen.
 */

export interface ClubSectionData {
  platforms: Platform[];
}

export interface ClubData {
  /** Identificador usado en las claves de traducción `cl.<id>.*`. */
  id: string;
  name: string;
  /** Ancla estable en /clubs (`#aiflow`, `#rwa-flow`...). */
  anchorId: string;
  category: string;
  /** Descripción base en inglés; la página y el menú usan la traducción. */
  description: string;
  descriptionKey: string;
  /** Miembros del club (dato editable; se muestra solo si existe). */
  members?: number;
  sections: ClubSectionData[];
  /** Suma de plataformas de todas las secciones de la tarjeta del club. */
  partnerCount: number;
}

const ecoProductsCatalog: Platform[] = [
  { name: 'Organic Hats' },
  { name: 'Eco Jewelry' },
  { name: 'Sustainable Apparel' },
  { name: 'Hemp Products' },
];

const makeClub = (
  club: Omit<ClubData, 'anchorId' | 'descriptionKey' | 'partnerCount'>,
): ClubData => ({
  ...club,
  anchorId: clubAnchorId(club.name),
  descriptionKey: `cl.${club.id}.d`,
  partnerCount: club.sections.reduce((total, section) => total + section.platforms.length, 0),
});

export const clubsCatalog: ClubData[] = [
  makeClub({
    id: 'academy',
    members: 27182,
    name: 'Δ Academy',
    category: 'Academy',
    description: 'Free courses, certifications and education platforms from global partners.',
    sections: [{ platforms: academyAllPartners }],
  }),
  makeClub({
    id: 'ai',
    members: 11234,
    name: 'Δ AIFlow',
    category: 'AI',
    description: 'Advancing artificial intelligence through decentralized computing, neural networks, and collaborative AI model development with the most powerful AI tools and assistants.',
    sections: [{ platforms: aiFlow }],
  }),
  makeClub({
    id: 'ads',
    members: 8421,
    name: 'Δ AdsFlow',
    category: 'Ads',
    description: 'Maximizing reach and revenue through decentralized advertising networks, programmatic ad platforms, and community-driven marketing solutions.',
    sections: [{ platforms: adsFlow }],
  }),
  makeClub({
    id: 'art',
    members: 18654,
    name: 'Δ ArtFlow',
    category: 'Music & Art NFTs',
    description: 'Harmonizing the multiverse through decentralized music creation, NFT releases, and community-driven audio experiences.',
    sections: [{ platforms: artFlow }],
  }),
  makeClub({
    id: 'cash',
    members: 314159,
    name: 'Δ CashFlow',
    category: 'CashFlow',
    description: 'Crypto debit cards, hardware wallets, trading tools and earning strategies for everyday use.',
    sections: [
      { platforms: cashExchanges },
      { platforms: coldWallets },
      { platforms: hotWallets },
      { platforms: cashChains },
    ],
  }),
  makeClub({
    id: 'eco',
    members: 161803,
    name: 'Δ EcoFlow',
    category: 'DAO',
    description: 'Sustainability courses, organic products, reforestation projects and green shopping.',
    sections: [
      { platforms: ecoEdu },
      { platforms: ecoProductsCatalog },
      { platforms: ecoReFi },
      { platforms: ecoStores },
    ],
  }),
  makeClub({
    id: 'game',
    members: 25890,
    name: 'Δ GameFlow',
    category: 'GameFi',
    description: 'Discovering and creating digital gaming experiences across GameFi and competitive eSports platforms with blockchain integration and play-to-earn mechanics.',
    sections: [
      { platforms: gameFi },
      { platforms: gameFlow },
    ],
  }),
  makeClub({
    id: 'weed',
    members: 12438,
    name: 'Δ WeedFlow',
    category: 'Wellness',
    description: 'Exploring cannabis wellness, medical applications, and sustainable cultivation practices within legal frameworks and community education.',
    sections: [{ platforms: weedFlow }],
  }),
  makeClub({
    id: 'x',
    members: 8962,
    name: 'Δ XFlow (+NSFW)',
    category: 'Adult',
    description: 'Adult-oriented digital experiences and NFT collections within a mature, consensual community framework for verified members only.',
    sections: [{ platforms: xFlow }],
  }),
  makeClub({
    id: 'bio',
    members: 6789,
    name: 'Δ BioFlow',
    category: 'BioTech',
    description: 'Advancing biotechnology and regenerative medicine through decentralized research, funding, and community-driven innovation.',
    sections: [{ platforms: bioFlow }],
  }),
  makeClub({
    id: 'code',
    members: 9234,
    name: 'Δ CodeFlow',
    category: 'Development',
    description: 'Building decentralized applications, smart contracts, and blockchain solutions through collaborative coding and open-source development.',
    sections: [{ platforms: codeFlow }],
  }),
  makeClub({
    id: 'data',
    members: 7512,
    name: 'Δ DataFlow',
    category: 'Data Science',
    description: 'Harnessing the power of decentralized data analytics, AI, and machine learning to create intelligent insights and predictive models.',
    sections: [{ platforms: dataFlow }],
  }),
  makeClub({
    id: 'desci',
    members: 5921,
    name: 'Δ DeSciFlow',
    category: 'Science',
    description: 'Revolutionizing scientific research through decentralized funding, open-source data, and collaborative experimentation.',
    sections: [{ platforms: deSciFlow }],
  }),
  makeClub({
    id: 'energy',
    members: 8923,
    name: 'Δ EnergyFlow',
    category: 'Energy',
    description: 'Powering the future with renewable energy, decentralized grids, and sustainable power solutions for communities worldwide.',
    sections: [{ platforms: energyFlow }],
  }),
  makeClub({
    id: 'social',
    members: 10287,
    name: 'Δ SocialFlow',
    category: 'Social',
    description: 'Empowering decentralized communities, DAOs, and social networks through blockchain-based governance, tokenized incentives, and collaborative decision-making.',
    sections: [{ platforms: socialFlow }],
  }),
  makeClub({
    id: 'health',
    members: 10456,
    name: 'Δ HealthFlow',
    category: 'Healthcare',
    description: 'Revolutionizing healthcare through decentralized medical records, telemedicine, and community health initiatives.',
    sections: [{ platforms: healthFlow }],
  }),
  makeClub({
    id: 'meta',
    members: 9871,
    name: 'Δ MetaFlow',
    category: 'Metaverse',
    description: 'Exploring virtual worlds, metaverse platforms, and immersive VR/AR experiences in decentralized digital spaces.',
    sections: [{ platforms: metaFlow }],
  }),
  makeClub({
    id: 'space',
    members: 5678,
    name: 'Δ SpaceFlow',
    category: 'Space',
    description: 'Advancing space exploration, satellite technology, and cosmic research through decentralized funding and collaboration.',
    sections: [{ platforms: spaceFlow }],
  }),
  makeClub({
    id: 'quantum',
    members: 4567,
    name: 'Δ QuantumFlow',
    category: 'Quantum',
    description: 'Pioneering quantum computing applications, cryptography, and next-generation computational solutions for the blockchain.',
    sections: [{ platforms: quantumComputing }],
  }),
  makeClub({
    id: 'reflow',
    members: 8156,
    name: 'Δ ReFlow',
    category: 'Sustainability',
    description: 'Regenerating ecosystems and promoting sustainable practices through decentralized finance, carbon offsetting, and community-led conservation.',
    sections: [{ platforms: reFlow }],
  }),
  makeClub({
    id: 'rwa',
    name: 'Δ RWA Flow',
    category: 'RWA',
    description: 'Tokenizing real-world assets onchain: treasuries, private credit, real estate and commodities through regulated, yield-bearing instruments.',
    sections: [{ platforms: rwaFlow }],
  }),
  makeClub({
    id: 'privacy',
    name: 'Δ PrivacyFlow',
    category: 'Privacy',
    description: 'Defending digital sovereignty through encryption, anonymous browsing, private communication and self-hosted alternatives.',
    sections: [{ platforms: privacyFlow }],
  }),
];

export const clubsByAlpha = [...clubsCatalog].sort((a, b) => a.name.localeCompare(b.name));
export const clubCount = clubsCatalog.length;

/** URL pública de la ficha de un club: /clubs/<slug>. El slug es el ancla estable. */
export const clubPath = (club: Pick<ClubData, 'anchorId'>): string => `/clubs/${club.anchorId}`;

const clubBySlug = new Map(clubsCatalog.map((club) => [club.anchorId, club]));

export const findClubBySlug = (slug?: string): ClubData | undefined =>
  slug ? clubBySlug.get(slug) : undefined;

/** Descripción localizada del club, con el mismo `{count}` que usa su tarjeta. */
export const clubDescription = (club: ClubData, t: (key: string) => string): string => {
  const translated = t(club.descriptionKey);
  const template = translated && translated !== club.descriptionKey ? translated : club.description;
  return template.replace('{count}', String(club.partnerCount));
};
