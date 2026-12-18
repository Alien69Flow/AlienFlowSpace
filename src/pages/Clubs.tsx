import React from 'react';
import { motion } from 'framer-motion';
import FeaturedClubCard, { CLUB_JOIN_URL } from '@/components/FeaturedClubCard';
import { academyAllPartners, academyPartnerCount, aiFlow, adsFlow, artFlow, bioFlow, cashExchanges, coldWallets, hotWallets, cashChains, codeFlow, dataFlow, deSciFlow, ecoEdu, ecoReFi, energyFlow, gameFi, gameFlow, healthFlow, metaFlow, quantumComputing, quantumFlow, privacyFlow, reFlow, rwaFlow, socialFlow, spaceFlow, weedFlow, xFlow } from '@/data/partners';
import { trackEvent } from '@/lib/analytics';
import EcoProductCarousel from '@/components/EcoProductCarousel';
import { Users, Rocket, Calendar, Zap, Shield, DollarSign, Leaf, Gamepad2, Music, Heart, Eye, Dna, Database, FlaskConical, Search, TrendingUp, GraduationCap, Landmark, ChevronsDown, ChevronsUp, X } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import AlienButton from '@/components/alien/AlienButton';
import OwnEcosystemSection from '@/components/OwnEcosystemSection';
import ClubIndex from '@/components/ClubIndex';
import { clubAnchorId, jumpToClubFromHash } from '@/lib/clubAnchor';
import { countPlatformMatches, matchesQuery } from '@/lib/clubSearch';
import { buildFilterSearch, replaceFilterUrl } from '@/lib/filterParams';
import { useLanguage } from '@/i18n/LanguageContext';
import { clubCategoryLabel } from '@/i18n/content';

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
  const { t } = useLanguage();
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
    <h3 className="text-xl font-bold text-alien-gold mb-3 font-nasalization">{club.name}</h3>
    <p className="text-gray-300 mb-4 text-sm leading-relaxed">{club.description}</p>
    <div className="flex justify-between items-center gap-3">
      {typeof club.members === 'number' && (
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-alien-green" />
          <span className="text-sm text-alien-green font-nasalization">
            {club.members.toLocaleString()} {t('fc.members')}
          </span>
        </div>
      )}
      <AlienButton
        variant="outline"
        className="!text-xs"
        href={CLUB_JOIN_URL}
        onClick={() => trackEvent('outbound_click', { partner: 'AlienFlow Community', host: 't.me', page: 'clubs', club: club.name, source: 'community' })}
      >
        {t('fc.join')}
      </AlienButton>
    </div>
  </motion.div>
  );
};

/** Identificador estable de cada club para sus textos traducidos. */
const CLUB_IDS: Record<string, string> = {
  'Δ Academy': 'academy',
  'Δ AIFlow': 'ai',
  'Δ AdsFlow': 'ads',
  'Δ ArtFlow': 'art',
  'Δ CashFlow': 'cash',
  'Δ EcoFlow': 'eco',
  'Δ GameFlow': 'game',
  'Δ WeedFlow': 'weed',
  'Δ XFlow (+NSFW)': 'x',
  'Δ BioFlow': 'bio',
  'Δ CodeFlow': 'code',
  'Δ DataFlow': 'data',
  'Δ DeSciFlow': 'desci',
  'Δ EnergyFlow': 'energy',
  'Δ SocialFlow': 'social',
  'Δ HealthFlow': 'health',
  'Δ MetaFlow': 'meta',
  'Δ SpaceFlow': 'space',
  'Δ QuantumFlow': 'quantum',
  'Δ ReFlow': 'reflow',
  'Δ RWAFlow': 'rwa',
  'Δ PrivacyFlow': 'privacy',
};

