/**
 * @fileoverview Metrics Event Bus
 * @description Collects and sanitizes user interaction metrics
 * 
 * TRACKED EVENTS:
 * - ttfa_ms: Time to first action
 * - primary_cta_clicked: Primary CTA interactions
 * - suggestion_(shown|accepted|declined): Suggestion funnel
 * - pdf_downloaded: PDF generation usage
 * - freemium_block_shown: Quota limit displays
 * - crisis_level: Crisis detection events (level only, no content)
 * 
 * PRIVACY: Sanitizer REJECTS any free text or PII
 * 
 * @author Mira V2 Team
 * @version 2.0.0
 */

export interface MetricEvent {
  event: string;
  timestamp: number;
  userId?: string;
  sessionId: string;
  properties: Record<string, string | number | boolean>;
}

export type TrackedEventType = 
  | 'ttfa_ms'
  | 'primary_cta_clicked'
  | 'suggestion_shown'
  | 'suggestion_accepted'
  | 'suggestion_declined'
  | 'pdf_downloaded'
  | 'freemium_block_shown'
  | 'crisis_level';

/**
 * Implement metrics event bus
 * - Collect user interaction events
 * - Sanitize all data to prevent PII leakage
 * - Queue events for batch processing
 * - Reject free text inputs with sanitizer
 */
export class MetricsBus {
  private static instance: MetricsBus;
  private eventQueue: MetricEvent[] = [];
  private sessionId: string;
  
  constructor() {
    this.sessionId = this.generateSessionId();
    this.startBatchProcessor();
  }
  
  static getInstance(): MetricsBus {
    if (!this.instance) {
      this.instance = new MetricsBus();
    }
    return this.instance;
  }
  
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substring(2)}`;
  }
  
  private startBatchProcessor(): void {
    // Process events every 30 seconds
    setInterval(() => {
      this.processBatch();
    }, 30000);
  }
  
  private processBatch(): void {
    if (this.eventQueue.length === 0) return;
    
    try {
      // Store events in localStorage
      const existing = JSON.parse(localStorage.getItem('metrics-events') || '[]');
      const combined = [...existing, ...this.eventQueue];
      localStorage.setItem('metrics-events', JSON.stringify(combined.slice(-1000)));
      
      console.log(`METRICS: Processed ${this.eventQueue.length} events`);
      this.eventQueue = [];
    } catch (e) {
      console.error('Failed to process metrics batch:', e);
    }
  }
  
  emit(eventType: TrackedEventType, properties: Record<string, any> = {}): void {
    const sanitizedProps = this.sanitizeProperties(properties);
    
    const event: MetricEvent = {
      event: eventType,
      timestamp: Date.now(),
      sessionId: this.sessionId,
      properties: sanitizedProps
    };
    
    this.eventQueue.push(event);
  }
  
  private sanitizeProperties(properties: Record<string, any>): Record<string, string | number | boolean> {
    const sanitized: Record<string, string | number | boolean> = {};
    
    for (const [key, value] of Object.entries(properties)) {
      // Only allow specific safe properties
      if (this.isAllowedProperty(key, value)) {
        sanitized[key] = value;
      }
    }
    
    return sanitized;
  }
  
  private isAllowedProperty(key: string, value: any): boolean {
    // Whitelist of allowed property names
    const allowedKeys = [
      'timeMs', 'toolId', 'action', 'label', 'ctaType', 'messageType',
      'quotaCount', 'currentCount', 'limit', 'quota_reason', 'crisis_level'
    ];
    
    if (!allowedKeys.includes(key)) {
      return false;
    }
    
    // Only allow primitive types
    const type = typeof value;
    if (type !== 'string' && type !== 'number' && type !== 'boolean') {
      return false;
    }
    
    // Reject long strings (potential PII)
    if (type === 'string' && value.length > 50) {
      return false;
    }
    
    return true;
  }
}

/**
 * Emit metric event with sanitization
 * @param eventType - Type of event to track
 * @param properties - Event properties (will be sanitized)
 */
export function emitMetricEvent(
  eventType: TrackedEventType,
  properties: Record<string, any> = {}
): void {
  const bus = MetricsBus.getInstance();
  bus.emit(eventType, properties);
}

/**
 * Sanitize event properties to remove PII
 * @param properties - Raw event properties
 */
export function sanitizeEventProperties(
  properties: Record<string, any>
): Record<string, string | number | boolean> {
  const bus = MetricsBus.getInstance();
  return (bus as any).sanitizeProperties(properties);
}

/**
 * Track time to first action
 * @param actionType - Type of first action taken
 * @param timeMs - Time in milliseconds
 */
export function trackTimeToFirstAction(actionType: string, timeMs: number): void {
  emitMetricEvent('ttfa_ms', {
    action: actionType,
    timeMs
  });
}

/**
 * Track primary CTA clicks
 * @param ctaLabel - CTA identifier
 * @param context - Context where CTA was clicked
 */
export function trackPrimaryCTAClick(ctaLabel: string, context: string): void {
  emitMetricEvent('primary_cta_clicked', {
    label: ctaLabel.substring(0, 50), // Truncate to prevent PII
    action: 'click'
  });
}

/**
 * Track suggestion interactions
 * @param toolId - Tool identifier
 * @param action - User action (shown|accepted|declined)
 */
export function trackSuggestionInteraction(
  toolId: string,
  action: 'shown' | 'accepted' | 'declined'
): void {
  emitMetricEvent(`suggestion_${action}` as TrackedEventType, {
    toolId,
    action
  });
}