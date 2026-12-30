import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import FeaturedClubCard, { CLUB_JOIN_URL } from '@/components/FeaturedClubCard';
import { clubDescription, clubsCatalog } from '@/data/clubs';
import { trackEvent } from '@/lib/analytics';
import { Users, Rocket, Zap, Shield, DollarSign, Leaf, Gamepad2, Music, Heart, Eye, Dna, Database, FlaskConical, Search, TrendingUp, GraduationCap, Landmark, ChevronsDown, ChevronsUp, X } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import AlienButton from '@/components/alien/AlienButton';
import OwnEcosystemSection from '@/components/OwnEcosystemSection';
import ClubIndex from '@/components/ClubIndex';
import { clubAnchorId, jumpToClubFromHash } from '@/lib/clubAnchor';
import { countPlatformMatches, matchesQuery } from '@/lib/clubSearch';
import { buildFilterSearch, replaceFilterUrl, type FilterChanges } from '@/lib/filterParams';
import { allVisibleClubsOpen, isClubOpen, toggleAllVisibleClubs } from '@/lib/clubExpansion';
import { useLanguage } from '@/i18n/LanguageContext';
import { clubCategoryLabel } from '@/i18n/content';
import { formatNumber } from '@/lib/format';

type ClubSection = {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  platforms: Array<{
    name: string;
    url?: string;
    description?: string;
    logo?: string;
    faviconDomain?: string;
    dark?: boolean;
    domain?: string;
  }>;
};

type ClubProps = {
  name: string;
  description: string;
  /** Miembros del club (dato editable; se muestra solo si existe). */
  members?: number;
  originalDescription?: string;
  icon: React.ReactNode;
  category: string;
  categoryColor: string;
  bgColor: string;
  sections?: ClubSection[];
};

const ClubCard = ({ club, index }: { club: ClubProps; index: number }) => {
  const { t, lang } = useLanguage();
  const categoryLabel = clubCategoryLabel(t, club.category);
  return (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.4, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    className="border border-af-border bg-af-surface/20 hover:bg-af-surface/40 transition-colors p-6"
  >
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 border border-af-border">{club.icon}</div>
      <AlienTag color="muted">{categoryLabel}</AlienTag>
    </div>
    <h3 className="text-xl font-bold text-alien-gold mb-3 font-nasalization">
      <Link to={`/clubs/${clubAnchorId(club.name)}`} className="hover:text-alien-green transition-colors">{club.name}</Link>
    </h3>
    <p className="text-gray-300 mb-4 text-sm leading-relaxed">{club.description}</p>
    <Link to={`/clubs/${clubAnchorId(club.name)}`} className="af-pill af-pill-outline inline-flex items-center gap-1.5 !text-xs mb-4">
      {t('cd.viewClub')}
    </Link>
    <div className="flex justify-between items-center gap-3">
      {typeof club.members === 'number' && (
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-alien-green" aria-hidden="true" />
          <span className="text-sm text-alien-green font-nasalization">
            {formatNumber(club.members, lang)} {t('fc.members')}
          </span>
        </div>
      )}
      <AlienButton
        variant="outline"
        className="!text-xs ml-auto"
        href={CLUB_JOIN_URL}
        onClick={() => trackEvent('outbound_click', { partner: 'AlienFlow Community', host: 't.me', page: 'clubs', club: club.name, source: 'community' })}
      >
        {t('fc.join')}
      </AlienButton>
    </div>
  </motion.div>
  );
};

