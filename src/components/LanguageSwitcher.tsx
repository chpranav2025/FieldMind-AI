import { Languages } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SUPPORTED_LANGUAGES, type Language } from '../i18n/languages';

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg border border-cream-200 bg-cream-50 px-2 py-1 shrink-0">
      <Languages className="h-3.5 w-3.5 shrink-0 text-forest-800" aria-hidden="true" />
      <select
        aria-label={t('languageLabel')}
        value={lang}
        onChange={(e) => setLang(e.target.value as Language)}
        className="max-w-[140px] cursor-pointer truncate bg-transparent pr-1 text-xs font-semibold text-forest-900 focus:outline-none sm:max-w-[195px]"
      >
        {SUPPORTED_LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.code === 'en'
              ? item.nativeName
              : compact
                ? item.nativeName
                : `${item.nativeName} — ${item.englishName}`}
          </option>
        ))}
      </select>
    </div>
  );
}
