/**
 * Búsqueda de socios dentro de los clubs y del muro.
 *
 * La consulta se compara sin mayúsculas, sin tildes, sin signos y sin
 * espacios: todas las palabras tienen que aparecer en el nombre, la
 * descripción o el dominio del socio (o del club). Así «trading view»,
 * «TRADÍNG-VIEW!!» o «tradingview.com» encuentran TradingView, y «email vpn»
 * encuentra Proton.
 */
export interface SearchablePlatform {
  name: string;
  description?: string;
  url?: string;
  /** Dominio del enlace, sin protocolo ni `www.`; se deriva de `url`. */
  domain?: string;
  /** Dominio alternativo para el favicon cacheado. */
  faviconDomain?: string;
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

const tokenize = (query: string): string[] => {
  const tokens = normalize(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  // Pegar una URL completa no debe fallar por el protocolo o el «www.».
  const meaningful = tokens.filter((token) => token !== 'http' && token !== 'https' && token !== 'www');
  return meaningful.length > 0 ? meaningful : tokens;
};

/** True si todas las palabras de la consulta están en alguno de los textos. */
export const matchesQuery = (query: string, ...texts: (string | undefined)[]): boolean => {
  const tokens = tokenize(query);
  if (tokens.length === 0) return true;
  const spaced = normalize(texts.filter(Boolean).join(' ')).replace(/[^\p{L}\p{N}]+/gu, ' ');
  // También se compara sin separadores para que «tradingview» encuentre
  // «Trading View» y «cryptocom» encuentre «Crypto.com».
  const compact = spaced.replace(/ /g, '');
  return tokens.every((token) => spaced.includes(token) || compact.includes(token));
};

/** Un socio coincide por su nombre, descripción o dominio (URL incluida). */
export const platformMatches = (platform: SearchablePlatform, query: string): boolean =>
  matchesQuery(
    query,
    platform.name,
    platform.description,
    platform.domain,
    platform.url,
    platform.faviconDomain,
  );

/** Nombres de los socios del club que coinciden con la consulta. */
export const matchingPlatformNames = (club: SearchableClub, query: string): string[] => {
  if (!query.trim() || !club.sections) return [];
  return club.sections.flatMap((section) =>
    section.platforms
      .filter((platform) => platformMatches(platform, query))
      .map((platform) => platform.name),
  );
};

/** Cuántos socios del club coinciden con la consulta. */
export const countPlatformMatches = (club: SearchableClub, query: string): number =>
  matchingPlatformNames(club, query).length;
