import { FAVICON_ICON_PATH, FAVICON_SPRITE_ORDER } from '@/data/faviconSprite';

/** Dominio (sin www) que identifica el icono cacheado de un socio. */
export const faviconDomainFor = (url?: string, override?: string): string | null => {
  if (override) return override.replace(/^www\./, '').toLowerCase();
  if (!url) return null;
  try {
    const { hostname, protocol } = new URL(url);
    if (!/^https?:$/.test(protocol)) return null;
    if (/(^|\.)alienflow\.space$/.test(hostname)) return null;
    return hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
};

/**
 * URL del icono local del dominio (`/favicons/icons/<dominio>.webp`).
 * Devuelve null si el dominio no está cacheado; la tarjeta pinta entonces el
 * monograma. Los iconos se cargan con `loading="lazy"` en el componente.
 */
export const faviconIconUrl = (url?: string, override?: string): string | null => {
  const domain = faviconDomainFor(url, override);
  if (!domain) return null;
  if (!(FAVICON_SPRITE_ORDER as readonly string[]).includes(domain)) return null;
  return `${FAVICON_ICON_PATH}/${domain}.webp`;
};
