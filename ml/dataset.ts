import fs from 'fs';
import path from 'path';

export interface CropSample {
  N: number;
  P: number;
  K: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
  label: string;
}

export const FEATURE_NAMES = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall'] as const;

type FeatureSpec = [mean: number, std: number, min: number, max: number];

// Agronomic profiles for 22 standard crops: [N, P, K, temperature, humidity, ph, rainfall]
const CROP_PROFILES: Record<string, FeatureSpec[]> = {
  rice:        [[80, 11, 60, 100], [48, 7, 35, 60], [40, 4, 35, 45], [23.7, 2.0, 20, 27], [82, 2.5, 80, 85], [6.4, 0.5, 5.0, 7.8], [236, 30, 182, 298]],
  maize:       [[78, 11, 60, 100], [48, 7, 35, 60], [20, 3, 15, 25], [22.4, 2.4, 18, 27], [65, 5, 55, 74], [6.2, 0.4, 5.5, 7.0], [85, 14, 60, 110]],
  chickpea:    [[40, 10, 20, 60], [68, 7, 55, 80], [80, 3, 75, 85], [18.9, 1.3, 17, 21], [16.9, 1.8, 14, 20], [7.3, 0.6, 6.0, 8.8], [80, 9, 65, 95]],
  kidneybeans: [[20, 10, 0, 40], [68, 7, 55, 80], [20, 3, 15, 25], [20.1, 2.2, 15, 25], [21.6, 2.0, 18, 25], [5.7, 0.2, 5.5, 6.0], [105, 22, 60, 150]],
  pigeonpeas:  [[20, 10, 0, 40], [68, 7, 55, 80], [20, 3, 15, 25], [27.7, 4.2, 18, 37], [48, 10, 30, 70], [5.8, 0.7, 4.5, 7.4], [149, 25, 90, 198]],
  mothbeans:   [[21, 10, 0, 40], [48, 7, 35, 60], [20, 3, 15, 25], [28.2, 2.1, 24, 32], [53, 7, 40, 65], [6.8, 1.2, 3.5, 9.9], [51, 11, 30, 75]],
  mungbean:    [[21, 10, 0, 40], [48, 7, 35, 60], [20, 3, 15, 25], [28.5, 1.0, 27, 30], [85, 3, 80, 90], [6.7, 0.3, 6.2, 7.2], [48, 7, 36, 60]],
  blackgram:   [[40, 10, 20, 60], [68, 7, 55, 80], [19, 3, 15, 25], [30.0, 2.2, 25, 35], [65, 3, 60, 70], [7.1, 0.4, 6.5, 7.8], [68, 5, 60, 75]],
  lentil:      [[19, 10, 0, 40], [68, 7, 55, 80], [19, 3, 15, 25], [24.5, 2.8, 18, 30], [65, 3, 60, 70], [6.9, 0.5, 5.9, 7.8], [45, 6, 35, 55]],
  pomegranate: [[19, 10, 0, 40], [19, 6, 5, 30], [40, 3, 35, 45], [21.8, 2.0, 18, 25], [90, 3, 85, 95], [6.4, 0.5, 5.5, 7.2], [107, 5, 100, 115]],
  banana:      [[100, 11, 80, 120], [82, 7, 70, 95], [50, 3, 45, 55], [27.4, 1.4, 25, 30], [80, 3, 75, 85], [6.0, 0.3, 5.5, 6.5], [105, 8, 90, 120]],
  mango:       [[20, 10, 0, 40], [27, 6, 15, 40], [30, 3, 25, 35], [31.2, 2.1, 27, 36], [50, 3, 45, 55], [5.8, 0.6, 4.5, 7.0], [95, 4, 89, 101]],
  grapes:      [[23, 10, 0, 40], [132, 7, 120, 145], [200, 3, 195, 205], [23.8, 6.5, 8.8, 42], [82, 1.5, 80, 84], [6.0, 0.3, 5.5, 6.5], [70, 3, 65, 75]],
  watermelon:  [[99, 11, 80, 120], [17, 6, 5, 30], [50, 3, 45, 55], [25.6, 1.0, 24, 27], [85, 3, 80, 90], [6.5, 0.3, 6.0, 7.0], [51, 5, 40, 60]],
  muskmelon:   [[100, 11, 80, 120], [18, 6, 5, 30], [50, 3, 45, 55], [28.7, 1.0, 27, 30], [92, 2, 90, 95], [6.4, 0.3, 6.0, 6.8], [25, 3, 20, 30]],
  apple:       [[21, 10, 0, 40], [134, 7, 120, 145], [200, 3, 195, 205], [22.6, 1.0, 21, 24], [92, 2, 90, 95], [5.9, 0.3, 5.5, 6.5], [112, 6, 100, 125]],
  orange:      [[20, 10, 0, 40], [17, 6, 5, 30], [10, 3, 5, 15], [22.8, 5.5, 10, 35], [92, 2, 90, 95], [7.0, 0.5, 6.0, 8.0], [110, 6, 100, 120]],
  papaya:      [[50, 11, 31, 70], [59, 7, 46, 70], [50, 3, 45, 55], [33.7, 5.0, 23, 44], [92, 2, 90, 95], [6.7, 0.2, 6.5, 7.0], [143, 40, 40, 250]],
  coconut:     [[22, 10, 0, 40], [17, 6, 5, 30], [31, 3, 25, 35], [27.4, 1.4, 25, 30], [95, 2.5, 90, 100], [6.0, 0.3, 5.5, 6.5], [175, 24, 130, 225]],
  cotton:      [[118, 11, 100, 140], [46, 7, 35, 60], [20, 3, 15, 25], [24.0, 1.2, 22, 26], [80, 3, 75, 85], [6.9, 0.5, 5.8, 8.0], [80, 11, 60, 100]],
  jute:        [[78, 11, 60, 100], [47, 7, 35, 60], [40, 3, 35, 45], [25.0, 1.2, 23, 27], [80, 4, 70, 90], [6.7, 0.4, 6.0, 7.5], [175, 14, 150, 200]],
  coffee:      [[101, 11, 80, 120], [29, 6, 15, 40], [30, 3, 25, 35], [25.5, 1.4, 23, 28], [59, 5, 50, 70], [6.8, 0.4, 6.0, 7.5], [158, 20, 115, 200]],
};

