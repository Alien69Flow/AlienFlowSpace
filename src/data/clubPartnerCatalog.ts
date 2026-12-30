import { academyPartnerPath, academyPartnersIndex, slugifyPartner } from './academyCatalog';
import { clubsCatalog, type ClubData } from './clubs';
import type { Platform } from './partners';

/**
 * Catálogo de socios que solo aparecen en Clubs: no tienen ficha en Academy.
 * Se deduplican por nombre y URL, y conservan todos los clubs donde aparecen.
 * Las entradas sin URL oficial (productos sin enlace) no generan ficha.
 */
export interface ClubPartnerMembership {
  club: ClubData;
  sectionIndex: number;
}

export interface ClubPartnerEntry {
  partner: Platform;
  slug: string;
  primaryClub: ClubData;
  memberships: ClubPartnerMembership[];
}

const partnerKey = (partner: Pick<Platform, 'name' | 'url'>): string =>
  `${partner.name}|${partner.url ?? ''}`;

const academyKeys = new Set(
  academyPartnersIndex.map((entry) => partnerKey(entry.partner)),
);
const usedSlugs = new Set<string>();
const entryByKey = new Map<string, ClubPartnerEntry>();

export const clubOnlyPartnersIndex: ClubPartnerEntry[] = [];

for (const club of clubsCatalog) {
  club.sections.forEach((section, sectionIndex) => {
    for (const partner of section.platforms) {
      if (!partner.url) continue;
      const key = partnerKey(partner);
      if (academyKeys.has(key)) continue;

      let entry = entryByKey.get(key);
      if (!entry) {
        const base = slugifyPartner(partner.name) || 'partner';
        let slug = base;
        let suffix = 2;
        while (usedSlugs.has(slug)) slug = `${base}-${suffix++}`;
        usedSlugs.add(slug);
        entry = {
          partner,
          slug,
          primaryClub: club,
          memberships: [],
        };
        entryByKey.set(key, entry);
        clubOnlyPartnersIndex.push(entry);
      }
      entry.memberships.push({ club, sectionIndex });
    }
  });
}

const entryBySlug = new Map(
  clubOnlyPartnersIndex.map((entry) => [entry.slug, entry]),
);

export const findClubPartner = (slug?: string): ClubPartnerEntry | undefined =>
  slug ? entryBySlug.get(slug) : undefined;

/** Ruta de la ficha de un socio que solo está en Clubs; null si no aplica. */
export const clubPartnerPath = (
  partner: Pick<Platform, 'name' | 'url'>,
): string | null => {
  if (!partner.url) return null;
  const entry = entryByKey.get(partnerKey(partner));
  return entry ? `/clubs/partners/${entry.slug}` : null;
};

/** Ficha del socio: primero Academy; si solo está en Clubs, su ficha de club. */
export const partnerProfilePath = (
  partner: Pick<Platform, 'name' | 'url'>,
): string | null => academyPartnerPath(partner) ?? clubPartnerPath(partner);
