import type { ChatMessage, UserStats, CycleData } from "@shared/schema";
import { supabase, isSupabaseDemo } from './supabase';

export type UserPrefs = {
  name?: string;
  mic?: boolean;  // default true
  tts?: boolean;  // default true
  voiceCmd?: boolean;  // default false
  mode?: "tyst"|"skriv_lyssna"|"tala_in"|"full_rost";
  convo?: { on?: boolean; windowSec?: number }; // NEW
  tips?: { voiceIntro?: boolean };
  lastCmdAt?: number;
  theme?: { calm?: boolean; colorBlindSafe?: boolean }; // NEW: Accessibility theme settings
};

// Helper to get current user ID
async function getCurrentUserId(): Promise<string | null> {
  try {
    // In demo mode, check localStorage first
    if (isSupabaseDemo) {
      const storedUser = localStorage.getItem('demo-user');
      if (storedUser) {
        const demoUser = JSON.parse(storedUser);
        console.log('📡 Demo mode: Using demo user ID:', demoUser.id);
        return demoUser.id;
      }
      console.log('📡 Demo mode: No demo user found');
      return 'demo-user-default';
    }
    
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id || null;
  } catch (error) {
    console.error('📡 Failed to get current user ID:', error);
    return isSupabaseDemo ? 'demo-user-default' : null;
  }
}

// Chat History - now using Supabase chat_messages table
export async function loadChatHistory(): Promise<ChatMessage[]> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, returning empty chat history');
      return [];
    }

    // In demo mode, use localStorage fallback
    if (isSupabaseDemo) {
      console.log('📡 Demo mode: Loading chat history from localStorage for user:', userId);
      const stored = localStorage.getItem(`chat-history-${userId}`);
      if (stored) {
        const data = JSON.parse(stored);
        console.log('📡 Demo mode: Loaded chat history:', data.length, 'messages');
        return data;
      }
      return [];
    }

    console.log('📡 Loading chat history for user:', userId);
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('userId', userId)
      .order('timestamp', { ascending: true });

    if (error) {
      console.error('📡 Failed to load chat history from Supabase:', error);
      return [];
    }

    console.log('📡 Loaded chat history:', data?.length || 0, 'messages');
    return data || [];
  } catch (error) {
    console.error('📡 Failed to load chat history:', error);
    return [];
  }
}

export async function saveChatHistory(messages: ChatMessage[]): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, cannot save chat history');
      return;
    }

    // In demo mode, use localStorage
    if (isSupabaseDemo) {
      console.log('📡 Demo mode: Saving chat history to localStorage for user:', userId, 'messages:', messages.length);
      localStorage.setItem(`chat-history-${userId}`, JSON.stringify(messages));
      console.log('📡 Demo mode: Chat history saved successfully');
      return;
    }

    console.log('📡 Saving chat history for user:', userId, 'messages:', messages.length);

    // Clear existing messages first
    const { error: deleteError } = await supabase
      .from('chat_messages')
      .delete()
      .eq('userId', userId);

    if (deleteError) {
      console.error('📡 Failed to clear existing chat history:', deleteError);
      return;
    }

    // Insert new messages
    if (messages.length > 0) {
      const messagesToInsert = messages.map(msg => ({
        ...msg,
        userId: userId
      }));

      const { error: insertError } = await supabase
        .from('chat_messages')
        .insert(messagesToInsert);

      if (insertError) {
        console.error('📡 Failed to save chat history to Supabase:', insertError);
        return;
      }
    }

    console.log('📡 Chat history saved successfully');
  } catch (error) {
    console.error('📡 Failed to save chat history:', error);
  }
}

export async function clearChatHistory(): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, cannot clear chat history');
      return;
    }

    console.log('📡 Clearing chat history for user:', userId);
    const { error } = await supabase
      .from('chat_messages')
      .delete()
      .eq('userId', userId);

    if (error) {
      console.error('📡 Failed to clear chat history:', error);
    } else {
      console.log('📡 Chat history cleared successfully');
    }
  } catch (error) {
    console.error('📡 Failed to clear chat history:', error);
  }
}

