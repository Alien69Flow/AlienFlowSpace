/**
 * Búsqueda de socios dentro de los clubs.
 *
 * La consulta se compara sin mayúsculas ni tildes y palabra por palabra: todas
 * las palabras tienen que aparecer en el nombre o la descripción del socio (o
 * del club). Así «trading view» encuentra TradingView y «email vpn» encuentra
 * Proton.
 */
export interface SearchablePlatform {
  name: string;
  description?: string;
}

export interface SearchableClub {
  name: string;
  description: string;
  sections?: { platforms: SearchablePlatform[] }[];
}

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const tokenize = (query: string): string[] =>
  normalize(query).split(/[^a-z0-9]+/).filter(Boolean);

/** True si todas las palabras de la consulta están en alguno de los textos. */
export const matchesQuery = (query: string, ...texts: (string | undefined)[]): boolean => {
  const tokens = tokenize(query);
  if (tokens.length === 0) return true;
  const haystack = normalize(texts.filter(Boolean).join(' '));
  return tokens.every((token) => haystack.includes(token));
};

/** Un socio coincide por su nombre o por su descripción. */
export const platformMatches = (platform: SearchablePlatform, query: string): boolean =>
  matchesQuery(query, platform.name, platform.description);

/** Cuántos socios del club coinciden con la consulta. */
export const countPlatformMatches = (club: SearchableClub, query: string): number => {
  if (!query.trim() || !club.sections) return 0;
  return club.sections.reduce(
    (count, section) =>
      count + section.platforms.filter((platform) => platformMatches(platform, query)).length,
    0,
  );
};
