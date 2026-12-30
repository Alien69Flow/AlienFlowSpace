/**
 * Inventario y tarifas de los huecos patrocinados que ya existen en el código.
 *
 * La lista de huecos sale de `sponsorSlots` (src/data/sponsors.ts): los dos
 * huecos de página (`clubs`, `conetworking`) y un hueco por club
 * (`club:<ancla>`). No se inventan ubicaciones nuevas.
 *
 * Las tarifas son tarifas de lanzamiento en EUR por mes, sin IVA. Viven solo
 * aquí para que la página `/sponsors` y el documento `docs/SPONSORSHIP.md`
 * puedan cambiarse en un único sitio.
 */

import { clubsCatalog } from './clubs';
import { sponsorsFor, sponsorSlots, type SponsorSlotName } from './sponsors';

export type SponsorPlanId = 'club' | 'clubs' | 'conetworking';

export interface SponsorPlan {
  id: SponsorPlanId;
  name: string;
  priceEur: number;
  period: 'month';
  summary: string;
}

export const SPONSOR_PLANS: Record<SponsorPlanId, SponsorPlan> = {
  club: {
    id: 'club',
    name: 'Club slot',
    priceEur: 49,
    period: 'month',
    summary:
      'One sponsor card inside a club card on the Clubs page. Each of the 22 clubs has its own slot.',
  },
  clubs: {
    id: 'clubs',
    name: 'Clubs page slot',
    priceEur: 149,
    period: 'month',
    summary: 'One sponsor card at the bottom of the Clubs page, after the club grid.',
  },
  conetworking: {
    id: 'conetworking',
    name: 'CoNetWorKing page slot',
    priceEur: 99,
    period: 'month',
    summary: 'One sponsor card at the bottom of CoNetWorKing, after the content.',
  },
};

export const formatSponsorPrice = (plan: SponsorPlan): string => `€${plan.priceEur}`;

export type SponsorInventoryType = 'page' | 'club';

export interface SponsorInventoryItem {
  slot: SponsorSlotName;
  type: SponsorInventoryType;
  plan: SponsorPlanId;
  label: string;
  /** Public page path with the anchor where the card is painted. */
  path: string;
  /** Exact placement in the page flow. */
  placement: string;
  category: string;
  clubId?: string;
  /** Active sponsors in the code today; more than one rotates per visit. */
  activeSponsors: number;
}

export const sponsorEmail = 'contact@alienflow.space';

export const sponsorInquiryMailto = (slot?: SponsorSlotName): string => {
  const subject = slot
    ? `Sponsorship inquiry - ${slot} - AlienFlowSpace`
    : 'Sponsorship inquiry - AlienFlowSpace';
  const lines = [
    'Hello AlienFlowSpace team,',
    '',
    slot ? `I am interested in the sponsor slot: ${slot}` : 'I am interested in a sponsor slot.',
    '',
    'Campaign start:',
    'Campaign end:',
    'Sponsor name:',
    'One-line text:',
    'HTTPS URL:',
    'CTA text:',
    'Optional badge:',
    '',
    'Thanks.',
  ];
  return `mailto:${sponsorEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
};

export const buildSponsorInventory = (now: Date = new Date()): SponsorInventoryItem[] =>
  sponsorSlots.map((slot) => {
    if (slot === 'clubs') {
      return {
        slot,
        type: 'page',
        plan: 'clubs',
        label: 'Clubs',
        path: '/clubs',
        placement: 'Bottom of /clubs, after the club grid',
        category: 'Page',
        activeSponsors: sponsorsFor(slot, now).length,
      };
    }

    if (slot === 'conetworking') {
      return {
        slot,
        type: 'page',
        plan: 'conetworking',
        label: 'CoNetWorKing',
        path: '/conetworking',
        placement: 'Bottom of /conetworking, after the content',
        category: 'Page',
        activeSponsors: sponsorsFor(slot, now).length,
      };
    }

    const anchor = slot.slice('club:'.length);
    const club = clubsCatalog.find((item) => item.anchorId === anchor);
    return {
      slot,
      type: 'club',
      plan: 'club',
      label: club ? club.name.replace(/^Δ\s*/, '') : anchor,
      path: `/clubs#${anchor}`,
      placement: 'Inside this club card on /clubs, between the header and the platform list',
      category: club?.category ?? 'Club',
      clubId: anchor,
      activeSponsors: sponsorsFor(slot, now).length,
    };
  });

export const sponsorInventory: SponsorInventoryItem[] = buildSponsorInventory();
export const sponsorSlotCount = sponsorInventory.length;
export const clubSponsorSlotCount = sponsorInventory.filter((item) => item.type === 'club').length;
export const pageSponsorSlotCount = sponsorInventory.filter((item) => item.type === 'page').length;
