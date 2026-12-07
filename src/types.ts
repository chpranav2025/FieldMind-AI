export interface User {
  id: number;
  full_name: string;
  email: string;
  role: 'farmer' | 'admin';
  phone: string | null;
  location: string | null;
  farm_size_acres: number | null;
  is_active: boolean;
  created_at: string;
}

export interface Crop {
  id: number;
  slug: string;
  name: string;
  scientific_name: string;
  category: string;
  season: string;
  soil_type: string;
  water_requirement: string;
  growth_duration_days: string;
  optimal_n: string;
  optimal_p: string;
  optimal_k: string;
  optimal_temp: string;
  optimal_humidity: string;
  optimal_ph: string;
  optimal_rainfall: string;
  expected_yield: string;
  description: string;
  fertilizer_tips: string;
  image_url: string;
  created_at: string;
}

export interface TopPrediction {
  crop: string;
  confidence: number;
}

export interface RecommendationParameters {
  id: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
  soil_note: string | null;
}

export interface RecommendationRecord {
  id: number;
  user_id: number;
  predicted_crop: string;
  confidence: number;
  top_predictions: TopPrediction[];
  model_version: string;
  created_at: string;
  parameters: RecommendationParameters;
  crop_details: Crop | null;
}

export interface FarmingGuidance {
  id: number;
  title: string;
  category: string;
  season: string;
  summary: string;
  steps: string[];
  created_at: string;
}

export interface ActivityLog {
  id: number;
  user_id: number | null;
  user_name: string;
  action: string;
  details: string;
  created_at: string;
}

export interface ModelMetrics {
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

export interface AdminAnalytics {
  crop_distribution: { crop: string; count: number; avg_confidence: number }[];
  average_parameters: Record<string, number>;
  recent_recommendations: {
    id: number;
    farmer_name: string;
    predicted_crop: string;
    confidence: number;
    created_at: string;
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    ph: number;
  }[];
  model_metrics: ModelMetrics | null;
}
