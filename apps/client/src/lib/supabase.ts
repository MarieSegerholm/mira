import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

console.log('Supabase config:', { 
  url: supabaseUrl, 
  key: supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : 'missing',
  hasUrl: !!supabaseUrl,
  hasKey: !!supabaseAnonKey
});

// Create client even if keys are placeholder - will show better error messages
export const supabase = createClient(supabaseUrl, supabaseAnonKey);