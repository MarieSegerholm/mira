import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for demo mode first
    const checkDemoMode = () => {
      const isDemoMode = localStorage.getItem('demo_mode') === 'true';
      const userProfile = localStorage.getItem('user_profile');
      
      if (isDemoMode && userProfile) {
        const profile = JSON.parse(userProfile);
        const demoUser: User = {
          id: localStorage.getItem('temp_user_id') || 'demo-user',
          email: profile.email,
          email_confirmed_at: new Date().toISOString(),
          user_metadata: { name: profile.name },
          aud: 'authenticated',
          role: 'authenticated',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          app_metadata: {}
        };
        
        console.log('Demo mode detected, setting demo user:', demoUser);
        setUser(demoUser);
        setLoading(false);
        return true;
      }
      return false;
    };
    
    // If demo mode is active, use that instead of Supabase
    if (checkDemoMode()) {
      return;
    }
    
    // Otherwise check active sessions and subscribe to auth changes
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Initial session check:', session?.user || 'No session');
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state change:', event, session?.user || 'No user');
      setUser(session?.user ?? null);
      setLoading(false);
      
      // Update local user profile when user logs in
      if (session?.user && event === 'SIGNED_IN') {
        const userProfile = {
          name: session.user.email?.split('@')[0] || 'Användare',
          email: session.user.email,
          primaryGoal: 'focus',
          adhdType: 'combined'
        };
        localStorage.setItem('user_profile', JSON.stringify(userProfile));
        localStorage.setItem('onboarding_completed', 'true');
      }
      
      // Clear local data when user logs out
      if (event === 'SIGNED_OUT') {
        localStorage.removeItem('user_profile');
        localStorage.removeItem('onboarding_completed');
        localStorage.removeItem('temp_user_id');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    // Check if we're in demo mode
    const isDemoMode = localStorage.getItem('demo_mode') === 'true';
    
    if (isDemoMode) {
      // Clear demo mode data
      localStorage.removeItem('demo_mode');
      localStorage.removeItem('user_profile');
      localStorage.removeItem('onboarding_completed');
      localStorage.removeItem('temp_user_id');
      setUser(null);
      console.log('Demo mode signed out');
      return;
    }
    
    // Otherwise use Supabase signout
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  return {
    user,
    loading,
    signOut,
    isAuthenticated: !!user
  };
}