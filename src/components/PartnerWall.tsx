import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ExternalLink, FileText, Search, Sparkles, X } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { isAffiliateUrl, hostLabel, withAffiliate } from '@/lib/affiliate';
import { clubAnchorId, scrollToClubTitle } from '@/lib/clubAnchor';
import { faviconIconUrl } from '@/lib/favicon';
import LinkStatusBadge from '@/components/LinkStatusBadge';
import ReportBrokenLink from '@/components/ReportBrokenLink';
import { partnerProfilePath } from '@/data/clubPartnerCatalog';
import { platformMatches } from '@/lib/clubSearch';
import { buildFilterSearch, replaceFilterUrl } from '@/lib/filterParams';
import { useLanguage } from '@/i18n/LanguageContext';
import { translatePartnerDescription } from '@/i18n/partnerDescriptions';
import { partnerCategoryLabel, partnerCategorySlug } from '@/i18n/content';

/**
 * Muro de socios de la Academy y de CoNetWorKing.
 *
 * Antes cada logo vivía en un cuadrado de 36 px con `grayscale` y hover a color:
 * los logos con relleno blanco desaparecían sobre el fondo oscuro, los de 32 px
 * (favicons) se veían borrosos, y cuando una URL externa caía el hueco quedaba
 * en blanco sin decir a quién pertenecía.
 *
 * Ahora:
 * - cada logo se pinta sobre una pastilla blanca sólida (o oscura si el logo es
 *   claro), y **sin filtros**: el color es del socio, no nuestro;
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
  /** Dominio del enlace, sin protocolo ni `www.`. */
  domain?: string;
  /** Dominio alternativo para el icono cacheado. */
  faviconDomain?: string;
  /** Punto de entrada recomendado: se muestra primero como «Empieza aquí». */
  starter?: boolean;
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

/** Espera a que la primera categoría con resultados esté pintada (puede
 * haber varias secciones visibles) y salta a su título bajo la barra fija. */
const scrollWhenFirstResultReady = (id: string, attempts = 0) => {
  if (scrollToClubTitle(id)) return;
  if (attempts < 30) {
    requestAnimationFrame(() => scrollWhenFirstResultReady(id, attempts + 1));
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

/** Los puntos de entrada recomendados van primero; el resto, por nombre. */
const orderPartners = (partners: PartnerItem[]): PartnerItem[] => [
  ...partners.filter((partner) => partner.starter),
  ...partners.filter((partner) => !partner.starter).sort((a, b) => a.name.localeCompare(b.name)),
];

/** Categoría válida guardada en `?category=` (si existe). */
const categoryFromSearch = (categories: PartnerCategory[]): string | null => {
  const raw = new URLSearchParams(window.location.search).get('category');
  return raw && categories.some((category) => category.label === raw) ? raw : null;
};

const PartnerLogo: React.FC<{ partner: PartnerItem }> = ({ partner }) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  const iconUrl = faviconIconUrl(partner.url, partner.faviconDomain);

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
    <span className={`relative w-full h-full flex items-center justify-center font-nasalization text-[13px] tracking-widest ${partner.dark ? 'text-white/90' : 'text-neutral-800'}`}>
      <span aria-hidden="true">{initials(partner.name) || '·'}</span>
      {iconUrl && !iconFailed && (
        <img
          src={iconUrl}
          alt=""
          aria-hidden="true"
          width={32}
          height={32}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setIconFailed(true)}
          className="absolute inset-0 block h-full w-full object-contain p-1"
        />
      )}
    </span>
  );
};

