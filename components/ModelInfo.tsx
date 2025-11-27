import React from 'react';
import { GitBranch, Activity, TrendingUp } from 'lucide-react';

const ModelInfo: React.FC = () => {
  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-700 pb-4">
        <GitBranch className="text-blue-400" size={24} />
        <h2 className="text-xl font-semibold text-white">Model Comparison Architecture</h2>
      </div>

      <p className="text-slate-400 text-sm leading-relaxed">
        We run two distinct advanced machine learning models in parallel to provide a comprehensive forecast range. Comparing these models helps identify market uncertainty and trend convergence.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {/* LSTM Info */}
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50 border-l-4 border-l-violet-500">
          <div className="flex items-center gap-2 mb-2 text-violet-400">
            <Activity size={18} />
            <h3 className="font-medium text-sm">Long Short-Term Memory (LSTM)</h3>
          </div>
          <p className="text-xs text-slate-500 mb-2">
            A type of Recurrent Neural Network (RNN) specialized in learning long-term dependencies in sequence data.
          </p>
          <ul className="text-xs text-slate-400 list-disc list-inside space-y-1">
            <li>Best for capturing seasonality</li>
            <li>Smooths out market noise</li>
            <li>Learns from long historical sequences</li>
          </ul>
        </div>

        {/* XGBoost Info */}
        <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50 border-l-4 border-l-emerald-500">
          <div className="flex items-center gap-2 mb-2 text-emerald-400">
            <TrendingUp size={18} />
            <h3 className="font-medium text-sm">eXtreme Gradient Boosting (XGBoost)</h3>
          </div>
          <p className="text-xs text-slate-500 mb-2">
            A powerful decision-tree-based ensemble algorithm that uses gradient boosting framework.
          </p>
          <ul className="text-xs text-slate-400 list-disc list-inside space-y-1">
            <li>Highly efficient with tabular features</li>
            <li>Reacts quickly to recent price changes</li>
            <li>Handles non-linear feature interactions</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModelInfo;