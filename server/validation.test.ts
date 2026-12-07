import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeEmail, validateRecommendationInput } from './validation';

test('validateRecommendationInput accepts valid soil and climate inputs', () => {
  const result = validateRecommendationInput({
    nitrogen: 80,
    phosphorus: 48,
    potassium: 40,
    temperature: 23.7,
    humidity: 82,
    ph: 6.4,
    rainfall: 236,
    soil_note: '  South plot  ',
  });
  assert.equal(result.valid, true);
  assert.equal(result.data?.nitrogen, 80);
  assert.equal(result.data?.soil_note, 'South plot');
});

test('validateRecommendationInput rejects out-of-range pH and missing nitrogen', () => {
  const result = validateRecommendationInput({
    nitrogen: '',
    phosphorus: 40,
    potassium: 40,
    temperature: 25,
    humidity: 70,
    ph: 15.5,
    rainfall: 120,
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.nitrogen);
  assert.ok(result.errors.ph);
});

test('normalizeEmail validates and lowercases email addresses', () => {
  assert.equal(normalizeEmail('  Farmer@FieldMind.ag '), 'farmer@fieldmind.ag');
  assert.equal(normalizeEmail('not-an-email'), null);
});
