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
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata || {}
      }
    });
    
    if (error) {
      console.error('📡 Sign up error:', error);
      throw error;
    }
    
    console.log('📡 Sign up successful:', data);
    return data;
  };

  const signIn = async (email: string, password: string) => {
    console.log('📡 Signing in user:', email);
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