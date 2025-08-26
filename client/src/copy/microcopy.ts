/**
 * @fileoverview Locked Swedish Microcopy
 * @description Contains all locked Swedish UI text and microcopy
 * 
 * LOCKED CONTENT - DO NOT MODIFY:
 * These strings are locked for consistency across the platform
 * All modifications must be approved by UX team
 * 
 * @author Mira V2 Team
 * @version 2.0.0
 */

/**
 * LOCKED TOOL NAMES - DO NOT MODIFY
 */
export const TOOL_NAMES = {
  planning: 'Planering',
  packing: 'Packa', 
  routines: 'Rutiner',
  meals: 'Matsedel',
  cleaning: 'Städ',
  reminders: 'Påminnelse',
  tips: 'Tips',
  crisis: 'Kris'
} as const;

/**
 * LOCKED CRISIS COPY - DO NOT MODIFY
 */
export const CRISIS_COPY = {
  emergency: {
    title: 'Akut hjälp behövs',
    description: 'Vid omedelbar fara, ring 112',
    contact: '112',
    location: 'Sverige'
  },
  healthcare: {
    title: 'Sjukvårdsrådgivning',
    description: 'Ring 1177 för hälsorådgivning dygnet runt',
    contact: '1177',
    location: 'Sverige'
  },
  suicide: {
    title: 'Stöd vid suicidtankar',
    description: 'Mind Självmordslinjen finns här för dig',
    contact: '90101',
    website: 'mind.se',
    location: 'Sverige'
  }
} as const;

/**
 * LOCKED UI STRINGS - DO NOT MODIFY
 */
export const UI_STRINGS = {
  navigation: {
    home: '🏠 Mira Hem',
    back: 'Tillbaka',
    next: 'Nästa',
    done: 'Klar',
    cancel: 'Avbryt'
  },
  actions: {
    download: 'Ladda ner',
    open: 'Öppna', 
    share: 'Dela',
    save: 'Spara',
    delete: 'Ta bort',
    edit: 'Redigera'
  },
  status: {
    loading: 'Laddar...',
    saving: 'Sparar...',
    saved: 'Sparat',
    error: 'Något gick fel',
    success: 'Klart!'
  },
  freemium: {
    title: 'Dagsgräns nådd',
    description: 'Du har använt dina 3 gratischatt idag',
    upgrade: 'Continue Pro',
    later: 'Later'
  }
} as const;

/**
 * LOCKED TIME STRINGS - DO NOT MODIFY
 */
export const TIME_STRINGS = {
  periods: {
    morning: 'morgon',
    afternoon: 'eftermiddag', 
    evening: 'kväll',
    night: 'natt'
  },
  days: {
    today: 'idag',
    tomorrow: 'imorgon',
    yesterday: 'igår'
  },
  duration: {
    minutes: 'min',
    hours: 'tim',
    days: 'dagar',
    weeks: 'veckor'
  }
} as const;

/**
 * LOCKED SUGGESTIONS FORMAT - DO NOT MODIFY
 */
export const SUGGESTION_TEMPLATES = {
  planning: 'Du nämnde planering - ska vi skapa en struktur?',
  packing: 'Du nämnde packning - vill du använda Smart Packlista?',
  routines: 'Du nämnde rutiner - ska vi sätta upp morgon/kväll?',
  meals: 'Du nämnde mat - behöver du hjälp med matsedel?',
  cleaning: 'Du nämnde städning - vill du ha ett schema?',
  focus: 'Du nämnde fokus - ska vi starta en fokussession?'
} as const;

/**
 * TODO: Add utility functions for microcopy
 * - String interpolation helpers
 * - Pluralization rules for Swedish
 * - Context-aware string selection
 */

/**
 * TODO: Get suggestion text for tool
 * @param toolId - Tool identifier
 * @param context - Mentioned context from conversation
 */
export function getSuggestionText(toolId: string, context: string): string {
  // TODO: Implementation
  return '';
}

/**
 * TODO: Format time duration in Swedish
 * @param minutes - Duration in minutes
 */
export function formatDuration(minutes: number): string {
  // TODO: Implementation
  return '';
}

/**
 * TODO: Get localized status message
 * @param status - Status key
 * @param context - Additional context
 */
export function getStatusMessage(status: keyof typeof UI_STRINGS.status, context?: string): string {
  // TODO: Implementation
  return UI_STRINGS.status[status];
}