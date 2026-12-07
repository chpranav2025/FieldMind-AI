import fs from 'fs';
import {
  EvaluationMetrics,
  PredictionResult,
  SerializedRandomForest,
  predictWithForest,
} from '../ml/randomForest';
import { DEFAULT_METRICS_PATH, DEFAULT_MODEL_PATH, runTrainingPipeline } from '../ml/train';

class CropMLService {
  private model: SerializedRandomForest | null = null;
  private metrics: EvaluationMetrics | null = null;

  public ensureLoaded(): void {
    if (this.model && this.metrics) return;

    if (!fs.existsSync(DEFAULT_MODEL_PATH) || !fs.existsSync(DEFAULT_METRICS_PATH)) {
      const trained = runTrainingPipeline(DEFAULT_MODEL_PATH, DEFAULT_METRICS_PATH);
      this.model = trained.model;
      this.metrics = trained.metrics;
      return;
    }

    this.model = JSON.parse(fs.readFileSync(DEFAULT_MODEL_PATH, 'utf-8')) as SerializedRandomForest;
    this.metrics = JSON.parse(fs.readFileSync(DEFAULT_METRICS_PATH, 'utf-8')) as EvaluationMetrics;
  }

  public isReady(): boolean {
    try {
      this.ensureLoaded();
      return this.model !== null;
    } catch {
      return false;
    }
  }

  public getMetrics(): EvaluationMetrics | null {
    this.ensureLoaded();
    return this.metrics;
  }

  public retrain(): EvaluationMetrics {
    const trained = runTrainingPipeline(DEFAULT_MODEL_PATH, DEFAULT_METRICS_PATH);
    this.model = trained.model;
    this.metrics = trained.metrics;
    return trained.metrics;
  }

  public predict(input: {
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    temperature: number;
    humidity: number;
    ph: number;
    rainfall: number;
  }): PredictionResult {
    this.ensureLoaded();
    if (!this.model) {
      throw new Error('Random Forest model is not loaded.');
    }
    return predictWithForest(this.model, {
      N: input.nitrogen,
      P: input.phosphorus,
      K: input.potassium,
      temperature: input.temperature,
      humidity: input.humidity,
      ph: input.ph,
      rainfall: input.rainfall,
    });
  }
}

export const mlService = new CropMLService();
