import {
  academyPartners,
  aiFlow,
  adsFlow,
  cashChains,
  cashExchanges,
  cashData,
  dataFlow,
  ecoEdu,
  ecoReFi,
  gameFlow,
  gameFi,
  healthFlow,
  privacyFlow,
  rwaFlow,
  spaceFlow,
  type PartnerCategory,
  type Platform,
} from './partners';

/**
 * Catálogo de Academy: la única lista que alimenta el muro de socios, las
 * fichas /academy/<slug> y el buscador global. Añadir un socio aquí lo publica
 * en los tres sitios a la vez.
 */
export const academyPartnerCategories: PartnerCategory[] = [
  { label: 'ACADEMY PARTNERS', partners: academyPartners },
  { label: 'AI FLOW', partners: aiFlow },
  { label: 'ADS FLOW', partners: adsFlow },
  { label: 'CASHFLOW', partners: [...cashChains, ...cashExchanges, ...cashData] },
  { label: 'DATAFLOW', partners: dataFlow },
  { label: 'ECOFLOW', partners: [...ecoEdu, ...ecoReFi] },
  {
    label: 'GAMEFLOW',
    partners: [
      ...gameFlow,
      ...gameFi,
      {
        name: 'Unity Learn',
        url: 'https://learn.unity.com/',
        domain: 'learn.unity.com',
        logo: '/lovable-uploads/Academy/UnityLearn.svg',
        description: 'Game development education',
      },
    ],
  },
  { label: 'HEALTHFLOW', partners: healthFlow },
  { label: 'PRIVACYFLOW', partners: privacyFlow },
  { label: 'RWAFLOW', partners: rwaFlow },
  { label: 'SPACEFLOW', partners: spaceFlow },
];

export interface AcademyPartnerEntry {
  partner: Platform;
  category: PartnerCategory;
  slug: string;
}

export const slugifyPartner = (name: string): string =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const partnerKey = (partner: Pick<Platform, 'name' | 'url'>): string =>
  `${partner.name}|${partner.url ?? ''}`;

const usedSlugs = new Set<string>();
export const academyPartnersIndex: AcademyPartnerEntry[] = academyPartnerCategories.flatMap((category) =>
  category.partners.map((partner) => {
    const base = slugifyPartner(partner.name) || 'platform';
    let slug = base;
    let suffix = 2;
    while (usedSlugs.has(slug)) slug = `${base}-${suffix++}`;
    usedSlugs.add(slug);
    return { partner, category, slug };
  }),
);

const entryBySlug = new Map(academyPartnersIndex.map((entry) => [entry.slug, entry]));
const entryByKey = new Map(academyPartnersIndex.map((entry) => [partnerKey(entry.partner), entry]));

export const findAcademyPartner = (slug?: string): AcademyPartnerEntry | undefined =>
  slug ? entryBySlug.get(slug) : undefined;

/** Ruta de la ficha si el socio pertenece a Academy; null si solo vive en Clubs. */
export const academyPartnerPath = (partner: Pick<Platform, 'name' | 'url'>): string | null => {
  const entry = entryByKey.get(partnerKey(partner));
  return entry ? `/academy/${entry.slug}` : null;
};