// User Stats - now using Supabase user_stats table
export async function loadUserStats(): Promise<UserStats | null> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, returning default stats');
      return {
        id: 'default',
        userId: 'default-user',
        streak: 12,
        xp: 240,
        level: 3,
        dailyChats: 0,
        lastActiveDate: new Date().toISOString().split('T')[0]
      };
    }

    // In demo mode, use localStorage
    if (isSupabaseDemo) {
      console.log('📡 Demo mode: Loading user stats from localStorage for user:', userId);
      const stored = localStorage.getItem(`user-stats-${userId}`);
      if (stored) {
        const data = JSON.parse(stored);
        console.log('📡 Demo mode: Loaded user stats:', data);
        return data;
      }
      // Return default stats for demo
      const defaultStats = {
        id: `stats-${userId}`,
        userId: userId,
        streak: 7,
        xp: 156,
        level: 2,
        dailyChats: 3,
        lastActiveDate: new Date().toISOString().split('T')[0]
      };
      localStorage.setItem(`user-stats-${userId}`, JSON.stringify(defaultStats));
      return defaultStats;
    }

    console.log('📡 Loading user stats for user:', userId);
    const { data, error } = await supabase
      .from('user_stats')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No stats found, return default
        console.log('📡 No user stats found, returning default');
        return {
          id: 'default',
          userId: userId,
          streak: 0,
          xp: 0,
          level: 1,
          dailyChats: 0,
          lastActiveDate: new Date().toISOString().split('T')[0]
        };
      }
      console.error('📡 Failed to load user stats from Supabase:', error);
      return null;
    }

    console.log('📡 Loaded user stats:', data);
    return {
      id: data.id,
      userId: data.user_id,
      streak: data.streak,
      xp: data.xp,
      level: data.level,
      dailyChats: data.daily_chats,
      lastActiveDate: data.last_active_date
    };
  } catch (error) {
    console.error('📡 Failed to load user stats:', error);
    return null;
  }
}

export async function saveUserStats(stats: UserStats): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, cannot save user stats');
      return;
    }

    // In demo mode, use localStorage
    if (isSupabaseDemo) {
      console.log('📡 Demo mode: Saving user stats to localStorage for user:', userId, stats);
      localStorage.setItem(`user-stats-${userId}`, JSON.stringify(stats));
      console.log('📡 Demo mode: User stats saved successfully');
      return;
    }

    console.log('📡 Saving user stats for user:', userId, stats);
    const { error } = await supabase
      .from('user_stats')
      .upsert({
        user_id: userId,
        streak: stats.streak,
        xp: stats.xp,
        level: stats.level,
        daily_chats: stats.dailyChats,
        last_active_date: stats.lastActiveDate
      }, { onConflict: 'user_id' });

    if (error) {
      console.error('📡 Failed to save user stats to Supabase:', error);
    } else {
      console.log('📡 User stats saved successfully');
    }
  } catch (error) {
    console.error('📡 Failed to save user stats:', error);
  }
}

export async function saveFocusSession(session: any): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, cannot save focus session');
      return;
    }

    console.log('📡 Saving focus session for user:', userId, session);
    const { error } = await supabase
      .from('focus_sessions')
      .insert({
        user_id: userId,
        duration: session.duration,
        completed: session.completed,
        session_type: session.type,
        start_time: session.startTime.toISOString(),
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error('📡 Failed to save focus session to Supabase:', error);
      throw error;
    }

    console.log('📡 Focus session saved successfully');
  } catch (error) {
    console.error('📡 Failed to save focus session:', error);
    throw error;
  }
}

// Cycle Data - now using Supabase cycle_data table
export async function loadCycleData(): Promise<CycleData | null> {
  try {
    // In demo mode, skip network requests and return null
    if (isSupabaseDemo) {
      console.log('📡 Demo mode: Skipping cycle data load');
      return null;
    }

    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, cannot load cycle data');
      return null;
    }

    console.log('📡 Loading cycle data for user:', userId);
    const { data, error } = await supabase
      .from('cycle_data')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        console.log('📡 No cycle data found');
        return null;
      }
      console.error('📡 Failed to load cycle data from Supabase:', error);
      return null;
    }

    console.log('📡 Loaded cycle data:', data);
    return {
      id: data.id,
      userId: data.user_id,
      lastPeriodStart: data.last_period_start,
      cycleLength: data.cycle_length,
      periodLength: data.period_length,
      moodTracking: data.mood_tracking,
      symptomTracking: data.symptom_tracking,
      energyLevels: data.energy_levels,
      adhdSymptoms: data.adhd_symptoms,
      customSymptoms: data.custom_symptoms,
      predictions: data.predictions,
      lastUpdated: data.last_updated
    };
  } catch (error) {
    console.error('📡 Failed to load cycle data:', error);
    return null;
  }
}

