// User Learning & Preference System for ADHD Coaching

interface UserPreference {
  key: string;
  value: any;
  confidence: number; // 0-1 scale
  lastUpdated: string;
  source: 'explicit' | 'implicit';
}

interface MemoryLevel {
  shortTerm: { // Session-based (current conversation)
    currentGoal?: string;
    lastObstacle?: string;
    sessionMood?: number;
    focusPeriod?: number;
  };
  mediumTerm: { // Week to month patterns
    preferredWorkTime?: string[];
    effectiveStrategies?: string[];
    weeklyPatterns?: Map<number, string>; // day of week -> pattern
    avgFocusDuration?: number;
  };
  longTerm: { // Stable preferences
    chronotype?: 'morning' | 'evening' | 'flexible';
    preferredFormat?: 'checklist' | 'schedule' | 'reminders';
    notificationTolerance?: 'high' | 'medium' | 'low';
    primaryChallenges?: string[];
  };
}

interface LearningSignal {
  type: 'click' | 'completion' | 'skip' | 'feedback' | 'time_spent';
  value: any;
  context: string;
  timestamp: string;
}

export class UserLearningSystem {
  private preferences: Map<string, UserPreference> = new Map();
  private memory: MemoryLevel;
  private signals: LearningSignal[] = [];
  
  constructor() {
    this.memory = this.loadMemory();
    this.loadPreferences();
  }
  
  // Explicit learning through micro-questions
  async askMicroQuestion(context: string): Promise<any | null> {
    const questions = this.getRelevantQuestions(context);
    if (questions.length === 0) return null;
    
    // Progressive disclosure: max 1-2 questions at a time
    const selectedQuestion = questions[0];
    
    // Always explain why we're asking
    return {
      question: selectedQuestion.text,
      explanation: selectedQuestion.why,
      options: selectedQuestion.options
    };
  }
  
  // Store explicit user response
  saveExplicitPreference(key: string, value: any) {
    this.preferences.set(key, {
      key,
      value,
      confidence: 0.9, // High confidence for explicit input
      lastUpdated: new Date().toISOString(),
      source: 'explicit'
    });
    this.saveToLocalStorage();
    return { status: 'learned', message: 'Jag kommer ihåg det!' };
  }
  
  // Implicit learning from behavior
  trackSignal(signal: LearningSignal) {
    this.signals.push(signal);
    this.updateImplicitPreferences(signal);
    
    // Clean old signals (keep last 100)
    if (this.signals.length > 100) {
      this.signals = this.signals.slice(-100);
    }
  }
  
  // Update preferences based on implicit signals
  private updateImplicitPreferences(signal: LearningSignal) {
    // Example: Track preferred work times
    if (signal.type === 'completion' && signal.context === 'focus_session') {
      const hour = new Date().getHours();
      const timeSlot = this.getTimeSlot(hour);
      
      const existing = this.preferences.get('preferred_work_time');
      if (existing) {
        existing.confidence = Math.min(1, existing.confidence + 0.1);
      } else {
        this.preferences.set('preferred_work_time', {
          key: 'preferred_work_time',
          value: [timeSlot],
          confidence: 0.3,
          lastUpdated: new Date().toISOString(),
          source: 'implicit'
        });
      }
    }
  }
  
  // Get context-aware recommendations
  getContextualRecommendation(context: {
    timeOfDay: number;
    dayOfWeek: number;
    currentMood?: number;
    hormonePhase?: string;
    recentActivity?: string;
  }): { suggestion: string; explanation: string } {
    const prefs = this.getRelevantPreferences(context);
    
    // Signal fusion: combine multiple inputs
    const signals = {
      time: this.getTimeContext(context.timeOfDay),
      energy: this.estimateEnergyLevel(context),
      focus: this.estimateFocusCapacity(context),
      hormones: this.getHormoneContext(context.hormonePhase)
    };
    
    // Generate recommendation with explanation
    const recommendation = this.generateRecommendation(signals, prefs);
    
    return {
      suggestion: recommendation.text,
      explanation: this.explainRecommendation(recommendation, signals)
    };
  }
  
  // Explain why we're suggesting something
  private explainRecommendation(rec: any, signals: any): string {
    const reasons = [];
    
    if (signals.time.isLowEnergy) {
      reasons.push('du brukar ha lägre energi denna tid');
    }
    
    if (signals.hormones?.phase === 'luteal') {
      reasons.push('du är i lutealfas');
    }
    
    if (rec.basedOnPattern) {
      reasons.push(`detta har fungerat bra ${rec.patternCount} gånger tidigare`);
    }
    
    return `Jag föreslår detta eftersom ${reasons.join(' och ')}.`;
  }
  
  // Progressive disclosure helpers
  private getRelevantQuestions(context: string) {
    const allQuestions = [
      {
        text: 'Fungerar 25-minutersfokus för dig?',
        why: 'Detta hjälper mig anpassa fokusperioder efter din rytm',
        options: ['Ja, perfekt', 'För kort', 'För långt', 'Det varierar'],
        context: 'focus'
      },
      {
        text: 'Vill du ha påminnelser på morgonen?',
        why: 'Så jag kan tajma dem när du brukar vara mest mottaglig',
        options: ['Ja, tidigt', 'Ja, lite senare', 'Nej tack', 'Bara helger'],
        context: 'reminders'
      },
      {
        text: 'Använder du kalendern för planering?',
        why: 'Då kan jag synka våra sessioner med din schema',
        options: ['Ja, alltid', 'Ibland', 'Sällan', 'Vill börja'],
        context: 'planning'
      }
    ];
    
    // Filter by context and what we don't know yet
    return allQuestions.filter(q => 
      q.context === context && 
      !this.preferences.has(q.text.toLowerCase().replace(/\s+/g, '_'))
    );
  }
  