/** Iconos de cada club y de sus secciones; los datos viven en src/data/clubs.ts. */
const CLUB_ICONS: Record<string, React.ReactNode> = {
  'Δ Academy': <GraduationCap className="h-6 w-6 text-alien-gold" />,
  'Δ AIFlow': <Zap className="h-6 w-6 text-alien-gold" />,
  'Δ AdsFlow': <TrendingUp className="h-6 w-6 text-alien-gold" />,
  'Δ ArtFlow': <Music className="h-6 w-6 text-alien-gold" />,
  'Δ CashFlow': <DollarSign className="h-6 w-6 text-alien-gold" />,
  'Δ EcoFlow': <Leaf className="h-6 w-6 text-alien-gold" />,
  'Δ GameFlow': <Gamepad2 className="h-6 w-6 text-alien-gold" />,
  'Δ WeedFlow': <Leaf className="h-6 w-6 text-alien-gold" />,
  'Δ XFlow (+NSFW)': <Eye className="h-6 w-6 text-alien-gold" />,
  'Δ BioFlow': <Dna className="h-6 w-6 text-alien-gold" />,
  'Δ CodeFlow': <Rocket className="h-6 w-6 text-alien-gold" />,
  'Δ DataFlow': <Database className="h-6 w-6 text-alien-gold" />,
  'Δ DeSciFlow': <FlaskConical className="h-6 w-6 text-alien-gold" />,
  'Δ EnergyFlow': <Zap className="h-6 w-6 text-alien-gold" />,
  'Δ SocialFlow': <Users className="h-6 w-6 text-alien-gold" />,
  'Δ HealthFlow': <Heart className="h-6 w-6 text-alien-gold" />,
  'Δ MetaFlow': <Eye className="h-6 w-6 text-alien-gold" />,
  'Δ SpaceFlow': <Rocket className="h-6 w-6 text-alien-gold" />,
  'Δ QuantumFlow': <Zap className="h-6 w-6 text-alien-gold" />,
  'Δ ReFlow': <Leaf className="h-6 w-6 text-alien-gold" />,
  'Δ RWA Flow': <Landmark className="h-6 w-6 text-alien-gold" />,
  'Δ PrivacyFlow': <Shield className="h-6 w-6 text-alien-gold" />,
};

const CLUB_SECTION_ICONS: Record<string, React.ReactNode[]> = {
  'Δ Academy': [<GraduationCap className="h-4 w-4" />],
  'Δ AIFlow': [<Zap className="h-4 w-4" />],
  'Δ AdsFlow': [<TrendingUp className="h-4 w-4" />],
  'Δ ArtFlow': [<Music className="h-4 w-4" />],
  'Δ CashFlow': [
    <DollarSign className="h-4 w-4" />,
    <Shield className="h-4 w-4" />,
    <Zap className="h-4 w-4" />,
    <Database className="h-4 w-4" />,
  ],
  'Δ EcoFlow': [
    <Shield className="h-4 w-4" />,
    <Leaf className="h-4 w-4" />,
    <Zap className="h-4 w-4" />,
  ],
  'Δ GameFlow': [<Gamepad2 className="h-4 w-4" />, <Zap className="h-4 w-4" />],
  'Δ WeedFlow': [<Leaf className="h-4 w-4" />],
  'Δ XFlow (+NSFW)': [<Eye className="h-4 w-4" />],
  'Δ BioFlow': [<Dna className="h-4 w-4" />],
  'Δ CodeFlow': [<Rocket className="h-4 w-4" />],
  'Δ DataFlow': [<Database className="h-4 w-4" />],
  'Δ DeSciFlow': [<FlaskConical className="h-4 w-4" />],
  'Δ EnergyFlow': [<Zap className="h-4 w-4" />],
  'Δ SocialFlow': [<Users className="h-4 w-4" />],
  'Δ HealthFlow': [<Heart className="h-4 w-4" />],
  'Δ MetaFlow': [<Eye className="h-4 w-4" />],
  'Δ SpaceFlow': [<Rocket className="h-4 w-4" />],
  'Δ QuantumFlow': [<Zap className="h-4 w-4" />],
  'Δ ReFlow': [<Leaf className="h-4 w-4" />],
  'Δ RWA Flow': [<Landmark className="h-4 w-4" />],
  'Δ PrivacyFlow': [<Shield className="h-4 w-4" />],
};

const rawFeaturedClubs: ClubProps[] = clubsCatalog.map((club) => ({
  name: club.name,
  description: club.description,
  members: club.members,
  icon: CLUB_ICONS[club.name] ?? <GraduationCap className="h-6 w-6 text-alien-gold" />,
  category: club.category,
  categoryColor: '',
  bgColor: '',
  sections: club.sections.map((section, sectionIndex) => ({
    title: '',
    description: '',
    icon: CLUB_SECTION_ICONS[club.name]?.[sectionIndex] ?? null,
    color: '',
    platforms: section.platforms,
  })),
}));

