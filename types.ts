export interface DataPoint {
  date: string;
  price?: number;
  lstmPredicted?: number;
  xgboostPredicted?: number;
  isForecast?: boolean;
}

export interface ModelMetrics {
  rmse: number;
  mae: number;
  r2: number;
}

export interface ComparisonMetrics {
  lstm: ModelMetrics;
  xgboost: ModelMetrics;
}

export interface MarketAnalysisResponse {
  summary: string;
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  keyFactors: string[];
}

export enum PredictionStatus {
  IDLE = 'IDLE',
  TRAINING = 'TRAINING',
  PREDICTING = 'PREDICTING',
  COMPLETED = 'COMPLETED',
}