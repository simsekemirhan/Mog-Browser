import { trLocale, LocaleDictionary } from './tr';

const enPlaceholderLocale: LocaleDictionary = {
  ...trLocale,
  appName: 'MOG Browser',
  tagline: 'Limitless discovery, limitless possibilities.',
  statusReady: 'Ready',
  incognitoBadge: 'Incognito Window',
  newTab: 'New Tab',
  searchPlaceholder: 'Search or enter a URL...',
  omniboxPlaceholder: 'Search or type a URL...',
};

export const locales: Record<'tr' | 'en', LocaleDictionary> = {
  tr: trLocale,
  en: enPlaceholderLocale,
};

export function getLocale(lang: 'tr' | 'en' = 'tr'): LocaleDictionary {
  return locales[lang] || trLocale;
}
