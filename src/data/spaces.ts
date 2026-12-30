import { academyPartnerCount, conetworkingPartnerCount } from './partners';
import { clubCount } from './clubs';

/**
 * Single source of truth for the three ecosystem spaces. Used by the desktop
 * dropdown, the mobile menu sheet and the homepage "Explore Spaces" section so
 * every surface describes each space the same way. Counts come from the real
 * lists: Academy partners, Clubs clubs and CoNetWorKing partner platforms.
 */

export interface SpaceInfo {
  id: 'academy' | 'clubs' | 'conetworking';
  title: string;
  verb: string;
  /** One-line description for nav menus. `{count}` is filled from `partners`. */
  short: string;
  /** Longer description for the homepage cards. */
  long: string;
  icon: string;
  link: string;
  partners: number;
}

export const spaces: SpaceInfo[] = [
  {
    id: 'academy',
    title: 'Academy',
    verb: 'LEARN',
    short: 'Master blockchain, DeFi and sustainability with {count} learning platforms and tools',
    long: 'Unlock cosmic knowledge through comprehensive educational resources, courses, and tutorials in blockchain, finance, and sustainability.',
    icon: '/lovable-uploads/AcademyLogo.png',
    link: '/academy',
    partners: academyPartnerCount,
  },
  {
    id: 'clubs',
    title: 'Clubs',
    verb: 'BELONG',
    short: 'Join {count} specialized communities for crypto, gaming, music and more',
    long: 'Join specialized communities focused on specific interests, technologies, and missions within the AlienFlowSpace ecosystem.',
    icon: '/lovable-uploads/ClubLogo.png',
    link: '/clubs',
    partners: clubCount,
  },
  {
    id: 'conetworking',
    title: 'CoNetWorKing',
    verb: 'COLLABORATE',
    short: 'Connect with {count} partners, people and projects to build together',
    long: 'Connect with like-minded individuals, projects, and initiatives across the multiverse to expand your network and opportunities.',
    icon: '/lovable-uploads/CoNetWorKingLogo.png',
    link: '/conetworking',
    partners: conetworkingPartnerCount,
  },
];

export const spacesByAlpha = [...spaces].sort((a, b) => a.title.localeCompare(b.title));

/** Localized menu description with the live count from the list. */
export const spaceDescription = (
  space: SpaceInfo,
  t: (key: string) => string,
): string => {
  const key = `space.${space.id}.short`;
  const translated = t(key);
  const template = translated && translated !== key ? translated : space.short;
  return template.replace('{count}', String(space.partners));
};
