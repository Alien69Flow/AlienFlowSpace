import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ExternalLink } from 'lucide-react';
import PartnerLogo from '@/components/PartnerLogo';
import LinkStatusBadge from '@/components/LinkStatusBadge';
import ReportBrokenLink from '@/components/ReportBrokenLink';
import AlienTag from '@/components/alien/AlienTag';
import {
  academyPartnersIndex,
  findAcademyPartner,
  type AcademyPartnerEntry,
} from '@/data/academyCatalog';
import { trackEvent } from '@/lib/analytics';
import { hostLabel, isAffiliateUrl, withAffiliate } from '@/lib/affiliate';
import { useSeo, type SeoOverride } from '@/hooks/useSeo';
import { useLanguage } from '@/i18n/LanguageContext';
import { partnerCategoryLabel, partnerCategorySlug } from '@/i18n/content';
import { translatePartnerDescription } from '@/i18n/partnerDescriptions';

const pricingLabel = (pricing: 'free' | 'paid' | undefined, t: (key: string) => string) =>
  pricing === 'free' ? t('pd.free') : pricing === 'paid' ? t('pd.paid') : t('pd.notListed');

const sentence = (text?: string): string => {
  const trimmed = text?.trim();
  if (!trimmed) return '';
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
};

/**
 * Ficha fija de una plataforma de Academy (/academy/<slug>).
 * La reseña es factual: catálogo, categoría y enlace oficial. No inventa
 * precios, cupones ni valoraciones; esos datos los fija la propia plataforma.
 */
