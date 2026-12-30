import React from 'react';
import { Layers, Users } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import AlienButton from '@/components/alien/AlienButton';
import EcoProductCarousel from '@/components/EcoProductCarousel';
import AdBanner from '@/components/AdBanner';
import PartnerLogo from '@/components/PartnerLogo';
import { spotlightMove } from '@/lib/spotlight';
import { trackEvent } from '@/lib/analytics';
import { isAffiliateUrl, hostLabel, withAffiliate } from '@/lib/affiliate';
import { matchesQuery, platformMatches } from '@/lib/clubSearch';
import { useLanguage } from '@/i18n/LanguageContext';
import { clubCategoryLabel } from '@/i18n/content';

// Clubs are run inside the community; the Telegram channel is where "joining" happens today.
export const CLUB_JOIN_URL = 'https://t.me/AlienFlow';

interface PlatformLink {
  name: string;
  url?: string;
  /** Dominio del enlace, sin protocolo ni `www.`. */
  domain?: string;
  logo?: string;
  faviconDomain?: string;
  description?: string;
  dark?: boolean;
}
interface ClubSection {
  title: string;
  description: string;
  platforms: PlatformLink[];
  color: string;
  icon: React.ReactNode;
}
interface FeaturedClubProps {
  name: string;
  description: string;
  /** Miembros del club (dato editable; se muestra solo si existe). */
  members?: number;
  icon: React.ReactNode;
  category: string;
  categoryColor: string;
  bgColor: string;
  sections?: ClubSection[];
}