const PartnerWall: React.FC<PartnerWallProps> = ({
  categories,
  page = 'academy',
  collapsible = false,
}) => {
  const { t, lang } = useLanguage();
  const [query, setQuery] = React.useState(
    () => new URLSearchParams(window.location.search).get('q') ?? '',
  );
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);
  const [activeCategory, setActiveCategory] = React.useState<string | null>(() =>
    categoryFromSearch(categories),
  );
  // En CoNetWorKing solo hay una sección abierta a la vez (acordeón).
  const [openCategoryLabel, setOpenCategoryLabel] = React.useState<string | null>(() =>
    collapsible ? categoryFromSearch(categories) : null,
  );
  const activeCategoryRef = React.useRef<string | null>(null);
  activeCategoryRef.current = activeCategory;
  const compactSearchRef = React.useRef<HTMLInputElement | null>(null);
  const indexRef = React.useRef<HTMLDivElement | null>(null);
  const categoriesRef = React.useRef(categories);
  categoriesRef.current = categories;
  const stripRef = React.useRef<HTMLDivElement | null>(null);
  const [edges, setEdges] = React.useState({ left: false, right: false });

  const scrollToIndexTop = React.useCallback(() => {
    const anchor = indexRef.current;
    if (!anchor) return;
    const header = document.querySelector('header');
    const reserved = header ? header.getBoundingClientRect().height : 0;
    const top = anchor.getBoundingClientRect().top + window.scrollY - reserved - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as ScrollBehavior });
  }, []);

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

  const handleQueryChange = (value: string) => {
    setQuery(value);
    replaceFilterUrl({ q: value });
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

  // Flechas, Inicio y Fin mueven el foco entre los chips de categoría
  // (solo en CoNetWorKing, donde la fila es plegable).
  const handleChipKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!collapsible) return;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    const strip = stripRef.current;
    if (!strip) return;
    const chips = Array.from(strip.querySelectorAll<HTMLButtonElement>('button'));
    const index = chips.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = Math.min(chips.length - 1, index + 1);
    else if (event.key === 'ArrowLeft') nextIndex = Math.max(0, index - 1);
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = chips.length - 1;
    const next = chips[nextIndex];
    if (!next || next === chips[index]) return;
    next.focus();
    revealChip(next);
  };

  const term = query.trim().toLowerCase();
  const total = categories.reduce((count, category) => count + category.partners.length, 0);

  const matches = (partner: PartnerItem) => !term || platformMatches(partner, query);

  const searched = categories
    .map((category) => ({
      ...category,
      partners: orderPartners(category.partners.filter(matches)),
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
    setActiveCategory(null);
    setOpenCategoryLabel(null);
    const search = buildFilterSearch(window.location.search, { q: null, category: null });
    if (page === 'conetworking' && window.location.hash) {
      window.history.pushState(null, '', `${window.location.pathname}${search}`);
    } else {
      replaceFilterUrl({ q: null, category: null });
    }
  };

  /** Quita la categoría de la URL; en CoNetWorKing también limpia su hash. */
  const clearCategoryUrl = () => {
    const search = buildFilterSearch(window.location.search, { category: null });
    if (page === 'conetworking' && window.location.hash) {
      window.history.pushState(null, '', `${window.location.pathname}${search}`);
    } else {
      replaceFilterUrl({ category: null });
    }
  };

  // Solo una sección abierta a la vez. Con texto en el buscador se abre la
  // primera categoría con resultados, pero Hide partners puede cerrarla
  // aunque la búsqueda siga activa.
  const isOpen = (label: string) => collapsible && openCategoryLabel === label;

  const toggleCategory = (label: string) => {
    setOpenCategoryLabel((current) => (current === label ? null : label));
  };

  const openCategory = (label: string) => {
    setActiveCategory(label);
    setOpenCategoryLabel(label);
    const id = clubAnchorId(label);
    const search = buildFilterSearch(window.location.search, { category: label });
    window.history.pushState(null, '', `${window.location.pathname}${search}#${id}`);
    requestAnimationFrame(() => scrollWhenCategoryReady(id));
  };

  // Al cambiar la consulta se abre la primera categoría con socios que
  // coincidan (respetando la categoría activa). Al vaciar la búsqueda se
  // vuelve al índice con todo cerrado. Si la búsqueda se hace desde la barra
  // compacta, se sube al primer resultado para que la página encogida no deje
  // la vista por debajo del muro.
  React.useEffect(() => {
    if (!collapsible) return;
    const anchor = indexRef.current;
    const scrolledIntoWall = anchor ? anchor.getBoundingClientRect().top < 0 : false;
    const active = activeCategoryRef.current;
    if (!query.trim()) {
      setOpenCategoryLabel(active ?? null);
      if (scrolledIntoWall) scrollToIndexTop();
      return;
    }
    const firstMatch = categoriesRef.current.find(
      (category) =>
        (!active || category.label === active) &&
        category.partners.some((partner) => platformMatches(partner, query)),
    );
    setOpenCategoryLabel(firstMatch ? firstMatch.label : null);
    if (scrolledIntoWall) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (firstMatch) scrollWhenFirstResultReady(clubAnchorId(firstMatch.label));
          else scrollToIndexTop();
        });
      });
    }
  }, [query, collapsible, scrollToIndexTop]);

  // Los filtros (`q` y `category`) viven en la URL en Academy y CoNetWorKing.
  // Se leen al cargar y al usar Atrás/Adelante; los enlaces antiguos con
  // #categoria siguen funcionando y completan la URL con `?category=`.
  React.useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const nextQuery = params.get('q') ?? '';
      const rawCategory = params.get('category');
      const hashId = window.location.hash.replace(/^#/, '');
      const hashCategory =
        collapsible && hashId
          ? categoriesRef.current.find((category) => clubAnchorId(category.label) === hashId)
          : undefined;
      const validRawCategory =
        rawCategory && categoriesRef.current.some((category) => category.label === rawCategory)
          ? rawCategory
          : null;
      const nextCategory = validRawCategory ?? hashCategory?.label ?? null;

      if (rawCategory && !validRawCategory) {
        replaceFilterUrl({ category: nextCategory });
      } else if (!validRawCategory && hashCategory) {
        replaceFilterUrl({ category: hashCategory.label });
      }

      setQuery(nextQuery);
      setActiveCategory(nextCategory);
      if (collapsible) {
        const trimmedQuery = nextQuery.trim();
        let openLabel: string | null = null;
        if (nextCategory) {
          const matchesCategory =
            !trimmedQuery ||
            categoriesRef.current.some(
              (category) =>
                category.label === nextCategory &&
                category.partners.some((partner) => platformMatches(partner, nextQuery)),
            );
          openLabel = matchesCategory ? nextCategory : null;
        } else if (trimmedQuery) {
          openLabel =
            categoriesRef.current.find((category) =>
              category.partners.some((partner) => platformMatches(partner, nextQuery)),
            )?.label ?? null;
        }
        setOpenCategoryLabel(openLabel);
      }
      if (collapsible && hashCategory) {
        requestAnimationFrame(() => scrollWhenCategoryReady(hashId));
      }
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, [collapsible]);

  // Vuelve al índice del muro: quita el filtro de categoría, cierra la sección
  // abierta y lleva la vista a la cabecera del muro, bajo la cabecera fija.
  const backToIndex = () => {
    setActiveCategory(null);
    setOpenCategoryLabel(null);
    clearCategoryUrl();
    scrollToIndexTop();
  };

  const showToolbar = collapsible && openCategoryLabel !== null;
  const statusKey =
    activeCategory && term
      ? 'pw.statusInMatch'
      : activeCategory
        ? 'pw.statusIn'
        : term
          ? 'pw.statusMatch'
          : 'pw.status';
  const statusText = t(statusKey)
    .replace('{shown}', String(shown))
    .replace('{total}', String(total))
    .replace('{category}', activeCategory ? partnerCategoryLabel(t, activeCategory) : '')
    .replace('{query}', query.trim());
  /** Socios visibles de una categoría (los que coinciden si hay búsqueda). */
  const shownInCategory = (label: string) =>
    searched.find((category) => category.label === label)?.partners.length ?? 0;

  const renderPartnerCard = (partner: PartnerItem, categoryLabel: string) => {
    const href = withAffiliate(partner.url);
    const affiliate = isAffiliateUrl(href);
    const detailPath = partnerProfilePath(partner);
    return (
      <li key={`${categoryLabel}-${partner.name}`} className="flex items-stretch border border-af-border-hairline bg-af-surface/20 hover:bg-af-surface/50 transition-colors duration-300">
        <a
          href={href}
          target="_blank"
          rel={affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
          onClick={() =>
            trackEvent(affiliate ? 'affiliate_click' : 'outbound_click', {
              partner: partner.name,
              host: hostLabel(href),
              page,
              club: categoryLabel,
              source: 'partner',
            })
          }
          title={partner.name}
          className="group flex flex-1 min-w-0 items-center gap-3 min-h-[4rem] py-2 px-3 transition-colors duration-300"
        >
          <span
            className={`h-11 w-11 rounded-full flex-shrink-0 flex items-center justify-center p-1.5 transition-colors duration-300 overflow-hidden ${
              partner.dark
                ? 'bg-neutral-900 ring-1 ring-white/15 group-hover:bg-neutral-800'
                : 'bg-white'
            }`}
          >
            <PartnerLogo partner={partner} />
          </span>
          <span className="min-w-0 flex-1 leading-tight group-hover:text-alien-gold transition-colors duration-300">
            <span className="block text-[11px] text-gray-200 group-hover:text-alien-gold line-clamp-1">
              {partner.name}
            </span>
            {partner.description && (
              <span className="block text-[10px] text-af-text-muted line-clamp-2">
                {translatePartnerDescription(partner.description, lang)}
              </span>
            )}
            <LinkStatusBadge url={partner.url} className="mt-1" />
          </span>
          <ExternalLink className="w-2.5 h-2.5 text-af-text-muted group-hover:text-alien-green transition-colors flex-shrink-0" />
        </a>
        {detailPath && (
          <Link
            to={detailPath}
            title={t('pw.viewProfile').replace('{name}', partner.name)}
            aria-label={t('pw.viewProfile').replace('{name}', partner.name)}
            className="flex w-11 min-w-[44px] items-center justify-center border-l border-af-border-hairline text-af-text-muted hover:text-alien-gold hover:bg-af-surface/60 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
        <ReportBrokenLink partnerName={partner.name} partnerUrl={partner.url} compact />
      </li>
    );
  };

  return (
    <div ref={indexRef}>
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
            placeholder={t('pw.searchPlaceholder')}
            aria-label={t('pw.searchAria')}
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
              aria-label={t('pw.clearSearch')}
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
        className={
          page === 'conetworking'
            ? 'af-partner-chips -mx-4 border-y border-af-border bg-alien-space-dark/95 px-4 py-2 backdrop-blur'
            : ''
        }
      >
        {/* Barra compacta fija mientras haya una sección abierta. */}
        {showToolbar && (
          <div className="af-partner-toolbar mb-2 flex items-center gap-2 border-b border-af-border-hairline pb-2">
            <div className="relative min-w-0 flex-1">
              <Search
                aria-hidden="true"
                className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-af-text-muted"
              />
              <input
                ref={compactSearchRef}
                type="search"
                value={query}
                onChange={(event) => handleQueryChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && query) {
                    event.preventDefault();
                    handleQueryChange('');
                  }
                }}
                placeholder={t('pw.searchPlaceholder')}
                aria-label={t('pw.toolbarSearchAria')}
                className="w-full h-8 pl-8 pr-8 bg-af-surface/40 border border-af-border text-alien-gold placeholder:text-af-text-muted font-nasalization text-[11px] focus:outline-none focus:border-alien-green/50 transition-colors"
                style={{ borderRadius: 0 }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    handleQueryChange('');
                    compactSearchRef.current?.focus();
                  }}
                  aria-label={t('pw.clearToolbarSearch')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-af-text-muted hover:text-alien-gold transition-colors"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <span
              className="shrink-0 whitespace-nowrap text-[10px] text-af-text-muted tabular-nums"
              title={statusText}
            >
              {t('pw.shortCount').replace('{shown}', String(shown)).replace('{total}', String(total))}
            </span>
            <button
              type="button"
              onClick={backToIndex}
              className="af-pill af-pill-outline inline-flex shrink-0 items-center gap-1 whitespace-nowrap !text-[10px] !py-1.5 !px-2.5"
            >
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
              {t('pw.backToIndex')}
            </button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={t('pw.scrollLeft')}
            onClick={() => scrollStrip(-1)}
            disabled={!edges.left}
            className="af-pill af-pill-outline !text-[11px] !py-1.5 !px-2.5 shrink-0 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ borderRadius: 0 }}
          >
            ‹
          </button>
          <div
            ref={stripRef}
            onKeyDown={handleChipKeyDown}
            className="flex flex-1 min-w-0 items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
          <button
            type="button"
            onClick={(event) => {
              revealChip(event.currentTarget);
              if (collapsible) setOpenCategoryLabel(null);
              setActiveCategory(null);
              clearCategoryUrl();
            }}
            aria-pressed={activeCategory === null}
            className={`af-pill !text-[11px] !py-1.5 !px-3 shrink-0 transition-all ${
              activeCategory === null ? 'af-pill-primary' : 'af-pill-outline'
            }`}
          >
            {t('pw.all')}
            <span className="ml-1 text-[10px] opacity-70 tabular-nums">{term ? shown : total}</span>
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
                    clearCategoryUrl();
                    return;
                  }
                  openCategory(category.label);
                  return;
                }
                const next = activeCategory === category.label ? null : category.label;
                setActiveCategory(next);
                replaceFilterUrl({ category: next });
              }}
              aria-pressed={activeCategory === category.label}
              className={`af-pill !text-[11px] !py-1.5 !px-3 shrink-0 transition-all ${
                activeCategory === category.label ? 'af-pill-primary' : 'af-pill-outline'
              }`}
            >
              {partnerCategoryLabel(t, category.label)}
              <span className="ml-1 text-[10px] opacity-70 tabular-nums">
                {shownInCategory(category.label)}
              </span>
            </button>
          ))}
          </div>
          <button
            type="button"
            aria-label={t('pw.scrollRight')}
            onClick={() => scrollStrip(1)}
            disabled={!edges.right}
            className="af-pill af-pill-outline !text-[11px] !py-1.5 !px-2.5 shrink-0 disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ borderRadius: 0 }}
          >
            ›
          </button>
        </div>
      </div>

      <p className="mt-3 mb-8 text-[11px] text-af-text-muted tabular-nums" role="status" aria-live="polite">
        {statusText}
      </p>

      {visible.length === 0 ? (
        <div className="border border-af-border-hairline bg-af-surface/20 p-8 text-center">
          <p className="text-sm text-gray-300">{t('pw.noMatches')}</p>
          <button type="button" onClick={clearFilters} className="af-pill af-pill-outline !text-[11px] mt-4">
            {t('pw.clearFilters')}
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {visible.map((category) => {
            const categoryTotal =
              categories.find((item) => item.label === category.label)?.partners.length ??
              category.partners.length;
            const categoryCount =
              term && category.partners.length !== categoryTotal
                ? t('pw.catCountOf')
                    .replace('{shown}', String(category.partners.length))
                    .replace('{total}', String(categoryTotal))
                : t(category.partners.length === 1 ? 'pw.catCountOne' : 'pw.catCountMany').replace(
                    '{n}',
                    String(category.partners.length),
                  );
            const categorySlug = partnerCategorySlug(category.label);
            const categorySummary = categorySlug ? t(`cat.${categorySlug}.s`) : category.summary;
            return (
            <section
              key={category.label}
              id={clubAnchorId(category.label)}
              className="af-club-anchor"
              aria-labelledby={`partners-${category.label}`}
            >
              <div className="border-b border-af-border-hairline pb-3 mb-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <h3
                    id={`partners-${category.label}`}
                    className="text-[11px] font-nasalization text-alien-gold tracking-[0.25em] uppercase"
                  >
                    {partnerCategoryLabel(t, category.label)}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[10px] text-af-text-muted/60 tabular-nums whitespace-nowrap">
                      {categoryCount}
                    </span>
                    {collapsible && (
                      <button
                        type="button"
                        onClick={() => toggleCategory(category.label)}
                        aria-expanded={isOpen(category.label)}
                        aria-controls={`${clubAnchorId(category.label)}-partners`}
                        className="af-pill af-pill-outline !text-[11px] !py-1 !px-2.5 whitespace-nowrap"
                      >
                        {isOpen(category.label) ? t('pw.hidePartners') : t('pw.showPartners')}
                      </button>
                    )}
                  </div>
                </div>
                {categorySummary && (
                  <p className="mt-2 text-xs text-gray-400 leading-relaxed">{categorySummary}</p>
                )}
              </div>

              <div
                id={`${clubAnchorId(category.label)}-partners`}
                hidden={collapsible && !isOpen(category.label)}
              >
                {(() => {
                  const starters = category.partners.filter((partner) => partner.starter);
                  const rest = category.partners.filter((partner) => !partner.starter);
                  const gridClass = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2';
                  return (
                    <div className="space-y-5">
                      {starters.length > 0 && (
                        <div>
                          <div className="mb-2 flex items-center gap-1.5 text-[10px] font-nasalization uppercase tracking-[0.2em] text-alien-green">
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            {t('start.here')}
                          </div>
                          <ul className={gridClass}>
                            {starters.map((partner) => renderPartnerCard(partner, category.label))}
                          </ul>
                        </div>
                      )}
                      {rest.length > 0 && (
                        <ul className={gridClass}>
                          {rest.map((partner) => renderPartnerCard(partner, category.label))}
                        </ul>
                      )}
                    </div>
                  );
                })()}
              </div>
            </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PartnerWall;