/** Devuelve solo los filtros activos que esconden el club indicado. */
const hidingFilterChanges = (
  clubs: ClubProps[],
  id: string,
  currentQuery: string,
  currentCategory: string | null,
): FilterChanges => {
  const club = clubs.find((item) => clubAnchorId(item.name) === id);
  if (!club) return {};
  const q = currentQuery.trim();
  const changes: FilterChanges = {};
  if (
    q &&
    !matchesQuery(q, club.name, club.description, club.originalDescription) &&
    countPlatformMatches(club, q) === 0
  ) {
    changes.q = null;
  }
  if (currentCategory && club.category !== currentCategory) {
    changes.category = null;
  }
  return changes;
};

const Clubs: React.FC = () => {
  const { t, tr } = useLanguage();
  const [searchQuery, setSearchQuery] = React.useState(
    () => new URLSearchParams(window.location.search).get('q') ?? '',
  );
  const [activeCategory, setActiveCategory] = React.useState<string | null>(
    () => new URLSearchParams(window.location.search).get('category'),
  );
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);
  // Un club plegado ocupa una tarjeta en vez de cuatro secciones con sus
  // plataformas, así la página se puede recorrer y el índice sirve de algo.
  const [openClubs, setOpenClubs] = React.useState<Record<string, boolean>>({});
  // Si el club pulsado en el índice no llega a aparecer, se dice por qué en
  // vez de dejar solo un cambio de URL sin respuesta visible.
  const [jumpNotice, setJumpNotice] = React.useState<string | null>(null);
  const toggleClub = React.useCallback((id: string, open: boolean) => {
    setOpenClubs((current) => ({ ...current, [id]: !open }));
  }, []);
  const openClub = React.useCallback((id: string) => {
    setOpenClubs((current) => (current[id] ? current : { ...current, [id]: true }));
  }, []);

  const localizeClub = (club: ClubProps): ClubProps => {
    const shared = clubsCatalog.find((item) => item.name === club.name);
    if (!shared) return club;
    return {
      ...club,
      originalDescription: shared.description,
      description: clubDescription(shared, t),
      sections: club.sections?.map((section, sectionIndex) => ({
        ...section,
        title: t(`cl.${shared.id}.s${sectionIndex + 1}.t`),
        description: t(`cl.${shared.id}.s${sectionIndex + 1}.d`),
      })),
    };
  };
  const featuredClubs = rawFeaturedClubs.map(localizeClub);
  const otherClubs: ClubProps[] = [];

  const allCategories = Array.from(
    new Set([...featuredClubs, ...otherClubs].map(c => c.category))
  ).sort();
  const categoriesRef = React.useRef<string[]>([]);
  categoriesRef.current = allCategories;
  const featuredClubsRef = React.useRef<ClubProps[]>([]);
  featuredClubsRef.current = featuredClubs;
  const otherClubsRef = React.useRef<ClubProps[]>([]);
  otherClubsRef.current = otherClubs;

  // Los filtros viven también en la URL: se leen al cargar y al usar
  // Atrás/Adelante. Una categoría desconocida se descarta. Si la URL trae un
  // hash de club y un filtro lo esconde, se limpia solo ese filtro para que
  // el club abra igual (también al llegar desde Atrás/Adelante).
  React.useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      let nextQuery = params.get('q') ?? '';
      const rawCategory = params.get('category');
      let nextCategory =
        rawCategory && categoriesRef.current.includes(rawCategory) ? rawCategory : null;
      const changes: FilterChanges = {};
      if (rawCategory && !nextCategory) changes.category = null;

      const hashId = window.location.hash.replace(/^#/, '');
      const clubs = [...featuredClubsRef.current, ...otherClubsRef.current];
      const isKnownClub = Boolean(hashId) && clubs.some((item) => clubAnchorId(item.name) === hashId);
      if (isKnownClub) {
        Object.assign(changes, hidingFilterChanges(clubs, hashId, nextQuery, nextCategory));
      }

      if (Object.keys(changes).length) {
        if ('q' in changes) nextQuery = '';
        if ('category' in changes) nextCategory = null;
        replaceFilterUrl(changes);
      }
      setSearchQuery(nextQuery);
      setActiveCategory(nextCategory);

      // `?open=club1,club2` guarda los clubs abiertos. Los que ya abre la
      // búsqueda por coincidencia no necesitan estado manual: se abren solos
      // y se cierran igual al borrar la búsqueda.
      const queryText = nextQuery.trim();
      const autoOpenIds = new Set(
        clubs
          .filter((club) => {
            if (!queryText) return false;
            if (nextCategory && club.category !== nextCategory) return false;
            return (
              matchesQuery(queryText, club.name, club.description, club.originalDescription) ||
              countPlatformMatches(club, queryText) > 0
            );
          })
          .map((club) => clubAnchorId(club.name)),
      );
      const openIds = (params.get('open') ?? '')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean)
        .filter((id) => !autoOpenIds.has(id) && clubs.some((item) => clubAnchorId(item.name) === id));
      setOpenClubs(Object.fromEntries(openIds.map((id) => [id, true])));

      if (isKnownClub) {
        openClub(hashId);
        jumpToClubFromHash(openClub);
      }
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, [openClub]);

  const sortedFeatured = [...featuredClubs].sort((a, b) => a.name.localeCompare(b.name));
  /** Cuántos clubs hay de verdad, para la etiqueta de la cabecera. */
  const clubCount = sortedFeatured.length + otherClubs.length;

  const indexItems = sortedFeatured.map((club) => ({
    id: clubAnchorId(club.name),
    label: club.name.replace(/^Δ\s*/, ''),
  }));

  const query = searchQuery.trim();

  // Si la búsqueda coincide con un socio, el club se abre aunque antes se
  // hubiera cerrado (por ejemplo con Close all): se limpia su estado manual
  // para que vuelva a mandar la coincidencia actual.
  const clearFilters = () => {
    setSearchQuery('');
    setActiveCategory(null);
    setJumpNotice(null);
    replaceFilterUrl({ q: null, category: null });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setJumpNotice(null);
    replaceFilterUrl({ q: value });
    if (!value.trim()) return;
    setOpenClubs((current) => {
      let changed = false;
      const next = { ...current };
      for (const club of featuredClubs) {
        if (
          matchesQuery(value, club.name, club.description, club.originalDescription) ||
          countPlatformMatches(club, value) > 0
        ) {
          const id = clubAnchorId(club.name);
          if (id in next) {
            delete next[id];
            changed = true;
          }
        }
      }
      return changed ? next : current;
    });
  };

  const filteredFeatured = sortedFeatured
    .map((club) => {
      const textMatch = !query || matchesQuery(query, club.name, club.description, club.originalDescription);
      const matches = countPlatformMatches(club, query);
      const partnerMatch = Boolean(query) && matches > 0;
      return {
        club,
        // El club se abre solo si la búsqueda coincide con su nombre,
        // descripción o alguno de sus socios.
        partnerMatch,
        autoOpen: Boolean(query) && (textMatch || partnerMatch),
        visible: (textMatch || partnerMatch) && (!activeCategory || club.category === activeCategory),
      };
    })
    .filter((entry) => entry.visible);

  const filteredOther = otherClubs.filter(c => {
    const matchesText = !query || matchesQuery(query, c.name, c.description);
    const matchesCat = !activeCategory || c.category === activeCategory;
    return matchesText && matchesCat;
  });

  // Conteo de clubs por categoría para los chips (respeta la búsqueda actual).
  const matchingClubs = [...sortedFeatured, ...otherClubs].filter((club) => {
    const textMatch = !query || matchesQuery(query, club.name, club.description, club.originalDescription);
    const partnerMatch = Boolean(query) && countPlatformMatches(club, query) > 0;
    return textMatch || partnerMatch;
  });
  const categoryClubCount = (category: string) =>
    matchingClubs.filter((club) => club.category === category).length;

  const visibleClubs = filteredFeatured.map(({ club, autoOpen }) => ({
    id: clubAnchorId(club.name),
    autoOpen,
  }));

  // El estado de apertura también vive en la URL (`?open=club`), para que un
  // enlace con una búsqueda por plataforma deje abierto el club que coincide.
  React.useEffect(() => {
    const openIds = visibleClubs
      .filter((club) => isClubOpen(openClubs, club))
      .map((club) => club.id);
    replaceFilterUrl({ open: openIds.length ? openIds.join(',') : null });
  }, [openClubs, searchQuery, activeCategory, visibleClubs]);

  const allVisibleOpen = allVisibleClubsOpen(openClubs, visibleClubs);

  const toggleAllClubs = () => {
    const { nextOpen, openClubs: next } = toggleAllVisibleClubs(openClubs, visibleClubs);
    setOpenClubs(next);
    trackEvent('clubs_toggle_all', {
      action: nextOpen ? 'open' : 'close',
      visible: visibleClubs.length,
    });
  };

  // Si el club está oculto por el buscador o la categoría, el clic en su
  // píldora del índice limpia solo el filtro que lo esconde antes de abrirlo.
  const navigateToClub = (id: string): string | void => {
    setJumpNotice(null);
    const changes = hidingFilterChanges(
      [...sortedFeatured, ...otherClubs],
      id,
      searchQuery,
      activeCategory,
    );
    const nextQuery = 'q' in changes ? '' : searchQuery;
    const nextCategory = 'category' in changes ? null : activeCategory;
    const filtersChanged = nextQuery !== searchQuery || nextCategory !== activeCategory;
    if (nextQuery !== searchQuery) setSearchQuery(nextQuery);
    if (nextCategory !== activeCategory) setActiveCategory(nextCategory);
    openClub(id);
    if (filtersChanged) {
      // El salto usará esta query limpia en una entrada nueva del historial,
      // sin sobrescribir la entrada filtrada a la que vuelve Atrás.
      return buildFilterSearch(window.location.search, changes);
    }
  };

  const warnMissingClub = (id: string) => {
    const label = indexItems.find((item) => item.id === id)?.label ?? id;
    setJumpNotice(t('cl.jumpNotice').replace('{name}', label));
  };

  return (
    <div className="relative flex flex-col flex-1 pb-20">
      <div className="relative z-10 flex-grow container mx-auto px-4 pt-8 pb-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 border border-alien-gold/40 mb-6">
              <img src="/lovable-uploads/ClubLogo.png" alt={tr("AlienFlowSpace Clubs — DAO community hubs")} className="h-14 w-14 object-contain p-1" />
            </div>
            <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
              <AlienTag color="gold">{t('cl.belong')}</AlienTag>
              <AlienTag color="muted">{t('cl.count').replace('{count}', String(clubCount))}</AlienTag>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-nasalization text-alien-green af-heading-underline inline-block glow-pulse-entry">
              {t('cl.title')}
            </h1>
          </div>

          <ClubIndex items={indexItems} onNavigate={navigateToClub} onMissing={warnMissingClub} />

          {jumpNotice && (
            <div
              role="status"
              className="mb-8 flex flex-wrap items-center justify-center gap-3 border border-af-border bg-af-surface/40 px-4 py-3 text-center text-sm text-alien-gold"
            >
              <span>{jumpNotice}</span>
              <button
                type="button"
                onClick={clearFilters}
                className="af-pill af-pill-outline !text-[11px] !py-1 !px-3"
              >
                {t('cl.clearFilters')}
              </button>
            </div>
          )}

          {/* Member perks: our dApps — first, before clubs and partners */}
          <OwnEcosystemSection variant="clubs" className="mb-16" />

          {/* Search & Filter */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="mb-12 space-y-4">
            <div className="mx-auto flex max-w-xl items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-alien-gold/50" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder={t('cl.searchPlaceholder')}
                  aria-label={t('cl.searchAria')}
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && searchQuery) {
                      e.preventDefault();
                      handleSearchChange('');
                    }
                  }}
                  className="w-full pl-11 pr-10 py-3 bg-af-surface/40 border border-af-border text-alien-gold placeholder:text-af-text-muted font-nasalization text-sm focus:outline-none focus:border-alien-green/50 transition-colors"
                  style={{ borderRadius: 0 }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      handleSearchChange('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label={t('cl.clearSearch')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-af-text-muted hover:text-alien-gold transition-colors"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={toggleAllClubs}
                disabled={visibleClubs.length === 0}
                aria-label={allVisibleOpen ? t('cl.closeAllAria') : t('cl.openAllAria')}
                className="af-pill af-pill-outline inline-flex min-w-[7.75rem] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap !px-3 !py-3 !text-[11px] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {allVisibleOpen ? (
                  <ChevronsUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronsDown className="h-4 w-4" aria-hidden="true" />
                )}
                {allVisibleOpen ? t('cl.closeAll') : t('cl.openAll')}
              </button>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                onClick={() => {
                  setActiveCategory(null);
                  replaceFilterUrl({ category: null });
                }}
                className={`af-pill !text-[11px] !py-1.5 !px-3 transition-all ${!activeCategory ? 'af-pill-primary' : 'af-pill-outline'}`}
              >
                {t('cl.all')}
                <span className="ml-1 text-[10px] opacity-70 tabular-nums">{matchingClubs.length}</span>
              </button>
              {allCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => {
                    const next = activeCategory === cat ? null : cat;
                    setActiveCategory(next);
                    replaceFilterUrl({ category: next });
                  }}
                  className={`af-pill !text-[11px] !py-1.5 !px-3 transition-all ${activeCategory === cat ? 'af-pill-primary' : 'af-pill-outline'}`}
                >
                  {clubCategoryLabel(t, cat)}
                  <span className="ml-1 text-[10px] opacity-70 tabular-nums">{categoryClubCount(cat)}</span>
                </button>
              ))}
              {(query || activeCategory) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  aria-label={t('cl.clearFilters')}
                  className="af-pill af-pill-outline inline-flex items-center gap-1 !text-[11px] !py-1.5 !px-3"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                  {t('cl.clearFilters')}
                </button>
              )}
            </div>
          </motion.div>

          {filteredFeatured.length > 0 && (
            <section id="featured" className="mb-16">
              <div className="flex items-center gap-3 mb-6">
                <AlienTag color="green">{t('cl.featuredTag')}</AlienTag>
              </div>
              <h2 className="text-3xl font-bold mb-8 font-nasalization text-alien-green af-heading-underline inline-block">
                {t('cl.featuredTitle')}
              </h2>
              <div className="space-y-6">
                {filteredFeatured.map(({ club, autoOpen, partnerMatch }) => {
                  const id = clubAnchorId(club.name);
                  const open = openClubs[id] ?? autoOpen;
                  return (
                    <FeaturedClubCard
                      key={id}
                      club={club}
                      id={id}
                      open={open}
                      onToggle={() => toggleClub(id, open)}
                      filterQuery={partnerMatch ? query : ''}
                      searchQuery={query}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {filteredOther.length > 0 && (
            <section id="other" className="mb-16">
              <div className="flex items-center gap-3 mb-6">
                <AlienTag color="muted">{t('cl.otherTag')}</AlienTag>
              </div>
              <h2 className="text-2xl font-bold mb-8 font-nasalization text-alien-green af-heading-underline inline-block">
                {t('cl.otherTitle')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-l border-t border-af-border-hairline">
                {filteredOther.map((club, index) => <ClubCard key={index} club={club} index={index} />)}
              </div>
            </section>
          )}

          {filteredFeatured.length === 0 && filteredOther.length === 0 && (
            <div className="text-center py-20">
              <p className="af-prose text-alien-gold/60 text-lg">{t('cl.noClubs')}</p>
              <button
                type="button"
                onClick={clearFilters}
                className="af-pill af-pill-outline !text-[11px] mt-4"
              >
                {t('cl.clearSearchFilters')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Clubs;
