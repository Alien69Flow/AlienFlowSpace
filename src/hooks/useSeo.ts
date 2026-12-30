import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  getSeoMeta,
  buildCanonical,
  SITE_URL,
  type SupportedLang,
} from '@/lib/seo';
import { generateJsonLd } from '@/lib/structuredData';

export interface SeoOverride {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage?: string;
  robots?: string;
  jsonLdType?: 'organization' | 'website' | 'course' | 'product' | 'breadcrumb' | 'club' | 'faq' | 'none';
}

interface UseSeoOptions {
  lang?: SupportedLang;
  override?: SeoOverride;
}

const OG_LOCALE: Record<SupportedLang, string> = {
  en: 'en_US',
  es: 'es_ES',
  pt: 'pt_BR',
  fr: 'fr_FR',
  zh: 'zh_CN',
  hi: 'hi_IN',
  ja: 'ja_JP',
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]:not([hreflang])`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(id: string, data: Record<string, unknown>): void {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

function removeJsonLd(id: string): void {
  const el = document.getElementById(id);
  if (el) el.remove();
}

export function useSeo({ lang = 'en', override }: UseSeoOptions = {}): void {
  const location = useLocation();
  const path = location.pathname;

  useEffect(() => {
    // URLs stay canonical in English. Remove old alternates left in the document.
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());

    const meta = getSeoMeta(path);
    if (!meta && !override) return;

    const title = override?.title ?? meta?.title[lang] ?? meta?.title.en ?? '';
    const description = override?.description ?? meta?.description[lang] ?? meta?.description.en ?? '';
    const canonical = buildCanonical(override?.canonicalPath ?? path);
    const ogImage = override?.ogImage
      ? override.ogImage.startsWith('http') ? override.ogImage : `${SITE_URL}${override.ogImage}`
      : meta?.ogImage
        ? meta.ogImage.startsWith('http') ? meta.ogImage : `${SITE_URL}${meta.ogImage}`
        : `${SITE_URL}/lovable-uploads/ALogo.png`;

    document.title = title;
    upsertMeta('name', 'description', description);
    if (meta?.keywords?.length) {
      upsertMeta('name', 'keywords', meta.keywords.join(', '));
    }
    upsertMeta('name', 'robots', override?.robots ?? (meta?.noindex ? 'noindex, follow' : 'index, follow'));

    upsertLink('canonical', canonical);

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('property', 'og:type', meta?.type || 'website');
    upsertMeta('property', 'og:locale', OG_LOCALE[lang]);
    upsertMeta('property', 'og:site_name', 'AlienFlowSpace DAO');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImage);

    const jsonLdType = override?.jsonLdType ?? meta?.jsonLdType ?? 'none';
    if (jsonLdType === 'none') {
      removeJsonLd('af-jsonld-page');
    } else {
      const data = generateJsonLd({
        path,
        lang,
        type: jsonLdType as 'organization' | 'website' | 'course' | 'product' | 'breadcrumb' | 'club' | 'faq' | 'none',
      });
      if (data) upsertJsonLd('af-jsonld-page', data);
    }

    if (!meta?.noindex && !override && meta) {
      const breadcrumb = generateJsonLd({ path, lang, type: 'breadcrumb' });
      if (breadcrumb) upsertJsonLd('af-jsonld-breadcrumb', breadcrumb);
    } else {
      removeJsonLd('af-jsonld-breadcrumb');
    }
  }, [path, lang, override]);
}
