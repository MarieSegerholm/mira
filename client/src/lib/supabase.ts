import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Auto-detect demo mode based on environment variables
const isDemoMode = !supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('placeholder') || supabaseAnonKey.includes('placeholder');

// Auto-detect would be: !supabaseUrl || !supabaseAnonKey || 
// supabaseUrl.includes('placeholder') || supabaseAnonKey.includes('placeholder');

console.log('🔍 Environment check:', {
  supabaseUrl,
  hasKey: !!supabaseAnonKey,
  isDemoMode
});

if (isDemoMode) {
  console.log('🔧 Running in DEMO MODE - using fallback auth system');
  console.log('📝 To use real Supabase: Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
} else {
  console.log('Supabase config:', { 
    url: supabaseUrl, 
    key: supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : 'missing',
    hasUrl: !!supabaseUrl,
    hasKey: !!supabaseAnonKey
  });
}

// Create a fallback client for demo mode
const fallbackUrl = 'https://demo.supabase.co';
const fallbackKey = 'demo-key';

export const supabase = isDemoMode 
  ? createClient(fallbackUrl, fallbackKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false
      }
    })
  : createClient(supabaseUrl, supabaseAnonKey, {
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

// Export demo mode flag
export const isSupabaseDemo = isDemoMode;

// Test connectivity only if not in demo mode
if (!isDemoMode) {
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
}