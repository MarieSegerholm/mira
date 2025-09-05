import type { ChatMessage, UserStats, CycleData } from "@shared/schema";
import { supabase } from '@/lib/supabase';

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
    
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id || null;
  } catch (error) {
    return null;
  }
}

// Chat History - now using Supabase chat_messages table
export async function loadChatHistory(): Promise<ChatMessage[]> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return [];
    }


    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('userId', userId)
      .order('timestamp', { ascending: true });

    if (error) {
      return [];
    }

    return data || [];
  } catch (error) {
    return [];
  }
}

export async function saveChatHistory(messages: ChatMessage[]): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return;
    }



    // Clear existing messages first
    const { error: deleteError } = await supabase
      .from('chat_messages')
      .delete()
      .eq('userId', userId);

    if (deleteError) {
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
        return;
      }
    }

  } catch (error) {
  }
}

export async function clearChatHistory(): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return;
    }

    const { error } = await supabase
      .from('chat_messages')
      .delete()
      .eq('userId', userId);

    if (error) {
    } else {
    }
  } catch (error) {
  }
}

// User Stats - now using Supabase user_stats table
export async function loadUserStats(): Promise<UserStats | null> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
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


    const { data, error } = await supabase
      .from('user_stats')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No stats found, return default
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
      return null;
    }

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
    return null;
  }
}

export async function saveUserStats(stats: UserStats): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return;
    }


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
    } else {
    }
  } catch (error) {
  }
}

export async function saveFocusSession(session: any): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return;
    }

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
      throw error;
    }

  } catch (error) {
    throw error;
  }
}

// Cycle Data - now using Supabase cycle_data table
export async function loadCycleData(): Promise<CycleData | null> {
  try {

    const userId = await getCurrentUserId();
    if (!userId) {
      return null;
    }

    const { data, error } = await supabase
      .from('cycle_data')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      return null;
    }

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
    return null;
  }
}

export async function saveCycleData(data: CycleData): Promise<void> {
  try {

    const userId = await getCurrentUserId();
    if (!userId) {
      return;
    }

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
    } else {
    }
  } catch (error) {
  }
}

// Entitlements & Usage - stored in user-specific storage
export async function loadEntitlements(): Promise<any> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return { plan: 'premium' };
    }


    // For now, return default entitlements since we don't have a specific table
    // This could be extended to use a user_entitlements table later
    return { plan: 'free', userId };
  } catch (error) {
    return { plan: 'premium' }; // Give premium on error in demo
  }
}

export async function saveEntitlements(entitlements: any): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return;
    }

    // For now, just log since we don't have a specific table
    // This could be extended to use a user_entitlements table later
  } catch (error) {
  }
}

export async function loadDailyUsage(): Promise<{ date: string; chats: number }> {
  try {
    const userId = await getCurrentUserId();
    const today = new Date().toISOString().split('T')[0];
    
    if (!userId) {
      return { date: today, chats: 0 };
    }

    const { data, error } = await supabase
      .from('user_stats')
      .select('daily_chats, last_active_date')
      .eq('user_id', userId)
      .single();

    if (error) {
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
    
    return usage;
  } catch (error) {
    const today = new Date().toISOString().split('T')[0];
    return { date: today, chats: 0 };
  }
}

export async function saveDailyUsage(usage: { date: string; chats: number }): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return;
    }

    const { error } = await supabase
      .from('user_stats')
      .upsert({
        user_id: userId,
        daily_chats: usage.chats,
        last_active_date: usage.date
      }, { onConflict: 'user_id' });

    if (error) {
    } else {
    }
  } catch (error) {
  }
}

// Utility function to clear all stored data
export async function clearAllData(): Promise<void> {
  try {
    const userId = await getCurrentUserId();
    if (!userId) {
      return;
    }

    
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
    
  } catch (error) {
  }
}

// Memory object with user preferences helpers - using mira_profile_seeds table
export const Memory = {
  async get() {
    try {
      const userId = await getCurrentUserId();
      if (!userId) {
        return {};
      }


      const { data, error } = await supabase
        .from('mira_profile_seeds')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return {};
        }
        return {};
      }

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
      return {};
    }
  },

  async update(data: any) {
    try {
      const userId = await getCurrentUserId();
      if (!userId) {
        return {};
      }

      const current = await this.get();
      const updated = { ...current, ...data };

      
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
        return {};
      }

      return updated;
    } catch (error) {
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
    return prefs;
  },

  async setPrefs(p: Partial<UserPrefs>): Promise<UserPrefs> {
    const cur = await this.get();
    const user = { ...(cur.user || {}), ...p };
    await this.update({ user });
    return user as UserPrefs;
  }
};