const FeaturedClubCard = ({
  club,
  id,
  open,
  onToggle,
  filterQuery,
  searchQuery,
}: {
  club: FeaturedClubProps;
  /** Ancla del club en la página (`#aiflow`). */
  id: string;
  /** Las plataformas se muestran solo cuando el club está abierto. */
  open: boolean;
  onToggle: () => void;
  /** Texto del buscador: muestra solo las plataformas que coinciden. */
  filterQuery?: string;
  /** Texto completo del buscador para marcar si coincide el propio club. */
  searchQuery?: string;
}) => {
  const { t } = useLanguage();
  const categoryLabel = clubCategoryLabel(t, club.category);
  const joinClub = () =>
    trackEvent('outbound_click', {
      partner: 'AlienFlow Community',
      host: 't.me',
      page: 'clubs',
      club: club.name,
      source: 'community',
    });

  const needle = filterQuery?.trim() ?? '';
  const sections = (club.sections ?? [])
    .map((section) => {
      if (!needle) return section;
      return {
        ...section,
        platforms: section.platforms.filter((platform) => platformMatches(platform, needle)),
      };
    })
    .filter((section) => !needle || section.platforms.length > 0);
  const platformCount = sections.reduce((count, section) => count + section.platforms.length, 0);
  const matchedNames = needle
    ? sections.flatMap((section) => section.platforms.map((platform) => platform.name))
    : [];
  const clubNeedle = (searchQuery ?? filterQuery ?? '').trim();
  const clubMatches = Boolean(clubNeedle) && matchesQuery(clubNeedle, club.name, club.description);

  if (!club.sections) {
    return (
      <div id={id} onMouseMove={spotlightMove}
              className="af-club-anchor af-spotlight border border-af-border bg-af-surface/20 hover:bg-af-surface/40 transition-colors p-6">
        <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
          <div className="p-3 border border-af-border">{club.icon}</div>
          <AlienTag color="muted">{categoryLabel}</AlienTag>
        </div>
        <h3 className="text-xl font-bold text-alien-gold mb-3 font-nasalization">{club.name}</h3>
        <p className="text-gray-300 mb-4 text-sm leading-relaxed">{club.description}</p>
        <div className="flex flex-wrap justify-between items-center gap-3">
          {typeof club.members === 'number' && (
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-alien-green" />
              <span className="text-sm text-alien-green font-nasalization">
                {club.members.toLocaleString()} {t('fc.members')}
              </span>
            </div>
          )}
          <AlienButton variant="outline" className="!text-xs" href={CLUB_JOIN_URL} onClick={joinClub}>{t('fc.join')}</AlienButton>
        </div>
      </div>
    );
  }

  return (
    <div id={id} className="af-club-anchor border border-af-border bg-af-surface/20 hover:bg-af-surface/30 transition-colors p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-6 pb-6 border-b border-af-border-hairline">
        <div className="flex-1 flex flex-col sm:flex-row gap-4">
          <div className="p-3 border border-af-border flex-shrink-0">{club.icon}</div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-2">
              <h3 className="text-xl lg:text-2xl font-bold font-nasalization text-alien-green">{club.name}</h3>
              <AlienTag color="muted">{categoryLabel}</AlienTag>
            </div>
            <p className="text-gray-300 text-sm lg:text-base leading-relaxed">{club.description}</p>
            <div className="flex items-center gap-2 mt-2 text-alien-green">
              <Layers className="h-4 w-4" />
              <span className="text-xs font-nasalization">{platformCount} {t(platformCount === 1 ? 'fc.platform' : 'fc.platforms')}{needle ? ` ${t('fc.matchingSearch')}` : ''}</span>
            </div>
            {clubMatches && (
              <p className="mt-2 text-xs text-alien-green" role="status">
                {t('fc.clubMatches')}
              </p>
            )}
            {matchedNames.length > 0 && (
              <p className="mt-2 text-xs text-alien-green" role="status">
                {t(matchedNames.length === 1 ? 'fc.matchingPlatform' : 'fc.matchingPlatforms')} {matchedNames.join(', ')}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap lg:flex-col gap-3 lg:items-end flex-shrink-0">
          {typeof club.members === 'number' && (
            <div className="flex items-center gap-2 border border-af-border-hairline px-3 py-1.5">
              <Users className="h-4 w-4 text-alien-green" />
              <span className="text-sm text-alien-green font-nasalization whitespace-nowrap">
                {club.members.toLocaleString()} {t('fc.members')}
              </span>
            </div>
          )}
          <AlienButton variant="outline" className="!text-xs whitespace-nowrap" href={CLUB_JOIN_URL} onClick={joinClub}>{t('fc.join')}</AlienButton>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={`${id}-platforms`}
            className="af-pill af-pill-outline !text-xs whitespace-normal max-w-full text-center leading-tight"
          >
            {open ? t('fc.hidePlatforms') : t('fc.showPlatforms')}
          </button>
        </div>
      </div>

      {/* Un patrocinador propio por club (vacío = no pinta nada). */}
      <AdBanner slot={`club:${id}`} className="mb-6" />

      {/* Secciones. `hidden` las deja en el HTML (para buscadores) y solo las
          saca del flujo cuando el club está plegado. */}
      <div id={`${id}-platforms`} className="space-y-4" hidden={!open}>
        {sections.map((section, index) => (
          <div key={index} className="border border-af-border-hairline bg-af-surface/10 p-5 hover:border-af-border transition-colors">
            <div className="flex items-center text-alien-gold text-sm font-nasalization mb-2">
              {section.icon}
              <span className="ml-2">{section.title}</span>
            </div>
            <p className="text-sm text-gray-400 mb-4">{section.description}</p>

            {club.name === 'Δ EcoFlow' && section.platforms.some((platform) => platform.name === 'Organic Hats') ? (
              <div className="mt-4"><EcoProductCarousel /></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-0 border-l border-t border-af-border-hairline">
                {/* A real anchor, not a clickable div: it opens in a new tab, is reachable by
                    keyboard and, when the link pays, it can be disclosed as sponsored.
                    window.open was also leaking window.opener. */}
                {[...section.platforms].sort((a, b) => a.name.localeCompare(b.name)).map((platform, pIndex) => {
                  const href = withAffiliate(platform.url);
                  const affiliate = isAffiliateUrl(href);
                  const isMatch = Boolean(needle) && platformMatches(platform, needle);
                  return (
                  <a
                    key={pIndex}
                    href={href || undefined}
                    target={href ? '_blank' : undefined}
                    rel={href ? (affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer') : undefined}
                    onClick={
                      href
                        ? () =>
                            trackEvent(
                              affiliate ? 'affiliate_click' : 'outbound_click',
                              { partner: platform.name, host: hostLabel(href), page: 'clubs', club: club.name, source: 'partner' },
                            )
                        : undefined
                    }
                    aria-current={isMatch ? 'true' : undefined}
                    data-match={isMatch ? 'true' : undefined}
                    className={`relative block border-r border-b border-af-border-hairline p-4 hover:bg-alien-green/5 transition-colors ${platform.url ? 'cursor-pointer' : 'opacity-40 cursor-not-allowed'} ${isMatch ? 'bg-alien-green/10 ring-1 ring-inset ring-alien-green/60' : ''}`}
                  >
                    {isMatch && (
                      <span className="absolute right-2 top-2 bg-alien-green px-1.5 py-0.5 text-[9px] font-nasalization uppercase tracking-wider text-alien-space-dark">
                        {t('fc.match')}
                      </span>
                    )}
                    <PartnerLogo
                      name={platform.name}
                      logo={platform.logo}
                      url={platform.url}
                      faviconDomain={platform.faviconDomain}
                      className="w-11 h-11 mb-3"
                      dark={platform.dark}
                    />
                    <h4 className="text-alien-gold font-semibold text-sm mb-1 break-words line-clamp-none sm:line-clamp-1">{platform.name}</h4>
                    <p className="text-gray-400 text-xs line-clamp-none sm:line-clamp-2 leading-relaxed min-h-0 sm:min-h-[2.5rem]">
                      {platform.description || t('fc.fallbackDesc')}
                    </p>
                  </a>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturedClubCard;
