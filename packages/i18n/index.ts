import en from './en.json';
import hi from './hi.json';
import kn from './kn.json';
import ta from './ta.json';
import te from './te.json';
import as from './as.json';
import lus from './lus.json';

export type LanguageCode = 'en' | 'hi' | 'kn' | 'ta' | 'te' | 'as' | 'lus';

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  script: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', script: 'Latin' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', script: 'Devanagari' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', script: 'Kannada' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', script: 'Tamil' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', script: 'Telugu' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', script: 'Bengali-Assamese' },
  { code: 'lus', name: 'Mizo', nativeName: 'Mizo ṭawng', script: 'Latin' }
];

export const translations = {
  en,
  hi,
  kn,
  ta,
  te,
  as,
  lus
};

export type Translations = typeof en;

export function getTranslation(lang: LanguageCode): Translations {
  return translations[lang] || translations.en;
}

export default translations;
