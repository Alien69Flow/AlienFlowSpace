/**
 * Plattformas que la comunidad usa a diario. No son socios oficiales ni hay
 * acuerdo con ellas: se listan como referencia útil.
 */
export interface CommunityPlatform {
  name: string;
  url: string;
  logo?: string;
  /** Logo claro sobre fondo transparente: usa pastilla oscura. */
  dark?: boolean;
}

export const communityPlatforms: CommunityPlatform[] = [
  { name: 'Behance', url: 'https://www.behance.net/', logo: '/lovable-uploads/BehanceLogo.jpeg' },
  { name: 'Fiverr', url: 'https://fiverr.com/', logo: '/lovable-uploads/FiverrLogo.png', dark: true },
  { name: 'Upwork', url: 'https://upwork.com/', logo: '/lovable-uploads/UpWorkLogo.png', dark: true },
  { name: 'WeWork', url: 'https://wework.com/', logo: '/lovable-uploads/WeWorkLogo.png', dark: true },
  { name: 'Workana', url: 'https://workana.com/' },
];
