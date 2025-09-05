import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import type { User, Subscription } from '@supabase/supabase-js';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active sessions and subscribe to auth changes
    const initializeAuth = async () => {
      try {
        // Check if Supabase is available
        if (!supabase?.auth) {
          console.warn('Supabase client not available, falling back to localStorage auth');
          // Fallback to localStorage authentication only
          checkBackendAuth();
          return;
        }

        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Supabase session error:', error);
          // Fall back to localStorage authentication
          checkBackendAuth();
          return;
        }

        handleAuthSession(session);
      } catch (error) {
        console.error('Failed to get Supabase session:', error);
        // Fall back to localStorage authentication
        checkBackendAuth();
      }
    };

    const checkBackendAuth = () => {
      // Check for backend user in localStorage when Supabase is not available
      const backendUser = localStorage.getItem('backend_user');
      const rememberMe = localStorage.getItem('mira_remember_me');
      const rememberExpire = localStorage.getItem('mira_remember_expire');
      
      if (backendUser && rememberMe === 'true' && rememberExpire) {
        // Check if remember me session has expired
        const expireDate = new Date(rememberExpire);
        const now = new Date();
        
        if (expireDate > now) {
          try {
            const parsedUser = JSON.parse(backendUser);
            setUser(parsedUser);
            setLoading(false);
            return;
          } catch (error) {
            localStorage.removeItem('backend_user');
            localStorage.removeItem('mira_remember_me');
            localStorage.removeItem('mira_remember_expire');
          }
        } else {
          localStorage.removeItem('backend_user');
          localStorage.removeItem('mira_remember_me');
          localStorage.removeItem('mira_remember_expire');
        }
      } else if (backendUser) {
        try {
          const parsedUser = JSON.parse(backendUser);
          setUser(parsedUser);
          setLoading(false);
          return;
        } catch (error) {
          localStorage.removeItem('backend_user');
        }
      }
      
      setUser(null);
      setLoading(false);
    };

    const handleAuthSession = (session: any) => {
      // If no Supabase session, check for backend user in localStorage
      if (!session?.user) {
        checkBackendAuth();
        return;
      }
      
      setUser(session.user);
      setLoading(false);
    };

    initializeAuth();

    // Set up auth state subscription only if Supabase is available
    let subscription: Subscription | null = null;
    try {
      if (supabase?.auth) {
        const {
          data: { subscription: authSubscription },
        } = supabase.auth.onAuthStateChange(async (event, session) => {
          
          // Don't override backend user from localStorage with null session
          if (!session?.user) {
            const backendUser = localStorage.getItem('backend_user');
            if (backendUser) {
              setLoading(false);
              return;
            }
          }
          
          setUser(session?.user ?? null);
          setLoading(false);
          
          // Create user profile in database when user signs up/logs in
          if (session?.user && event === 'SIGNED_IN') {
            try {
              await createOrUpdateProfile(session.user);
            } catch (error) {
              console.error('Failed to create/update profile:', error);
            }
          }
        });
        subscription = authSubscription;
      }
    } catch (error) {
      console.error('Failed to set up auth state change listener:', error);
    }

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  // Helper function to create or update user profile
  const createOrUpdateProfile = async (user: User) => {
    if (!supabase) {
      console.warn('Supabase not available, skipping profile creation');
      return;
    }

    try {
      
      // Check if profile exists in onboarding_answers
      const { data: existingOnboarding } = await supabase
        .from('onboarding_answers')
        .select('*')
        .eq('user_id', user.id)
        .limit(1);
      
      
      // Create default user stats if they don't exist
      const { error: statsError } = await supabase
        .from('user_stats')
        .upsert({
          user_id: user.id,
          streak: 0,
          xp: 0,
          level: 1,
          daily_chats: 0,
          last_active_date: new Date().toISOString().split('T')[0]
        }, { onConflict: 'user_id' });
      
      if (statsError) {
      } else {
      }
    } catch (error) {
    }
  };

  const signUp = async (email: string, password: string, metadata?: { name?: string }) => {
    
    try {
      if (!supabase?.auth) {
        throw new Error('Supabase not available');
      }
      
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata || {}
        }
      });
      
      if (error) {
        throw error;
      }
      
      return data;
    } catch (error) {
      
      // Fallback to backend registration
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: email,
          password: password
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Backend signup failed');
      }
      
      const userData = await response.json();
      
      // Create a user object compatible with Supabase format
      const backendUser = {
        id: userData.id,
        email: userData.email,
        created_at: new Date().toISOString(),
        app_metadata: {},
        user_metadata: metadata || {},
        aud: 'authenticated',
        role: 'authenticated'
      } as User;
      
      // Store user in state and localStorage for persistence
      setUser(backendUser);
      localStorage.setItem('backend_user', JSON.stringify(backendUser));

      
      return { user: backendUser, session: null };
    }
  };

  const signIn = async (email: string, password: string) => {
    
    try {
      if (!supabase?.auth) {
        throw new Error('Supabase not available');
      }
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) {
        throw error;
      }
      
      return data;
    } catch (error) {
      
      // Fallback to backend login
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Backend login failed');
      }
      
      const userData = await response.json();
      
      // Create a user object compatible with Supabase format
      const backendUser = {
        id: userData.id,
        email: userData.email,
        created_at: new Date().toISOString(),
        app_metadata: {},
        user_metadata: {},
        aud: 'authenticated',
        role: 'authenticated'
      } as User;
      
      // Store user in state and localStorage for persistence
      setUser(backendUser);
      localStorage.setItem('backend_user', JSON.stringify(backendUser));

      
      return { user: backendUser, session: null };
    }
  };

  const signOut = async () => {
    
    // Clear all user data from localStorage including remember me
    localStorage.removeItem('backend_user');
    localStorage.removeItem('mira_remember_me');
    localStorage.removeItem('mira_remember_expire');
    localStorage.removeItem('entitlements');
    localStorage.removeItem('user_profile');
    localStorage.removeItem('dailyUsage');
    
    if (supabase?.auth) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
    }
  };

  return {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    isAuthenticated: !!user
  };
}