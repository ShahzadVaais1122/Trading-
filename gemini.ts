import { GoogleGenAI } from '@google/genai';

// This file centralizes the logic for accessing the Gemini API.
// The API key is now hardcoded for simplicity and portability.

const API_KEY = "AIzaSyBJikq2FI9Evqly802hWpmw-kWiwmRXVBY";

/**
 * A boolean flag indicating whether the Gemini API key has been configured.
 * The AI features in the UI will be enabled or disabled based on this value.
 */
export const isGeminiConfigured = !!API_KEY && !API_KEY.includes("YOUR") && API_KEY.length > 10;


/**
 * Returns an initialized GoogleGenAI client instance if the API key is configured.
 * Returns null and logs an error if the key is missing.
 * @returns {GoogleGenAI | null}
 */
export const getGeminiClient = (): GoogleGenAI | null => {
    if (!isGeminiConfigured) {
        console.error("Gemini API key is not configured. Please set the API_KEY environment variable for the AI features to work.");
        return null;
    }
    return new GoogleGenAI({ apiKey: API_KEY as string });
};
