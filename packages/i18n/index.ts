import en from './en.json';
import hi from './hi.json';
import as from './as.json';
import lus from './lus.json';

export type LanguageCode = 'en' | 'hi' | 'as' | 'lus';

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  script: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', script: 'Latin' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', script: 'Devanagari' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', script: 'Bengali-Assamese' },
  { code: 'lus', name: 'Mizo', nativeName: 'Mizo ṭawng', script: 'Latin' }
];

export const translations = {
  en,
  hi,
  as,
  lus
};

export type Translations = typeof en;

export function getTranslation(lang: LanguageCode): Translations {
  return translations[lang] || translations.en;
}

export default translations;
