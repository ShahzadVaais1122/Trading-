import { createClient } from '@supabase/supabase-js';

// =======================================================================================
// SUPABASE CONFIGURATION INSTRUCTIONS
// =======================================================================================
// 1. Go to https://supabase.com/dashboard/project/_/settings/api
// 2. Copy the "Project URL" and paste it into the `supabaseUrl` variable below.
// 3. Copy the "anon" / "public" key and paste it into the `supabaseAnonKey` variable below.
// =======================================================================================

const supabaseUrl: string = "YOUR_SUPABASE_URL_HERE"; 
const supabaseAnonKey: string = "YOUR_SUPABASE_ANON_KEY_HERE";

// Helper to check for valid URL to prevent crash
const isValidUrl = (urlString: string) => {
  try {
    const url = new URL(urlString);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (e) {
    return false;
  }
};

// Use a fallback URL if the user hasn't configured it yet to prevent 'createClient' from throwing.
// This ensures the app can start in Demo Mode even with the default placeholder strings.
const effectiveUrl = isValidUrl(supabaseUrl) ? supabaseUrl : "https://placeholder.supabase.co";
const effectiveKey = supabaseAnonKey === "YOUR_SUPABASE_ANON_KEY_HERE" ? "placeholder" : supabaseAnonKey;

// Logic to check if the user has actually configured real credentials.
export const isSupabaseConfigured =
    isValidUrl(supabaseUrl) &&
    supabaseUrl !== "YOUR_SUPABASE_URL_HERE" &&
    supabaseAnonKey !== "YOUR_SUPABASE_ANON_KEY_HERE";

// Initialize the Supabase client with the safe effective URL
export const supabase = createClient(effectiveUrl, effectiveKey);