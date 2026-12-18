import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ExternalLink } from 'lucide-react';
import PartnerLogo from '@/components/PartnerLogo';
import AlienTag from '@/components/alien/AlienTag';
import { academyPartnersIndex, findAcademyPartner } from '@/data/academyCatalog';
import { trackEvent } from '@/lib/analytics';
import { hostLabel, isAffiliateUrl, withAffiliate } from '@/lib/affiliate';
import { useSeo, type SeoOverride } from '@/hooks/useSeo';
import { useLanguage } from '@/i18n/LanguageContext';

/**
 * Ficha fija de una plataforma de Academy (/academy/<slug>).
 * La reseña es factual: catálogo, categoría y enlace oficial. No inventa
 * precios, cupones ni valoraciones; esos datos los fija la propia plataforma.
 */
const AcademyPartner: React.FC = () => {
  const { slug } = useParams();
  const { lang } = useLanguage();
  const entry = findAcademyPartner(slug);

  const seoOverride = useMemo<SeoOverride>(
    () =>
      entry
        ? {
            title: `${entry.partner.name} — ${entry.category.label} | AlienFlowSpace Academy`,
            description: `${entry.partner.name}: ${entry.partner.description || 'learning platform listed in AlienFlowSpace Academy'}. See category, alternatives and the official link.`,
            canonicalPath: `/academy/${entry.slug}`,
            robots: 'index, follow',
            jsonLdType: 'none',
          }
        : {
            title: 'Platform not found | AlienFlowSpace Academy',
            description: 'This Academy platform profile does not exist.',
            canonicalPath: '/academy',
            robots: 'noindex, follow',
            jsonLdType: 'none',
          },
    [entry],
  );

  useSeo({ lang, override: seoOverride });

  if (!entry) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16 text-center">
        <AlienTag color="gold">ACADEMY</AlienTag>
        <h1 className="mt-4 text-3xl font-nasalization text-alien-green">Platform not found</h1>
        <p className="mt-4 text-gray-300">The profile you asked for is not in the Academy catalogue.</p>
        <Link to="/academy" className="af-pill af-pill-outline mt-8 inline-flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Academy
        </Link>
      </div>
    );
  }

  const { partner, category } = entry;
  const href = partner.url ? withAffiliate(partner.url) : undefined;
  const affiliate = isAffiliateUrl(href);
  const alternatives = academyPartnersIndex
    .filter((item) => item.category.label === category.label && item.slug !== entry.slug)
    .slice(0, 6);
  const sameCategoryCount = academyPartnersIndex.filter((item) => item.category.label === category.label).length;

  const onClick = () => {
    if (!href) return;
    trackEvent(affiliate ? 'affiliate_click' : 'outbound_click', {
      partner: partner.name,
      host: hostLabel(href),
      page: 'academy-detail',
      club: category.label,
      source: 'partner',
    });
  };

  return (
    <article className="container relative z-10 mx-auto max-w-5xl px-4 py-10 md:py-14">
      <Link
        to="/academy"
        className="inline-flex items-center gap-2 text-xs font-nasalization uppercase tracking-[0.18em] text-af-text-muted hover:text-alien-gold transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Academy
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
              <AlienTag color="gold">{category.label}</AlienTag>
              {partner.language && <AlienTag color="muted">{partner.language.toUpperCase()}</AlienTag>}
              {partner.pricing && (
                <AlienTag color="muted">{partner.pricing === 'free' ? 'FREE' : 'PAID'}</AlienTag>
              )}
            </div>
            <h1 className="text-3xl md:text-5xl font-bold font-nasalization text-alien-green af-heading-underline inline-block">
              {partner.name}
            </h1>
            <p className="mt-4 text-gray-300 leading-relaxed max-w-3xl">
              {partner.description || `${partner.name} is listed in the ${category.label} collection of AlienFlowSpace Academy.`}
            </p>
            {href && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={href}
                  target="_blank"
                  rel={affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
                  onClick={onClick}
                  className="af-pill af-pill-primary inline-flex items-center gap-2"
                >
                  Visit official site <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <span className="text-[11px] text-af-text-muted">{hostLabel(href)}</span>
              </div>
            )}
            {affiliate && (
              <p className="mt-3 text-[11px] text-af-text-muted">
                Affiliate link: AlienFlowSpace may earn a commission if you sign up, at no extra cost to you.
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <section className="border border-af-border bg-af-surface/10 p-5">
          <h2 className="text-xs font-nasalization uppercase tracking-[0.2em] text-alien-gold mb-3">Overview</h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            {partner.name} is part of the {category.label} category in AlienFlowSpace Academy.
            {partner.description ? ` ${partner.description}.` : ''} Features, availability and terms are set by the provider.
          </p>
        </section>
        <section className="border border-af-border bg-af-surface/10 p-5">
          <h2 className="text-xs font-nasalization uppercase tracking-[0.2em] text-alien-gold mb-3">Pricing</h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            No fixed price is listed here. Check the current plans and any free tier on the official website.
          </p>
        </section>
        <section className="border border-af-border bg-af-surface/10 p-5">
          <h2 className="text-xs font-nasalization uppercase tracking-[0.2em] text-alien-gold mb-3">Category</h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            {category.label} · {sameCategoryCount} platforms in this category.
          </p>
        </section>
      </div>

      {alternatives.length > 0 && (
        <section className="mt-10">
          <div className="flex items-center gap-3 mb-4">
            <AlienTag color="green">ALTERNATIVES</AlienTag>
          </div>
          <h2 className="text-2xl font-bold font-nasalization text-alien-green mb-5">
            More in {category.label}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {alternatives.map((item) => (
              <Link
                key={item.slug}
                to={`/academy/${item.slug}`}
                className="group flex items-center gap-3 border border-af-border-hairline bg-af-surface/20 p-3 hover:border-alien-green/40 hover:bg-af-surface/40 transition-colors"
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
                    {item.partner.description || category.label}
                  </span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-af-text-muted group-hover:text-alien-green" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
};

export default AcademyPartner;
