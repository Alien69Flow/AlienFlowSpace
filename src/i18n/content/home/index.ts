import type { SupportedLang } from '@/lib/seo';
import en from './en';
import es from './es';
import pt from './pt';
import fr from './fr';
import zh from './zh';
import hi from './hi';
import ja from './ja';

export const homeTranslations: Record<SupportedLang, Record<string, string>> = {
  en,
  es,
  pt,
  fr,
  zh,
  hi,
  ja,
};
