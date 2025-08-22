// Calendar sync functionality for cycle and mood tracking

export type CalendarProvider = 'google' | 'outlook' | 'apple' | 'ical';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  allDay: boolean;
  type: 'cycle' | 'mood' | 'symptom' | 'prediction';
  metadata?: {
    cycleDay?: number;
    phase?: string;
    mood?: number;
    energy?: number;
    symptoms?: string[];
  };
}

export interface CalendarSyncConfig {
  provider: CalendarProvider;
  enabled: boolean;
  calendarId?: string;
  syncCycleEvents: boolean;
  syncMoodEvents: boolean;
  syncSymptomEvents: boolean;
  syncPredictions: boolean;
  lastSync?: Date;
  autoSync: boolean;
  syncIntervalHours: number;
}

export interface CalendarCredentials {
  provider: CalendarProvider;
  accessToken?: string;
  refreshToken?: string;
  clientId?: string;
  expiresAt?: Date;
}

// Default sync configuration
export const defaultSyncConfig: CalendarSyncConfig = {
  provider: 'google',
  enabled: false,
  syncCycleEvents: true,
  syncMoodEvents: true,
  syncSymptomEvents: false,
  syncPredictions: false,
  autoSync: false,
  syncIntervalHours: 24
};

// Generate calendar events from cycle data
export function generateCycleEvents(
  cycleData: any,
  startDate: Date,
  endDate: Date
): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const cycleStartDate = new Date(cycleData.lastPeriodStart);
  
  // Generate events for the date range
  const current = new Date(startDate);
  while (current <= endDate) {
    const daysSinceStart = Math.floor((current.getTime() - cycleStartDate.getTime()) / (1000 * 60 * 60 * 24));
    const cycleDay = (daysSinceStart % cycleData.cycleLength) + 1;
    
    // Determine phase
    let phase = '';
    let eventTitle = '';
    let eventColor = '';
    
    if (cycleDay <= cycleData.periodLength) {
      phase = 'mens';
      eventTitle = `Mens - Dag ${cycleDay}`;
      eventColor = '#ef4444';
    } else if (cycleDay <= 13) {
      phase = 'follikulär';
      eventTitle = `Follikulär fas - Dag ${cycleDay}`;
      eventColor = '#10b981';
    } else if (cycleDay <= 16) {
      phase = 'ovulation';
      eventTitle = `Ägglossning - Dag ${cycleDay}`;
      eventColor = '#facc15';
    } else {
      phase = 'luteal';
      eventTitle = `Luteal fas - Dag ${cycleDay}`;
      eventColor = '#8b5cf6';
    }
    
    // Special events
    if (cycleDay === 1) {
      events.push({
        id: `period-start-${current.toISOString().split('T')[0]}`,
        title: '🩸 Mensen börjar',
        description: 'Cykeldag 1 - Prioritera vila och återhämtning',
        start: new Date(current),
        end: new Date(current),
        allDay: true,
        type: 'cycle',
        metadata: { cycleDay, phase }
      });
    }
    
    if (cycleDay === 14) {
      events.push({
        id: `ovulation-${current.toISOString().split('T')[0]}`,
        title: '🥚 Ägglossning (förväntad)',
        description: 'Fertil period - Hög energi och kreativitet',
        start: new Date(current),
        end: new Date(current),
        allDay: true,
        type: 'cycle',
        metadata: { cycleDay, phase }
      });
    }
    
    if (cycleDay === cycleData.cycleLength - 7) {
      events.push({
        id: `pms-warning-${current.toISOString().split('T')[0]}`,
        title: '⚠️ PMS-period kan börja',
        description: 'Förbered extra självvård och struktur',
        start: new Date(current),
        end: new Date(current),
        allDay: true,
        type: 'prediction',
        metadata: { cycleDay, phase }
      });
    }
    
    current.setDate(current.getDate() + 1);
  }
  
  return events;
}

