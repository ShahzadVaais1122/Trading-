import { createClient } from '@supabase/supabase-js';

// =======================================================================================
// VERY IMPORTANT: This file must be named `supabase.ts`.
// The application's code imports from './supabase'.
// =======================================================================================

// =======================================================================================
// ACTION REQUIRED:
//
// 1. Go to your Supabase project dashboard.
// 2. Navigate to Project Settings > API.
// 3. Find your Project URL and anon (public) API key.
// 4. Paste them into the placeholders below.
// =======================================================================================
const supabaseUrl = "https://uqqnrhhdzkgekkqslrez.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVxcW5yaGhkemtnZWtrcXNscmV6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI0NDQxNjcsImV4cCI6MjA3ODAyMDE2N30.ES6qNFFS0ViSaGVQ8pYdwkLMoEv-nL2Ngxx31uUjZXg";


export const isSupabaseConfigured =
    supabaseUrl &&
    !supabaseUrl.includes("PASTE_YOUR") &&
    supabaseAnonKey &&
    !supabaseAnonKey.includes("PASTE_YOUR");

if (!isSupabaseConfigured) {
  // This message will be shown in the console, but the app will not crash.
  console.error("Supabase Project URL or Anon Key is missing. Please open supabase.ts and follow the instructions to add your project credentials. The application will not function correctly until this is resolved.");
}


export const supabase = createClient(supabaseUrl, supabaseAnonKey);