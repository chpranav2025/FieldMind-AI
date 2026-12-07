import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  getLocalizedCategory,
  getLocalizedCropName,
  getLocalizedSeason,
  GUIDANCE_I18N,
} from '../i18n/crops';
import { INDIAN_LANGUAGE_TRANSLATIONS } from '../i18n/indianLanguages';
import { LANGUAGE_META_MAP, type Language } from '../i18n/languages';
import { UI_TRANSLATIONS, type TranslationKey } from '../i18n/translations';
import type { FarmingGuidance } from '../types';

const STORAGE_KEY = 'fieldmind_lang';

interface LanguageContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  cropName: (nameOrSlug: string) => string;
  categoryLabel: (cat: string) => string;
  seasonLabel: (season: string) => string;
  guidanceContent: (guide: FarmingGuidance) => { title: string; summary: string; steps: string[] };
  speakingId: string | null;
  speechSupported: boolean;
  toggleSpeak: (id: string, text: string) => void;
  stopSpeaking: () => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function readStoredLanguage(): Language {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val && val in LANGUAGE_META_MAP) {
      return val as Language;
    }
  } catch {
    // ignore storage access issues
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(readStoredLanguage);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speakRequestIdRef = useRef(0);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  const hasWebSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const speechSupported =
    typeof window !== 'undefined' && ('Audio' in window || hasWebSpeech);

  const stopAudioElement = () => {
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
      audioRef.current = null;
    }
  };

  const stopAllPlayback = () => {
    speakRequestIdRef.current += 1;
    stopAudioElement();
    if (hasWebSpeech) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  };

  useEffect(() => {
    if (!hasWebSpeech) return;
    const syncVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, [hasWebSpeech]);

  useEffect(() => {
    const meta = LANGUAGE_META_MAP[lang] ?? LANGUAGE_META_MAP.en;
    document.documentElement.lang = lang;
    document.documentElement.dir = meta.dir || 'ltr';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
    stopAllPlayback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    return () => {
      stopAllPlayback();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
  };

  const t = (key: TranslationKey, vars?: Record<string, string | number>): string => {
    let raw: string | undefined;
    if (lang === 'en' || lang === 'te' || lang === 'hi') {
      raw = UI_TRANSLATIONS[lang][key];
    } else {
      raw = INDIAN_LANGUAGE_TRANSLATIONS[lang]?.[key];
    }
    let text: string = raw ?? UI_TRANSLATIONS.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      }
    }
    return text;
  };

  const findExactBrowserVoice = (targetLang: Language): SpeechSynthesisVoice | undefined => {
    if (!hasWebSpeech) return undefined;
    const voices = voicesRef.current.length
      ? voicesRef.current
      : window.speechSynthesis.getVoices();
    const meta = LANGUAGE_META_MAP[targetLang] ?? LANGUAGE_META_MAP.en;
    const targetLocale = meta.speechLocale.toLowerCase();
    const baseLang = targetLang.toLowerCase();
    return (
      voices.find((v) => v.lang.toLowerCase().replace('_', '-') === targetLocale) ||
      voices.find((v) => {
        const normalized = v.lang.toLowerCase().replace('_', '-');
        return normalized === baseLang || normalized.startsWith(`${baseLang}-`);
      })
    );
  };

  const speakWithBrowserFallback = (id: string, text: string, reqId: number) => {
    if (!hasWebSpeech || speakRequestIdRef.current !== reqId) {
      if (speakRequestIdRef.current === reqId) setSpeakingId(null);
      return;
    }

    const meta = LANGUAGE_META_MAP[lang] ?? LANGUAGE_META_MAP.en;
    const match = findExactBrowserVoice(lang);
    // Do not play a non-English string using an unrelated default English OS voice
    if (lang !== 'en' && !match) {
      setSpeakingId((curr) => (curr === id ? null : curr));
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = meta.speechLocale;
    utterance.rate = 0.92;
    if (match) {
      utterance.voice = match;
    }
    utterance.onend = () => {
      if (speakRequestIdRef.current === reqId) {
        setSpeakingId((curr) => (curr === id ? null : curr));
      }
    };
    utterance.onerror = () => {
      if (speakRequestIdRef.current === reqId) {
        setSpeakingId((curr) => (curr === id ? null : curr));
      }
    };
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    stopAllPlayback();
  };

  const toggleSpeak = (id: string, text: string) => {
    if (!speechSupported) return;
    if (speakingId === id) {
      stopAllPlayback();
      return;
    }

    stopAllPlayback();
    const reqId = speakRequestIdRef.current;
    const cleanText = text.replace(/\s+/g, ' ').trim();
    if (!cleanText) return;

    setSpeakingId(id);

    // If the device has a genuine native OS voice for Odia or Santali, prefer it directly
    if (lang === 'or' || lang === 'sat') {
      const nativeVoice = findExactBrowserVoice(lang);
      if (nativeVoice) {
        speakWithBrowserFallback(id, cleanText, reqId);
        return;
      }
    }

    if (typeof Audio !== 'undefined') {
      const ttsUrl = `/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(cleanText.slice(0, 1800))}`;
      const audio = new Audio(ttsUrl);
      audioRef.current = audio;

      audio.onended = () => {
        if (speakRequestIdRef.current === reqId) {
          stopAudioElement();
          setSpeakingId((curr) => (curr === id ? null : curr));
        }
      };
      audio.onerror = () => {
        if (speakRequestIdRef.current === reqId) {
          stopAudioElement();
          speakWithBrowserFallback(id, cleanText, reqId);
        }
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (speakRequestIdRef.current === reqId) {
            stopAudioElement();
            speakWithBrowserFallback(id, cleanText, reqId);
          }
        });
      }
      return;
    }

    speakWithBrowserFallback(id, cleanText, reqId);
  };

  const cropName = (nameOrSlug: string) => getLocalizedCropName(nameOrSlug, lang);
  const categoryLabel = (cat: string) => getLocalizedCategory(cat, lang);
  const seasonLabel = (season: string) => getLocalizedSeason(season, lang);
  const guidanceContent = (guide: FarmingGuidance) => {
    if (lang === 'te' || lang === 'hi') {
      const localized = GUIDANCE_I18N[guide.title]?.[lang];
      if (localized) return localized;
    }
    return { title: guide.title, summary: guide.summary, steps: guide.steps };
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        t,
        cropName,
        categoryLabel,
        seasonLabel,
        guidanceContent,
        speakingId,
        speechSupported,
        toggleSpeak,
        stopSpeaking,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
