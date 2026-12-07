import fs from 'fs';
import path from 'path';
import { ensureDatasetCsv, loadDatasetCsv } from './dataset';
import {
  EvaluationMetrics,
  SerializedRandomForest,
  evaluateRandomForest,
  stratifiedTrainTestSplit,
  trainRandomForest,
} from './randomForest';

export const DEFAULT_MODEL_PATH = path.resolve(process.cwd(), 'ml/artifacts/crop_rf_model.json');
export const DEFAULT_METRICS_PATH = path.resolve(process.cwd(), 'ml/artifacts/model_metrics.json');

export function runTrainingPipeline(
  modelPath = DEFAULT_MODEL_PATH,
  metricsPath = DEFAULT_METRICS_PATH,
): { model: SerializedRandomForest; metrics: EvaluationMetrics } {
  const csvPath = ensureDatasetCsv();
  const samples = loadDatasetCsv(csvPath);
  const { train, test } = stratifiedTrainTestSplit(samples, 0.2, 42);

  const model = trainRandomForest(train, {
    nEstimators: 60,
    maxDepth: 14,
    minSamplesSplit: 2,
    seed: 42,
  });

  const metrics = evaluateRandomForest(model, test, samples.length, train.length);

  fs.mkdirSync(path.dirname(modelPath), { recursive: true });
  fs.writeFileSync(modelPath, JSON.stringify(model), 'utf-8');
  fs.writeFileSync(metricsPath, JSON.stringify(metrics, null, 2), 'utf-8');

  return { model, metrics };
}

const isDirectRun = process.argv[1]?.endsWith('train.ts');
if (isDirectRun) {
  const { metrics } = runTrainingPipeline();
  console.log('=== Random Forest Training Complete ===');
  console.log(`Dataset rows : ${metrics.dataset_rows} (Train: ${metrics.train_rows}, Test: ${metrics.test_rows})`);
  console.log(`Classes      : ${metrics.num_classes}`);
  console.log(`Accuracy     : ${(metrics.accuracy * 100).toFixed(2)}%`);
  console.log(`Precision    : ${(metrics.precision_weighted * 100).toFixed(2)}%`);
  console.log(`Recall       : ${(metrics.recall_weighted * 100).toFixed(2)}%`);
  console.log(`F1-Score     : ${(metrics.f1_weighted * 100).toFixed(2)}%`);
}