export async function saveCycleData(data: CycleData): Promise<void> {
  try {
    // In demo mode, skip network requests
    if (isSupabaseDemo) {
      console.log('📡 Demo mode: Skipping cycle data save');
      return;
    }

    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, cannot save cycle data');
      return;
    }

    console.log('📡 Saving cycle data for user:', userId, data);
    const { error } = await supabase
      .from('cycle_data')
      .upsert({
        user_id: userId,
        last_period_start: data.lastPeriodStart,
        cycle_length: data.cycleLength,
        period_length: data.periodLength,
        mood_tracking: data.moodTracking,
        symptom_tracking: data.symptomTracking,
        energy_levels: data.energyLevels,
        adhd_symptoms: data.adhdSymptoms,
        custom_symptoms: data.customSymptoms,
        predictions: data.predictions,
        last_updated: new Date().toISOString()
      }, { onConflict: 'user_id' });

    if (error) {
      console.error('📡 Failed to save cycle data to Supabase:', error);
    } else {
      console.log('📡 Cycle data saved successfully');
    }
  } catch (error) {
    console.error('📡 Failed to save cycle data:', error);
  }
}

// Entitlements & Usage - stored in user-specific storage
export async function loadEntitlements(): Promise<any> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, returning premium entitlements');
      return { plan: 'premium' };
    }

    // In demo mode, give full premium access
    if (isSupabaseDemo) {
      console.log('📡 Demo mode: Full premium access for user:', userId);
      return { plan: 'premium', userId, unlimited: true };
    }

    // For now, return default entitlements since we don't have a specific table
    // This could be extended to use a user_entitlements table later
    console.log('📡 Loading entitlements for user:', userId);
    return { plan: 'free', userId };
  } catch (error) {
    console.error('📡 Failed to load entitlements:', error);
    return { plan: 'premium' }; // Give premium on error in demo
  }
}

export async function saveEntitlements(entitlements: any): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, cannot save entitlements');
      return;
    }

    console.log('📡 Saving entitlements for user:', userId, entitlements);
    // For now, just log since we don't have a specific table
    // This could be extended to use a user_entitlements table later
  } catch (error) {
    console.error('📡 Failed to save entitlements:', error);
  }
}

export async function loadDailyUsage(): Promise<{ date: string; chats: number }> {
  try {
    const userId = await getCurrentUserId();
    const today = new Date().toISOString().split('T')[0];
    
    if (!userId) {
      console.log('📡 No authenticated user, returning default daily usage');
      return { date: today, chats: 0 };
    }

    console.log('📡 Loading daily usage for user:', userId);
    const { data, error } = await supabase
      .from('user_stats')
      .select('daily_chats, last_active_date')
      .eq('user_id', userId)
      .single();

    if (error) {
      console.log('📡 No daily usage found, returning default');
      return { date: today, chats: 0 };
    }

    const usage = {
      date: data.last_active_date || today,
      chats: data.daily_chats || 0
    };
    
    // Reset if it's a new day
    if (usage.date !== today) {
      usage.date = today;
      usage.chats = 0;
      await saveDailyUsage(usage);
    }
    
    console.log('📡 Loaded daily usage:', usage);
    return usage;
  } catch (error) {
    console.error('📡 Failed to load daily usage:', error);
    const today = new Date().toISOString().split('T')[0];
    return { date: today, chats: 0 };
  }
}

export async function saveDailyUsage(usage: { date: string; chats: number }): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, cannot save daily usage');
      return;
    }

    console.log('📡 Saving daily usage for user:', userId, usage);
    const { error } = await supabase
      .from('user_stats')
      .upsert({
        user_id: userId,
        daily_chats: usage.chats,
        last_active_date: usage.date
      }, { onConflict: 'user_id' });

    if (error) {
      console.error('📡 Failed to save daily usage to Supabase:', error);
    } else {
      console.log('📡 Daily usage saved successfully');
    }
  } catch (error) {
    console.error('📡 Failed to save daily usage:', error);
  }
}

