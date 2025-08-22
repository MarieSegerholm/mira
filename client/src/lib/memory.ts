import type { ChatMessage, UserStats, CycleData } from "@shared/schema";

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

const STORAGE_KEYS = {
  CHAT_HISTORY: 'fokusnu_chat_history',
  USER_STATS: 'fokusnu_user_stats',
  CYCLE_DATA: 'fokusnu_cycle_data',
  ENTITLEMENTS: 'fokusnu_entitlements',
  DAILY_USAGE: 'fokusnu_daily_usage',
  MEMORY: 'mira:memory:v2'
};

// Chat History
export function loadChatHistory(): ChatMessage[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load chat history:', error);
    return [];
  }
}

export function saveChatHistory(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(messages));
  } catch (error) {
    console.error('Failed to save chat history:', error);
  }
}

export function clearChatHistory(): void {
  localStorage.removeItem(STORAGE_KEYS.CHAT_HISTORY);
}

// User Stats
export function loadUserStats(): UserStats | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.USER_STATS);
    if (!stored) {
      // Return default stats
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
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to load user stats:', error);
    return null;
  }
}

export function saveUserStats(stats: UserStats): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_STATS, JSON.stringify(stats));
  } catch (error) {
    console.error('Failed to save user stats:', error);
  }
}

// Cycle Data
export function loadCycleData(): CycleData | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.CYCLE_DATA);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Failed to load cycle data:', error);
    return null;
  }
}

export function saveCycleData(data: CycleData): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CYCLE_DATA, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save cycle data:', error);
  }
}

// Entitlements & Usage
export function loadEntitlements(): any {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.ENTITLEMENTS);
    return stored ? JSON.parse(stored) : { plan: 'free' };
  } catch (error) {
    console.error('Failed to load entitlements:', error);
    return { plan: 'free' };
  }
}

export function saveEntitlements(entitlements: any): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ENTITLEMENTS, JSON.stringify(entitlements));
  } catch (error) {
    console.error('Failed to save entitlements:', error);
  }
}

export function loadDailyUsage(): { date: string; chats: number } {
  try {
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem(STORAGE_KEYS.DAILY_USAGE);
    const usage = stored ? JSON.parse(stored) : { date: today, chats: 0 };
    
    // Reset if it's a new day
    if (usage.date !== today) {
      usage.date = today;
      usage.chats = 0;
      saveDailyUsage(usage);
    }
    
    return usage;
  } catch (error) {
    console.error('Failed to load daily usage:', error);
    const today = new Date().toISOString().split('T')[0];
    return { date: today, chats: 0 };
  }
}

export function saveDailyUsage(usage: { date: string; chats: number }): void {
  try {
    localStorage.setItem(STORAGE_KEYS.DAILY_USAGE, JSON.stringify(usage));
  } catch (error) {
    console.error('Failed to save daily usage:', error);
  }
}

// Utility function to clear all stored data
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}

// Memory object with user preferences helpers
export const Memory = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMORY) || "{}");
    } catch (error) {
      console.error('Failed to get memory:', error);
      return {};
    }
  },

  update(data: any) {
    try {
      const current = this.get();
      const updated = { ...current, ...data };
      localStorage.setItem(STORAGE_KEYS.MEMORY, JSON.stringify(updated));
      return updated;
    } catch (error) {
      console.error('Failed to update memory:', error);
      return {};
    }
  },

  getPrefs(): UserPrefs {
    const m = this.get?.() ?? (JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMORY) || "{}"));
    const prefs = (m.user ?? {}) as UserPrefs;
    // Default convo settings if missing
    if (!prefs.convo) {
      prefs.convo = { on: false, windowSec: 6 };
    }
    return prefs;
  },

  setPrefs(p: Partial<UserPrefs>): UserPrefs {
    const cur = this.get?.() ?? (JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMORY) || "{}"));
    const user = { ...(cur.user || {}), ...p };
    this.update ? this.update({ user }) : localStorage.setItem(STORAGE_KEYS.MEMORY, JSON.stringify({ ...cur, user }));
    return user as UserPrefs;
  }
};
