import { CropSample, FEATURE_NAMES, createSeededRng } from './dataset';

export interface TreeNode {
  leaf: boolean;
  featureIndex?: number;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
  probs?: number[];
}

export interface ScalerStats {
  means: number[];
  stds: number[];
}

export interface SerializedRandomForest {
  modelName: string;
  version: string;
  classes: string[];
  features: string[];
  scaler: ScalerStats;
  trees: TreeNode[];
  featureImportance: Record<string, number>;
}

export interface EvaluationMetrics {
  model_name: string;
  trained_at: string;
  dataset_rows: number;
  train_rows: number;
  test_rows: number;
  num_classes: number;
  classes: string[];
  accuracy: number;
  precision_weighted: number;
  recall_weighted: number;
  f1_weighted: number;
  feature_importance: Record<string, number>;
  per_class_metrics: Record<string, { precision: number; recall: number; f1_score: number; support: number }>;
}

export interface PredictionResult {
  predicted_crop: string;
  confidence: number;
  top_predictions: { crop: string; confidence: number }[];
  model_version: string;
}

export function extractVector(s: Omit<CropSample, 'label'>): number[] {
  return [s.N, s.P, s.K, s.temperature, s.humidity, s.ph, s.rainfall];
}

export function computeScaler(X: number[][]): ScalerStats {
  const numFeatures = X[0].length;
  const n = X.length;
  const means = new Array<number>(numFeatures).fill(0);
  const stds = new Array<number>(numFeatures).fill(0);

  for (const row of X) {
    for (let f = 0; f < numFeatures; f++) {
      means[f] += row[f];
    }
  }
  for (let f = 0; f < numFeatures; f++) {
    means[f] /= n;
  }

  for (const row of X) {
    for (let f = 0; f < numFeatures; f++) {
      const diff = row[f] - means[f];
      stds[f] += diff * diff;
    }
  }
  for (let f = 0; f < numFeatures; f++) {
    stds[f] = Math.sqrt(stds[f] / n) || 1;
  }

  return { means, stds };
}

export function applyScaler(row: number[], scaler: ScalerStats): number[] {
  return row.map((v, i) => (v - scaler.means[i]) / scaler.stds[i]);
}

export function giniImpurity(counts: number[], total: number): number {
  if (total === 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < counts.length; i++) {
    const p = counts[i] / total;
    sumSq += p * p;
  }
  return 1 - sumSq;
}

export function stratifiedTrainTestSplit(
  samples: CropSample[],
  testRatio = 0.2,
  seed = 42,
): { train: CropSample[]; test: CropSample[] } {
  const rng = createSeededRng(seed);
  const byClass = new Map<string, CropSample[]>();
  for (const s of samples) {
    const bucket = byClass.get(s.label) ?? [];
    bucket.push(s);
    byClass.set(s.label, bucket);
  }

  const train: CropSample[] = [];
  const test: CropSample[] = [];

  for (const bucket of byClass.values()) {
    const copy = [...bucket];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    const testCount = Math.max(1, Math.round(copy.length * testRatio));
    test.push(...copy.slice(0, testCount));
    train.push(...copy.slice(testCount));
  }

  return { train, test };
}

interface TreeOptions {
  maxDepth: number;
  minSamplesSplit: number;
  maxFeatures: number;
}

