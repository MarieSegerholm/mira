import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase miljövariabler saknas. Kontrollera VITE_SUPABASE_URL och VITE_SUPABASE_ANON_KEY');
}

console.log('Supabase config:', { 
  url: supabaseUrl, 
  key: supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : 'missing',
  hasUrl: !!supabaseUrl,
  hasKey: !!supabaseAnonKey
});

// Test basic connectivity after export
setTimeout(() => {
  supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.error('❌ Supabase connection test failed:', error);
    } else {
      console.log('✅ Supabase connection test successful');
    }
  }).catch((err) => {
    console.error('❌ Supabase connection test error:', err);
  });
}, 1000);

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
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