/**
 * Plataformas que la comunidad usa a diario. No son socios oficiales ni hay
 * acuerdo con ellas: se listan como referencia útil.
 */
export interface CommunityPlatform {
  name: string;
  url: string;
  logo?: string;
  /** Logo claro sobre fondo transparente: usa pastilla oscura. */
  dark?: boolean;
  /** Clave de traducción de la descripción neutral. */
  descriptionKey: string;
}

export const communityPlatforms: CommunityPlatform[] = [
  { name: 'Behance', url: 'https://www.behance.net/', logo: '/lovable-uploads/BehanceLogo.jpeg', descriptionKey: 'cw.plat.behance.d' },
  { name: 'Fiverr', url: 'https://www.fiverr.com/', logo: '/lovable-uploads/FiverrLogo.png', dark: true, descriptionKey: 'cw.plat.fiverr.d' },
  { name: 'Upwork', url: 'https://www.upwork.com/', logo: '/lovable-uploads/upwork-logo.png', descriptionKey: 'cw.plat.upwork.d' },
  { name: 'Freelancer', url: 'https://www.freelancer.com/', descriptionKey: 'cw.plat.freelancer.d' },
  { name: 'Toptal', url: 'https://www.toptal.com/', descriptionKey: 'cw.plat.toptal.d' },
  { name: 'PeoplePerHour', url: 'https://www.peopleperhour.com/', descriptionKey: 'cw.plat.peopleperhour.d' },
  { name: '99designs', url: 'https://99designs.com/', descriptionKey: 'cw.plat.ninedesigns.d' },
  { name: 'Contra', url: 'https://contra.com/', descriptionKey: 'cw.plat.contra.d' },
  { name: 'WeWork', url: 'https://www.wework.com/', logo: '/lovable-uploads/WeWorkLogo.png', dark: true, descriptionKey: 'cw.plat.wework.d' },
  { name: 'Workana', url: 'https://www.workana.com/', logo: '/lovable-uploads/WorkanaLogo.png', descriptionKey: 'cw.plat.workana.d' },
];
