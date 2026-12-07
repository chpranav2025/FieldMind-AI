import assert from 'node:assert/strict';
import test from 'node:test';
import { SUPPORTED_LANGUAGES } from '../src/i18n/languages.ts';
import {
  chunkTextForTts,
  isSupportedTtsLanguage,
  odiaToDevanagariPhonetic,
  olChikiToDevanagariPhonetic,
  resolveTtsTarget,
} from './ttsService.ts';

test('chunkTextForTts splits long paragraphs cleanly under maxLen without dropping words', () => {
  const input =
    'Welcome to FieldMind. FieldMind is a simple farming helper. Take the seven numbers from your soil test card: Nitrogen, Phosphorus, Potassium, Temperature, Humidity, Soil pH, and Rainfall. Enter them in the app.';
  const chunks = chunkTextForTts(input, 90);
  assert.ok(chunks.length >= 2);
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 90, `Chunk exceeded 90 chars: ${chunk.length}`);
  }
  assert.equal(chunks.join(' '), input);
});

test('resolveTtsTarget maps English default and all 22 Scheduled Indian Languages', () => {
  assert.equal(resolveTtsTarget('en', 'Hello').tl, 'en');
  assert.equal(resolveTtsTarget('te', 'నమస్కారం').tl, 'te');
  assert.equal(resolveTtsTarget('ta', 'வணக்கம்').tl, 'ta');
  assert.equal(resolveTtsTarget('hi', 'नमस्ते').tl, 'hi');
  assert.equal(resolveTtsTarget('mr', 'नमस्कार').tl, 'mr');
  assert.equal(resolveTtsTarget('bn', 'নমস্কার').tl, 'bn');
  assert.equal(resolveTtsTarget('as', 'নমস্কাৰ').tl, 'bn');
  assert.equal(resolveTtsTarget('ur', 'سلام').tl, 'ur');
  assert.equal(resolveTtsTarget('sa', 'नमः').tl, 'hi');

  for (const meta of SUPPORTED_LANGUAGES) {
    assert.equal(isSupportedTtsLanguage(meta.code), true);
    const resolved = resolveTtsTarget(meta.code, 'Test');
    assert.ok(resolved.tl.length > 0);
  }
});

test('Odia and Santali phonetic converters map native scripts to Devanagari characters', () => {
  const odiaOut = odiaToDevanagariPhonetic('ନମସ୍କାର');
  assert.ok(/[\u0900-\u097F]/.test(odiaOut));

  const santaliOut = olChikiToDevanagariPhonetic('ᱡᱚᱦᱟᱨ');
  assert.ok(/[\u0900-\u097F]/.test(santaliOut));
});
