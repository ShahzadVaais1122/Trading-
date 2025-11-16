import { GoogleGenAI } from '@google/genai';

// This file centralizes the logic for accessing the Gemini API.

// The API key is hardcoded here. In a production application, it is strongly
// recommended to load keys from a secure source, such as environment variables.
const API_KEY = "AIzaSyBJikq2FI9Evqly802hWpmw-kWiwmRXVBY";

/**
 * A boolean flag indicating whether the Gemini API key has been configured.
 * The AI features in the UI will be enabled or disabled based on this value.
 */
export const isGeminiConfigured = !!API_KEY;


/**
 * Returns an initialized GoogleGenAI client instance if the API key is configured.
 * Returns null and logs an error if the key is missing.
 * @returns {GoogleGenAI | null}
 */
export const getGeminiClient = (): GoogleGenAI | null => {
    if (!isGeminiConfigured) {
        console.error("Gemini API key is not configured. The application's AI features will not work until this is resolved.");
        return null;
    }
    // The API key is used to initialize the client.
    return new GoogleGenAI({ apiKey: API_KEY as string });
};
