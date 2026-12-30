import type { CSSProperties } from 'react';
import {
  FAVICON_SPRITE_COLS,
  FAVICON_SPRITE_ORDER,
  FAVICON_SPRITE_PATH,
} from '@/data/faviconSprite';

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
 * Posición del icono dentro de /favicons/sprite.webp. Devuelve null si el
 * dominio no está cacheado (la tarjeta pinta entonces el monograma).
 */
export const faviconSpriteStyle = (url?: string, override?: string): CSSProperties | null => {
  const domain = faviconDomainFor(url, override);
  if (!domain) return null;
  const index = (FAVICON_SPRITE_ORDER as readonly string[]).indexOf(domain);
  if (index < 0) return null;
  const cols = FAVICON_SPRITE_COLS;
  const rows = Math.ceil(FAVICON_SPRITE_ORDER.length / cols);
  const col = index % cols;
  const row = Math.floor(index / cols);
  const x = cols > 1 ? (col / (cols - 1)) * 100 : 0;
  const y = rows > 1 ? (row / (rows - 1)) * 100 : 0;
  return {
    backgroundImage: `url(${FAVICON_SPRITE_PATH})`,
    backgroundSize: `${cols * 100}% ${rows * 100}%`,
    backgroundPosition: `${x}% ${y}%`,
    backgroundRepeat: 'no-repeat',
  };
};
