import type { SupportedLang } from './seo';

/** Locale for each selector language, so digits follow the active language. */
const NUMBER_LOCALES: Record<SupportedLang, string> = {
  en: 'en-US',
  es: 'es-ES',
  pt: 'pt-PT',
  fr: 'fr-FR',
  zh: 'zh-CN',
  hi: 'hi-IN',
  ja: 'ja-JP',
};

export const numberLocale = (lang: SupportedLang): string => NUMBER_LOCALES[lang] ?? NUMBER_LOCALES.en;

/** Format a count with the separators of the active interface language. */
export const formatNumber = (value: number, lang: SupportedLang): string =>
  new Intl.NumberFormat(numberLocale(lang)).format(value);
