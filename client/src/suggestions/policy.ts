/**
 * @fileoverview Suggestion Policy Engine
 * @description Manages suggestion throttling, snoozing, and display logic
 * 
 * Key Rules:
 * - Throttle: 10 minutes between suggestions
 * - Snooze: 7 days per tool when user declines
 * - Format: "Du nämnde [context]..." introduction line
 * - Tool-specific suggestion tracking
 * 
 * @author Mira V2 Team
 * @version 2.0.0
 */

export interface SuggestionState {
  toolId: string;
  lastShown: number;
  snoozedUntil: number | null;
  acceptCount: number;
  declineCount: number;
}

/**
 * Implement suggestion policy manager
 * - 10-minute throttling between suggestions
 * - 7-day snoozing per tool on decline
 * - Context-aware suggestion generation
 * - Usage analytics tracking
 */
export class SuggestionPolicy {
  private static instance: SuggestionPolicy;
  private readonly THROTTLE_MINUTES = 10;
  private readonly SNOOZE_DAYS = 7;
  
  static getInstance(): SuggestionPolicy {
    if (!this.instance) {
      this.instance = new SuggestionPolicy();
    }
    return this.instance;
  }
  
  private getSuggestionState(toolId: string): SuggestionState {
    try {
      const stored = localStorage.getItem('suggestion-states');
      const states = stored ? JSON.parse(stored) : {};
      return states[toolId] || {
        toolId,
        lastShown: 0,
        snoozedUntil: null,
        acceptCount: 0,
        declineCount: 0
      };
    } catch (e) {
      console.error('Failed to get suggestion state:', e);
      return {
        toolId,
        lastShown: 0,
        snoozedUntil: null,
        acceptCount: 0,
        declineCount: 0
      };
    }
  }
  
  private saveSuggestionState(toolId: string, state: SuggestionState): void {
    try {
      const stored = localStorage.getItem('suggestion-states');
      const states = stored ? JSON.parse(stored) : {};
      states[toolId] = state;
      localStorage.setItem('suggestion-states', JSON.stringify(states));
    } catch (e) {
      console.error('Failed to save suggestion state:', e);
    }
  }
  
  canShowSuggestion(toolId: string): boolean {
    const state = this.getSuggestionState(toolId);
    const now = Date.now();
    
    // Check if snoozed
    if (state.snoozedUntil && now < state.snoozedUntil) {
      return false;
    }
    
    // Check throttling
    const timeSinceLastShown = now - state.lastShown;
    const throttleMs = this.THROTTLE_MINUTES * 60 * 1000;
    
    return timeSinceLastShown >= throttleMs;
  }
  
  recordInteraction(toolId: string, action: 'shown' | 'accepted' | 'declined'): void {
    const state = this.getSuggestionState(toolId);
    const now = Date.now();
    
    switch (action) {
      case 'shown':
        state.lastShown = now;
        break;
      case 'accepted':
        state.acceptCount += 1;
        state.snoozedUntil = null; // Clear any snooze
        break;
      case 'declined':
        state.declineCount += 1;
        // Snooze for 7 days
        state.snoozedUntil = now + (this.SNOOZE_DAYS * 24 * 60 * 60 * 1000);
        break;
    }
    
    this.saveSuggestionState(toolId, state);
  }
}

/**
 * Check if suggestion can be shown for tool
 * @param toolId - Tool identifier
 * @param context - Current conversation context
 */
export function canShowSuggestion(toolId: string, context: string): boolean {
  const policy = SuggestionPolicy.getInstance();
  return policy.canShowSuggestion(toolId);
}

/**
 * Format suggestion with context
 * @param toolId - Tool identifier
 * @param context - User mention context
 */
export function formatSuggestion(toolId: string, context: string): string {
  const suggestions: Record<string, string> = {
    'packlista': 'Vill du skapa en smart packlista för resan?',
    'rutiner': 'Vill du bygga en ADHD-anpassad rutin?',
    'stadning': 'Behöver du hjälp med ett städschema?',
    'matsedel': 'Ska vi planera måltider för veckan?',
    'ekonomi': 'Vill du få hjälp med budget och utgifter?',
    'mikrosteg': 'Ska vi dela upp uppgiften i mikrosteg?'
  };
  
  const suggestion = suggestions[toolId] || 'Vill du prova ett verktyg som kan hjälpa?';
  
  return `Du nämnde ${context.toLowerCase()}. ${suggestion}`;
}

/**
 * Record suggestion interaction
 * @param toolId - Tool identifier
 * @param action - User action (shown|accepted|declined)
 */
export function recordSuggestionInteraction(
  toolId: string, 
  action: 'shown' | 'accepted' | 'declined'
): void {
  const policy = SuggestionPolicy.getInstance();
  policy.recordInteraction(toolId, action);
  
  // Log metric event
  const event = {
    type: 'METRIC_EVENT',
    event: `suggestion_${action}`,
    timestamp: Date.now(),
    properties: {
      toolId,
      action
    }
  };
  
  try {
    const events = JSON.parse(localStorage.getItem('metrics-events') || '[]');
    events.push(event);
    localStorage.setItem('metrics-events', JSON.stringify(events.slice(-1000)));
    console.log('METRIC_EVENT:', event);
  } catch (e) {
    console.error('Failed to log suggestion event:', e);
  }
}