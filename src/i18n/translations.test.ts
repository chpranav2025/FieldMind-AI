import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CATEGORY_LABELS,
  CROP_NAMES_I18N,
  getLocalizedCategory,
  getLocalizedCropName,
  getLocalizedSeason,
  GUIDANCE_I18N,
  SEASON_LABELS,
} from './crops.ts';
import { INDIAN_LANGUAGE_TRANSLATIONS } from './indianLanguages.ts';
import { LANGUAGE_META_MAP, SUPPORTED_LANGUAGES } from './languages.ts';
import { UI_TRANSLATIONS, type TranslationKey } from './translations.ts';

test('UI_TRANSLATIONS has identical keys across en, te, and hi', () => {
  const enKeys = Object.keys(UI_TRANSLATIONS.en).sort();
  const teKeys = Object.keys(UI_TRANSLATIONS.te).sort();
  const hiKeys = Object.keys(UI_TRANSLATIONS.hi).sort();

  assert.deepEqual(teKeys, enKeys);
  assert.deepEqual(hiKeys, enKeys);

  for (const key of enKeys) {
    assert.ok(UI_TRANSLATIONS.te[key as keyof typeof UI_TRANSLATIONS.te].trim().length > 0, `Empty te for ${key}`);
    assert.ok(UI_TRANSLATIONS.hi[key as keyof typeof UI_TRANSLATIONS.hi].trim().length > 0, `Empty hi for ${key}`);
  }
});

test('All 22 Indian Scheduled Languages + English are supported with English default and About voice text', () => {
  assert.equal(SUPPORTED_LANGUAGES.length, 23);
  assert.equal(SUPPORTED_LANGUAGES[0].code, 'en');
  assert.equal(LANGUAGE_META_MAP.ur.dir, 'rtl');

  const requiredVoiceKeys: TranslationKey[] = [
    'languageLabel',
    'listen',
    'stopListening',
    'navHome',
    'navAbout',
    'navCatalog',
    'aboutTitle',
    'aboutIntro',
    'aboutVoiceTitle',
    'aboutVoiceSub',
    'aboutListenFull',
    'aboutSec1Title',
    'aboutSec2Title',
    'aboutSec3Title',
    'aboutSec4Title',
    'heroListenText',
    'aboutVectorsTitle',
    'aboutVecNpkTitle',
    'aboutVecNpkBody',
    'aboutVecTempTitle',
    'aboutVecTempBody',
    'aboutVecHumTitle',
    'aboutVecHumBody',
    'aboutVecPhTitle',
    'aboutVecPhBody',
    'recListenText',
    'soilPhRange',
    'optimalPh',
    'expectedYield',
    'resultSpeechTemplate',
  ];

  for (const meta of SUPPORTED_LANGUAGES) {
    assert.ok(meta.nativeName.trim().length > 0, `Empty nativeName for ${meta.code}`);
    assert.ok(meta.speechLocale.trim().length > 0, `Empty speechLocale for ${meta.code}`);
    const dict =
      meta.code === 'en' || meta.code === 'te' || meta.code === 'hi'
        ? UI_TRANSLATIONS[meta.code]
        : INDIAN_LANGUAGE_TRANSLATIONS[meta.code];
    assert.ok(dict, `Missing dictionary for ${meta.code}`);
    for (const k of requiredVoiceKeys) {
      assert.ok((dict[k] ?? '').trim().length > 0, `Missing ${k} in ${meta.code}`);
    }
  }
});

test('All 83 Indian crop names translate cleanly into Telugu, Hindi, and fallback safely for other languages', () => {
  const keys = Object.keys(CROP_NAMES_I18N);
  assert.equal(keys.length, 83);
  assert.equal(getLocalizedCropName('rice', 'te'), 'వరి (ధాన్యం)');
  assert.equal(getLocalizedCropName('Mango', 'hi'), 'आम');
  assert.equal(getLocalizedCropName('Custard Apple (Sitaphal)', 'te'), 'సీతాఫలం');
  assert.equal(getLocalizedCropName('mungbean', 'hi'), 'मूंग');
  assert.equal(getLocalizedCropName('rice', 'ta'), 'Rice');
});

test('Categories, seasons, and guidance manuals cover Telugu, Hindi, and regional fallbacks', () => {
  for (const cat of Object.keys(CATEGORY_LABELS)) {
    assert.ok(getLocalizedCategory(cat, 'te').length > 0);
    assert.ok(getLocalizedCategory(cat, 'hi').length > 0);
    assert.ok(getLocalizedCategory(cat, 'ta').length > 0);
  }
  for (const season of Object.keys(SEASON_LABELS)) {
    assert.ok(getLocalizedSeason(season, 'te').length > 0);
    assert.ok(getLocalizedSeason(season, 'hi').length > 0);
    assert.ok(getLocalizedSeason(season, 'mr').length > 0);
  }
  assert.equal(Object.keys(GUIDANCE_I18N).length, 6);
});
