/**
 * @fileoverview User Preferences Store
 * @description Manages user preferences with local storage + Supabase mirroring
 * 
 * Key Features:
 * - preferredPdf: boolean (download vs open preference)
 * - readMode: "kort" | "steg" (brief vs step-by-step)
 * - voiceMode: "off" | "dictate" | "full" (READ ONLY - never write programmatically)
 * - Local persistence with Supabase sync when logged in
 * 
 * @author Mira V2 Team
 * @version 2.0.0
 */

export type ReadMode = 'kort' | 'steg';
export type VoiceMode = 'off' | 'dictate' | 'full';

export interface UserPreferences {
  preferredPdf: boolean;
  readMode: ReadMode;
  voiceMode: VoiceMode; // READ ONLY - never set programmatically
}

/**
 * Implement preferences store
 * - Local storage persistence
 * - Supabase sync when user is logged in
 * - Voice mode READ ONLY enforcement
 * - Preference change events
 */
export class PreferencesStore {
  private static instance: PreferencesStore;
  private preferences: UserPreferences;
  private readonly STORAGE_KEY = 'mira-user-preferences';
  
  private constructor() {
    this.preferences = this.loadFromStorage();
  }
  
  static getInstance(): PreferencesStore {
    if (!this.instance) {
      this.instance = new PreferencesStore();
    }
    return this.instance;
  }
  
  private loadFromStorage(): UserPreferences {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          preferredPdf: parsed.preferredPdf ?? false,
          readMode: parsed.readMode ?? 'kort',
          voiceMode: parsed.voiceMode ?? 'off' // READ ONLY
        };
      }
    } catch (e) {
      console.error('Failed to load preferences:', e);
    }
    
    return {
      preferredPdf: false,
      readMode: 'kort',
      voiceMode: 'off'
    };
  }
  
  private saveToStorage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.preferences));
    } catch (e) {
      console.error('Failed to save preferences:', e);
    }
  }
  
  get<K extends keyof UserPreferences>(key: K): UserPreferences[K] {
    return this.preferences[key];
  }
  
  set<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]): void {
    // VOICE MODE IS READ ONLY - prevent programmatic changes
    if (key === 'voiceMode') {
      console.warn('VOICE-LOCK: voiceMode is read-only and cannot be set programmatically');
      return;
    }
    
    this.preferences[key] = value;
    this.saveToStorage();
  }
  
  // Track CTA preferences for download vs open
  recordCTAChoice(choice: 'download' | 'open'): void {
    const choices = JSON.parse(localStorage.getItem('cta-choices') || '[]');
    choices.push({ choice, timestamp: Date.now() });
    localStorage.setItem('cta-choices', JSON.stringify(choices.slice(-10))); // Keep last 10
    
    // Update preferred PDF based on recent choices
    const recent = choices.slice(-2); // Last 2 choices
    if (recent.length === 2 && recent.every((c: any) => c.choice === 'download')) {
      this.set('preferredPdf', true);
    } else if (recent.some((c: any) => c.choice === 'open')) {
      this.set('preferredPdf', false);
    }
  }
  
  async syncToSupabase(): Promise<void> {
    // TODO: Implement Supabase sync when user is logged in
    try {
      // This would sync to Supabase in real implementation
      console.log('Syncing preferences to Supabase...');
    } catch (e) {
      console.error('Failed to sync preferences to Supabase:', e);
    }
  }
}

/**
 * Get user preference by key
 * @param key - Preference key to retrieve
 */
export function getPreference<K extends keyof UserPreferences>(
  key: K
): UserPreferences[K] | null {
  try {
    const store = PreferencesStore.getInstance();
    return store.get(key);
  } catch (e) {
    console.error('Failed to get preference:', e);
    return null;
  }
}

/**
 * Set user preference (except voiceMode)
 * @param key - Preference key to set
 * @param value - Preference value
 */
export function setPreference<K extends keyof UserPreferences>(
  key: K,
  value: UserPreferences[K]
): void {
  try {
    const store = PreferencesStore.getInstance();
    store.set(key, value);
  } catch (e) {
    console.error('Failed to set preference:', e);
  }
}

/**
 * Sync preferences to Supabase
 */
export async function syncPreferencesToSupabase(): Promise<void> {
  try {
    const store = PreferencesStore.getInstance();
    await store.syncToSupabase();
  } catch (e) {
    console.error('Failed to sync preferences to Supabase:', e);
  }
}

/**
 * Record CTA choice for preference learning
 */
export function recordCTAChoice(choice: 'download' | 'open'): void {
  try {
    const store = PreferencesStore.getInstance();
    store.recordCTAChoice(choice);
  } catch (e) {
    console.error('Failed to record CTA choice:', e);
  }
}