export function createSeededRng(seed = 42): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function sampleNormal(rng: () => number, mean: number, std: number, min: number, max: number): number {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  const val = mean + z * std;
  return Math.min(max, Math.max(min, val));
}

export function generateCropDataset(samplesPerCrop = 100, seed = 42): CropSample[] {
  const rng = createSeededRng(seed);
  const rows: CropSample[] = [];

  for (const [label, specs] of Object.entries(CROP_PROFILES)) {
    for (let i = 0; i < samplesPerCrop; i++) {
      rows.push({
        N: Math.round(sampleNormal(rng, ...specs[0])),
        P: Math.round(sampleNormal(rng, ...specs[1])),
        K: Math.round(sampleNormal(rng, ...specs[2])),
        temperature: Number(sampleNormal(rng, ...specs[3]).toFixed(2)),
        humidity: Number(sampleNormal(rng, ...specs[4]).toFixed(2)),
        ph: Number(sampleNormal(rng, ...specs[5]).toFixed(2)),
        rainfall: Number(sampleNormal(rng, ...specs[6]).toFixed(2)),
        label,
      });
    }
  }

  // Deterministic Fisher-Yates shuffle
  for (let i = rows.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = rows[i];
    rows[i] = rows[j];
    rows[j] = tmp;
  }
  return rows;
}

export function ensureDatasetCsv(csvPath = path.resolve(process.cwd(), 'ml/data/crop_recommendation.csv')): string {
  fs.mkdirSync(path.dirname(csvPath), { recursive: true });
  if (fs.existsSync(csvPath)) {
    return csvPath;
  }
  const rows = generateCropDataset(100, 42);
  const header = [...FEATURE_NAMES, 'label'].join(',');
  const lines = rows.map(
    (r) => `${r.N},${r.P},${r.K},${r.temperature},${r.humidity},${r.ph},${r.rainfall},${r.label}`,
  );
  fs.writeFileSync(csvPath, [header, ...lines].join('\n') + '\n', 'utf-8');
  return csvPath;
}

export function loadDatasetCsv(csvPath: string): CropSample[] {
  const raw = fs.readFileSync(csvPath, 'utf-8').trim();
  const lines = raw.split(/\r?\n/);
  if (lines.length < 2) {
    throw new Error('Dataset CSV is empty.');
  }
  const headers = lines[0].split(',').map((h) => h.trim());
  const idx = {
    N: headers.indexOf('N'),
    P: headers.indexOf('P'),
    K: headers.indexOf('K'),
    temperature: headers.indexOf('temperature'),
    humidity: headers.indexOf('humidity'),
    ph: headers.indexOf('ph'),
    rainfall: headers.indexOf('rainfall'),
    label: headers.indexOf('label'),
  };
  for (const [col, pos] of Object.entries(idx)) {
    if (pos === -1) throw new Error(`Missing required column "${col}" in dataset CSV.`);
  }

  const samples: CropSample[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const parts = line.split(',');
    const N = Number(parts[idx.N]);
    const P = Number(parts[idx.P]);
    const K = Number(parts[idx.K]);
    const temperature = Number(parts[idx.temperature]);
    const humidity = Number(parts[idx.humidity]);
    const ph = Number(parts[idx.ph]);
    const rainfall = Number(parts[idx.rainfall]);
    const label = (parts[idx.label] || '').trim().toLowerCase();
    if ([N, P, K, temperature, humidity, ph, rainfall].some((n) => Number.isNaN(n)) || !label) {
      continue;
    }
    samples.push({ N, P, K, temperature, humidity, ph, rainfall, label });
  }
  return samples;
}
