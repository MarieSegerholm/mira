import { useState, useEffect } from 'react';
import { supabase, isSupabaseDemo } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isSupabaseDemo) {
      console.log('🔧 Demo mode: Loading demo user from localStorage');
      const storedUser = localStorage.getItem('demo-user');
      if (storedUser) {
        try {
          const demoUser = JSON.parse(storedUser) as User;
          console.log('🔧 Demo mode: Found stored user:', demoUser.email);
          setUser(demoUser);
        } catch (error) {
          console.error('🔧 Demo mode: Error parsing stored user:', error);
        }
      } else {
        // Auto-create demo user if none exists
        console.log('🔧 Demo mode: Creating auto demo user');
        const autoDemoUser = {
          id: `demo-user-${Date.now()}`,
          email: 'demo@mira.se',
          created_at: new Date().toISOString(),
          app_metadata: {},
          user_metadata: { name: 'Demo Användare' },
          aud: 'authenticated',
          role: 'authenticated'
        } as User;
        
        localStorage.setItem('demo-user', JSON.stringify(autoDemoUser));
        setUser(autoDemoUser);
        console.log('🔧 Demo mode: Auto demo user created:', autoDemoUser.email);
      }
      setLoading(false);
      return;
    }
    
    // Check active sessions and subscribe to auth changes
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      console.log('📡 Initial session check:', session?.user || 'No session', error);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('📡 Auth state change:', event, session?.user || 'No user');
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
    
    if (isSupabaseDemo) {
      console.log('🔧 Demo mode: Creating fake user');
      const fakeUser = {
        id: `demo-user-${Date.now()}`,
        email,
        created_at: new Date().toISOString(),
        app_metadata: {},
        user_metadata: metadata || {},
        aud: 'authenticated',
        role: 'authenticated'
      } as User;
      
      // Store in localStorage for demo
      localStorage.setItem('demo-user', JSON.stringify(fakeUser));
      setUser(fakeUser);
      
      return { user: fakeUser, session: null };
    }
    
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
      
      // Store user in state
      setUser(backendUser);
      
      return { user: backendUser, session: null };
    }
  };

  const signIn = async (email: string, password: string) => {
    console.log('📡 Signing in user:', email);
    
    if (isSupabaseDemo) {
      console.log('🔧 Demo mode: Signing in with demo credentials');
      
      // Check if demo user exists
      const storedUser = localStorage.getItem('demo-user');
      if (storedUser) {
        const demoUser = JSON.parse(storedUser) as User;
        if (demoUser.email === email) {
          setUser(demoUser);
          return { user: demoUser, session: null };
        }
      }
      
      // Create new demo user if email doesn't exist
      const fakeUser = {
        id: `demo-user-${Date.now()}`,
        email,
        created_at: new Date().toISOString(),
        app_metadata: {},
        user_metadata: {},
        aud: 'authenticated',
        role: 'authenticated'
      } as User;
      
      localStorage.setItem('demo-user', JSON.stringify(fakeUser));
      setUser(fakeUser);
      
      return { user: fakeUser, session: null };
    }
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) {
      console.error('📡 Sign in error:', error);
      throw error;
    }
    
    console.log('📡 Sign in successful:', data);
    return data;
  };

  const signOut = async () => {
    console.log('📡 Signing out user');
    
    if (isSupabaseDemo) {
      console.log('🔧 Demo mode: Clearing demo user');
      localStorage.removeItem('demo-user');
      setUser(null);
      return;
    }
    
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