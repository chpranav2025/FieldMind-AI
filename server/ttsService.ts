import { LANGUAGE_META_MAP, type Language } from '../src/i18n/languages';

const DIRECT_TTS_LANGS: Partial<Record<Language, string>> = {
  en: 'en',
  hi: 'hi',
  te: 'te',
  ta: 'ta',
  kn: 'kn',
  ml: 'ml',
  mr: 'mr',
  gu: 'gu',
  bn: 'bn',
  pa: 'pa',
  ur: 'ur',
  ne: 'ne',
};

const DEVANAGARI_SCRIPT_LANGS = new Set<Language>(['sa', 'kok', 'mai', 'doi', 'brx']);
const BENGALI_SCRIPT_LANGS = new Set<Language>(['as', 'mni']);
const ARABIC_SCRIPT_LANGS = new Set<Language>(['ks', 'sd']);

const OL_CHIKI_TO_DEVANAGARI: Record<string, string> = {
  '᱐': '0', '᱑': '1', '᱒': '2', '᱓': '3', '᱔': '4',
  '᱕': '5', '᱖': '6', '᱗': '7', '᱘': '8', '᱙': '9',
  'ᱚ': 'अ', 'ᱛ': 'त', 'ᱜ': 'ग', 'ᱝ': 'ंग', 'ᱞ': 'ल',
  'ᱟ': 'आ', 'ᱠ': 'क', 'ᱡ': 'ज', 'ᱢ': 'म', 'ᱣ': 'व',
  'ᱤ': 'इ', 'ᱥ': 'स', 'ᱦ': 'ह', 'ᱧ': 'ञ', 'ᱨ': 'र',
  'ᱩ': 'उ', 'ᱪ': 'च', 'ᱫ': 'द', 'ᱬ': 'ण', 'ᱭ': 'य',
  'ᱮ': 'ए', 'ᱯ': 'प', 'ᱰ': 'ड', 'ᱱ': 'न', 'ᱲ': 'ड़',
  'ᱳ': 'ओ', 'ᱴ': 'ट', 'ᱵ': 'ब', 'ᱶ': 'ँ', 'ᱷ': 'ह',
  'ᱸ': 'ं', 'ᱹ': '', 'ᱺ': '', 'ᱻ': '', 'ᱼ': '', 'ᱽ': '',
  '᱾': '।', '᱿': '॥',
};

export function odiaToDevanagariPhonetic(text: string): string {
  return text.replace(/[\u0B00-\u0B7F]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code === 0x0b71) return 'व';
    if (code === 0x0b5f) return 'य';
    const mapped = code - 0x0200;
    return mapped >= 0x0900 && mapped <= 0x097f ? String.fromCharCode(mapped) : '';
  });
}

export function olChikiToDevanagariPhonetic(text: string): string {
  return text.replace(/[\u1C50-\u1C7F]/g, (ch) => OL_CHIKI_TO_DEVANAGARI[ch] ?? '');
}

export function isSupportedTtsLanguage(lang: string): lang is Language {
  return lang in LANGUAGE_META_MAP;
}

export function resolveTtsTarget(lang: Language, text: string): { tl: string; text: string } {
  const direct = DIRECT_TTS_LANGS[lang];
  if (direct) {
    return { tl: direct, text };
  }
  if (DEVANAGARI_SCRIPT_LANGS.has(lang)) {
    return { tl: 'hi', text };
  }
  if (BENGALI_SCRIPT_LANGS.has(lang)) {
    return { tl: 'bn', text };
  }
  if (ARABIC_SCRIPT_LANGS.has(lang)) {
    return { tl: 'ur', text };
  }
  if (lang === 'or') {
    return { tl: 'hi', text: odiaToDevanagariPhonetic(text) };
  }
  if (lang === 'sat') {
    return { tl: 'hi', text: olChikiToDevanagariPhonetic(text) };
  }
  return { tl: 'en', text };
}

export function chunkTextForTts(text: string, maxLen = 175): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (normalized.length <= maxLen) return [normalized];

  const sentences = normalized
    .split(/(?<=[.!?।॥\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  const pushWordWrapped = (segment: string) => {
    const words = segment.split(/\s+/);
    let line = '';
    for (const word of words) {
      if (word.length > maxLen) {
        if (line) {
          chunks.push(line);
          line = '';
        }
        for (let i = 0; i < word.length; i += maxLen) {
          chunks.push(word.slice(i, i + maxLen));
        }
        continue;
      }
      const next = line ? `${line} ${word}` : word;
      if (next.length > maxLen) {
        if (line) chunks.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) chunks.push(line);
  };

  for (const sentence of sentences) {
    if (sentence.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      pushWordWrapped(sentence);
      continue;
    }
    const candidate = current ? `${current} ${sentence}` : sentence;
    if (candidate.length > maxLen) {
      chunks.push(current);
      current = sentence;
    } else {
      current = candidate;
    }
  }
  if (current) chunks.push(current);

  return chunks;
}

const AUDIO_CACHE = new Map<string, Buffer>();
const MAX_CACHE_ENTRIES = 60;

export async function synthesizeSpeechMp3(lang: Language, rawText: string): Promise<Buffer> {
  const clean = rawText.replace(/\s+/g, ' ').trim();
  if (!clean) {
    throw new Error('Text is required for speech synthesis.');
  }

  const cacheKey = `${lang}:${clean}`;
  const cached = AUDIO_CACHE.get(cacheKey);
  if (cached) return cached;

  const target = resolveTtsTarget(lang, clean);
  const chunks = chunkTextForTts(target.text, 175);
  if (chunks.length === 0) {
    throw new Error('Text produced no speakable chunks.');
  }

  const buffers: Buffer[] = [];
  for (const chunk of chunks) {
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(target.tl)}&q=${encodeURIComponent(chunk)}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36',
      },
    });
    if (!res.ok) {
      throw new Error(`TTS provider returned status ${res.status} for ${target.tl}`);
    }
    const arr = await res.arrayBuffer();
    if (arr.byteLength === 0) {
      throw new Error(`TTS provider returned empty audio for ${target.tl}`);
    }
    buffers.push(Buffer.from(arr));
  }

  const combined = Buffer.concat(buffers);
  if (AUDIO_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = AUDIO_CACHE.keys().next().value;
    if (oldestKey !== undefined) {
      AUDIO_CACHE.delete(oldestKey);
    }
  }
  AUDIO_CACHE.set(cacheKey, combined);
  return combined;
}