// Generate mood tracking events
export function generateMoodEvents(
  dailyEntries: any[],
  startDate: Date,
  endDate: Date
): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  
  dailyEntries.forEach(entry => {
    const entryDate = new Date(entry.date);
    if (entryDate >= startDate && entryDate <= endDate) {
      // Add mood event if mood is tracked
      if (entry.mood !== undefined) {
        const moodEmoji = entry.mood >= 8 ? '😊' : entry.mood >= 6 ? '😐' : entry.mood >= 4 ? '😕' : '😞';
        events.push({
          id: `mood-${entry.date}`,
          title: `${moodEmoji} Humör: ${entry.mood}/10`,
          description: `Energi: ${entry.energy || 'ej angett'}/10${entry.notes ? `\nAnteckningar: ${entry.notes}` : ''}`,
          start: entryDate,
          end: entryDate,
          allDay: true,
          type: 'mood',
          metadata: {
            mood: entry.mood,
            energy: entry.energy,
            cycleDay: entry.cycleDay
          }
        });
      }
      
      // Add significant symptoms
      if (entry.cramps && entry.cramps >= 3) {
        events.push({
          id: `cramps-${entry.date}`,
          title: `🤕 Kramper (${entry.cramps}/5)`,
          start: entryDate,
          end: entryDate,
          allDay: true,
          type: 'symptom',
          metadata: { symptoms: ['kramper'] }
        });
      }
      
      if (entry.headache && entry.headache >= 3) {
        events.push({
          id: `headache-${entry.date}`,
          title: `🤯 Huvudvärk (${entry.headache}/5)`,
          start: entryDate,
          end: entryDate,
          allDay: true,
          type: 'symptom',
          metadata: { symptoms: ['huvudvärk'] }
        });
      }
    }
  });
  
  return events;
}

// Convert events to iCal format
export function eventsToICalFormat(events: CalendarEvent[]): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mira ADHD Coach//Calendar Sync//SV',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];
  
  events.forEach(event => {
    const startStr = event.allDay 
      ? event.start.toISOString().split('T')[0].replace(/-/g, '')
      : event.start.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    
    const endStr = event.allDay 
      ? event.end.toISOString().split('T')[0].replace(/-/g, '')
      : event.end.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    
    lines.push(
      'BEGIN:VEVENT',
      `UID:${event.id}@mira.fokusnu.se`,
      `DTSTART${event.allDay ? ';VALUE=DATE' : ''}:${startStr}`,
      `DTEND${event.allDay ? ';VALUE=DATE' : ''}:${endStr}`,
      `SUMMARY:${event.title}`,
      event.description ? `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}` : '',
      `CATEGORIES:${event.type.toUpperCase()}`,
      `CREATED:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      'END:VEVENT'
    );
  });
  
  lines.push('END:VCALENDAR');
  return lines.filter(line => line).join('\r\n');
}

// Download iCal file
export function downloadICalFile(events: CalendarEvent[], filename: string = 'mira-cykel.ics'): void {
  const icalData = eventsToICalFormat(events);
  const blob = new Blob([icalData], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Google Calendar integration (requires OAuth setup)
export class GoogleCalendarSync {
  private config: CalendarSyncConfig;
  private credentials: CalendarCredentials;
  
  constructor(config: CalendarSyncConfig, credentials: CalendarCredentials) {
    this.config = config;
    this.credentials = credentials;
  }
  
  async authenticate(): Promise<boolean> {
    // In a real implementation, this would handle Google OAuth flow
    // For now, we'll simulate the process
    try {
      // Simulate OAuth flow
      console.log('Initiating Google Calendar authentication...');
      
      // Would open OAuth popup and get tokens
      // const authUrl = `https://accounts.google.com/oauth2/auth?client_id=${this.credentials.clientId}&...`;
      
      return false; // Not implemented for security reasons
    } catch (error) {
      console.error('Google Calendar authentication failed:', error);
      return false;
    }
  }
  
  async syncEvents(events: CalendarEvent[]): Promise<boolean> {
    if (!this.credentials.accessToken) {
      throw new Error('Not authenticated with Google Calendar');
    }
    
    // Would use Google Calendar API to create/update events
    console.log(`Would sync ${events.length} events to Google Calendar`);
    return false; // Not implemented for security reasons
  }
  
  async getEvents(startDate: Date, endDate: Date): Promise<CalendarEvent[]> {
    // Would fetch events from Google Calendar
    console.log('Would fetch events from Google Calendar');
    return [];
  }
}

