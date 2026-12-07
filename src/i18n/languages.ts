export type Language =
  | 'en'
  | 'hi'
  | 'te'
  | 'ta'
  | 'kn'
  | 'ml'
  | 'mr'
  | 'gu'
  | 'bn'
  | 'pa'
  | 'or'
  | 'as'
  | 'ur'
  | 'ne'
  | 'sa'
  | 'kok'
  | 'mai'
  | 'doi'
  | 'brx'
  | 'ks'
  | 'sd'
  | 'mni'
  | 'sat';

export interface LanguageMeta {
  code: Language;
  nativeName: string;
  englishName: string;
  speechLocale: string;
  dir?: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', speechLocale: 'en-IN' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', speechLocale: 'hi-IN' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', speechLocale: 'te-IN' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', speechLocale: 'ta-IN' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', speechLocale: 'kn-IN' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam', speechLocale: 'ml-IN' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', speechLocale: 'mr-IN' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati', speechLocale: 'gu-IN' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', speechLocale: 'bn-IN' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', speechLocale: 'pa-IN' },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia', speechLocale: 'or-IN' },
  { code: 'as', nativeName: 'অসমীয়া', englishName: 'Assamese', speechLocale: 'as-IN' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', speechLocale: 'ur-IN', dir: 'rtl' },
  { code: 'ks', nativeName: 'कॉशुर / کٲشُر', englishName: 'Kashmiri', speechLocale: 'ks-IN' },
  { code: 'sd', nativeName: 'सिन्धी / سنڌي', englishName: 'Sindhi', speechLocale: 'sd-IN' },
  { code: 'sa', nativeName: 'संस्कृतम्', englishName: 'Sanskrit', speechLocale: 'sa-IN' },
  { code: 'kok', nativeName: 'कोंकणी', englishName: 'Konkani', speechLocale: 'kok-IN' },
  { code: 'mni', nativeName: 'মৈতৈলোন্', englishName: 'Manipuri', speechLocale: 'mni-IN' },
  { code: 'ne', nativeName: 'नेपाली', englishName: 'Nepali', speechLocale: 'ne-NP' },
  { code: 'brx', nativeName: 'बड़ो', englishName: 'Bodo', speechLocale: 'brx-IN' },
  { code: 'doi', nativeName: 'डोगरी', englishName: 'Dogri', speechLocale: 'doi-IN' },
  { code: 'mai', nativeName: 'मैथिली', englishName: 'Maithili', speechLocale: 'mai-IN' },
  { code: 'sat', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', englishName: 'Santali', speechLocale: 'sat-IN' },
];

export const LANGUAGE_META_MAP: Record<Language, LanguageMeta> = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((l) => [l.code, l]),
) as Record<Language, LanguageMeta>;
