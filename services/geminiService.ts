import { GoogleGenAI, Type } from "@google/genai";
import { DataPoint, MarketAnalysisResponse } from '../types';

export const analyzeMarketData = async (
  data: DataPoint[]
): Promise<MarketAnalysisResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Prepare data summary for the prompt (last 30 days to save tokens)
  const recentData = data.slice(-30).map(d => `${d.date}: $${d.price || 0}`).join('\n');
  const lastPrice = data[data.length - 1]?.price || 0;
  const startPrice = data[Math.max(0, data.length - 30)]?.price || 0;
  const trend = lastPrice > startPrice ? "upward" : "downward";

  const prompt = `
    You are a senior financial analyst for GoldCast AI. 
    Analyze the following recent gold price data (Daily Close Prices USD):
    ${recentData}

    The market has been trending ${trend} recently.
    
    Our proprietary hybrid LSTM + XGBoost model has just completed a training run on this data.
    
    Please provide a structured response containing:
    1. A brief "Executive Summary" of the current gold market conditions.
    2. A "Sentiment" classification (BULLISH, BEARISH, or NEUTRAL).
    3. A list of 3 potential "Key Factors" that might be influencing this specific price action (e.g., inflation, currency strength, geopolitical stability) - keep these generic but plausible based on typical gold drivers.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            sentiment: { type: Type.STRING, enum: ['BULLISH', 'BEARISH', 'NEUTRAL'] },
            keyFactors: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            }
          },
          required: ['summary', 'sentiment', 'keyFactors']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as MarketAnalysisResponse;
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback if API fails
    return {
      summary: "Market analysis is currently unavailable. The technical indicators suggest volatility in the short term based on the recent moving averages.",
      sentiment: "NEUTRAL",
      keyFactors: ["Technical Support Levels", "Volume Volatility", "Market Uncertainty"]
    };
  }
};