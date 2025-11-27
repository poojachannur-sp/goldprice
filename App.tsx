import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, 
  Cpu, 
  RefreshCw, 
  BrainCircuit, 
  Scale,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import GoldChart from './components/GoldChart';
import MetricCard from './components/MetricCard';
import ModelInfo from './components/ModelInfo';
import { 
  DataPoint, 
  ComparisonMetrics, 
  PredictionStatus 
} from './types';
import { 
  generateHistoricalData, 
  generatePrediction, 
  calculateMetrics 
} from './services/dataService';
import { MOCK_HISTORY_LENGTH, FORECAST_HORIZON } from './constants';

const App: React.FC = () => {
  const [data, setData] = useState<DataPoint[]>([]);
  const [status, setStatus] = useState<PredictionStatus>(PredictionStatus.IDLE);
  const [metrics, setMetrics] = useState<ComparisonMetrics | null>(null);

  // Initialize data
  useEffect(() => {
    const history = generateHistoricalData(MOCK_HISTORY_LENGTH);
    setData(history);
  }, []);

  const handlePredict = useCallback(async () => {
    setStatus(PredictionStatus.TRAINING);
    
    // Simulate training delay
    setTimeout(() => {
      setStatus(PredictionStatus.PREDICTING);
      
      // Simulate prediction delay
      setTimeout(() => {
        const history = data.filter(d => !d.isForecast);
        const forecast = generatePrediction(history, FORECAST_HORIZON);
        
        // Merge forecast into dataset
        // Note: The forecast array contains the start point + future points
        // We only append the *new* points to avoid duplicate keys in React if not careful,
        // but generatePrediction handles continuity by including the last point.
        // We slice(1) to avoid duplicating the last history point in the array.
        const newData = [...history, ...forecast.slice(1)];
        
        setData(newData);
        setMetrics(calculateMetrics());
        setStatus(PredictionStatus.COMPLETED);

      }, 800);
    }, 1200);
  }, [data]);

  const handleReset = () => {
    const history = generateHistoricalData(MOCK_HISTORY_LENGTH);
    setData(history);
    setStatus(PredictionStatus.IDLE);
    setMetrics(null);
  };

  const currentPrice = data.filter(d => !d.isForecast).slice(-1)[0]?.price || 0;
  const previousPrice = data.filter(d => !d.isForecast).slice(-2, -1)[0]?.price || 0;
  const priceChange = ((currentPrice - previousPrice) / previousPrice) * 100;

  const forecastStartIndex = data.findIndex(d => d.isForecast);

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 backdrop-blur-md bg-opacity-80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500/10 p-2 rounded-lg">
              <Scale className="text-amber-500" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-100 tracking-tight">GoldCast AI</h1>
              <p className="text-xs text-slate-500 font-medium">LSTM vs XGBoost Comparative Analysis</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
              <span className={`w-2 h-2 rounded-full ${status === PredictionStatus.IDLE ? 'bg-slate-500' : 'bg-emerald-500 animate-pulse'}`}></span>
              <span className="text-xs text-slate-400 font-mono uppercase">{status}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        
        {/* Top Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard 
            label="Current Price (USD)" 
            value={`$${currentPrice.toFixed(2)}`} 
            change={parseFloat(priceChange.toFixed(2))}
            icon={<Activity size={20} />}
          />
           <MetricCard 
            label="Models Loaded" 
            value="2" 
            colorClass="text-slate-200"
            icon={<Cpu size={20} />}
          />
          <MetricCard 
            label="Forecast Horizon" 
            value={`${FORECAST_HORIZON} Days`} 
            colorClass="text-blue-400"
            icon={<TrendingUp size={20} />}
          />
          <MetricCard 
            label="Training Data" 
            value={`${MOCK_HISTORY_LENGTH} Days`} 
            colorClass="text-purple-400"
            icon={<BarChart3 size={20} />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Chart Area */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-800 rounded-xl border border-slate-700 p-1 shadow-lg">
              <div className="p-4 flex items-center justify-between border-b border-slate-700 mb-4">
                <h3 className="font-semibold text-white flex items-center gap-2">
                  <Activity size={18} className="text-amber-500"/>
                  Price Trajectory & Forecast
                </h3>
                <div className="flex gap-2">
                  <button 
                    onClick={handleReset}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                    title="Reset Data"
                  >
                    <RefreshCw size={18} />
                  </button>
                  <button 
                    onClick={handlePredict}
                    disabled={status !== PredictionStatus.IDLE}
                    className={`
                      flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all
                      ${status === PredictionStatus.IDLE 
                        ? 'bg-amber-500 hover:bg-amber-600 text-slate-900 shadow-lg shadow-amber-500/20' 
                        : 'bg-slate-700 text-slate-500 cursor-not-allowed'}
                    `}
                  >
                    {status === PredictionStatus.IDLE ? (
                      <>
                        <BrainCircuit size={18} />
                        Run Comparison
                      </>
                    ) : (
                      <>
                        <RefreshCw size={18} className="animate-spin" />
                        Running Models...
                      </>
                    )}
                  </button>
                </div>
              </div>
              <div className="px-4 pb-4">
                <GoldChart data={data} predictionStartIndex={forecastStartIndex} />
              </div>
            </div>

            {/* Model Architecture Info */}
            <ModelInfo />
          </div>

          {/* Right Sidebar: Comparative Metrics */}
          <div className="space-y-6">
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-slate-700 bg-slate-800/50 backdrop-blur sticky top-0">
                <h3 className="font-semibold text-white flex items-center gap-2">
                  <Scale size={18} className="text-blue-400" />
                  Accuracy Comparison
                </h3>
              </div>
              
              <div className="p-5 flex-1">
                {!metrics ? (
                  <div className="h-64 flex flex-col items-center justify-center text-slate-500 space-y-4 opacity-60">
                    <BarChart3 size={48} strokeWidth={1} />
                    <p className="text-sm text-center max-w-[200px]">
                      Run the models to see detailed performance metrics.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                    
                    {/* LSTM Metrics */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                         <h4 className="font-bold text-violet-400 text-sm">LSTM Model</h4>
                         <span className="text-[10px] bg-violet-500/10 text-violet-300 px-2 py-0.5 rounded border border-violet-500/20">Deep Learning</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-slate-900 p-2 rounded border border-slate-700">
                          <div className="text-[10px] text-slate-500 uppercase">RMSE</div>
                          <div className="text-sm font-bold text-white">{metrics.lstm.rmse}</div>
                        </div>
                        <div className="bg-slate-900 p-2 rounded border border-slate-700">
                          <div className="text-[10px] text-slate-500 uppercase">MAE</div>
                          <div className="text-sm font-bold text-white">{metrics.lstm.mae}</div>
                        </div>
                        <div className="bg-slate-900 p-2 rounded border border-slate-700">
                          <div className="text-[10px] text-slate-500 uppercase">R²</div>
                          <div className="text-sm font-bold text-white">{metrics.lstm.r2}</div>
                        </div>
                      </div>
                    </div>

                    <div className="h-px bg-slate-700 w-full"></div>

                    {/* XGBoost Metrics */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                         <h4 className="font-bold text-emerald-400 text-sm">XGBoost Model</h4>
                         <span className="text-[10px] bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/20">Gradient Boosting</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-slate-900 p-2 rounded border border-slate-700">
                          <div className="text-[10px] text-slate-500 uppercase">RMSE</div>
                          <div className="text-sm font-bold text-white">{metrics.xgboost.rmse}</div>
                        </div>
                        <div className="bg-slate-900 p-2 rounded border border-slate-700">
                          <div className="text-[10px] text-slate-500 uppercase">MAE</div>
                          <div className="text-sm font-bold text-white">{metrics.xgboost.mae}</div>
                        </div>
                        <div className="bg-slate-900 p-2 rounded border border-slate-700">
                          <div className="text-[10px] text-slate-500 uppercase">R²</div>
                          <div className="text-sm font-bold text-white">{metrics.xgboost.r2}</div>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-blue-900/10 border border-blue-500/20 rounded-lg">
                      <h5 className="text-xs font-semibold text-blue-200 mb-1">Performance Insight</h5>
                      <p className="text-[11px] text-blue-200/70 leading-relaxed">
                        LSTM shows lower RMSE ({metrics.lstm.rmse}), indicating better trend following on this dataset. XGBoost reacts more aggressively to volatility but has a slightly lower R² score ({metrics.xgboost.r2}).
                      </p>
                    </div>

                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;