const AcademyPartner: React.FC = () => {
  const { slug } = useParams();
  const { lang, t } = useLanguage();
  const entry = findAcademyPartner(slug);

  const alternatives = useMemo<AcademyPartnerEntry[]>(
    () =>
      entry
        ? academyPartnersIndex
            .filter((item) => item.category.label === entry.category.label && item.slug !== entry.slug)
            .slice(0, 6)
        : [],
    [entry],
  );

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() =>
    alternatives.slice(0, 2).map((item) => item.slug),
  );

  useEffect(() => {
    setSelectedSlugs(alternatives.slice(0, 2).map((item) => item.slug));
  }, [alternatives]);

  const seoOverride = useMemo<SeoOverride>(() => {
    if (!entry) {
      return {
        title: `${t('pd.notFound')} | AlienFlowSpace Academy`,
        description: t('pd.notFoundAcademy'),
        canonicalPath: '/academy',
        robots: 'noindex, follow',
        jsonLdType: 'none',
      };
    }
    const categoryLabel = partnerCategoryLabel(t, entry.category.label);
    const description =
      translatePartnerDescription(entry.partner.description, lang) ||
      t('pd.listedAcademy').replace('{name}', entry.partner.name).replace('{category}', categoryLabel);
    return {
      title: `${entry.partner.name} — ${categoryLabel} | AlienFlowSpace Academy`,
      description: `${entry.partner.name}: ${description.trim().replace(/[.!?]+$/, '')}. ${t('pd.metaSee')}.`,
      canonicalPath: `/academy/${entry.slug}`,
      robots: 'index, follow',
      jsonLdType: 'none',
    };
  }, [entry, lang, t]);

  useSeo({ lang, override: seoOverride });

  if (!entry) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16 text-center">
        <AlienTag color="gold">{t('nav.academy')}</AlienTag>
        <h1 className="mt-4 text-3xl font-nasalization text-alien-green">{t('pd.notFound')}</h1>
        <p className="mt-4 text-gray-300">{t('pd.notFoundAcademy')}</p>
        <Link to="/academy" className="af-pill af-pill-outline mt-8 inline-flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('pd.backAcademy')}
        </Link>
      </div>
    );
  }

  const { partner, category } = entry;
  const categoryLabel = partnerCategoryLabel(t, category.label);
  const categorySlug = partnerCategorySlug(category.label);
  const categorySummary = categorySlug ? t(`cat.${categorySlug}.s`) : category.summary;
  const description = translatePartnerDescription(partner.description, lang);
  const href = partner.url ? withAffiliate(partner.url) : undefined;
  const affiliate = isAffiliateUrl(href);
  const sameCategoryCount = academyPartnersIndex.filter((item) => item.category.label === category.label).length;
  const compared = [entry, ...alternatives.filter((item) => selectedSlugs.includes(item.slug))];
  const showLanguageRow = compared.some((item) => Boolean(item.partner.language));
  const showTagsRow = compared.some((item) => Boolean(item.partner.tags?.length));
  const hasAffiliateCompare = compared.some((item) =>
    item.partner.url ? isAffiliateUrl(withAffiliate(item.partner.url)) : false,
  );

  const trackPartnerClick = (item: AcademyPartnerEntry, page: string) => {
    const itemHref = item.partner.url ? withAffiliate(item.partner.url) : undefined;
    if (!itemHref) return;
    const itemAffiliate = isAffiliateUrl(itemHref);
    trackEvent(itemAffiliate ? 'affiliate_click' : 'outbound_click', {
      partner: item.partner.name,
      host: hostLabel(itemHref),
      page,
      club: item.category.label,
      source: 'partner',
    });
  };

  const toggleCompare = (itemSlug: string) => {
    setSelectedSlugs((current) => {
      if (current.includes(itemSlug)) return current.filter((value) => value !== itemSlug);
      return current.length >= 3 ? current : [...current, itemSlug];
    });
  };

  return (
    <article className="container relative z-10 mx-auto max-w-5xl px-4 py-10 md:py-14">
      <Link
        to="/academy"
        className="inline-flex items-center gap-2 text-xs font-nasalization uppercase tracking-[0.18em] text-af-text-muted hover:text-alien-gold transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> {t('pd.backAcademy')}
      </Link>

      <header className="mt-6 border border-af-border bg-af-surface/20 p-6 md:p-8">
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
              <AlienTag color="gold">{categoryLabel}</AlienTag>
              {partner.starter && <AlienTag color="green">{t('pd.startHere')}</AlienTag>}
              {partner.language && <AlienTag color="muted">{partner.language.toUpperCase()}</AlienTag>}
              {partner.pricing && (
                <AlienTag color="muted">{partner.pricing === 'free' ? t('pd.free') : t('pd.paid')}</AlienTag>
              )}
            </div>
            <h1 className="text-3xl md:text-5xl font-bold font-nasalization text-alien-green af-heading-underline inline-block">
              {partner.name}
            </h1>
            <p className="mt-4 text-gray-300 leading-relaxed max-w-3xl">
              {description || t('pd.listedAcademy').replace('{name}', partner.name).replace('{category}', categoryLabel)}
            </p>
            {partner.tags && partner.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {partner.tags.map((tag) => (
                  <AlienTag key={tag} color="muted">{tag}</AlienTag>
                ))}
              </div>
            )}
            {href && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={href}
                  target="_blank"
                  rel={affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                  onClick={() => trackPartnerClick(entry, 'academy-detail')}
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
            {t('pd.listedAcademyCat').replace('{name}', partner.name).replace('{category}', categoryLabel)}
            {categorySummary ? ` ${categorySummary}` : ''}
            {description ? ` ${sentence(description)}` : ''}
            {partner.starter ? ` ${t('pd.starterNote')}` : ''}
            {' '}{t('pd.providerNote')}
          </p>
        </section>
        <section className="border border-af-border bg-af-surface/10 p-5">
          <h2 className="text-xs font-nasalization uppercase tracking-[0.2em] text-alien-gold mb-3">{t('pd.pricing')}</h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            {partner.pricing
              ? t('pd.priceListed').replace('{pricing}', (partner.pricing === 'free' ? t('pd.free') : t('pd.paid')).toLowerCase())
              : t('pd.priceNone')}
          </p>
        </section>
        <section className="border border-af-border bg-af-surface/10 p-5">
          <h2 className="text-xs font-nasalization uppercase tracking-[0.2em] text-alien-gold mb-3">{t('pd.category')}</h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            {categoryLabel} · {t('pd.platformsCategory').replace('{count}', String(sameCategoryCount))}
          </p>
        </section>
      </div>

      {alternatives.length > 0 && (
        <section className="mt-10" aria-labelledby="alternatives-heading">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <AlienTag color="green">{t('pd.alternatives')}</AlienTag>
            </div>
            <span className="text-[11px] text-af-text-muted">
              {t('pd.selectCompare').replace('{selected}', String(selectedSlugs.length))}
            </span>
          </div>
          <h2 id="alternatives-heading" className="text-2xl font-bold font-nasalization text-alien-green mb-2">
            {t('pd.moreIn').replace('{category}', categoryLabel)}
          </h2>
          <p className="mb-5 max-w-3xl text-sm text-gray-400 leading-relaxed">
            {t('pd.compareIntro')}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {alternatives.map((item) => {
              const selected = selectedSlugs.includes(item.slug);
              const disabled = !selected && selectedSlugs.length >= 3;
              return (
                <div
                  key={item.slug}
                  className={`flex items-stretch border transition-colors ${
                    selected
                      ? 'border-alien-gold/60 bg-af-surface/40'
                      : 'border-af-border-hairline bg-af-surface/20'
                  }`}
                >
                  <label
                    className="flex items-center pl-3 cursor-pointer"
                    title={t('pd.compare').replace('{name}', item.partner.name)}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      disabled={disabled}
                      onChange={() => toggleCompare(item.slug)}
                      aria-label={t('pd.compare').replace('{name}', item.partner.name)}
                      className="h-4 w-4 cursor-pointer accent-alien-gold disabled:cursor-not-allowed disabled:opacity-30"
                    />
                  </label>
                  <Link
                    to={`/academy/${item.slug}`}
                    className="group flex flex-1 min-w-0 items-center gap-3 p-3 hover:bg-af-surface/30 transition-colors"
                  >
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
                        {translatePartnerDescription(item.partner.description, lang) || categoryLabel}
                      </span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-af-text-muted group-hover:text-alien-green" aria-hidden="true" />
                  </Link>
                </div>
              );
            })}
          </div>

          {compared.length > 1 && (
            <div className="mt-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold font-nasalization text-alien-green">{t('pd.comparison')}</h3>
                <span className="text-[11px] text-af-text-muted">
                  {t('pd.catData').replace('{count}', String(compared.length))}
                </span>
              </div>
              <div className="overflow-x-auto border border-af-border bg-af-surface/10">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <caption className="sr-only">
                    {t('pd.caption').replace('{names}', compared.map((item) => item.partner.name).join(', '))}
                  </caption>
                  <thead>
                    <tr className="border-b border-af-border">
                      <th scope="col" className="w-32 p-3 text-[10px] font-nasalization uppercase tracking-[0.18em] text-alien-gold">
                        {t('pd.field')}
                      </th>
                      {compared.map((item) => (
                        <th key={item.slug} scope="col" className="p-3 align-top">
                          <div className="flex items-center gap-2">
                            <PartnerLogo
                              name={item.partner.name}
                              logo={item.partner.logo}
                              url={item.partner.url}
                              faviconDomain={item.partner.faviconDomain}
                              className="w-8 h-8"
                              dark={item.partner.dark}
                            />
                            <span className="min-w-0">
                              {item.slug === entry.slug ? (
                                <span className="block text-sm text-alien-gold">{item.partner.name}</span>
                              ) : (
                                <Link
                                  to={`/academy/${item.slug}`}
                                  className="block text-sm text-alien-gold hover:text-alien-green transition-colors"
                                >
                                  {item.partner.name}
                                </Link>
                              )}
                              {item.slug === entry.slug && (
                                <span className="block text-[9px] uppercase tracking-wider text-alien-green">
                                  {t('pd.thisPlatform')}
                                </span>
                              )}
                            </span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-xs text-gray-300">
                    <tr className="border-b border-af-border-hairline">
                      <th scope="row" className="p-3 align-top text-[10px] font-nasalization uppercase tracking-[0.16em] text-af-text-muted">
                        {t('pd.category')}
                      </th>
                      {compared.map((item) => (
                        <td key={item.slug} className="p-3 align-top">{partnerCategoryLabel(t, item.category.label)}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-af-border-hairline">
                      <th scope="row" className="p-3 align-top text-[10px] font-nasalization uppercase tracking-[0.16em] text-af-text-muted">
                        {t('pd.description')}
                      </th>
                      {compared.map((item) => (
                        <td key={item.slug} className="p-3 align-top leading-relaxed">
                          {translatePartnerDescription(item.partner.description, lang) || t('pd.noDesc')}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-af-border-hairline">
                      <th scope="row" className="p-3 align-top text-[10px] font-nasalization uppercase tracking-[0.16em] text-af-text-muted">
                        {t('pd.access')}
                      </th>
                      {compared.map((item) => (
                        <td key={item.slug} className="p-3 align-top">{pricingLabel(item.partner.pricing, t)}</td>
                      ))}
                    </tr>
                    {showLanguageRow && (
                      <tr className="border-b border-af-border-hairline">
                        <th scope="row" className="p-3 align-top text-[10px] font-nasalization uppercase tracking-[0.16em] text-af-text-muted">
                          {t('pd.language')}
                        </th>
                        {compared.map((item) => (
                          <td key={item.slug} className="p-3 align-top">
                            {item.partner.language ? item.partner.language.toUpperCase() : t('pd.notListed')}
                          </td>
                        ))}
                      </tr>
                    )}
                    {showTagsRow && (
                      <tr className="border-b border-af-border-hairline">
                        <th scope="row" className="p-3 align-top text-[10px] font-nasalization uppercase tracking-[0.16em] text-af-text-muted">
                          {t('pd.tags')}
                        </th>
                        {compared.map((item) => (
                          <td key={item.slug} className="p-3 align-top">
                            {item.partner.tags && item.partner.tags.length ? item.partner.tags.join(', ') : t('pd.notListed')}
                          </td>
                        ))}
                      </tr>
                    )}
                    <tr className="border-b border-af-border-hairline">
                      <th scope="row" className="p-3 align-top text-[10px] font-nasalization uppercase tracking-[0.16em] text-af-text-muted">
                        {t('pd.startHere')}
                      </th>
                      {compared.map((item) => (
                        <td key={item.slug} className="p-3 align-top">
                          {item.partner.starter ? t('pd.yes') : '—'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row" className="p-3 align-top text-[10px] font-nasalization uppercase tracking-[0.16em] text-af-text-muted">
                        {t('pd.officialSite')}
                      </th>
                      {compared.map((item) => {
                        const itemHref = item.partner.url ? withAffiliate(item.partner.url) : undefined;
                        const itemAffiliate = isAffiliateUrl(itemHref);
                        return (
                          <td key={item.slug} className="p-3 align-top">
                            {itemHref ? (
                              <div className="flex flex-col items-start gap-1.5">
                                <a
                                  href={itemHref}
                                  target="_blank"
                                  rel={itemAffiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                                  onClick={() => trackPartnerClick(item, 'academy-compare')}
                                  className="inline-flex max-w-full items-center gap-1 text-alien-gold hover:text-alien-green transition-colors"
                                >
                                  <span className="truncate">{hostLabel(itemHref)}</span>
                                  <ArrowUpRight className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
                                </a>
                                <LinkStatusBadge url={item.partner.url} />
                                <ReportBrokenLink partnerName={item.partner.name} partnerUrl={item.partner.url} compact className="!border-0 !w-auto" />
                              </div>
                            ) : (
                              <span>{t('pd.notListed')}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
              {hasAffiliateCompare && (
                <p className="mt-2 text-[11px] text-af-text-muted">
                  {t('pd.sponsoredCompare')}
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </article>
  );
};

export default AcademyPartner;
