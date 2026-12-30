import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ExternalLink, FileText, Layers, Sparkles } from 'lucide-react';
import AlienTag from '@/components/alien/AlienTag';
import AlienButton from '@/components/alien/AlienButton';
import PartnerLogo from '@/components/PartnerLogo';
import LinkStatusBadge from '@/components/LinkStatusBadge';
import ReportBrokenLink from '@/components/ReportBrokenLink';
import { CLUB_JOIN_URL } from '@/components/FeaturedClubCard';
import { partnerProfilePath } from '@/data/clubPartnerCatalog';
import { clubDescription, clubPath, clubsByAlpha, findClubBySlug } from '@/data/clubs';
import type { Platform } from '@/data/partners';
import { trackEvent } from '@/lib/analytics';
import { hostLabel, isAffiliateUrl, withAffiliate } from '@/lib/affiliate';
import { useSeo, type SeoOverride } from '@/hooks/useSeo';
import { useLanguage } from '@/i18n/LanguageContext';
import { translatePartnerDescription } from '@/i18n/partnerDescriptions';
import { clubCategoryLabel } from '@/i18n/content';

/**
 * Ficha fija de un club (/clubs/<slug>).
 * El contenido sale del catálogo de clubes y de las traducciones existentes:
 * descripción, secciones y socios. No inventa datos ni métricas.
 */
