import React, { useState } from 'react';
import { ArrowUpRight, FileText, Layers, Search, Sparkles, Users, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import AlienTag from '@/components/alien/AlienTag';
import AlienButton from '@/components/alien/AlienButton';
import EcoProductCarousel from '@/components/EcoProductCarousel';
import AdBanner from '@/components/AdBanner';
import PartnerLogo from '@/components/PartnerLogo';
import LinkStatusBadge from '@/components/LinkStatusBadge';
import ReportBrokenLink from '@/components/ReportBrokenLink';
import { spotlightMove } from '@/lib/spotlight';
import { trackEvent } from '@/lib/analytics';
import { isAffiliateUrl, hostLabel, withAffiliate } from '@/lib/affiliate';
import { matchesQuery, platformMatches } from '@/lib/clubSearch';
import { partnerProfilePath } from '@/data/clubPartnerCatalog';
import { useLanguage } from '@/i18n/LanguageContext';
import { translatePartnerDescription } from '@/i18n/partnerDescriptions';
import { clubCategoryLabel } from '@/i18n/content';
import { formatNumber } from '@/lib/format';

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
  /** Punto de entrada recomendado: se muestra primero como «Empieza aquí». */
  starter?: boolean;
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

/** Los puntos de entrada recomendados van primero; el resto, por nombre. */
const orderPlatforms = (platforms: PlatformLink[]): PlatformLink[] => [
  ...platforms.filter((platform) => platform.starter),
  ...platforms.filter((platform) => !platform.starter).sort((a, b) => a.name.localeCompare(b.name)),
];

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
  /** Texto del buscador de la página: muestra solo las plataformas que coinciden. */
  filterQuery?: string;
  /** Texto completo del buscador para marcar si coincide el propio club. */
  searchQuery?: string;
}) => {
  const { t, lang } = useLanguage();
  const [listQuery, setListQuery] = useState('');
  const categoryLabel = clubCategoryLabel(t, club.category);
  const joinClub = () =>
    trackEvent('outbound_click', {
      partner: 'AlienFlow Community',
      host: 't.me',
      page: 'clubs',
      club: club.name,
      source: 'community',
    });

  const pageNeedle = filterQuery?.trim() ?? '';
  const listNeedle = listQuery.trim();
  const needle = listNeedle || pageNeedle;

  const matchesFilters = (platform: PlatformLink) =>
    (!pageNeedle || platformMatches(platform, pageNeedle)) &&
    (!listNeedle || platformMatches(platform, listNeedle));

  const sections = (club.sections ?? [])
    .map((section) => ({
      ...section,
      platforms: section.platforms.filter(matchesFilters),
    }))
    .filter((section) => !pageNeedle && !listNeedle ? true : section.platforms.length > 0);

  const platformCount = sections.reduce((count, section) => count + section.platforms.length, 0);
  const matchedNames = needle
    ? sections.flatMap((section) => section.platforms.map((platform) => platform.name))
    : [];
  // Primer socio que coincide con la búsqueda, en el mismo orden en que se
  // pinta: el título del club enlaza a su ficha o, si no tiene, a su web.
  const matchedPlatform = needle
    ? sections
        .flatMap((section) => orderPlatforms(section.platforms))
        .find((platform) => platformMatches(platform, needle))
    : undefined;
  const matchedProfilePath = matchedPlatform ? partnerProfilePath(matchedPlatform) : null;
  const matchedExternalHref = matchedPlatform ? withAffiliate(matchedPlatform.url) : '';
  const matchedAffiliate = isAffiliateUrl(matchedExternalHref);
  const clubNeedle = (searchQuery ?? filterQuery ?? '').trim();
  const clubMatches = Boolean(clubNeedle) && matchesQuery(clubNeedle, club.name, club.description);

  const renderPlatform = (platform: PlatformLink, pIndex: number) => {
    const href = withAffiliate(platform.url);
    const affiliate = isAffiliateUrl(href);
    const isMatch = Boolean(needle) && platformMatches(platform, needle);
    const detailPath = partnerProfilePath(platform);
    return (
      <div
        key={`${platform.name}-${pIndex}`}
        className={`relative flex items-stretch border-r border-b border-af-border-hairline ${isMatch ? 'bg-alien-green/10 ring-1 ring-inset ring-alien-green/60' : ''}`}
      >
        <a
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
          className={`relative flex flex-1 min-w-0 flex-col p-4 transition-colors ${platform.url ? 'cursor-pointer hover:bg-alien-green/5' : 'opacity-40 cursor-not-allowed'}`}
        >
          {isMatch && (
            <span className="absolute right-2 top-2 bg-alien-green px-1.5 py-0.5 text-[9px] font-nasalization uppercase tracking-wider text-alien-space-dark">
              {t('fc.match')}
            </span>
          )}
          {platform.starter && (
            <span className="mb-2 inline-flex w-fit items-center gap-1 border border-alien-green/40 px-1.5 py-0.5 text-[9px] font-nasalization uppercase tracking-wider text-alien-green">
              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
              {t('start.here')}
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
            {platform.description ? translatePartnerDescription(platform.description, lang) : t('fc.fallbackDesc')}
          </p>
          <LinkStatusBadge url={platform.url} className="mt-2" />
        </a>
        {detailPath && (
          <Link
            to={detailPath}
            title={t('pw.viewProfile').replace('{name}', platform.name)}
            aria-label={t('pw.viewProfile').replace('{name}', platform.name)}
            className="flex w-8 items-center justify-center border-l border-af-border-hairline text-af-text-muted hover:bg-af-surface/60 hover:text-alien-gold transition-colors"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
        <ReportBrokenLink partnerName={platform.name} partnerUrl={platform.url} compact />
      </div>
    );
  };

  if (!club.sections) {
    return (
      <div id={id} onMouseMove={spotlightMove}
              className="af-club-anchor af-spotlight border border-af-border bg-af-surface/20 hover:bg-af-surface/40 transition-colors p-6">
        <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
          <div className="p-3 border border-af-border">{club.icon}</div>
          <AlienTag color="muted">{categoryLabel}</AlienTag>
        </div>
        <h3 className="text-xl font-bold text-alien-gold mb-3 font-nasalization">
          <Link to={`/clubs/${id}`} className="hover:text-alien-green transition-colors">{club.name}</Link>
        </h3>
        <p className="text-gray-300 mb-4 text-sm leading-relaxed">{club.description}</p>
        <div className="flex flex-wrap justify-between items-center gap-3">
          {typeof club.members === 'number' && (
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-alien-green" aria-hidden="true" />
              <span className="text-sm text-alien-green font-nasalization">
                {formatNumber(club.members, lang)} {t('fc.members')}
              </span>
            </div>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <Link to={`/clubs/${id}`} onClick={() => trackEvent('cta_click', { cta: 'view_club', page: 'clubs', club: club.name })} className="af-pill af-pill-outline inline-flex items-center gap-1.5 !text-xs whitespace-nowrap">
              {t('cd.viewClub')}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <AlienButton variant="outline" className="!text-xs" href={CLUB_JOIN_URL} onClick={joinClub}>{t('fc.join')}</AlienButton>
          </div>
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
              <h3 className="text-xl lg:text-2xl font-bold font-nasalization text-alien-green">
                {matchedPlatform && matchedProfilePath ? (
                  <Link
                    to={matchedProfilePath}
                    title={t('pw.viewProfile').replace('{name}', matchedPlatform.name)}
                    className="hover:text-alien-gold transition-colors"
                  >
                    {club.name}
                  </Link>
                ) : matchedPlatform && matchedExternalHref ? (
                  <a
                    href={matchedExternalHref}
                    target="_blank"
                    rel={matchedAffiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                    title={matchedPlatform.name}
                    onClick={() =>
                      trackEvent(
                        matchedAffiliate ? 'affiliate_click' : 'outbound_click',
                        { partner: matchedPlatform.name, host: hostLabel(matchedExternalHref), page: 'clubs', club: club.name, source: 'title' },
                      )
                    }
                    className="hover:text-alien-gold transition-colors"
                  >
                    {club.name}
                  </a>
                ) : (
                  <Link to={`/clubs/${id}`} className="hover:text-alien-gold transition-colors">{club.name}</Link>
                )}
              </h3>
              <AlienTag color="muted">{categoryLabel}</AlienTag>
            </div>
            <p className="text-gray-300 text-sm lg:text-base leading-relaxed">{club.description}</p>
            <div className="flex items-center gap-2 mt-2 text-alien-green">
              <Layers className="h-4 w-4" />
              <span className="text-xs font-nasalization">
                {platformCount}{' '}
                {needle
                  ? t(platformCount === 1 ? 'fc.platformMatching' : 'fc.platformsMatching')
                  : t(platformCount === 1 ? 'fc.platform' : 'fc.platforms')}
              </span>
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
              <Users className="h-4 w-4 text-alien-green" aria-hidden="true" />
              <span className="text-sm text-alien-green font-nasalization whitespace-nowrap">
                {formatNumber(club.members, lang)} {t('fc.members')}
              </span>
            </div>
          )}
          <AlienButton variant="outline" className="!text-xs whitespace-nowrap" href={CLUB_JOIN_URL} onClick={joinClub}>{t('fc.join')}</AlienButton>
          <Link
            to={`/clubs/${id}`}
            onClick={() => trackEvent('cta_click', { cta: 'view_club', page: 'clubs', club: club.name })}
            className="af-pill af-pill-outline inline-flex items-center justify-center gap-1.5 !text-xs whitespace-nowrap"
          >
            {t('cd.viewClub')}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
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
        <div className="relative max-w-sm">
          <Search
            aria-hidden="true"
            className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-af-text-muted"
          />
          <input
            type="search"
            value={listQuery}
            onChange={(event) => setListQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && listQuery) {
                event.preventDefault();
                setListQuery('');
              }
            }}
            placeholder={t('fc.searchListPlaceholder')}
            aria-label={t('fc.searchListAria').replace('{club}', club.name)}
            className="w-full h-9 pl-9 pr-8 bg-af-surface/40 border border-af-border text-alien-gold placeholder:text-af-text-muted font-nasalization text-[11px] focus:outline-none focus:border-alien-green/50 transition-colors"
            style={{ borderRadius: 0 }}
          />
          {listQuery && (
            <button
              type="button"
              onClick={() => setListQuery('')}
              aria-label={t('fc.clearListSearch')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-af-text-muted hover:text-alien-gold transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {needle && sections.length === 0 && (
          <p className="text-sm text-gray-400" role="status">{t('fc.noPlatformMatches')}</p>
        )}

        {sections.map((section, index) => {
          const ordered = orderPlatforms(section.platforms);
          const starters = ordered.filter((platform) => platform.starter);
          const rest = ordered.filter((platform) => !platform.starter);
          const gridClass = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-0 border-l border-t border-af-border-hairline';

          return (
            <div key={index} className="border border-af-border-hairline bg-af-surface/10 p-5 hover:border-af-border transition-colors">
              <div className="flex items-center text-alien-gold text-sm font-nasalization mb-2">
                {section.icon}
                <span className="ml-2">{section.title}</span>
              </div>
              <p className="text-sm text-gray-400 mb-4">{section.description}</p>

              {club.name === 'Δ EcoFlow' && section.platforms.some((platform) => platform.name === 'Organic Hats') ? (
                <div className="mt-4"><EcoProductCarousel /></div>
              ) : (
                <div className="space-y-5">
                  {starters.length > 0 && (
                    <div>
                      <div className="mb-2 flex items-center gap-1.5 text-[10px] font-nasalization uppercase tracking-[0.2em] text-alien-green">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        {t('start.here')}
                      </div>
                      <div className={gridClass}>{starters.map(renderPlatform)}</div>
                    </div>
                  )}
                  {rest.length > 0 && (
                    <div className={gridClass}>{rest.map(renderPlatform)}</div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FeaturedClubCard;