const Clubs: React.FC = () => {
  const { t } = useLanguage();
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

  const rawFeaturedClubs = [
    {
      name: 'Δ Academy', description: 'Decentralized learning platform covering digital economy, blockchain, unified physics and conscious living with courses, certifications and curated global education partners.',
      members: 27182, icon: <GraduationCap className="h-6 w-6 text-alien-gold" />, category: 'Academy', categoryColor: '', bgColor: '',
      sections: [{ title: 'Education Partners', description: 'Universities, open courseware and online learning platforms powering the Academy curriculum', icon: <GraduationCap className="h-4 w-4" />, color: '', platforms: academyAllPartners }]
    },
    {
      name: 'Δ AIFlow', description: 'Advancing artificial intelligence through decentralized computing, neural networks, and collaborative AI model development with the most powerful AI tools and assistants.',
      members: 11234, icon: <Zap className="h-6 w-6 text-alien-gold" />, category: 'AI', categoryColor: '', bgColor: '',
      sections: [{ title: 'AI Tools & Assistants', description: 'AI-powered platforms for app building, coding, chat, music generation, and creative workflows', icon: <Zap className="h-4 w-4" />, color: '', platforms: aiFlow }]
    },
    {
      name: 'Δ AdsFlow', description: 'Maximizing reach and revenue through decentralized advertising networks, programmatic ad platforms, and community-driven marketing solutions.',
      members: 8421, icon: <TrendingUp className="h-6 w-6 text-alien-gold" />, category: 'Ads', categoryColor: '', bgColor: '',
      sections: [{ title: 'Advertising Platforms', description: 'Ad networks and marketing platforms for targeted campaigns, programmatic ads, and revenue optimization', icon: <TrendingUp className="h-4 w-4" />, color: '', platforms: adsFlow }]
    },
    {
      name: 'Δ ArtFlow', description: 'Harmonizing the multiverse through decentralized music creation, NFT releases, and community-driven audio experiences.',
      members: 18654, icon: <Music className="h-6 w-6 text-alien-gold" />, category: 'Music & Art NFTs', categoryColor: '', bgColor: '',
      sections: [{ title: 'Music, Audio & NFT Art', description: 'Decentralized music streaming, NFT releases, art marketplaces, and artist monetization platforms', icon: <Music className="h-4 w-4" />, color: '', platforms: artFlow }]
    },
    {
      name: 'Δ CashFlow', description: 'Advanced earning strategies and winning analysis for interplanetary assets through AI Agents, Automated Market Makers, BioFi, DeFi, DePin, DeSci protocols, Mining, ReFi, RWA, SocialFi, Staking, yield farming, and strategic portfolio management.',
      members: 314159, icon: <DollarSign className="h-6 w-6 text-alien-gold" />, category: 'CashFlow', categoryColor: '', bgColor: '',
      sections: [
        { title: 'Card Wallets (MasterCard & VISA)', description: 'Crypto debit cards for everyday spending with cashback rewards and banking features', icon: <DollarSign className="h-4 w-4" />, color: '', platforms: cashExchanges },
        { title: 'Cold Hard Wallets', description: 'Maximum security hardware wallets with offline storage and multi-signature support', icon: <Shield className="h-4 w-4" />, color: '', platforms: coldWallets },
        { title: 'Hot Wallets', description: 'User-friendly mobile and browser wallets for quick trading and DeFi access', icon: <Zap className="h-4 w-4" />, color: '', platforms: hotWallets },
        { title: 'Chains & Protocols', description: 'Base chains and DeFi protocols powering the earning strategies of the club', icon: <Database className="h-4 w-4" />, color: '', platforms: cashChains },
      ]
    },
    {
      name: 'Δ EcoFlow', description: "Shaping the planet's present through collaborative decision-making with budgets, proposals, and sustainable governance mechanisms for environmental impact.",
      members: 161803, icon: <Leaf className="h-6 w-6 text-alien-gold" />, category: 'DAO', categoryColor: '', bgColor: '',
      sections: [
        { title: 'Education & Academy', description: 'Sustainability courses, green certifications, and climate action training programs', icon: <Shield className="h-4 w-4" />, color: '', platforms: ecoEdu },
        { title: 'Eco Products Catalog', description: 'Organic apparel, hemp products, and sustainable accessories with carbon-neutral shipping', icon: <Leaf className="h-4 w-4" />, color: '', platforms: [
          { name: 'Organic Hats' }, { name: 'Eco Jewelry' }, { name: 'Sustainable Apparel' }, { name: 'Hemp Products' }
        ]},
        { title: 'ReFi & Carbon Markets', description: 'Regenerative finance protocols and on-chain carbon credit platforms for climate impact', icon: <Zap className="h-4 w-4" />, color: '', platforms: ecoReFi },
      ]
    },
    {
      name: 'Δ GameFlow', description: 'Discovering and creating digital gaming experiences across GameFi and competitive eSports platforms with blockchain integration and play-to-earn mechanics.',
      members: 25890, icon: <Gamepad2 className="h-6 w-6 text-alien-gold" />, category: 'GameFi', categoryColor: '', bgColor: '',
      sections: [
        { title: 'GameFi Platforms', description: 'Play-to-earn blockchain games with NFT assets, in-game economies, and token rewards', icon: <Gamepad2 className="h-4 w-4" />, color: '', platforms: gameFi },
        { title: 'eSports Platforms', description: 'Professional gaming tournaments, team management, and competitive league platforms', icon: <Zap className="h-4 w-4" />, color: '', platforms: gameFlow },
      ]
    },
    {
      name: 'Δ WeedFlow', description: 'Exploring cannabis wellness, medical applications, and sustainable cultivation practices within legal frameworks and community education.',
      members: 12438, icon: <Leaf className="h-6 w-6 text-alien-gold" />, category: 'Wellness', categoryColor: '', bgColor: '',
      sections: [{ title: 'Cannabis Education', description: 'Medical cannabis research, strain guides, legal cultivation, and wellness applications', icon: <Leaf className="h-4 w-4" />, color: '', platforms: weedFlow }]
    },
    {
      name: 'Δ XFlow (+NSFW)', description: 'Adult-oriented digital experiences and NFT collections within a mature, consensual community framework for verified members only.',
      members: 8962, icon: <Eye className="h-6 w-6 text-alien-gold" />, category: 'Adult', categoryColor: '', bgColor: '',
      sections: [{ title: 'Adult Platforms', description: 'Age-verified creator platforms and adult NFT marketplaces (18+ only, consensual content)', icon: <Eye className="h-4 w-4" />, color: '', platforms: xFlow }]
    },
    {
      name: 'Δ BioFlow', description: 'Advancing biotechnology and regenerative medicine through decentralized research, funding, and community-driven innovation.',
      members: 6789, icon: <Dna className="h-6 w-6 text-alien-gold" />, category: 'BioTech', categoryColor: '', bgColor: '',
      sections: [{ title: 'Biotech & Research Platforms', description: 'Genomic databases, open research archives and biomedical literature for decentralized science', icon: <Dna className="h-4 w-4" />, color: '', platforms: bioFlow }]
    },
    {
      name: 'Δ CodeFlow', description: 'Building decentralized applications, smart contracts, and blockchain solutions through collaborative coding and open-source development.',
      members: 9234, icon: <Rocket className="h-6 w-6 text-alien-gold" />, category: 'Development', categoryColor: '', bgColor: '',
      sections: [{ title: 'Development Platforms', description: 'Code hosting, documentation and deployment tools for web3 builders', icon: <Rocket className="h-4 w-4" />, color: '', platforms: codeFlow }]
    },
    {
      name: 'Δ DataFlow', description: 'Harnessing the power of decentralized data analytics, AI, and machine learning to create intelligent insights and predictive models.',
      members: 7512, icon: <Database className="h-6 w-6 text-alien-gold" />, category: 'Data Science', categoryColor: '', bgColor: '',
      sections: [{ title: 'Data & Analytics Platforms', description: 'On-chain dashboards, market intelligence and data science resources', icon: <Database className="h-4 w-4" />, color: '', platforms: dataFlow }]
    },
    {
      name: 'Δ DeSciFlow', description: 'Revolutionizing scientific research through decentralized funding, open-source data, and collaborative experimentation.',
      members: 5921, icon: <FlaskConical className="h-6 w-6 text-alien-gold" />, category: 'Science', categoryColor: '', bgColor: '',
      sections: [{ title: 'Open Science Platforms', description: 'Open-access repositories, preprints and collaborative research tools', icon: <FlaskConical className="h-4 w-4" />, color: '', platforms: deSciFlow }]
    },
    {
      name: 'Δ EnergyFlow', description: 'Powering the future with renewable energy, decentralized grids, and sustainable power solutions for communities worldwide.',
      members: 8923, icon: <Zap className="h-6 w-6 text-alien-gold" />, category: 'Energy', categoryColor: '', bgColor: '',
      sections: [{ title: 'Energy & Grid Platforms', description: 'Renewable energy data, decentralized grids and transition statistics', icon: <Zap className="h-4 w-4" />, color: '', platforms: energyFlow }]
    },
    {
      name: 'Δ SocialFlow', description: 'Empowering decentralized communities, DAOs, and social networks through blockchain-based governance, tokenized incentives, and collaborative decision-making.',
      members: 10287, icon: <Users className="h-6 w-6 text-alien-gold" />, category: 'Social', categoryColor: '', bgColor: '',
      sections: [{ title: 'Decentralized Social Networks', description: 'On-chain social protocols and federated networks you truly own', icon: <Users className="h-4 w-4" />, color: '', platforms: socialFlow }]
    },
    {
      name: 'Δ HealthFlow', description: 'Revolutionizing healthcare through decentralized medical records, telemedicine, and community health initiatives.',
      members: 10456, icon: <Heart className="h-6 w-6 text-alien-gold" />, category: 'Healthcare', categoryColor: '', bgColor: '',
      sections: [{ title: 'Health & Wellness Platforms', description: 'Fitness tracking, mindfulness apps and privacy-first health services', icon: <Heart className="h-4 w-4" />, color: '', platforms: healthFlow }]
    },
    {
      name: 'Δ MetaFlow', description: 'Exploring virtual worlds, metaverse platforms, and immersive VR/AR experiences in decentralized digital spaces.',
      members: 9871, icon: <Eye className="h-6 w-6 text-alien-gold" />, category: 'Metaverse', categoryColor: '', bgColor: '',
      sections: [{ title: 'Metaverse Worlds', description: 'Virtual worlds, cross-platform avatars and immersive 3D spaces', icon: <Eye className="h-4 w-4" />, color: '', platforms: metaFlow }]
    },
    {
      name: 'Δ SpaceFlow', description: 'Advancing space exploration, satellite technology, and cosmic research through decentralized funding and collaboration.',
      members: 5678, icon: <Rocket className="h-6 w-6 text-alien-gold" />, category: 'Space', categoryColor: '', bgColor: '',
      sections: [{ title: 'Space & Science Partners', description: 'Space agencies, gravitational wave observatories and cosmic research', icon: <Rocket className="h-4 w-4" />, color: '', platforms: spaceFlow }]
    },
    {
      name: 'Δ QuantumFlow', description: 'Pioneering quantum computing applications, cryptography, and next-generation computational solutions for the blockchain.',
      members: 4567, icon: <Zap className="h-6 w-6 text-alien-gold" />, category: 'Quantum', categoryColor: '', bgColor: '',
      sections: [{ title: 'Quantum Computing Platforms', description: 'Cloud quantum hardware, SDKs and post-quantum research programs', icon: <Zap className="h-4 w-4" />, color: '', platforms: quantumComputing }]
    },
    {
      name: 'Δ ReFlow', description: 'Regenerating ecosystems and promoting sustainable practices through decentralized finance, carbon offsetting, and community-led conservation.',
      members: 8156, icon: <Leaf className="h-6 w-6 text-alien-gold" />, category: 'Sustainability', categoryColor: '', bgColor: '',
      sections: [{ title: 'Restoration & Conservation', description: 'Reforestation, landscape restoration and conservation organizations', icon: <Leaf className="h-4 w-4" />, color: '', platforms: reFlow }]
    },
    {
      name: 'Δ RWAFlow', description: 'Tokenizing real-world assets onchain: treasuries, private credit, real estate and commodities through regulated, yield-bearing instruments.',
      icon: <Landmark className="h-6 w-6 text-alien-gold" />, category: 'RWA', categoryColor: '', bgColor: '',
      sections: [{ title: 'Tokenized Real-World Assets', description: 'Platforms issuing and trading tokenized treasuries, credit, real estate and commodities', icon: <Landmark className="h-4 w-4" />, color: '', platforms: rwaFlow }]
    },
    {
      name: 'Δ PrivacyFlow', description: 'Defending digital sovereignty through encryption, anonymous browsing, private communication and self-hosted alternatives.',
      icon: <Shield className="h-6 w-6 text-alien-gold" />, category: 'Privacy', categoryColor: '', bgColor: '',
      sections: [{ title: 'Privacy Tools & Digital Sovereignty', description: 'Encrypted messaging, anonymity networks, VPNs, password managers and secure collaboration tools', icon: <Shield className="h-4 w-4" />, color: '', platforms: privacyFlow }]
    },
  ];

  const localizeClub = (club: ClubProps): ClubProps => {
    const id = CLUB_IDS[club.name];
    if (!id) return club;
    return {
      ...club,
      originalDescription: club.description,
      description: t(`cl.${id}.d`).replace('{count}', String(academyPartnerCount)),
      sections: club.sections?.map((section, sectionIndex) => ({
        ...section,
        title: t(`cl.${id}.s${sectionIndex + 1}.t`),
        description: t(`cl.${id}.s${sectionIndex + 1}.d`),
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

  // Los filtros viven también en la URL: se leen al cargar y al usar
  // Atrás/Adelante. Una categoría desconocida se descarta.
  React.useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const nextQuery = params.get('q') ?? '';
      const rawCategory = params.get('category');
      const nextCategory =
        rawCategory && categoriesRef.current.includes(rawCategory) ? rawCategory : null;
      setSearchQuery(nextQuery);
      setActiveCategory(nextCategory);
      if (rawCategory && !nextCategory) {
        replaceFilterUrl({ category: null });
      }
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const sortedFeatured = [...featuredClubs].sort((a, b) => a.name.localeCompare(b.name));
  /** Cuántos clubs hay de verdad, para la etiqueta de la cabecera. */
  const clubCount = sortedFeatured.length + otherClubs.length;

  const indexItems = sortedFeatured.map((club) => ({
    id: clubAnchorId(club.name),
    label: club.name.replace(/^Δ\s*/, ''),
  }));

  // Al llegar con #club (desde el índice o un enlace compartido), abre ese
  // club y lo deja a la vista. Solo lee el hash: no repite scroll en cada render.
  React.useEffect(() => {
    const openFromHash = () => {
      jumpToClubFromHash(openClub);
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, [openClub]);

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

  const visibleClubs = filteredFeatured.map(({ club, autoOpen }) => ({
    id: clubAnchorId(club.name),
    open: openClubs[clubAnchorId(club.name)] ?? autoOpen,
  }));
  const allVisibleOpen = visibleClubs.length > 0 && visibleClubs.every((club) => club.open);

  const toggleAllClubs = () => {
    const nextOpen = !allVisibleOpen;
    const ids = visibleClubs.map((club) => club.id);
    setOpenClubs((current) => {
      const next = { ...current };
      for (const id of ids) next[id] = nextOpen;
      return next;
    });
    trackEvent('clubs_toggle_all', { action: nextOpen ? 'open' : 'close', visible: ids.length });
  };

  // Si el club está oculto por el buscador o la categoría, el clic en su
  // píldora del índice limpia solo el filtro que lo esconde antes de abrirlo.
  const navigateToClub = (id: string): string | void => {
    setJumpNotice(null);
    const visibleIds = new Set([
      ...filteredFeatured.map(({ club }) => clubAnchorId(club.name)),
      ...filteredOther.map((club) => clubAnchorId(club.name)),
    ]);
    let nextQuery = searchQuery;
    let nextCategory = activeCategory;
    if (!visibleIds.has(id)) {
      const club = [...sortedFeatured, ...otherClubs].find(
        (item) => clubAnchorId(item.name) === id,
      );
      if (club) {
        if (
          query &&
          !matchesQuery(query, club.name, club.description, club.originalDescription) &&
          countPlatformMatches(club, query) === 0
        ) {
          nextQuery = '';
        }
        if (activeCategory && club.category !== activeCategory) {
          nextCategory = null;
        }
      }
    }
    const filtersChanged = nextQuery !== searchQuery || nextCategory !== activeCategory;
    if (nextQuery !== searchQuery) setSearchQuery(nextQuery);
    if (nextCategory !== activeCategory) setActiveCategory(nextCategory);
    openClub(id);
    if (filtersChanged) {
      // El salto usará esta query limpia en una entrada nueva del historial,
      // sin sobrescribir la entrada filtrada a la que vuelve Atrás.
      return buildFilterSearch(window.location.search, {
        q: nextQuery,
        category: nextCategory,
      });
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
              <img src="/lovable-uploads/ClubLogo.png" alt="AlienFlowSpace Clubs logo — DAO community hubs for crypto, gaming and more" className="h-14 w-14 object-contain p-1" />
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
                {t('cl.clearFilters')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Clubs;