const ClubDetail: React.FC = () => {
  const { slug } = useParams();
  const { lang, t } = useLanguage();
  const club = findClubBySlug(slug);

  const seoOverride = useMemo<SeoOverride>(
    () =>
      club
        ? {
            title: `${club.name} — ${club.category} Club | AlienFlowSpace Clubs`,
            description: `${club.description} ${club.partnerCount} platforms listed in ${club.name}.`,
            canonicalPath: clubPath(club),
            robots: 'index, follow',
            jsonLdType: 'club',
          }
        : {
            title: 'Club not found | AlienFlowSpace Clubs',
            description: 'This club profile does not exist in the AlienFlowSpace catalogue.',
            canonicalPath: '/clubs',
            robots: 'noindex, follow',
            jsonLdType: 'none',
          },
    [club],
  );

  useSeo({ lang, override: seoOverride });

  if (!club) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16 text-center">
        <AlienTag color="gold">CLUBS</AlienTag>
        <h1 className="mt-4 text-3xl font-nasalization text-alien-green">{t('cd.notFoundTitle')}</h1>
        <p className="mt-4 text-gray-300">{t('cd.notFoundDesc')}</p>
        <Link to="/clubs" className="af-pill af-pill-outline mt-8 inline-flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('cd.back')}
        </Link>
      </div>
    );
  }

  const categoryLabel = clubCategoryLabel(t, club.category);
  const description = clubDescription(club, t);
  const others = clubsByAlpha.filter((item) => item.anchorId !== club.anchorId);

  const sections = club.sections.map((section, index) => {
    const titleKey = `cl.${club.id}.s${index + 1}.t`;
    const descKey = `cl.${club.id}.s${index + 1}.d`;
    const translatedTitle = t(titleKey);
    const translatedDescription = t(descKey);
    return {
      title: translatedTitle && translatedTitle !== titleKey ? translatedTitle : `Section ${index + 1}`,
      description: translatedDescription && translatedDescription !== descKey ? translatedDescription : '',
      platforms: [...section.platforms].sort(
        (a, b) => Number(Boolean(b.starter)) - Number(Boolean(a.starter)) || a.name.localeCompare(b.name),
      ),
    };
  });

  const joinClub = () =>
    trackEvent('outbound_click', {
      partner: 'AlienFlow Community',
      host: 't.me',
      page: 'clubs-detail',
      club: club.name,
      source: 'community',
    });

  const renderPlatform = (platform: Platform, key: string) => {
    const href = platform.url ? withAffiliate(platform.url) : undefined;
    const affiliate = isAffiliateUrl(href);
    const detailPath = partnerProfilePath(platform);
    const body = (
      <>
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
        <h3 className="text-alien-gold font-semibold text-sm mb-1 break-words">{platform.name}</h3>
        <p className="text-gray-400 text-xs leading-relaxed">
          {platform.description ? translatePartnerDescription(platform.description, lang) : t('fc.fallbackDesc')}
        </p>
        <LinkStatusBadge url={platform.url} className="mt-2" />
      </>
    );

    return (
      <div key={key} className="relative flex items-stretch border-r border-b border-af-border-hairline">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel={affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
            onClick={() =>
              trackEvent(affiliate ? 'affiliate_click' : 'outbound_click', {
                partner: platform.name,
                host: hostLabel(href),
                page: 'clubs-detail',
                club: club.name,
                source: 'partner',
              })
            }
            className="relative flex flex-1 min-w-0 flex-col p-4 transition-colors cursor-pointer hover:bg-alien-green/5"
          >
            {body}
          </a>
        ) : (
          <div className="relative flex flex-1 min-w-0 flex-col p-4 opacity-70">{body}</div>
        )}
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

  return (
    <article className="container relative z-10 mx-auto max-w-6xl px-4 py-10 md:py-14">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] text-af-text-muted">
        <Link to="/" className="hover:text-alien-gold transition-colors">{t('cd.home')}</Link>
        <span aria-hidden="true">/</span>
        <Link to="/clubs" className="hover:text-alien-gold transition-colors">{t('cd.clubs')}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-alien-gold">{club.name}</span>
      </nav>

      <Link
        to="/clubs"
        className="mt-6 inline-flex items-center gap-2 text-xs font-nasalization uppercase tracking-[0.18em] text-af-text-muted hover:text-alien-gold transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> {t('cd.back')}
      </Link>

      <header className="mt-5 border border-af-border bg-af-surface/20 p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <AlienTag color="gold">{categoryLabel}</AlienTag>
              <AlienTag color="muted">
                {club.partnerCount} {t(club.partnerCount === 1 ? 'fc.platform' : 'fc.platforms')}
              </AlienTag>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold font-nasalization text-alien-green af-heading-underline inline-block">
              {club.name}
            </h1>
            <p className="mt-4 text-gray-300 leading-relaxed max-w-3xl">{description}</p>
          </div>
          <div className="flex flex-wrap lg:flex-col gap-3 lg:items-end flex-shrink-0">
            <AlienButton variant="outline" className="!text-xs whitespace-nowrap" href={CLUB_JOIN_URL} onClick={joinClub}>
              {t('fc.join')}
            </AlienButton>
            <Link
              to="/clubs"
              className="af-pill af-pill-outline inline-flex items-center gap-1.5 !text-xs whitespace-nowrap"
            >
              {t('cl.title')}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <section className="mt-8 border border-af-border bg-af-surface/10 p-5" aria-labelledby="club-about-heading">
        <h2 id="club-about-heading" className="text-xs font-nasalization uppercase tracking-[0.2em] text-alien-gold mb-3">
          {t('cd.about')}
        </h2>
        <p className="text-sm text-gray-300 leading-relaxed max-w-4xl">
          {description}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-af-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-alien-green" aria-hidden="true" />
            {club.partnerCount} {t(club.partnerCount === 1 ? 'fc.platform' : 'fc.platforms')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-alien-green" aria-hidden="true" />
            {categoryLabel}
          </span>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="club-partners-heading">
        <div className="flex items-center gap-3 mb-3">
          <AlienTag color="green">{t('cd.partnersTag')}</AlienTag>
        </div>
        <h2 id="club-partners-heading" className="text-2xl md:text-3xl font-bold font-nasalization text-alien-green af-heading-underline inline-block">
          {t('cd.partnersTitle')}
        </h2>
        <p className="mt-4 mb-6 max-w-3xl text-sm text-gray-400 leading-relaxed">{t('cd.partnersDesc')}</p>

        <div className="space-y-6">
          {sections.map((section, index) => (
            <section
              key={`${club.id}-${index}`}
              aria-labelledby={`club-section-${index}`}
              className="border border-af-border-hairline bg-af-surface/10 p-5"
            >
              <div className="flex items-start gap-3 mb-4">
                <Layers className="h-4 w-4 mt-0.5 flex-shrink-0 text-alien-gold" aria-hidden="true" />
                <div>
                  <h3 id={`club-section-${index}`} className="text-lg font-bold font-nasalization text-alien-gold">
                    {section.title}
                  </h3>
                  {section.description && (
                    <p className="mt-1 text-sm text-gray-400 leading-relaxed max-w-3xl">{section.description}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-0 border-l border-t border-af-border-hairline">
                {section.platforms.map((platform, pIndex) =>
                  renderPlatform(platform, `${club.id}-${index}-${platform.name}-${pIndex}`),
                )}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section className="mt-14" aria-labelledby="other-clubs-heading">
        <div className="flex items-center gap-3 mb-3">
          <AlienTag color="muted">{t('cl.otherTag')}</AlienTag>
        </div>
        <h2 id="other-clubs-heading" className="text-2xl font-bold font-nasalization text-alien-green af-heading-underline inline-block">
          {t('cd.otherTitle')}
        </h2>
        <p className="mt-4 mb-6 max-w-3xl text-sm text-gray-400 leading-relaxed">{t('cd.otherDesc')}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {others.map((item) => (
            <Link
              key={item.anchorId}
              to={clubPath(item)}
              className="group flex items-center justify-between gap-3 border border-af-border-hairline bg-af-surface/10 p-4 transition-colors hover:border-alien-gold/40 hover:bg-af-surface/30"
            >
              <span className="min-w-0">
                <span className="block text-sm text-alien-gold group-hover:text-alien-green transition-colors">
                  {item.name}
                </span>
                <span className="mt-1 block text-[11px] text-af-text-muted">
                  {clubCategoryLabel(t, item.category)} · {item.partnerCount}{' '}
                  {t(item.partnerCount === 1 ? 'fc.platform' : 'fc.platforms')}
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 flex-shrink-0 text-af-text-muted group-hover:text-alien-green transition-colors" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
};

export default ClubDetail;
