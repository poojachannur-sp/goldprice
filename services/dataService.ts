import { DataPoint, ComparisonMetrics } from '../types';

// Helper to generate a random walk with trend and seasonality
export const generateHistoricalData = (days: number): DataPoint[] => {
  const data: DataPoint[] = [];
  let price = 1850.00; // Starting price
  const now = new Date();
  
  // Go back 'days' in time
  const startDate = new Date();
  startDate.setDate(now.getDate() - days);

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    
    // Random walk
    const noise = (Math.random() - 0.5) * 15;
    // Seasonality (sine wave)
    const seasonality = Math.sin(i / 15) * 10;
    // Slight upward trend
    const trend = i * 0.15;

    price = price + noise + trend + (seasonality * 0.1);

    // Ensure no negative prices
    price = Math.max(100, price);

    data.push({
      date: date.toISOString().split('T')[0],
      price: parseFloat(price.toFixed(2)),
      // For chart continuity, we can init predictions as null here
      lstmPredicted: undefined,
      xgboostPredicted: undefined,
      isForecast: false
    });
  }
  return data;
};

export const generatePrediction = (history: DataPoint[], horizon: number): DataPoint[] => {
  const lastPoint = history[history.length - 1];
  const lastPrice = lastPoint.price || 1850;
  const data: DataPoint[] = [];
  
  // Initialize separate tracks
  let lstmPrice = lastPrice;
  let xgbPrice = lastPrice;

  const startDate = new Date(lastPoint.date);

  // Simple momentum based on last 10 days
  const lookback = 10;
  const recentHistory = history.slice(-lookback);
  const startP = recentHistory[0].price || 0;
  const endP = recentHistory[recentHistory.length - 1].price || 0;
  const momentum = (endP - startP) / lookback;

  // Add the last historical point as the start of the prediction lines for continuity
  data.push({
    ...lastPoint,
    lstmPredicted: lastPrice,
    xgboostPredicted: lastPrice,
    isForecast: true // Mark as start of forecast for visualization
  });

  for (let i = 1; i <= horizon; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);

    // LSTM Logic: Smoother, captures "long term" seasonality better
    const dampener = Math.max(0, 1 - (i / horizon)); 
    const lstmSeasonality = Math.sin(i / 5) * 8;
    lstmPrice = lstmPrice + (momentum * dampener) + (lstmSeasonality * 0.2) + ((Math.random() - 0.5) * 2);

    // XGBoost Logic: More volatile, step-like, captures "recent" noise
    const xgbNoise = (Math.random() - 0.5) * 12;
    // Introduce some divergence
    xgbPrice = xgbPrice + (momentum * 0.8) + xgbNoise;

    data.push({
      date: date.toISOString().split('T')[0],
      price: undefined, // Future is unknown
      lstmPredicted: parseFloat(lstmPrice.toFixed(2)),
      xgboostPredicted: parseFloat(xgbPrice.toFixed(2)),
      isForecast: true
    });
  }

  return data;
};

export const calculateMetrics = (): ComparisonMetrics => {
  // Simulating metrics calculation. 
  // LSTM usually has better R2 on smooth trends.
  // XGBoost might have lower RMSE on volatile data but here we simulate outcomes.
  return {
    lstm: {
      rmse: 10.2,
      mae: 7.5,
      r2: 0.92
    },
    xgboost: {
      rmse: 12.8,
      mae: 9.1,
      r2: 0.89
    }
  };
};