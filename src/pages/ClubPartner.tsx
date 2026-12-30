import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ExternalLink } from 'lucide-react';
import PartnerLogo from '@/components/PartnerLogo';
import LinkStatusBadge from '@/components/LinkStatusBadge';
import ReportBrokenLink from '@/components/ReportBrokenLink';
import AlienTag from '@/components/alien/AlienTag';
import {
  clubOnlyPartnersIndex,
  findClubPartner,
  partnerProfilePath,
  type ClubPartnerEntry,
} from '@/data/clubPartnerCatalog';
import { clubDescription, clubPath } from '@/data/clubs';
import { trackEvent } from '@/lib/analytics';
import { hostLabel, isAffiliateUrl, withAffiliate } from '@/lib/affiliate';
import { useSeo, type SeoOverride } from '@/hooks/useSeo';
import { useLanguage } from '@/i18n/LanguageContext';
import { clubCategoryLabel } from '@/i18n/content';
import { translatePartnerDescription } from '@/i18n/partnerDescriptions';

/**
 * Ficha fija de un socio que solo está en Clubs (/clubs/partners/<slug>).
 * Muestra su categoría (club), descripción y enlace oficial, con los mismos
 * datos del catálogo que usa Academy. No inventa precios ni valoraciones.
 */
const ClubPartner: React.FC = () => {
  const { slug } = useParams();
  const { lang, t } = useLanguage();
  const entry = findClubPartner(slug);

  const related = useMemo<ClubPartnerEntry[]>(() => {
    if (!entry) return [];
    const seen = new Set<string>([`${entry.partner.name}|${entry.partner.url ?? ''}`]);
    const items: ClubPartnerEntry[] = [];
    for (const membership of entry.memberships) {
      for (const section of membership.club.sections) {
        for (const partner of section.platforms) {
          if (!partner.url) continue;
          const key = `${partner.name}|${partner.url}`;
          if (seen.has(key)) continue;
          const match = clubOnlyPartnersIndex.find(
            (item) => item.partner.name === partner.name && item.partner.url === partner.url,
          );
          if (!match) continue;
          seen.add(key);
          items.push(match);
          if (items.length >= 6) return items;
        }
      }
    }
    return items;
  }, [entry]);

  const seoOverride = useMemo<SeoOverride>(() => {
    if (!entry) {
      return {
        title: `${t('pd.notFound')} | AlienFlowSpace Clubs`,
        description: t('pd.notFoundClubs'),
        canonicalPath: '/clubs',
        robots: 'noindex, follow',
        jsonLdType: 'none',
      };
    }
    const description =
      translatePartnerDescription(entry.partner.description, lang) ||
      t('pd.listedClub').replace('{name}', entry.partner.name).replace('{club}', entry.primaryClub.name);
    return {
      title: `${entry.partner.name} — ${entry.primaryClub.name} | AlienFlowSpace Clubs`,
      description: `${entry.partner.name}: ${description.trim().replace(/[.!?]+$/, '')}. ${t('pd.metaSee')}.`,
      canonicalPath: `/clubs/partners/${entry.slug}`,
      robots: 'index, follow',
      jsonLdType: 'none',
    };
  }, [entry, lang, t]);

  useSeo({ lang, override: seoOverride });

  if (!entry) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16 text-center">
        <AlienTag color="gold">{t('nav.clubs')}</AlienTag>
        <h1 className="mt-4 text-3xl font-nasalization text-alien-green">{t('pd.notFound')}</h1>
        <p className="mt-4 text-gray-300">{t('pd.notFoundClubs')}</p>
        <Link to="/clubs" className="af-pill af-pill-outline mt-8 inline-flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('pd.backClubs')}
        </Link>
      </div>
    );
  }

  const { partner, primaryClub, memberships } = entry;
  const href = partner.url ? withAffiliate(partner.url) : undefined;
  const affiliate = isAffiliateUrl(href);
  const primaryCategory = clubCategoryLabel(t, primaryClub.category);
  const primaryDescription = clubDescription(primaryClub, t);
  const partnerDescription = translatePartnerDescription(partner.description, lang);

  const trackPartnerClick = (source: string) => {
    if (!href) return;
    trackEvent(affiliate ? 'affiliate_click' : 'outbound_click', {
      partner: partner.name,
      host: hostLabel(href),
      page: 'clubs-partner-detail',
      club: primaryClub.name,
      source,
    });
  };

  const uniqueMemberships = memberships.filter(
    (membership, index, list) =>
      list.findIndex((item) => item.club.anchorId === membership.club.anchorId) === index,
  );

  return (
    <article className="container relative z-10 mx-auto max-w-5xl px-4 py-10 md:py-14">
      <nav aria-label={t('pd.breadcrumb')} className="flex flex-wrap items-center gap-2 text-[11px] text-af-text-muted">
        <Link to="/" className="hover:text-alien-gold transition-colors">{t('cd.home')}</Link>
        <span aria-hidden="true">/</span>
        <Link to="/clubs" className="hover:text-alien-gold transition-colors">{t('cd.clubs')}</Link>
        <span aria-hidden="true">/</span>
        <Link to={clubPath(primaryClub)} className="hover:text-alien-gold transition-colors">
          {primaryClub.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-alien-gold">{partner.name}</span>
      </nav>

      <Link
        to={clubPath(primaryClub)}
        className="mt-6 inline-flex items-center gap-2 text-xs font-nasalization uppercase tracking-[0.18em] text-af-text-muted hover:text-alien-gold transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> {t('pd.backToClub').replace('{club}', primaryClub.name)}
      </Link>

      <header className="mt-5 border border-af-border bg-af-surface/20 p-6 md:p-8">
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          <PartnerLogo
            name={partner.name}
            logo={partner.logo}
            url={partner.url}
            faviconDomain={partner.faviconDomain}
            className="w-20 h-20"
            dark={partner.dark}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <AlienTag color="gold">{primaryClub.name}</AlienTag>
              <AlienTag color="muted">{primaryCategory}</AlienTag>
              {partner.starter && <AlienTag color="green">{t('pd.startHere')}</AlienTag>}
            </div>
            <h1 className="text-3xl md:text-5xl font-bold font-nasalization text-alien-green af-heading-underline inline-block">
              {partner.name}
            </h1>
            <p className="mt-4 text-gray-300 leading-relaxed max-w-3xl">
              {partnerDescription || t('pd.listedClub').replace('{name}', partner.name).replace('{club}', primaryClub.name)}
            </p>
            {href && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={href}
                  target="_blank"
                  rel={affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                  onClick={() => trackPartnerClick('clubs-partner-detail')}
                  className="af-pill af-pill-primary inline-flex items-center gap-2"
                >
                  {t('pd.visit')} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <span className="text-[11px] text-af-text-muted">{hostLabel(href)}</span>
                <LinkStatusBadge url={partner.url} />
                <ReportBrokenLink partnerName={partner.name} partnerUrl={partner.url} />
              </div>
            )}
            {affiliate && (
              <p className="mt-3 text-[11px] text-af-text-muted">
                {t('pd.affiliate')}
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <section className="border border-af-border bg-af-surface/10 p-5">
          <h2 className="text-xs font-nasalization uppercase tracking-[0.2em] text-alien-gold mb-3">{t('pd.overview')}</h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            {t('pd.listedClubCat').replace('{name}', partner.name).replace('{club}', primaryClub.name).replace('{category}', primaryCategory)}
            {primaryDescription ? ` ${primaryDescription}` : ''}
            {partnerDescription ? ` ${partnerDescription}` : ''}
            {' '}{t('pd.providerNote')}
          </p>
        </section>
        <section className="border border-af-border bg-af-surface/10 p-5">
          <h2 className="text-xs font-nasalization uppercase tracking-[0.2em] text-alien-gold mb-3">{t('pd.category')}</h2>
          <p className="text-sm text-gray-300 leading-relaxed mb-3">
            {primaryCategory} · {t('pd.platformsClub').replace('{count}', String(primaryClub.partnerCount))}
          </p>
          <ul className="space-y-2 text-sm">
            {uniqueMemberships.map(({ club }) => (
              <li key={club.anchorId}>
                <Link to={clubPath(club)} className="text-alien-gold hover:text-alien-green transition-colors">
                  {club.name}
                </Link>
                <span className="text-af-text-muted"> · {clubCategoryLabel(t, club.category)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="border border-af-border bg-af-surface/10 p-5">
          <h2 className="text-xs font-nasalization uppercase tracking-[0.2em] text-alien-gold mb-3">{t('pd.officialLink')}</h2>
          {href ? (
            <>
              <a
                href={href}
                target="_blank"
                rel={affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                onClick={() => trackPartnerClick('clubs-partner-official')}
                className="inline-flex max-w-full items-center gap-1.5 text-sm text-alien-gold hover:text-alien-green transition-colors"
              >
                <span className="truncate">{hostLabel(href)}</span>
                <ExternalLink className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
              </a>
              <p className="mt-3 text-xs text-gray-400 leading-relaxed">
                {t('pd.openOfficial')}
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-300">{t('pd.noLink')}</p>
          )}
        </section>
      </div>

      {related.length > 0 && (
        <section className="mt-10" aria-labelledby="related-heading">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <AlienTag color="green">{t('pd.moreInClub').replace('{club}', primaryClub.name.replace(/^Δ\s*/, '').toUpperCase())}</AlienTag>
          </div>
          <h2 id="related-heading" className="text-2xl font-bold font-nasalization text-alien-green mb-4">
            {t('pd.moreClubPlatforms')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {related.map((item) => {
              const itemPath = partnerProfilePath(item.partner);
              const itemBody = (
                <>
                  <PartnerLogo
                    name={item.partner.name}
                    logo={item.partner.logo}
                    url={item.partner.url}
                    faviconDomain={item.partner.faviconDomain}
                    className="w-11 h-11"
                    dark={item.partner.dark}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-alien-gold group-hover:text-alien-green transition-colors line-clamp-1">
                      {item.partner.name}
                    </span>
                    <span className="block text-[11px] text-af-text-muted line-clamp-1">
                      {translatePartnerDescription(item.partner.description, lang) || item.primaryClub.name}
                    </span>
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-af-text-muted group-hover:text-alien-green" aria-hidden="true" />
                </>
              );
              const className =
                'group flex flex-1 min-w-0 items-center gap-3 border border-af-border-hairline bg-af-surface/20 p-3 transition-colors hover:bg-af-surface/30';
              return itemPath ? (
                <Link key={item.slug} to={itemPath} className={className}>
                  {itemBody}
                </Link>
              ) : (
                <Link key={item.slug} to={clubPath(item.primaryClub)} className={className}>
                  {itemBody}
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
};

export default ClubPartner;
