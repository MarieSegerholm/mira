import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Create a null client if environment variables are missing
// This prevents the app from crashing at import time
let supabaseInstance;

try {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase environment variables not found. Some features may not work properly.');
    supabaseInstance = null;
  } else {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: 'pkce'
      },
      global: {
        headers: {
          'User-Agent': 'FokusNu-App/1.0'
        }
      },
      db: {
        schema: 'public'
      }
    });
  }
} catch (error) {
  console.error('Failed to initialize Supabase client:', error);
  supabaseInstance = null;
}

export const supabase = supabaseInstance;