// Apple Calendar integration (via iCal export)
export class AppleCalendarSync {
  static exportToAppleCalendar(events: CalendarEvent[]): void {
    downloadICalFile(events, 'mira-apple-calendar.ics');
  }
}

// Outlook Calendar integration
export class OutlookCalendarSync {
  private config: CalendarSyncConfig;
  
  constructor(config: CalendarSyncConfig) {
    this.config = config;
  }
  
  static exportToOutlook(events: CalendarEvent[]): void {
    downloadICalFile(events, 'mira-outlook-calendar.ics');
  }
}

// Generic calendar sync manager
export class CalendarSyncManager {
  private config: CalendarSyncConfig;
  private syncProviders: Map<CalendarProvider, any> = new Map();
  
  constructor(config: CalendarSyncConfig) {
    this.config = config;
  }
  
  async exportCycleData(cycleData: any, dailyEntries: any[] = []): Promise<void> {
    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);
    const threeMonthsAhead = new Date(now.getFullYear(), now.getMonth() + 3, 0);
    
    const events: CalendarEvent[] = [];
    
    if (this.config.syncCycleEvents) {
      events.push(...generateCycleEvents(cycleData, threeMonthsAgo, threeMonthsAhead));
    }
    
    if (this.config.syncMoodEvents && dailyEntries.length > 0) {
      events.push(...generateMoodEvents(dailyEntries, threeMonthsAgo, threeMonthsAhead));
    }
    
    switch (this.config.provider) {
      case 'google':
        // Would use Google Calendar API
        console.log('Google Calendar export not available in demo');
        downloadICalFile(events, 'mira-google-calendar.ics');
        break;
        
      case 'apple':
        AppleCalendarSync.exportToAppleCalendar(events);
        break;
        
      case 'outlook':
        OutlookCalendarSync.exportToOutlook(events);
        break;
        
      case 'ical':
        downloadICalFile(events);
        break;
        
      default:
        downloadICalFile(events);
    }
    
    // Update last sync time
    this.config.lastSync = new Date();
  }
  
  async importFromCalendar(): Promise<any[]> {
    // Would import events from external calendar
    console.log('Calendar import not implemented in demo');
    return [];
  }
  
  async scheduleAutoSync(): Promise<void> {
    if (!this.config.autoSync) return;
    
    const intervalMs = this.config.syncIntervalHours * 60 * 60 * 1000;
    
    setInterval(async () => {
      try {
        console.log('Auto-syncing calendar...');
        // Would perform automatic sync
      } catch (error) {
        console.error('Auto-sync failed:', error);
      }
    }, intervalMs);
  }
}

// Storage functions for sync configuration
const CALENDAR_SYNC_KEY = 'mira_calendar_sync_config';

export function loadCalendarSyncConfig(): CalendarSyncConfig {
  try {
    const stored = localStorage.getItem(CALENDAR_SYNC_KEY);
    return stored ? { ...defaultSyncConfig, ...JSON.parse(stored) } : defaultSyncConfig;
  } catch (error) {
    console.error('Failed to load calendar sync config:', error);
    return defaultSyncConfig;
  }
}

export function saveCalendarSyncConfig(config: CalendarSyncConfig): void {
  try {
    localStorage.setItem(CALENDAR_SYNC_KEY, JSON.stringify(config));
  } catch (error) {
    console.error('Failed to save calendar sync config:', error);
  }
}