import { GoogleGenAI } from '@google/genai';

export const isGeminiConfigured = true;

export const getGeminiClient = (): GoogleGenAI => {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};
