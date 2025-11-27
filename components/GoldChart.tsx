import React from 'react';
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend
} from 'recharts';
import { DataPoint } from '../types';
import { GOLD_COLOR, LSTM_COLOR, XGB_COLOR } from '../constants';

interface GoldChartProps {
  data: DataPoint[];
  predictionStartIndex?: number;
}

const GoldChart: React.FC<GoldChartProps> = ({ data, predictionStartIndex }) => {
  // Format Y-axis tick
  const formatDollar = (value: number) => `$${value}`;
  
  // Custom tooltip to show properly formatted data
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 border border-slate-700 p-3 rounded shadow-xl text-sm">
          <p className="text-slate-400 mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2">
              <span 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-slate-200">
                {entry.name}: 
              </span>
              <span className="font-mono font-bold" style={{ color: entry.color }}>
                ${entry.value}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-[400px] bg-slate-800/50 rounded-xl border border-slate-700 p-4 shadow-inner">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={GOLD_COLOR} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={GOLD_COLOR} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis 
            dataKey="date" 
            stroke="#94a3b8" 
            fontSize={12} 
            tickMargin={10}
            minTickGap={30}
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={12} 
            tickFormatter={formatDollar} 
            domain={['auto', 'auto']}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="top" height={36}/>
          
          {/* Historical Data */}
          <Area
            type="monotone"
            dataKey="price"
            name="Actual Price"
            stroke={GOLD_COLOR}
            fillOpacity={1}
            fill="url(#colorPrice)"
            strokeWidth={2}
          />

          {/* LSTM Prediction */}
          <Line
            type="monotone"
            dataKey="lstmPredicted"
            name="LSTM Forecast"
            stroke={LSTM_COLOR}
            strokeWidth={3}
            dot={false}
            strokeDasharray="3 3"
          />

          {/* XGBoost Prediction */}
          <Line
            type="monotone"
            dataKey="xgboostPredicted"
            name="XGBoost Forecast"
            stroke={XGB_COLOR}
            strokeWidth={3}
            dot={false}
            strokeDasharray="2 2"
          />

          {/* Vertical Line indicating prediction start */}
          {predictionStartIndex !== undefined && predictionStartIndex > 0 && (
            <ReferenceLine 
              x={data[predictionStartIndex]?.date} 
              stroke="#cbd5e1" 
              strokeDasharray="3 3"
              label={{ 
                value: "Forecast Start", 
                position: 'insideTopLeft', 
                fill: '#cbd5e1',
                fontSize: 12
              }} 
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GoldChart;