function buildTree(
  X: number[][],
  y: number[],
  indices: number[],
  numClasses: number,
  depth: number,
  opts: TreeOptions,
  rng: () => number,
  importanceAccum: number[],
): TreeNode {
  const n = indices.length;
  const counts = new Array<number>(numClasses).fill(0);
  for (const idx of indices) {
    counts[y[idx]]++;
  }
  const parentGini = giniImpurity(counts, n);

  if (depth >= opts.maxDepth || n < opts.minSamplesSplit || parentGini === 0) {
    return {
      leaf: true,
      probs: counts.map((c) => Number((c / n).toFixed(4))),
    };
  }

  // Random feature subset without replacement (sqrt(p))
  const numTotalFeatures = X[0].length;
  const featIndices = Array.from({ length: numTotalFeatures }, (_, i) => i);
  for (let i = featIndices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = featIndices[i];
    featIndices[i] = featIndices[j];
    featIndices[j] = t;
  }
  const selectedFeatures = featIndices.slice(0, opts.maxFeatures);

  let bestGain = 0;
  let bestFeature = -1;
  let bestThreshold = 0;

  for (const f of selectedFeatures) {
    // Sort sample indices by feature f
    const sorted = [...indices].sort((a, b) => X[a][f] - X[b][f]);
    const leftCounts = new Array<number>(numClasses).fill(0);
    const rightCounts = [...counts];

    for (let i = 0; i < n - 1; i++) {
      const idx = sorted[i];
      const nextIdx = sorted[i + 1];
      const cls = y[idx];
      leftCounts[cls]++;
      rightCounts[cls]--;

      const val = X[idx][f];
      const nextVal = X[nextIdx][f];
      if (val === nextVal) continue;

      const leftSize = i + 1;
      const rightSize = n - leftSize;
      const weightedGini =
        (leftSize / n) * giniImpurity(leftCounts, leftSize) +
        (rightSize / n) * giniImpurity(rightCounts, rightSize);
      const gain = parentGini - weightedGini;

      if (gain > bestGain) {
        bestGain = gain;
        bestFeature = f;
        bestThreshold = (val + nextVal) / 2;
      }
    }
  }

  if (bestFeature === -1 || bestGain <= 1e-9) {
    return {
      leaf: true,
      probs: counts.map((c) => Number((c / n).toFixed(4))),
    };
  }

  importanceAccum[bestFeature] += n * bestGain;

  const leftIdx: number[] = [];
  const rightIdx: number[] = [];
  for (const idx of indices) {
    if (X[idx][bestFeature] <= bestThreshold) {
      leftIdx.push(idx);
    } else {
      rightIdx.push(idx);
    }
  }

  if (leftIdx.length === 0 || rightIdx.length === 0) {
    return {
      leaf: true,
      probs: counts.map((c) => Number((c / n).toFixed(4))),
    };
  }

  return {
    leaf: false,
    featureIndex: bestFeature,
    threshold: Number(bestThreshold.toFixed(6)),
    left: buildTree(X, y, leftIdx, numClasses, depth + 1, opts, rng, importanceAccum),
    right: buildTree(X, y, rightIdx, numClasses, depth + 1, opts, rng, importanceAccum),
  };
}

function predictTreeProbs(node: TreeNode, x: number[]): number[] {
  let curr = node;
  while (!curr.leaf) {
    if (x[curr.featureIndex!] <= curr.threshold!) {
      curr = curr.left!;
    } else {
      curr = curr.right!;
    }
  }
  return curr.probs!;
}

export function trainRandomForest(
  trainSamples: CropSample[],
  options: { nEstimators?: number; maxDepth?: number; minSamplesSplit?: number; seed?: number } = {},
): SerializedRandomForest {
  const nEstimators = options.nEstimators ?? 60;
  const maxDepth = options.maxDepth ?? 14;
  const minSamplesSplit = options.minSamplesSplit ?? 2;
  const seed = options.seed ?? 42;
  const rng = createSeededRng(seed);

  const classes = Array.from(new Set(trainSamples.map((s) => s.label))).sort();
  const classToId = new Map<string, number>(classes.map((c, i) => [c, i]));

  const rawX = trainSamples.map(extractVector);
  const scaler = computeScaler(rawX);
  const X = rawX.map((row) => applyScaler(row, scaler));
  const y = trainSamples.map((s) => classToId.get(s.label)!);

  const n = X.length;
  const numFeatures = FEATURE_NAMES.length;
  const maxFeatures = Math.max(2, Math.round(Math.sqrt(numFeatures)));
  const importanceAccum = new Array<number>(numFeatures).fill(0);

  const trees: TreeNode[] = [];
  for (let t = 0; t < nEstimators; t++) {
    // Bootstrap sample
    const bootstrapIndices = new Array<number>(n);
    for (let i = 0; i < n; i++) {
      bootstrapIndices[i] = Math.floor(rng() * n);
    }
    const tree = buildTree(
      X,
      y,
      bootstrapIndices,
      classes.length,
      0,
      { maxDepth, minSamplesSplit, maxFeatures },
      rng,
      importanceAccum,
    );
    trees.push(tree);
  }

  const impSum = importanceAccum.reduce((a, b) => a + b, 0) || 1;
  const featureImportance: Record<string, number> = {};
  FEATURE_NAMES.forEach((name, idx) => {
    featureImportance[name] = Number((importanceAccum[idx] / impSum).toFixed(4));
  });

  return {
    modelName: `RandomForestClassifier (n_estimators=${nEstimators}, CART Gini)`,
    version: 'rf-v1.0',
    classes,
    features: [...FEATURE_NAMES],
    scaler,
    trees,
    featureImportance,
  };
}

