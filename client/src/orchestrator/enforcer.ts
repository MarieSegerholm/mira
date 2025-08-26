/**
 * @fileoverview Bot Turn Intent Enforcer
 * @description Manages bot turn intents and prevents ask→ask flows without intermediate delivery
 * 
 * Key Rules:
 * - Set bot_turn.intent = "ask" | "deliver" 
 * - Forbid ask→ask transitions without intermediate deliver turn
 * - Enforce deterministic conversation flow patterns
 * 
 * @author Mira V2 Team
 * @version 2.0.0
 */

export type BotTurnIntent = 'ask' | 'deliver';

export interface BotTurn {
  intent: BotTurnIntent;
  timestamp: number;
  content: string;
}

/**
 * Implement bot turn intent enforcement
 * - Track conversation state and previous bot intents
 * - Validate ask→deliver→ask flow patterns
 * - Reject ask→ask transitions 
 * - Log intent violations for debugging
 */
export class IntentEnforcer {
  private static instance: IntentEnforcer;
  private conversationHistory: BotTurn[] = [];
  
  static getInstance(): IntentEnforcer {
    if (!this.instance) {
      this.instance = new IntentEnforcer();
    }
    return this.instance;
  }
  
  addTurn(turn: BotTurn): void {
    this.conversationHistory.push(turn);
    
    // Keep only last 50 turns for memory efficiency
    if (this.conversationHistory.length > 50) {
      this.conversationHistory = this.conversationHistory.slice(-50);
    }
  }
  
  getLastIntent(): BotTurnIntent | null {
    if (this.conversationHistory.length === 0) return null;
    return this.conversationHistory[this.conversationHistory.length - 1].intent;
  }
  
  validateIntent(proposedIntent: BotTurnIntent): boolean {
    const lastIntent = this.getLastIntent();
    
    // First turn can be anything
    if (lastIntent === null) return true;
    
    // Prevent ask→ask transitions
    if (lastIntent === 'ask' && proposedIntent === 'ask') {
      console.warn('INTENT_VIOLATION: ask→ask transition blocked');
      return false;
    }
    
    return true;
  }
  
  enforceIntent(proposedIntent: BotTurnIntent, content: string): BotTurnIntent {
    if (!this.validateIntent(proposedIntent)) {
      // Force deliver if ask→ask attempted
      console.log('ENFORCER: Converting ask→ask to deliver');
      return 'deliver';
    }
    
    return proposedIntent;
  }
}

/**
 * Implement turn intent setter
 * @param intent - The intent to set for current bot turn
 * @param content - The bot response content
 */
export function setBotTurnIntent(intent: BotTurnIntent, content: string): void {
  const enforcer = IntentEnforcer.getInstance();
  const finalIntent = enforcer.enforceIntent(intent, content);
  
  const turn: BotTurn = {
    intent: finalIntent,
    timestamp: Date.now(),
    content
  };
  
  enforcer.addTurn(turn);
  
  // Store in localStorage for debugging
  try {
    const history = JSON.parse(localStorage.getItem('bot-turn-history') || '[]');
    history.push(turn);
    localStorage.setItem('bot-turn-history', JSON.stringify(history.slice(-100)));
  } catch (e) {
    console.error('Failed to store bot turn history:', e);
  }
}

/**
 * Implement intent validation
 * @param previousIntent - Previous bot turn intent
 * @param currentIntent - Current bot turn intent  
 * @returns Whether the transition is valid
 */
export function validateIntentTransition(
  previousIntent: BotTurnIntent | null,
  currentIntent: BotTurnIntent
): boolean {
  // First turn is always valid
  if (previousIntent === null) return true;
  
  // ask→ask is forbidden
  if (previousIntent === 'ask' && currentIntent === 'ask') {
    return false;
  }
  
  // All other transitions are valid
  return true;
}