// Utility function to clear all stored data
export async function clearAllData(): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      console.log('📡 No authenticated user, cannot clear data');
      return;
    }

    console.log('📡 Clearing all data for user:', userId);
    
    // Clear chat history
    await clearChatHistory();
    
    // Clear user stats (reset to defaults)
    await supabase
      .from('user_stats')
      .upsert({
        user_id: userId,
        streak: 0,
        xp: 0,
        level: 1,
        daily_chats: 0,
        last_active_date: new Date().toISOString().split('T')[0]
      }, { onConflict: 'user_id' });
    
    // Clear cycle data
    await supabase
      .from('cycle_data')
      .delete()
      .eq('user_id', userId);
    
    console.log('📡 All data cleared successfully');
  } catch (error) {
    console.error('📡 Failed to clear all data:', error);
  }
}

// Memory object with user preferences helpers - using mira_profile_seeds table
export const Memory = {
  async get() {
    try {
      const userId = await getCurrentUserId();
      if (!userId) {
        console.log('📡 No authenticated user, returning empty memory');
        return {};
      }

      // In demo mode, use localStorage
      if (isSupabaseDemo) {
        console.log('📡 Demo mode: Loading memory from localStorage for user:', userId);
        const stored = localStorage.getItem(`memory-${userId}`);
        if (stored) {
          const data = JSON.parse(stored);
          console.log('📡 Demo mode: Loaded memory:', data);
          return data;
        }
        console.log('📡 Demo mode: No memory found, returning empty');
        return {};
      }

      console.log('📡 Loading memory for user:', userId);
      const { data, error } = await supabase
        .from('mira_profile_seeds')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          console.log('📡 No memory found, returning empty');
          return {};
        }
        console.error('📡 Failed to load memory from Supabase:', error);
        return {};
      }

      console.log('📡 Loaded memory:', data);
      return {
        user: {
          focus_window: data.focus_window,
          top_goal: data.top_goal,
          top_barrier: data.top_barrier,
          med_schedule: data.med_schedule,
          cycle_support: data.cycle_support
        }
      };
    } catch (error) {
      console.error('📡 Failed to get memory:', error);
      return {};
    }
  },

  async update(data: any) {
    try {
      const userId = await getCurrentUserId();
      if (!userId) {
        console.log('📡 No authenticated user, cannot update memory');
        return {};
      }

      console.log('📡 Updating memory for user:', userId, data);
      const current = await this.get();
      const updated = { ...current, ...data };

      // In demo mode, use localStorage
      if (isSupabaseDemo) {
        console.log('📡 Demo mode: Saving memory to localStorage for user:', userId, updated);
        localStorage.setItem(`memory-${userId}`, JSON.stringify(updated));
        console.log('📡 Demo mode: Memory updated successfully');
        return updated;
      }
      
      const { error } = await supabase
        .from('mira_profile_seeds')
        .upsert({
          user_id: userId,
          focus_window: updated.user?.focus_window,
          top_goal: updated.user?.top_goal,
          top_barrier: updated.user?.top_barrier,
          med_schedule: updated.user?.med_schedule,
          cycle_support: updated.user?.cycle_support
        }, { onConflict: 'user_id' });

      if (error) {
        console.error('📡 Failed to update memory in Supabase:', error);
        return {};
      }

      console.log('📡 Memory updated successfully');
      return updated;
    } catch (error) {
      console.error('📡 Failed to update memory:', error);
      return {};
    }
  },

  async getPrefs(): Promise<UserPrefs> {
    const m = await this.get();
    const prefs = (m.user ?? {}) as UserPrefs;
    // Default convo settings if missing
    if (!prefs.convo) {
      prefs.convo = { on: false, windowSec: 6 };
    }
    console.log('📡 Loaded user prefs:', prefs);
    return prefs;
  },

  async setPrefs(p: Partial<UserPrefs>): Promise<UserPrefs> {
    const cur = await this.get();
    const user = { ...(cur.user || {}), ...p };
    await this.update({ user });
    console.log('📡 Updated user prefs:', user);
    return user as UserPrefs;
  }
};