export function predictWithForest(
  model: SerializedRandomForest,
  input: Omit<CropSample, 'label'>,
): PredictionResult {
  const scaled = applyScaler(extractVector(input), model.scaler);
  const avgProbs = new Array<number>(model.classes.length).fill(0);

  for (const tree of model.trees) {
    const probs = predictTreeProbs(tree, scaled);
    for (let c = 0; c < avgProbs.length; c++) {
      avgProbs[c] += probs[c];
    }
  }

  const treeCount = model.trees.length || 1;
  const ranked = model.classes
    .map((crop, idx) => ({
      crop,
      confidence: Number((avgProbs[idx] / treeCount).toFixed(4)),
    }))
    .sort((a, b) => b.confidence - a.confidence);

  return {
    predicted_crop: ranked[0].crop,
    confidence: ranked[0].confidence,
    top_predictions: ranked.slice(0, 3),
    model_version: model.modelName,
  };
}

export function evaluateRandomForest(
  model: SerializedRandomForest,
  testSamples: CropSample[],
  totalDatasetRows: number,
  trainRows: number,
): EvaluationMetrics {
  const classes = model.classes;
  const tp = new Map<string, number>();
  const fp = new Map<string, number>();
  const fn = new Map<string, number>();
  const support = new Map<string, number>();

  for (const c of classes) {
    tp.set(c, 0);
    fp.set(c, 0);
    fn.set(c, 0);
    support.set(c, 0);
  }

  let correct = 0;
  for (const sample of testSamples) {
    const pred = predictWithForest(model, sample).predicted_crop;
    const actual = sample.label;
    support.set(actual, (support.get(actual) ?? 0) + 1);
    if (pred === actual) {
      correct++;
      tp.set(actual, (tp.get(actual) ?? 0) + 1);
    } else {
      fp.set(pred, (fp.get(pred) ?? 0) + 1);
      fn.set(actual, (fn.get(actual) ?? 0) + 1);
    }
  }

  const total = testSamples.length || 1;
  let weightedP = 0;
  let weightedR = 0;
  let weightedF1 = 0;

  const perClass: EvaluationMetrics['per_class_metrics'] = {};
  for (const c of classes) {
    const cTp = tp.get(c) ?? 0;
    const cFp = fp.get(c) ?? 0;
    const cFn = fn.get(c) ?? 0;
    const cSup = support.get(c) ?? 0;

    const prec = cTp + cFp > 0 ? cTp / (cTp + cFp) : 0;
    const rec = cTp + cFn > 0 ? cTp / (cTp + cFn) : 0;
    const f1 = prec + rec > 0 ? (2 * prec * rec) / (prec + rec) : 0;

    weightedP += prec * (cSup / total);
    weightedR += rec * (cSup / total);
    weightedF1 += f1 * (cSup / total);

    perClass[c] = {
      precision: Number(prec.toFixed(4)),
      recall: Number(rec.toFixed(4)),
      f1_score: Number(f1.toFixed(4)),
      support: cSup,
    };
  }

  return {
    model_name: model.modelName,
    trained_at: new Date().toISOString(),
    dataset_rows: totalDatasetRows,
    train_rows: trainRows,
    test_rows: testSamples.length,
    num_classes: classes.length,
    classes,
    accuracy: Number((correct / total).toFixed(4)),
    precision_weighted: Number(weightedP.toFixed(4)),
    recall_weighted: Number(weightedR.toFixed(4)),
    f1_weighted: Number(weightedF1.toFixed(4)),
    feature_importance: model.featureImportance,
    per_class_metrics: perClass,
  };
}
