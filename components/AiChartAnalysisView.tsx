import React, { useState } from 'react';
import { Modality } from '@google/genai';
import { getGeminiClient, isGeminiConfigured } from '../gemini';

// Helper function to convert a file blob to a base64 string
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
  });
};

const AiChartAnalysisView: React.FC = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [analysis, setAnalysis] = useState('');
    const [annotatedImageUrl, setAnnotatedImageUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setAnalysis('');
            setAnnotatedImageUrl(null);
            setError('');
        }
    };

    const handleAnalyze = async () => {
        if (!selectedFile) {
            setError('Please upload an image first.');
            return;
        }
        if (!isGeminiConfigured) {
            setError('AI features are disabled. The Gemini API key is not configured in this environment.');
            return;
        }

        setLoading(true);
        setError('');
        setAnalysis('');
        setAnnotatedImageUrl(null);

        try {
            const ai = getGeminiClient();
            if (!ai) {
                throw new Error('Could not initialize Gemini AI client.');
            }
            const base64Data = await fileToBase64(selectedFile);
            
            const imagePart = {
                inlineData: {
                  mimeType: selectedFile.type,
                  data: base64Data,
                },
            };

            // --- PROMISE 1: Get Text Analysis ---
            const textPrompt = `
                You are an expert technical analyst for a hedge fund. Your primary task is to provide a detailed, professional report by analyzing the provided trading chart screenshot. 
                
                **CRITICAL INSTRUCTION: You MUST ignore any and all pre-existing drawings, lines, indicators, profit/loss boxes, or trade setups already on the chart. Your analysis must be derived solely from the raw price action (candlesticks). Do not describe the user's drawings; provide your own independent analysis.**

                Your analysis MUST be tailored specifically and strictly to the timeframe visible in the chart (e.g., if it's a 15-minute chart, your analysis should be for a short-term trade, not a long-term investment).

                Analyze the chart by inferring the likely state of standard technical indicators (commonly available for free on TradingView) based on the price action shown:
                - Moving Averages (e.g., 9 EMA, 21 EMA, 50 EMA)
                - Relative Strength Index (RSI)
                - MACD (Moving Average Convergence Divergence)
                - Volume (if discernible from price action, e.g., high-volume candles)

                Provide a point-by-point explanation formatted in Markdown with the following structure:

                ### 1. Chart Overview
                - **Asset & Timeframe:** Identify the asset (e.g., EUR/USD, BTC/USD) and the chart's timeframe. State the timeframe clearly. THIS IS CRITICAL.

                ### 2. Pattern Recognition
                - **Identified Pattern:** Name the primary chart pattern you have identified (e.g., Head and Shoulders, Double Top, etc.). If no distinct pattern is clear, state "None Identified".
                - **Implication:** Briefly explain what this pattern typically implies (e.g., "A Head and Shoulders pattern is typically a bearish reversal signal.").

                ### 3. Trend Analysis
                - **Primary Trend:** Within the visible timeframe, is the market in an uptrend, downtrend, or consolidation?
                - **Short-Term Momentum:** What is the immediate price action suggesting relative to the primary trend?

                ### 4. Key Price Levels
                - **Support Zones:** Identify key support areas with specific price values where buyers are likely to step in. Be precise.
                - **Resistance Zones:** Identify key resistance areas with specific price values where sellers are likely to appear. Be precise.

                ### 5. Indicator Analysis (Inferred)
                - **Moving Averages:** Based on the price action, where are key MAs likely positioned? Is the price above or below them? Are there any significant crossovers?
                - **RSI:** Does the price action suggest the asset is overbought, oversold, or neutral? Are there signs of bullish or bearish divergence?
                - **MACD:** Is momentum likely bullish or bearish? Is the MACD line likely above or below the signal line?
                - **Volume:** Are there any candles that suggest a high volume of transactions, indicating strong conviction behind a move?

                ### 6. Actionable Verdict
                - **Final Recommendation:** State clearly whether the recommendation is **BUY**, **SELL**, or **HOLD/WAIT**. This verdict MUST be appropriate for the identified timeframe.
                - **Execution Plan:** Briefly describe a potential trade setup, including a specific entry price, a logical stop-loss placement (with price), and a take-profit target (with price) based on the key levels identified. The plan must be realistic for the chart's timeframe.

                ### 7. Detailed Explanation
                - **Detailed Summary:** Provide a detailed, narrative-style summary in plain English that synthesizes all the above findings. Explain in detail *why* the verdict (BUY/SELL/WAIT) was reached by connecting the observed price action, key levels, the identified pattern, and the inferred signals from indicators, all within the context of the chart's specific timeframe.

                ### Important Disclaimer
                Conclude with a disclaimer that this is a technical analysis for informational purposes only and not financial advice.
                `;
            const textAnalysisPromise = ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { parts: [imagePart, { text: textPrompt }] },
            });

            // --- PROMISE 2: Get Annotated Image ---
            const imageAnnotationPrompt = `You are an expert technical analyst AI. Your task is to visually annotate the provided trading chart image. 
            
            **CRITICAL INSTRUCTION: You MUST ignore any and all pre-existing drawings, lines, indicators, profit/loss boxes, or trade setups already on the chart. Your task is to perform a fresh, independent analysis based ONLY on the price candles and then draw your OWN annotations based on that independent analysis. Do not simply trace or re-draw what the user has already drawn.**

            It is MANDATORY that you draw all of the following elements directly on the image. Do not provide a text description instead of annotating.

**REQUIRED ANNOTATIONS:**

1.  **Support & Resistance Zones (MANDATORY):**
    *   Draw semi-transparent colored rectangles to highlight the most significant support and resistance zones.
    *   Label them clearly as "Support Zone" and "Resistance Zone".
    *   The zones must be placed at accurate price levels based on the chart's price action (e.g., previous highs/lows, consolidation areas).

2.  **Chart Pattern Identification (MANDATORY):**
    *   Identify one dominant and clearly formed chart pattern if one exists (e.g., Head and Shoulders, Double Top, Ascending Triangle, Bull Flag, etc.).
    *   Draw lines to outline the shape of the pattern directly on the chart. For example, draw the neckline and shoulders for a Head and Shoulders pattern, or the two trend lines for a triangle.
    *   Add a text label next to the drawing clearly naming the identified pattern (e.g., "Bearish Flag"). If no clear pattern is visible, do not draw one.

3.  **Trade Setup (MANDATORY):**
    *   Based on your analysis, identify one high-probability trade setup (either BUY or SELL).
    *   Draw three distinct horizontal lines for this setup:
        *   A line labeled **"Entry"** at the proposed entry price.
        *   A line labeled **"SL"** (Stop Loss) at the proposed stop-loss price.
        *   A line labeled **"TP"** (Take Profit) at the proposed take-profit price.
    *   The placement of these lines must be logical and consistent with the identified support/resistance and trend.

4.  **Trend Line (Optional but Recommended):**
    *   Draw a single, clear trend line to indicate the dominant short-term trend visible in the chart.

**Output requirements:**
*   The output MUST be an image with the above annotations drawn on it.
*   Keep annotations clean, professional, and easy to read. Use contrasting colors for text and lines.`;
            const imageAnnotationPromise = ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: { parts: [imagePart, { text: imageAnnotationPrompt }] },
                config: {
                    responseModalities: [Modality.IMAGE],
                },
            });
            
            // --- Await both promises concurrently ---
            const [textResponse, imageResponse] = await Promise.all([textAnalysisPromise, imageAnnotationPromise]);
            
            // Process text response
            setAnalysis(textResponse.text);

            // Process image response
            for (const part of imageResponse.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    const imageUrl = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
                    setAnnotatedImageUrl(imageUrl);
                }
            }


        } catch (err: any) {
            setError(`Analysis failed. Please ensure your API key is correct and has access. Error: ${err.message}`);
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-gray-800 p-6 sm:p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-2">AI Chart Analysis</h2>
            <p className="text-gray-400 mb-6">Upload a trading chart screenshot to get an expert technical analysis and an annotated chart.</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Upload and Preview */}
                <div className="space-y-4">
                    <label htmlFor="chart-upload" className="w-full cursor-pointer bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg inline-flex items-center justify-center transition-colors">
                        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                        <span>{selectedFile ? 'Change Screenshot' : 'Upload Screenshot'}</span>
                    </label>
                    <input id="chart-upload" type="file" accept="image/png, image/jpeg, image/webp" className="hidden" onChange={handleFileChange} />
                    
                    {previewUrl && (
                        <div className="bg-gray-900 p-2 rounded-lg">
                             <img src={previewUrl} alt="Chart preview" className="w-full h-auto rounded-md object-contain max-h-96" />
                        </div>
                    )}

                    <button 
                        onClick={handleAnalyze} 
                        disabled={!selectedFile || loading || !isGeminiConfigured} 
                        className="w-full px-6 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-purple-500 disabled:bg-gray-500 disabled:cursor-not-allowed font-semibold"
                    >
                        {loading ? 'Analyzing...' : 'Analyze Chart'}
                    </button>

                    {!isGeminiConfigured && (
                       <div className="p-3 bg-yellow-900/20 border border-yellow-500 rounded-lg text-yellow-200 text-sm">
                           <strong>AI Features Disabled:</strong> The Gemini API key is not configured in this environment. Analysis is not available.
                       </div>
                   )}
                </div>

                {/* Analysis Result */}
                <div className="bg-gray-900 rounded-lg p-4 min-h-[300px] flex flex-col">
                    <h3 className="text-xl font-semibold text-white mb-4">Analysis Results</h3>
                    {loading ? (
                        <div className="flex-grow flex items-center justify-center">
                            <div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-purple-400"></div>
                        </div>
                    ) : error ? (
                        <div className="flex-grow flex items-center justify-center text-red-400 text-center">
                            <p>{error}</p>
                        </div>
                    ) : (analysis || annotatedImageUrl) ? (
                         <div className="space-y-6 overflow-y-auto flex-grow pr-2">
                             {annotatedImageUrl && (
                                 <div>
                                    <h4 className="text-lg font-semibold text-green-400 mb-2">Annotated Chart</h4>
                                    <img src={annotatedImageUrl} alt="Annotated chart" className="w-full h-auto rounded-md" />
                                 </div>
                             )}
                             {analysis && (
                                <div>
                                    <h4 className="text-lg font-semibold text-green-400 mb-2">Detailed Analysis</h4>
                                    <div className="prose prose-invert max-w-none text-gray-300 whitespace-pre-wrap">{analysis}</div>
                                </div>
                             )}
                         </div>
                    ) : (
                        <div className="flex-grow flex items-center justify-center text-gray-500 text-center">
                            <p>Your analysis will appear here.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AiChartAnalysisView;