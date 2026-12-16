import React, { useState } from 'react';
import { faviconSpriteStyle } from '@/lib/favicon';

/**
 * Logo de un socio o plataforma, con respaldo en cascada.
 *
 * 1. Logo explícito (`logo`), local o remoto.
 * 2. Icono cacheado en /favicons/sprite.webp (nuestro dominio, sin peticiones
 *    a Google ni avisos a terceros).
 * 3. Monograma con las iniciales.
 *
 * La pastilla clara mantiene legibles tanto los logos oscuros como los claros.
 */

export interface PartnerLogoProps {
  name: string;
  /** Logo explícito (local o remoto). */
  logo?: string;
  /** Enlace del socio: de ahí sale el dominio del favicon cacheado. */
  url?: string;
  /** Dominio alternativo para el favicon cacheado. */
  faviconDomain?: string;
  /** Tamaño y márgenes de la pastilla. */
  className?: string;
  /** Logo claro sobre fondo transparente: usa pastilla oscura. */
  dark?: boolean;
}

const initials = (name: string): string =>
  name
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

const PartnerLogo: React.FC<PartnerLogoProps> = ({
  name,
  logo,
  url,
  faviconDomain,
  className = 'w-10 h-10',
  dark = false,
}) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const spriteStyle = faviconSpriteStyle(url, faviconDomain);

  return (
    <span
      className={`${className} flex-shrink-0 flex items-center justify-center p-1.5 overflow-hidden ${
        dark ? 'bg-neutral-900 ring-1 ring-white/15' : 'bg-white/90'
      }`}
    >
      {logo && !logoFailed ? (
        <img
          src={logo}
          alt=""
          width={96}
          height={96}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setLogoFailed(true)}
          className="max-h-full max-w-full object-contain"
        />
      ) : (
        <span className="relative flex h-full w-full max-w-[48px] max-h-[48px] items-center justify-center">
          <span aria-hidden="true" className={`text-[11px] font-nasalization tracking-widest ${dark ? 'text-white/90' : 'text-neutral-800'}`}>
            {initials(name) || '·'}
          </span>
          {spriteStyle && (
            <span
              aria-hidden="true"
              className="absolute inset-0 block"
              style={spriteStyle}
            />
          )}
        </span>
      )}
    </span>
  );
};

export default PartnerLogo;
