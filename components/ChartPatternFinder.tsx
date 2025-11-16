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

const ChartPatternFinder: React.FC = () => {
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
            const textPrompt = `You are a world-class technical analyst specializing exclusively in classical chart patterns. Your sole purpose is to identify the most dominant, textbook chart pattern in the provided image and explain its implications in detail.

**CRITICAL INSTRUCTION: Your analysis MUST focus ONLY on the primary chart pattern. Ignore all pre-existing drawings on the chart. Base your analysis on raw price action. Do not analyze indicators unless they directly confirm the pattern's validity (e.g., volume on a breakout).**

Provide your analysis in a professional report format using Markdown with the following STRICT structure:

### 1. Identified Chart Pattern
- **Pattern Name:** Clearly state the name of the pattern (e.g., "Bearish Head and Shoulders", "Bullish Pennant", "Double Bottom"). If no clear pattern is present, state "No Clear Pattern Identified".
- **Description:** Briefly describe the key components of the pattern as seen on the chart (e.g., "The chart shows a left shoulder, a higher head, and a right shoulder. A clear neckline connects the lows between them.").

### 2. Pattern Implications
- **Type:** Is this a Reversal, Continuation, or Neutral pattern?
- **Bias:** Is the implication Bullish or Bearish?
- **Confirmation:** What price action would confirm this pattern? (e.g., "A decisive close below the neckline would confirm the bearish reversal.").

### 3. Key Price Levels
- **Pattern Boundary:** Identify the key price level(s) that define the pattern (e.g., "Neckline at approximately $1.2345", "Upper trendline of triangle at $50,000").
- **Measured Move Target:** Calculate and state the theoretical price target based on the pattern's height. Explain the calculation (e.g., "The height of the pattern from head to neckline is $100. The projected target upon breakdown is Neckline Price - $100 = $XXXX.").

### 4. Trade Strategy Based on Pattern
- **Verdict:** State a clear verdict: **TRADE**, **WAIT FOR CONFIRMATION**, or **NO TRADE**.
- **Entry Point:** Suggest a precise entry price based on the pattern's confirmation signal.
- **Stop-Loss:** Suggest a logical stop-loss placement to invalidate the pattern.
- **Take-Profit:** State the price target derived from the measured move.

### 5. Confidence Score
- **Score (1-10):** Give a confidence score on how well-formed and reliable the pattern appears.
- **Justification:** Briefly explain your score (e.g., "Confidence is 8/10 due to the clear symmetry of the shoulders and a slight increase in volume on the final decline.").
`;
            const textAnalysisPromise = ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { parts: [imagePart, { text: textPrompt }] },
            });

            // --- PROMISE 2: Get Annotated Image ---
            const imageAnnotationPrompt = `You are an AI that annotates trading charts. Your ONLY task is to identify the single most dominant classical chart pattern (like Head and Shoulders, Triangles, Flags, Double Tops/Bottoms) and draw it on the provided image.

**CRITICAL INSTRUCTIONS:**
1.  **IGNORE ALL EXISTING DRAWINGS:** Perform a fresh analysis on the price candles only. Do not trace or acknowledge any lines or indicators already on the chart.
2.  **FOCUS ON THE PATTERN:** Your annotations must be exclusively about the identified pattern.

**REQUIRED ANNOTATIONS (MANDATORY):**

1.  **Outline the Pattern:** Use lines to clearly draw the shape of the pattern.
    *   For Head and Shoulders: Draw the neckline and the three peaks.
    *   For Triangles/Wedges: Draw the converging trendlines.
    *   For Flags/Pennants: Draw the flagpole and the consolidation channel/triangle.
    *   For Double/Triple Tops/Bottoms: Draw the resistance/support line and mark the peaks/troughs.

2.  **Label the Pattern:** Add a large, clear text label directly on the chart naming the pattern (e.g., "ASCENDING TRIANGLE").

3.  **Label Key Levels:** Add a text label pointing to the pattern's most critical price level (e.g., label the "NECKLINE" or "SUPPORT").

**DO NOT ADD:**
- General Support/Resistance zones unless they are part of the pattern.
- General trend lines.
- Inferred indicators (RSI, MACD, etc.).
- A separate "Entry/SL/TP" trade setup. The pattern drawing itself implies the trade.

The final output must be ONLY the annotated image. Make the drawings clean, clear, and professional.`;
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
            <h2 className="text-2xl font-bold text-white mb-2">AI Chart Pattern Finder</h2>
            <p className="text-gray-400 mb-6">Upload a trading chart screenshot to automatically identify and explain classical chart patterns.</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Upload and Preview */}
                <div className="space-y-4">
                    <label htmlFor="chart-upload-pattern" className="w-full cursor-pointer bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg inline-flex items-center justify-center transition-colors">
                        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                        <span>{selectedFile ? 'Change Screenshot' : 'Upload Screenshot'}</span>
                    </label>
                    <input id="chart-upload-pattern" type="file" accept="image/png, image/jpeg, image/webp" className="hidden" onChange={handleFileChange} />
                    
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
                        {loading ? 'Analyzing...' : 'Find Pattern'}
                    </button>
                    {!isGeminiConfigured && (
                       <div className="p-3 bg-yellow-900/20 border border-yellow-500 rounded-lg text-yellow-200 text-sm">
                           <strong>AI Features Disabled:</strong> The Gemini API key is not configured in this environment. Analysis is not available.
                       </div>
                   )}
                </div>

                {/* Analysis Result */}
                <div className="bg-gray-900 rounded-lg p-4 min-h-[300px] flex flex-col">
                    <h3 className="text-xl font-semibold text-white mb-4">Pattern Analysis</h3>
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
                                    <h4 className="text-lg font-semibold text-green-400 mb-2">Pattern Report</h4>
                                    <div className="prose prose-invert max-w-none text-gray-300 whitespace-pre-wrap">{analysis}</div>
                                 </div>
                             )}
                         </div>
                    ) : (
                        <div className="flex-grow flex items-center justify-center text-gray-500 text-center">
                            <p>Your pattern analysis will appear here.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChartPatternFinder;