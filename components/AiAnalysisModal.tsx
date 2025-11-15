import React, { useState } from 'react';
import { Trade } from '../types';
import { GoogleGenAI } from '@google/genai';

interface AiAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  trades: Trade[];
}

const AiAnalysisModal: React.FC<AiAnalysisModalProps> = ({ isOpen, onClose, trades }) => {
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGetAnalysis = async () => {
    if (trades.length === 0) {
      setError('No trades to analyze.');
      return;
    }

    setLoading(true);
    setError('');
    setAnalysis('');

    try {
      // The Gemini API key is automatically provided by the execution environment
      // through process.env.API_KEY.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

      const tradesSummary = trades.map(t => 
        `Date: ${t.date}, Pair: ${t.pair}, Type: ${t.tradeType}, Result: ${t.result}, P/L: ${t.profit.toFixed(2)}, R/R: ${t.riskReward.toFixed(2)}, Method: ${t.method || 'N/A'}`
      ).join('\n');

      const prompt = `
        You are a professional trading coach. Analyze the following trading data and provide actionable insights.
        Focus on identifying patterns, strengths, and weaknesses. 
        Pay close attention to the performance of different trading methods/strategies.
        Provide suggestions for improvement. Be concise and clear.
        Format your response using markdown.

        Here is the trading data:
        ${tradesSummary}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      
      setAnalysis(response.text);

    } catch (err: any) {
      setError('Failed to get analysis. Please check your API key and try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">AI Trade Analysis</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
        </div>

        <div className="flex-grow overflow-y-auto pr-2 space-y-4">
            {analysis ? (
                <div className="prose prose-invert max-w-none text-gray-300 whitespace-pre-line">{analysis}</div>
            ) : (
                <div className="text-center text-gray-400">
                    <p>Click the button below to get an AI-powered analysis of your selected trades.</p>
                    <p className="text-sm mt-2">This can help you identify patterns, strengths, and areas for improvement in your trading strategy.</p>
                </div>
            )}
        </div>
        
        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
        
        <div className="mt-6 flex justify-end gap-4">
           <button 
            onClick={handleGetAnalysis} 
            disabled={loading}
            className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-wait"
            >
            {loading ? 'Analyzing...' : 'Get Analysis'}
          </button>
          <button onClick={onClose} className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700">Close</button>
        </div>
      </div>
    </div>
  );
};

export default AiAnalysisModal;