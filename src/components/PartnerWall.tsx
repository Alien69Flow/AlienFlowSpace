import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, FileText, Search, X } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { isAffiliateUrl, hostLabel, withAffiliate } from '@/lib/affiliate';
import { clubAnchorId, scrollToClubTitle } from '@/lib/clubAnchor';
import { faviconSpriteStyle } from '@/lib/favicon';
import { academyPartnerPath } from '@/data/academyCatalog';
import { matchesQuery } from '@/lib/clubSearch';
import { replaceFilterUrl } from '@/lib/filterParams';

/**
 * Muro de socios de la Academy y de CoNetWorKing.
 *
 * Antes cada logo vivía en un cuadrado de 36 px con `grayscale` y hover a color:
 * los logos con relleno blanco desaparecían sobre el fondo oscuro, los de 32 px
 * (favicons) se veían borrosos, y cuando una URL externa caía el hueco quedaba
 * en blanco sin decir a quién pertenecía.
 *
 * Ahora:
 * - cada logo se pinta sobre una pastilla clara, así se leen tanto los logos
 *   oscuros como los claros, y **sin filtros**: el color es del socio, no nuestro;
 * - el nombre va siempre al lado del logo, así un logo que falle nunca deja un
 *   hueco anónimo;
 * - si la imagen no carga, se pide el favicon oficial del dominio y, si ni eso
 *   existe, un monograma con las iniciales (nada de icono de imagen rota);
 * - `loading="lazy"` + `decoding="async"` para no retrasar el resto de la página;
 * - buscador y filtro por categoría: Academy tiene 186 enlaces y CoNetWorKing
 *   413, y sin filtro hay que bajar la página entera para encontrar uno.
 */

export interface PartnerItem {
  name: string;
  url?: string;
  /** Vacío si el socio no tiene logo utilizable: se pinta el monograma. */
  logo?: string;
  description?: string;
  /** Logo claro sobre fondo transparente: necesita pastilla oscura para leerse. */
  dark?: boolean;
  /** Dominio alternativo para el icono cacheado. */
  faviconDomain?: string;
}

export interface PartnerCategory {
  label: string;
  partners: PartnerItem[];
  /** Resumen de una linea que se ve con la seccion cerrada. */
  summary?: string;
}

interface PartnerWallProps {
  categories: PartnerCategory[];
  /** Página que se manda a las estadísticas de clics. */
  page?: string;
  /** Cada categoría se pliega y se abre con su propio botón (CoNetWorKing). */
  collapsible?: boolean;
}

/** Tras filtrar, la sección tarda un render en quedarse sola en el DOM. Se
 * espera a que el filtro esté pintado para medir su posición real. */
const scrollWhenCategoryReady = (id: string, attempts = 0) => {
  const sections = document.querySelectorAll('section.af-club-anchor');
  if (document.getElementById(id) && sections.length <= 1) {
    scrollToClubTitle(id);
    // Imágenes de más arriba pueden cargar tarde y mover la sección: se
    // recalcula el salto cuando el diseño ya se ha estabilizado.
    window.setTimeout(() => {
      if (
        document.getElementById(id) &&
        document.querySelectorAll('section.af-club-anchor').length <= 1
      ) {
        scrollToClubTitle(id);
      }
    }, 400);
    return;
  }
  if (attempts < 60) {
    requestAnimationFrame(() => scrollWhenCategoryReady(id, attempts + 1));
  }
}; 

const initials = (name: string): string =>
  name
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

const PartnerLogo: React.FC<{ partner: PartnerItem }> = ({ partner }) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const spriteStyle = faviconSpriteStyle(partner.url, partner.faviconDomain);

  if (partner.logo && !logoFailed) {
    return (
      <img
        src={partner.logo}
        alt=""
        referrerPolicy="no-referrer"
        width={96}
        height={48}
        loading="lazy"
        decoding="async"
        onError={() => setLogoFailed(true)}
        className="max-h-full max-w-full object-contain"
      />
    );
  }

  return (
    <span className="relative w-full h-full flex items-center justify-center bg-af-surface text-alien-gold font-nasalization text-[13px] tracking-widest">
      <span aria-hidden="true">{initials(partner.name) || '·'}</span>
      {spriteStyle && (
        <span aria-hidden="true" className="absolute inset-0 block" style={spriteStyle} />
      )}
    </span>
  );
};

