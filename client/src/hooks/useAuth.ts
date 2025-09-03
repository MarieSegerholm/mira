import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active sessions and subscribe to auth changes
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      console.log('📡 Initial session check:', session?.user || 'No session', error);
      
      // If no Supabase session, check for backend user in localStorage
      if (!session?.user) {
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
              console.log('📡 Found valid remembered user in localStorage:', parsedUser);
              setUser(parsedUser);
              setLoading(false);
              return;
            } catch (error) {
              console.error('📡 Error parsing backend user from localStorage:', error);
              localStorage.removeItem('backend_user');
              localStorage.removeItem('mira_remember_me');
              localStorage.removeItem('mira_remember_expire');
            }
          } else {
            console.log('📡 Remember me session expired, clearing data');
            localStorage.removeItem('backend_user');
            localStorage.removeItem('mira_remember_me');
            localStorage.removeItem('mira_remember_expire');
          }
        } else if (backendUser) {
          try {
            const parsedUser = JSON.parse(backendUser);
            console.log('📡 Found backend user in localStorage (no remember me):', parsedUser);
            setUser(parsedUser);
            setLoading(false);
            return;
          } catch (error) {
            console.error('📡 Error parsing backend user from localStorage:', error);
            localStorage.removeItem('backend_user');
          }
        } else {
          // Only create demo user in development mode
          if (import.meta.env.DEV) {
            console.log('📡 No user found, creating demo user for development');
            const demoUser = {
              id: 'demo-user-' + Date.now(),
              email: 'demo@example.com',
              created_at: new Date().toISOString(),
              app_metadata: {},
              user_metadata: { name: 'Demo User' },
              aud: 'authenticated',
              role: 'authenticated'
            } as User;
            
            localStorage.setItem('backend_user', JSON.stringify(demoUser));
            localStorage.setItem('supabase_demo_user', JSON.stringify(demoUser));
            setUser(demoUser);
            console.log('📡 Demo user created successfully');
          } else {
            console.log('📡 No user found, production mode - not creating demo user');
          }
        }
      }
      
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('📡 Auth state change:', event, session?.user || 'No user');
      
      // Clear localStorage if Supabase session ends (unless it's a remember me session)
      if (!session?.user) {
        const backendUser = localStorage.getItem('backend_user');
        const rememberMe = localStorage.getItem('mira_remember_me');
        
        if (backendUser && rememberMe !== 'true') {
          // Clear stale backend user data if not in remember me mode
          console.log('📡 Clearing stale backend user data');
          localStorage.removeItem('backend_user');
          localStorage.removeItem('supabase_demo_user');
          setUser(null);
        } else if (backendUser && rememberMe === 'true') {
          console.log('📡 Keeping backend user due to remember me');
          setLoading(false);
          return;
        }
      }
      
      setUser(session?.user ?? null);
      setLoading(false);
      
      // Create user profile in database when user signs up/logs in
      if (session?.user && event === 'SIGNED_IN') {
        await createOrUpdateProfile(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Helper function to create or update user profile
  const createOrUpdateProfile = async (user: User) => {
    try {
      console.log('📡 Creating/updating profile for user:', user.id);
      
      // Check if profile exists in onboarding_answers
      const { data: existingOnboarding } = await supabase
        .from('onboarding_answers')
        .select('*')
        .eq('user_id', user.id)
        .limit(1);
      
      console.log('📡 Existing onboarding data:', existingOnboarding);
      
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
        console.error('📡 Error creating user stats:', statsError);
      } else {
        console.log('📡 User stats created/updated successfully');
      }
    } catch (error) {
      console.error('📡 Error in createOrUpdateProfile:', error);
    }
  };

  const signUp = async (email: string, password: string, metadata?: { name?: string }) => {
    console.log('📡 Signing up user:', email);
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata || {}
        }
      });
      
      if (error) {
        console.error('📡 Supabase sign up error:', error);
        throw error;
      }
      
      console.log('📡 Supabase sign up successful:', data);
      return data;
    } catch (error) {
      console.error('📡 Supabase signup failed, trying backend fallback:', error);
      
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
      console.log('📡 Backend signup successful:', userData);
      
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
      console.log('📡 Stored backend user in localStorage');
      
      return { user: backendUser, session: null };
    }
  };

  const signIn = async (email: string, password: string) => {
    console.log('📡 Signing in user:', email);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) {
        console.error('📡 Supabase sign in error:', error);
        throw error;
      }
      
      console.log('📡 Supabase sign in successful:', data);
      return data;
    } catch (error) {
      console.error('📡 Supabase signin failed, trying backend fallback:', error);
      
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
      console.log('📡 Backend login successful:', userData);
      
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
      console.log('📡 Stored backend user in localStorage');
      
      return { user: backendUser, session: null };
    }
  };

  const signOut = async () => {
    console.log('📡 Signing out user');
    
    // Clear all user data from localStorage including remember me
    localStorage.removeItem('backend_user');
    localStorage.removeItem('mira_remember_me');
    localStorage.removeItem('mira_remember_expire');
    localStorage.removeItem('entitlements');
    localStorage.removeItem('user_profile');
    localStorage.removeItem('dailyUsage');
    
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('📡 Sign out error:', error);
      throw error;
    }
    console.log('📡 Sign out successful');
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