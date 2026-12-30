/**
 * Sponsors propios: el espacio publicitario sin red externa ni cookies.
 *
 * Un patrocinador directo se paga por mes (o por campaña) y aquí no hay script de
 * terceros, ni píxeles, ni cookies: es una tarjeta más de la página. Eso significa
 * que se puede publicar hoy, sin cuenta de AdSense y sin tocar el consentimiento.
 *
 * Para añadir uno: copia un objeto, pon `slot` al espacio donde va y rellena el
 * enlace. Los campos `href` deben ser https y el componente los abre con
 * `rel="sponsored noopener"`. Hay un hueco por club (`club:<id>`, p. ej.
 * `club:aiflow`) y un hueco por página (`clubs`, `conetworking`).
 *
 * `startsAt` y `endsAt` son opcionales: si se rellenan (YYYY-MM-DD o ISO), la
 * tarjeta solo aparece dentro de esas fechas. Un mismo hueco puede tener varios
 * patrocinadores activos: se muestra uno por visita.
 *
 * Vacío a propósito: un espacio sin patrocinador real no se pinta. Nada de cajas
 * "Ad Space" que hacen parecer rota la página.
 */

import { clubsCatalog } from './clubs';

export type SponsorSlotName = 'clubs' | 'conetworking' | `club:${string}`;

export interface Sponsor {
  id: string;
  slot: SponsorSlotName;
  /** Nombre del patrocinador, tal y como quiere que se muestre. */
  name: string;
  /** Una línea: qué ofrece. Sin promesas de rentabilidad. */
  body: string;
  href: string;
  cta: string;
  /** Opcional: "OFERTA", "NUEVO", "PATROCINADO". */
  badge?: string;
  /** Opcional: primer día de campaña (YYYY-MM-DD o ISO). Incluido. */
  startsAt?: string;
  /** Opcional: último día de campaña (YYYY-MM-DD o ISO). Incluido. */
  endsAt?: string;
}

export const sponsors: Sponsor[] = [];

/** All slots that accept a sponsor: page slots plus one per club anchor. */
export const sponsorSlots: SponsorSlotName[] = [
  'clubs',
  'conetworking',
  ...clubsCatalog.map((club) => `club:${club.anchorId}` as SponsorSlotName),
];

const isHttpsUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const parseDateBoundary = (value: string, endOfDay: boolean): number | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(trimmed);
  const timestamp = Date.parse(
    dateOnly ? `${trimmed}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z` : trimmed,
  );
  return Number.isFinite(timestamp) ? timestamp : null;
};

/** Returns human-readable problems. An empty array means the sponsor is valid. */
export const validateSponsor = (sponsor: Sponsor): string[] => {
  const issues: string[] = [];
  if (!sponsor.id.trim()) issues.push('id is empty');
  if (!sponsor.name.trim()) issues.push('name is empty');
  if (!sponsor.body.trim()) issues.push('body is empty');
  if (!sponsor.cta.trim()) issues.push('cta is empty');
  if (!sponsorSlots.includes(sponsor.slot)) issues.push(`unknown slot "${sponsor.slot}"`);
  if (!isHttpsUrl(sponsor.href)) issues.push('href must be a valid https URL');

  const start = sponsor.startsAt ? parseDateBoundary(sponsor.startsAt, false) : null;
  const end = sponsor.endsAt ? parseDateBoundary(sponsor.endsAt, true) : null;
  if (sponsor.startsAt && start === null) issues.push('startsAt is not a valid date');
  if (sponsor.endsAt && end === null) issues.push('endsAt is not a valid date');
  if (start !== null && end !== null && start > end) issues.push('startsAt is after endsAt');
  return issues;
};

/** Checks the whole inventory, including duplicate ids. */
export const sponsorIssues = (list: Sponsor[] = sponsors): string[] => {
  const issues: string[] = [];
  const ids = new Set<string>();
  list.forEach((sponsor, index) => {
    for (const issue of validateSponsor(sponsor)) {
      issues.push(`sponsors[${index}] (${sponsor.id || 'no id'}): ${issue}`);
    }
    if (sponsor.id) {
      if (ids.has(sponsor.id)) issues.push(`sponsors[${index}]: duplicate id "${sponsor.id}"`);
      ids.add(sponsor.id);
    }
  });
  return issues;
};

export const isSponsorActive = (sponsor: Sponsor, now: Date = new Date()): boolean => {
  if (validateSponsor(sponsor).length > 0) return false;
  const start = sponsor.startsAt ? parseDateBoundary(sponsor.startsAt, false) : null;
  const end = sponsor.endsAt ? parseDateBoundary(sponsor.endsAt, true) : null;
  const time = now.getTime();
  if (start !== null && time < start) return false;
  if (end !== null && time > end) return false;
  return true;
};

const validSponsorList = (list: Sponsor[]): Sponsor[] => {
  const seen = new Set<string>();
  return list.filter((sponsor) => {
    if (validateSponsor(sponsor).length > 0) return false;
    if (seen.has(sponsor.id)) return false;
    seen.add(sponsor.id);
    return true;
  });
};

export const sponsorsFor = (
  slot: SponsorSlotName,
  now: Date = new Date(),
  list: Sponsor[] = sponsors,
): Sponsor[] =>
  validSponsorList(list).filter((sponsor) => sponsor.slot === slot && isSponsorActive(sponsor, now));

/** Club label used in analytics events, so sponsor clicks can be grouped by club. */
export const sponsorClubName = (slot: SponsorSlotName): string => {
  if (slot === 'clubs') return 'Clubs';
  if (slot === 'conetworking') return 'CoNetWorKing';
  const anchor = slot.slice('club:'.length);
  const club = clubsCatalog.find((item) => item.anchorId === anchor);
  return club ? club.name.replace(/^Δ\s*/, '') : anchor;
};
