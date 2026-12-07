import test from 'node:test';
import assert from 'node:assert/strict';
import { generateCropDataset } from './dataset';
import {
  evaluateRandomForest,
  giniImpurity,
  predictWithForest,
  stratifiedTrainTestSplit,
  trainRandomForest,
} from './randomForest';

test('giniImpurity returns 0 for pure node and 0.5 for balanced binary node', () => {
  assert.equal(giniImpurity([10, 0, 0], 10), 0);
  assert.equal(giniImpurity([5, 5], 10), 0.5);
});

test('stratifiedTrainTestSplit preserves class proportions across all 22 crops', () => {
  const dataset = generateCropDataset(20, 42);
  const { train, test: testSet } = stratifiedTrainTestSplit(dataset, 0.2, 42);
  assert.equal(train.length + testSet.length, dataset.length);
  const testLabels = new Set(testSet.map((s) => s.label));
  assert.equal(testLabels.size, 22);
});

test('RandomForest achieves high accuracy and produces ranked top-3 probabilities', () => {
  const dataset = generateCropDataset(60, 42);
  const { train, test: testSet } = stratifiedTrainTestSplit(dataset, 0.2, 42);
  const model = trainRandomForest(train, { nEstimators: 30, maxDepth: 12, seed: 42 });
  const metrics = evaluateRandomForest(model, testSet, dataset.length, train.length);

  assert.ok(metrics.accuracy >= 0.92, `Expected >= 0.92 accuracy, got ${metrics.accuracy}`);
  assert.ok(metrics.f1_weighted >= 0.92, `Expected >= 0.92 F1, got ${metrics.f1_weighted}`);

  const ricePred = predictWithForest(model, {
    N: 82,
    P: 46,
    K: 41,
    temperature: 24,
    humidity: 82,
    ph: 6.4,
    rainfall: 235,
  });
  assert.equal(ricePred.predicted_crop, 'rice');
  assert.equal(ricePred.top_predictions.length, 3);
  assert.ok(ricePred.top_predictions[0].confidence >= ricePred.top_predictions[1].confidence);
  assert.ok(ricePred.top_predictions[1].confidence >= ricePred.top_predictions[2].confidence);
});