const PartnerWall: React.FC<PartnerWallProps> = ({
  categories,
  page = 'academy',
  collapsible = false,
}) => {
  const [query, setQuery] = React.useState(() =>
    page === 'conetworking' ? new URLSearchParams(window.location.search).get('q') ?? '' : '',
  );
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);
  const [activeCategory, setActiveCategory] = React.useState<string | null>(null);
  const [openCategories, setOpenCategories] = React.useState<Record<string, boolean>>({});
  const categoriesRef = React.useRef(categories);
  categoriesRef.current = categories;
  const stripRef = React.useRef<HTMLDivElement | null>(null);
  const [edges, setEdges] = React.useState({ left: false, right: false });

  // Flechas del carril de categorias: se activan solo si hay contenido en
  // ese lado, para que se vea que la barra se puede mover.
  const updateEdges = React.useCallback(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const left = strip.scrollLeft > 4;
    const right = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 4;
    setEdges((current) => (current.left === left && current.right === right ? current : { left, right }));
  }, []);

  React.useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    updateEdges();
    strip.addEventListener('scroll', updateEdges, { passive: true });
    const observer = new ResizeObserver(updateEdges);
    observer.observe(strip);
    window.addEventListener('resize', updateEdges);
    return () => {
      strip.removeEventListener('scroll', updateEdges);
      observer.disconnect();
      window.removeEventListener('resize', updateEdges);
    };
  }, [updateEdges]);

  // En CoNetWorKing la búsqueda se guarda en `?q=` para compartirla y
  // conservarla al recargar o volver atrás. La categoría sigue en el hash.
  React.useEffect(() => {
    if (page !== 'conetworking') return;
    const syncQueryFromUrl = () => {
      setQuery(new URLSearchParams(window.location.search).get('q') ?? '');
    };
    window.addEventListener('popstate', syncQueryFromUrl);
    return () => window.removeEventListener('popstate', syncQueryFromUrl);
  }, [page]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (page === 'conetworking') replaceFilterUrl({ q: value });
  };

  const scrollStrip = (direction: number) => {
    stripRef.current?.scrollBy({ left: direction * 240, behavior: 'smooth' });
  };

  const revealChip = (chip: HTMLElement | null) => {
    const strip = stripRef.current;
    if (!strip || !chip) return;
    const box = strip.getBoundingClientRect();
    const rect = chip.getBoundingClientRect();
    if (rect.left < box.left + 8) {
      strip.scrollBy({ left: rect.left - box.left - 8, behavior: 'smooth' });
    } else if (rect.right > box.right - 8) {
      strip.scrollBy({ left: rect.right - box.right + 8, behavior: 'smooth' });
    }
  };

  const term = query.trim().toLowerCase();
  const total = categories.reduce((count, category) => count + category.partners.length, 0);

  const matches = (partner: PartnerItem) =>
    !term || matchesQuery(query, partner.name, partner.description);

  const searched = categories
    .map((category) => ({
      ...category,
      partners: category.partners
        .filter(matches)
        .sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .filter((category) => category.partners.length > 0);
  const searchedLabels = new Set(searched.map((category) => category.label));

  // El índice y el filtro son la misma fila: al elegir una categoría se filtra
  // el muro y se salta a su sección. En CoNetWorKing solo se pintan píldoras
  // de categorías con socios que pasan el filtro actual, para que ninguna
  // apunte a una sección oculta.
  const visible = searched.filter(
    (category) => !activeCategory || category.label === activeCategory,
  );
  const pillCategories = collapsible
    ? categories.filter(
        (category) =>
          category.partners.length > 0 &&
          (category.label === activeCategory || searchedLabels.has(category.label)),
      )
    : categories;

  const shown = visible.reduce((count, category) => count + category.partners.length, 0);

  const clearFilters = () => {
    setQuery('');
    if (page === 'conetworking') replaceFilterUrl({ q: null });
    setActiveCategory(null);
    setOpenCategories({});
    if (page === 'conetworking' && window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  // Con las secciones plegadas, el buscador abre las categorías que tienen
  // coincidencias para que el resultado se vea sin pulsar nada.
  const isOpen = (label: string) => (term ? true : Boolean(openCategories[label]));

  const toggleCategory = (label: string) => {
    setOpenCategories((current) => ({ ...current, [label]: !current[label] }));
  };

  const openCategory = (label: string) => {
    setActiveCategory(label);
    setOpenCategories((current) => ({ ...current, [label]: true }));
    const id = clubAnchorId(label);
    window.history.pushState(null, '', `#${id}`);
    requestAnimationFrame(() => scrollWhenCategoryReady(id));
  };

  const closeAllCategories = () => {
    setOpenCategories({});
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  // Llegar con #categoria filtra el muro a esa categoría y abre su sección.
  React.useEffect(() => {
    if (!collapsible) return;
    const openFromHash = () => {
      const id = window.location.hash.replace('#', '');
      if (!id) {
        setActiveCategory(null);
        return;
      }
      const match = categoriesRef.current.find((category) => clubAnchorId(category.label) === id);
      if (match && match.partners.length > 0) {
        setActiveCategory(match.label);
        setOpenCategories((current) => ({ ...current, [match.label]: true }));
        // El filtro quita las demás categorías y cambia la altura de la página:
        // se vuelve a medir el título cuando el DOM ya está filtrado.
        requestAnimationFrame(() => scrollWhenCategoryReady(id));
      }
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, [collapsible]);

  // En CoNetWorKing la barra JUMP TO ya no existe: el chip de categoría hace
  // los dos trabajos. Filtra el muro y, además, deja la categoría elegida
  // justo debajo de la cabecera.
  const jumpToCategory = (label: string) => {
    if (page !== 'conetworking') return;
    const id = clubAnchorId(label);
    window.history.pushState(null, '', `#${id}`);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => scrollToClubTitle(id)),
    );
  };

  const clearCategoryHash = () => {
    if (page !== 'conetworking') return;
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  return (
    <div>
      {/* Buscador y filtro por categoría. Sin esto hay que bajar 186 o 413
          enlaces para llegar a un socio concreto. */}
      <div className="mb-4">
        <div className="relative max-w-xl">
          <Search
            aria-hidden="true"
            className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-af-text-muted"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && query) {
                event.preventDefault();
                handleQueryChange('');
              }
            }}
            placeholder="Search partners..."
            aria-label="Search partners"
            className="w-full pl-11 pr-10 py-3 bg-af-surface/40 border border-af-border text-alien-gold placeholder:text-af-text-muted font-nasalization text-sm focus:outline-none focus:border-alien-green/50 transition-colors"
            style={{ borderRadius: 0 }}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                handleQueryChange('');
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-af-text-muted hover:text-alien-gold transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* En CoNetWorKing la fila de chips se queda pegada bajo la cabecera
          para cambiar de categoría sin volver arriba del muro. Es hija directa
          del muro para que el sticky dure todo el muro y no solo el buscador. */}
      <div
          className={`flex items-center gap-2${
            page === 'conetworking'
              ? ' af-partner-chips -mx-4 border-y border-af-border bg-alien-space-dark/95 px-4 py-2 backdrop-blur'
              : ''
          }`}
        >
          <button
            type="button"
            aria-label="Scroll categories left"
            onClick={() => scrollStrip(-1)}
            disabled={!edges.left}
            className="af-pill af-pill-outline !text-[11px] !py-1.5 !px-2.5 shrink-0 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ borderRadius: 0 }}
          >
            ‹
          </button>
          <div
            ref={stripRef}
            className="flex flex-1 min-w-0 items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
          <button
            type="button"
            onClick={(event) => {
              revealChip(event.currentTarget);
              if (collapsible) {
                setActiveCategory(null);
                closeAllCategories();
                return;
              }
              setActiveCategory(null);
              clearCategoryHash();
            }}
            aria-pressed={activeCategory === null}
            className={`af-pill !text-[11px] !py-1.5 !px-3 shrink-0 transition-all ${
              activeCategory === null ? 'af-pill-primary' : 'af-pill-outline'
            }`}
          >
            All
          </button>
          {pillCategories.map((category) => (
            <button
              key={category.label}
              type="button"
              onClick={(event) => {
                revealChip(event.currentTarget);
                if (collapsible) {
                  if (activeCategory === category.label) {
                    setActiveCategory(null);
                    clearCategoryHash();
                    return;
                  }
                  openCategory(category.label);
                  return;
                }
                const next = activeCategory === category.label ? null : category.label;
                setActiveCategory(next);
                if (next) jumpToCategory(next);
                else clearCategoryHash();
              }}
              aria-pressed={activeCategory === category.label}
              className={`af-pill !text-[11px] !py-1.5 !px-3 shrink-0 transition-all ${
                activeCategory === category.label ? 'af-pill-primary' : 'af-pill-outline'
              }`}
            >
              {category.label}
            </button>
          ))}
          </div>
          <button
            type="button"
            aria-label="Scroll categories right"
            onClick={() => scrollStrip(1)}
            disabled={!edges.right}
            className="af-pill af-pill-outline !text-[11px] !py-1.5 !px-2.5 shrink-0 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ borderRadius: 0 }}
          >
            ›
          </button>
      </div>

      <p className="mt-3 mb-8 text-[11px] text-af-text-muted tabular-nums" role="status" aria-live="polite">
        {shown} of {total} partners
        {activeCategory ? ` in ${activeCategory}` : ''}
        {term ? ` matching “${query.trim()}”` : ''}
      </p>

      {visible.length === 0 ? (
        <div className="border border-af-border-hairline bg-af-surface/20 p-8 text-center">
          <p className="text-sm text-gray-300">No partner matches these filters.</p>
          <button type="button" onClick={clearFilters} className="af-pill af-pill-outline !text-[11px] mt-4">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {visible.map((category) => (
            <section
              key={category.label}
              id={clubAnchorId(category.label)}
              className="af-club-anchor"
              aria-labelledby={`partners-${category.label}`}
            >
              <div className="border-b border-af-border-hairline pb-3 mb-4">
                <div className="flex items-center justify-between gap-4">
                  <h3
                    id={`partners-${category.label}`}
                    className="text-[11px] font-nasalization text-alien-gold tracking-[0.25em] uppercase"
                  >
                    {category.label}
                  </h3>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-af-text-muted/60 tabular-nums whitespace-nowrap">
                      {category.partners.length} socios
                    </span>
                    {collapsible && (
                      <button
                        type="button"
                        onClick={() => toggleCategory(category.label)}
                        aria-expanded={isOpen(category.label)}
                        aria-controls={`${clubAnchorId(category.label)}-partners`}
                        className="af-pill af-pill-outline !text-[11px] !py-1 !px-2.5 whitespace-nowrap"
                      >
                        {isOpen(category.label) ? 'Hide partners' : 'Show partners'}
                      </button>
                    )}
                  </div>
                </div>
                {category.summary && (
                  <p className="mt-2 text-xs text-gray-400 leading-relaxed">{category.summary}</p>
                )}
              </div>

              <div
                id={`${clubAnchorId(category.label)}-partners`}
                hidden={collapsible && !isOpen(category.label)}
              >
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                {category.partners.map((partner) => {
                  const href = withAffiliate(partner.url);
                  const affiliate = isAffiliateUrl(href);
                  const detailPath = academyPartnerPath(partner);
                  return (
                  <li key={`${category.label}-${partner.name}`} className="flex items-stretch border border-af-border-hairline bg-af-surface/20 hover:bg-af-surface/50 transition-colors duration-300">
                    <a
                      href={href}
                      target="_blank"
                      rel={affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                      onClick={() =>
                        trackEvent(affiliate ? 'affiliate_click' : 'outbound_click', {
                          partner: partner.name,
                          host: hostLabel(href),
                          page,
                          club: category.label,
                          source: 'partner',
                        })
                      }
                      title={partner.name}
                      className="group flex flex-1 min-w-0 items-center gap-3 h-16 px-3 transition-colors duration-300"
                    >
                      <span
                        className={`h-11 w-11 rounded-full flex-shrink-0 flex items-center justify-center p-1.5 transition-colors duration-300 overflow-hidden ${
                          partner.dark
                            ? 'bg-neutral-900 ring-1 ring-white/15 group-hover:bg-neutral-800'
                            : 'bg-white/90 group-hover:bg-white'
                        }`}
                      >
                        <PartnerLogo partner={partner} />
                      </span>
                      <span className="min-w-0 flex-1 leading-tight group-hover:text-alien-gold transition-colors duration-300">
                        <span className="block text-[11px] text-gray-200 group-hover:text-alien-gold line-clamp-1">
                          {partner.name}
                        </span>
                        {partner.description && (
                          <span className="block text-[10px] text-af-text-muted/70 line-clamp-1">
                            {partner.description}
                          </span>
                        )}
                      </span>
                      <ExternalLink className="w-2.5 h-2.5 text-transparent group-hover:text-alien-green transition-colors flex-shrink-0" />
                    </a>
                    {detailPath && (
                      <Link
                        to={detailPath}
                        title={`View ${partner.name} profile`}
                        aria-label={`View ${partner.name} profile`}
                        className="flex w-9 items-center justify-center border-l border-af-border-hairline text-af-text-muted hover:text-alien-gold hover:bg-af-surface/60 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </li>
                  );
                })}
              </ul>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default PartnerWall;
