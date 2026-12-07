export interface RecommendationPayload {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
  soil_note?: string | null;
}

export interface FieldRange {
  key: keyof Omit<RecommendationPayload, 'soil_note'>;
  label: string;
  unit: string;
  min: number;
  max: number;
}

export const AGRONOMIC_RANGES: FieldRange[] = [
  { key: 'nitrogen', label: 'Nitrogen (N)', unit: 'kg/ha', min: 0, max: 300 },
  { key: 'phosphorus', label: 'Phosphorus (P)', unit: 'kg/ha', min: 0, max: 300 },
  { key: 'potassium', label: 'Potassium (K)', unit: 'kg/ha', min: 0, max: 350 },
  { key: 'temperature', label: 'Temperature', unit: '°C', min: -5, max: 55 },
  { key: 'humidity', label: 'Humidity', unit: '%', min: 0, max: 100 },
  { key: 'ph', label: 'Soil pH', unit: 'pH', min: 0, max: 14 },
  { key: 'rainfall', label: 'Rainfall', unit: 'mm', min: 0, max: 2000 },
];

export function validateRecommendationInput(raw: Record<string, unknown>): {
  valid: boolean;
  errors: Record<string, string>;
  data?: RecommendationPayload;
} {
  const errors: Record<string, string> = {};
  const parsed: Partial<RecommendationPayload> = {};

  for (const field of AGRONOMIC_RANGES) {
    const val = raw[field.key];
    if (val === undefined || val === null || val === '') {
      errors[field.key] = `${field.label} is required.`;
      continue;
    }
    const num = Number(val);
    if (!Number.isFinite(num) || num < field.min || num > field.max) {
      errors[field.key] = `${field.label} must be between ${field.min} and ${field.max} ${field.unit}.`;
      continue;
    }
    parsed[field.key] = num;
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const note = typeof raw.soil_note === 'string' ? raw.soil_note.trim().slice(0, 255) : null;
  return {
    valid: true,
    errors: {},
    data: {
      nitrogen: parsed.nitrogen!,
      phosphorus: parsed.phosphorus!,
      potassium: parsed.potassium!,
      temperature: parsed.temperature!,
      humidity: parsed.humidity!,
      ph: parsed.ph!,
      rainfall: parsed.rainfall!,
      soil_note: note || null,
    },
  };
}

export function normalizeEmail(email: unknown): string | null {
  if (typeof email !== 'string') return null;
  const trimmed = email.trim().toLowerCase();
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(trimmed) ? trimmed : null;
}