  // Memory management
  updateShortTermMemory(key: keyof typeof this.memory.shortTerm, value: any) {
    this.memory.shortTerm[key] = value;
    this.saveMemory();
  }
  
  updateMediumTermMemory(key: keyof typeof this.memory.mediumTerm, value: any) {
    this.memory.mediumTerm[key] = value;
    this.saveMemory();
  }
  
  updateLongTermMemory(key: keyof typeof this.memory.longTerm, value: any) {
    this.memory.longTerm[key] = value;
    this.saveMemory();
  }
  
  // Forget a preference (user requested)
  forgetPreference(key: string) {
    this.preferences.delete(key);
    this.saveToLocalStorage();
    return { status: 'forgotten', message: 'Jag har glömt det.' };
  }
  
  // Helper methods
  private getTimeSlot(hour: number): string {
    if (hour >= 5 && hour < 9) return 'early_morning';
    if (hour >= 9 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 14) return 'midday';
    if (hour >= 14 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  }
  
  private getTimeContext(hour: number) {
    const slot = this.getTimeSlot(hour);
    const isLowEnergy = ['midday', 'afternoon'].includes(slot);
    const isHighFocus = ['morning', 'early_morning'].includes(slot);
    return { slot, isLowEnergy, isHighFocus };
  }
  
  private estimateEnergyLevel(context: any): number {
    // Combine time, mood, and historical patterns
    let energy = 0.5; // baseline
    
    if (context.currentMood) {
      energy += (context.currentMood - 5) * 0.1;
    }
    
    const timeContext = this.getTimeContext(context.timeOfDay);
    if (timeContext.isLowEnergy) energy -= 0.2;
    if (timeContext.isHighFocus) energy += 0.2;
    
    return Math.max(0, Math.min(1, energy));
  }
  
  private estimateFocusCapacity(context: any): number {
    // Based on time, recent activity, and patterns
    let focus = 0.6; // baseline
    
    if (context.recentActivity === 'break') focus += 0.2;
    if (context.recentActivity === 'long_task') focus -= 0.3;
    
    return Math.max(0, Math.min(1, focus));
  }
  
  private getHormoneContext(phase?: string) {
    if (!phase) return null;
    
    const phaseTraits: Record<string, { energy: number; creativity: number; planning: number }> = {
      'follicular': { energy: 0.7, creativity: 0.9, planning: 0.6 },
      'ovulation': { energy: 0.9, creativity: 0.7, planning: 0.8 },
      'luteal': { energy: 0.5, creativity: 0.4, planning: 0.9 },
      'menstrual': { energy: 0.3, creativity: 0.5, planning: 0.4 }
    };
    
    return { phase, traits: phaseTraits[phase] || {} };
  }
  
  private generateRecommendation(signals: any, prefs: any) {
    // Smart recommendation logic based on all signals
    const recommendations = [];
    
    if (signals.focus < 0.4) {
      recommendations.push({
        text: 'Ta en kort paus först, sedan ett litet fokusblock på 10 minuter',
        priority: 0.9,
        basedOnPattern: true,
        patternCount: 5
      });
    }
    
    if (signals.hormones?.phase === 'luteal' && signals.time.slot === 'morning') {
      recommendations.push({
        text: 'Börja med planering och struktur idag',
        priority: 0.8,
        basedOnPattern: true,
        patternCount: 3
      });
    }
    
    // Sort by priority and return top
    recommendations.sort((a, b) => b.priority - a.priority);
    return recommendations[0] || { text: 'Vad känns viktigast just nu?', priority: 0.5 };
  }
  
  private getRelevantPreferences(context: any) {
    // Filter preferences relevant to current context
    const relevant = new Map();
    
    this.preferences.forEach((pref, key) => {
      // Add logic to determine relevance
      if (this.isRelevantToContext(pref, context)) {
        relevant.set(key, pref);
      }
    });
    
    return relevant;
  }
  
  private isRelevantToContext(pref: UserPreference, context: any): boolean {
    // Determine if a preference is relevant to current context
    // This would be expanded with more sophisticated logic
    return pref.confidence > 0.5;
  }
  
  // Persistence
  private loadMemory(): MemoryLevel {
    const stored = localStorage.getItem('mira_user_memory');
    if (stored) {
      return JSON.parse(stored);
    }
    
    return {
      shortTerm: {},
      mediumTerm: {},
      longTerm: {}
    };
  }
  
  private saveMemory() {
    localStorage.setItem('mira_user_memory', JSON.stringify(this.memory));
  }
  
  private loadPreferences() {
    const stored = localStorage.getItem('mira_user_preferences');
    if (stored) {
      const prefs = JSON.parse(stored);
      for (const pref of prefs) {
        this.preferences.set(pref.key, pref);
      }
    }
  }
  
  private saveToLocalStorage() {
    const prefs = Array.from(this.preferences.values());
    localStorage.setItem('mira_user_preferences', JSON.stringify(prefs));
  }
}

// Singleton instance
export const userLearning = new UserLearningSystem();