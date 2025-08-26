/**
 * @fileoverview Freemium Quota Management
 * @description Manages daily chat limits and upgrade prompts
 * 
 * Key Rules:
 * - 3 chats per day for free users
 * - Local midnight reset based on user timezone
 * - Crisis and error messages excluded from quota
 * - Quota key format: {date: 'YYYY-MM-DD', count: number}
 * - Log quota_reason for all blocking events
 * 
 * @author Mira V2 Team
 * @version 2.0.0
 */

export interface DailyQuota {
  date: string; // YYYY-MM-DD format
  count: number;
  limit: number;
  isUnlimited: boolean;
}

export interface QuotaBlockReason {
  reason: 'daily_limit_reached';
  currentCount: number;
  limit: number;
  resetTime: number; // Unix timestamp
}

/**
 * Implement freemium quota management
 * - Track daily chat usage with local midnight reset
 * - Exclude crisis/error messages from quota
 * - Show upgrade modal with exactly two options: "Continue Pro" | "Later"
 * - Log all quota blocking events with reason
 */
export class FreemiumQuota {
  private readonly FREE_DAILY_LIMIT = 3;
  private static instance: FreemiumQuota;
  
  static getInstance(): FreemiumQuota {
    if (!this.instance) {
      this.instance = new FreemiumQuota();
    }
    return this.instance;
  }
  
  private getTodayKey(): string {
    const today = new Date();
    return today.toISOString().split('T')[0]; // YYYY-MM-DD
  }
  
  private getQuotaData(): { date: string; count: number } {
    try {
      const stored = localStorage.getItem('daily-quota');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Reset if new day
        if (parsed.date !== this.getTodayKey()) {
          return { date: this.getTodayKey(), count: 0 };
        }
        return parsed;
      }
    } catch (e) {
      console.error('Failed to load quota data:', e);
    }
    return { date: this.getTodayKey(), count: 0 };
  }
  
  private saveQuotaData(data: { date: string; count: number }): void {
    try {
      localStorage.setItem('daily-quota', JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save quota data:', e);
    }
  }
  
  canSendMessage(messageType: 'regular' | 'crisis' | 'error'): boolean {
    // Crisis and error messages are always allowed
    if (messageType === 'crisis' || messageType === 'error') {
      return true;
    }
    
    const quota = this.getQuotaData();
    return quota.count < this.FREE_DAILY_LIMIT;
  }
  
  recordMessage(messageType: 'regular' | 'crisis' | 'error'): void {
    // Only count regular messages against quota
    if (messageType !== 'regular') {
      return;
    }
    
    const quota = this.getQuotaData();
    quota.count += 1;
    this.saveQuotaData(quota);
  }
  
  getCurrentQuota(): DailyQuota {
    const quota = this.getQuotaData();
    return {
      date: quota.date,
      count: quota.count,
      limit: this.FREE_DAILY_LIMIT,
      isUnlimited: false // TODO: Check user's plan
    };
  }
  
  getBlockReason(): QuotaBlockReason | null {
    const quota = this.getQuotaData();
    if (quota.count >= this.FREE_DAILY_LIMIT) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      
      return {
        reason: 'daily_limit_reached',
        currentCount: quota.count,
        limit: this.FREE_DAILY_LIMIT,
        resetTime: tomorrow.getTime()
      };
    }
    return null;
  }
}

/**
 * Check if user can send chat message
 * @param messageType - Type of message (regular|crisis|error)
 */
export function canSendMessage(messageType: 'regular' | 'crisis' | 'error'): boolean {
  const quota = FreemiumQuota.getInstance();
  return quota.canSendMessage(messageType);
}

/**
 * Record chat message usage
 * @param messageType - Type of message sent
 */
export function recordMessageUsage(messageType: 'regular' | 'crisis' | 'error'): void {
  const quota = FreemiumQuota.getInstance();
  quota.recordMessage(messageType);
  
  // Log quota events
  if (messageType === 'regular') {
    const event = {
      type: 'METRIC_EVENT',
      event: 'message_sent',
      timestamp: Date.now(),
      properties: {
        messageType,
        quotaCount: quota.getCurrentQuota().count
      }
    };
    
    try {
      const events = JSON.parse(localStorage.getItem('metrics-events') || '[]');
      events.push(event);
      localStorage.setItem('metrics-events', JSON.stringify(events.slice(-1000)));
    } catch (e) {
      console.error('Failed to log quota event:', e);
    }
  }
}

/**
 * Get current quota status
 */
export function getCurrentQuota(): DailyQuota {
  const quota = FreemiumQuota.getInstance();
  return quota.getCurrentQuota();
}

/**
 * Generate quota block reason
 */
export function getQuotaBlockReason(): QuotaBlockReason | null {
  const quota = FreemiumQuota.getInstance();
  const blockReason = quota.getBlockReason();
  
  // Log blocking events
  if (blockReason) {
    const event = {
      type: 'METRIC_EVENT',
      event: 'freemium_block_shown',
      timestamp: Date.now(),
      properties: {
        quota_reason: blockReason.reason,
        currentCount: blockReason.currentCount,
        limit: blockReason.limit
      }
    };
    
    try {
      const events = JSON.parse(localStorage.getItem('metrics-events') || '[]');
      events.push(event);
      localStorage.setItem('metrics-events', JSON.stringify(events.slice(-1000)));
      console.log('METRIC_EVENT:', event);
    } catch (e) {
      console.error('Failed to log quota block event:', e);
    }
  }
  
  return blockReason;
}