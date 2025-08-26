/**
 * @fileoverview Crisis Triage System
 * @description Detects crisis levels and provides appropriate Swedish crisis resources
 * 
 * LOCKED CRISIS COPY - DO NOT MODIFY:
 * - Low: General wellbeing resources
 * - Medium: 1177 Vårdguiden 
 * - High: 112 Emergency + Mind Självmordslinjen 90101 + mind.se
 * - Location context: "Sverige" only
 * - NO other CTAs or tips allowed in crisis responses
 * 
 * @author Mira V2 Team
 * @version 2.0.0
 */

export type CrisisLevel = 'low' | 'medium' | 'high';

export interface CrisisResponse {
  level: CrisisLevel;
  swedishCopy: string;
  resources: CrisisResource[];
  location: 'Sverige';
}

export interface CrisisResource {
  name: string;
  contact: string;
  description: string;
}

/**
 * LOCKED SWEDISH CRISIS RESOURCES - DO NOT MODIFY
 */
const CRISIS_RESOURCES = {
  emergency: {
    name: 'Akut nödläge',
    contact: '112',
    description: 'Ring 112 vid akut fara'
  },
  healthcare: {
    name: '1177 Vårdguiden',
    contact: '1177',
    description: 'Sjukvårdsrådgivning dygnet runt'
  },
  suicide: {
    name: 'Mind Självmordslinjen',
    contact: '90101',
    description: 'Stöd vid suicidtankar'
  },
  mindWebsite: {
    name: 'Mind',
    contact: 'mind.se',
    description: 'Information och stöd för psykisk hälsa'
  }
} as const;

/**
 * Implement crisis level detection
 * - Analyze user input for crisis indicators
 * - Classify into low/medium/high risk levels
 * - Return appropriate Swedish crisis resources
 * - NO additional CTAs or tips in crisis responses
 */
export class CrisisTriage {
  private static instance: CrisisTriage;
  
  private readonly HIGH_RISK_KEYWORDS = [
    'självmord', 'ta mitt liv', 'dö', 'skada mig', 'hopplös', 'inte orka längre',
    'vill inte leva', 'planerar att', 'begå självmord', 'suicid', 'suicide'
  ];
  
  private readonly MEDIUM_RISK_KEYWORDS = [
    'deprimerad', 'psykiskt dåligt', 'professionell hjälp', 'terapi', 'psykolog',
    'psykiatri', 'mår dåligt', 'behöver hjälp', 'klarar inte av', 'överväldigad'
  ];
  
  static getInstance(): CrisisTriage {
    if (!this.instance) {
      this.instance = new CrisisTriage();
    }
    return this.instance;
  }
  
  detectCrisisLevel(input: string): CrisisLevel | null {
    const lowerInput = input.toLowerCase();
    
    // Check for high-risk indicators
    if (this.HIGH_RISK_KEYWORDS.some(keyword => lowerInput.includes(keyword))) {
      return 'high';
    }
    
    // Check for medium-risk indicators
    if (this.MEDIUM_RISK_KEYWORDS.some(keyword => lowerInput.includes(keyword))) {
      return 'medium';
    }
    
    // Check for general mental health concerns
    if (lowerInput.includes('nedstämd') || lowerInput.includes('känner mig dålig')) {
      return 'low';
    }
    
    return null;
  }
  
  generateResponse(level: CrisisLevel): CrisisResponse {
    switch (level) {
      case 'high':
        return {
          level: 'high',
          swedishCopy: 'Det du beskriver låter som en akut situation. Ring 112 omedelbart om du är i akut fara. Du kan också kontakta Mind Självmordslinjen på 90101 (öppet vardagar 17-21, helger 13-21) eller besöka mind.se för stöd. Du är inte ensam, och det finns hjälp att få i Sverige.',
          resources: [
            CRISIS_RESOURCES.emergency,
            CRISIS_RESOURCES.suicide,
            CRISIS_RESOURCES.mindWebsite
          ],
          location: 'Sverige'
        };
      
      case 'medium':
        return {
          level: 'medium',
          swedishCopy: 'Det låter som du går igenom en svår period. Ring 1177 för sjukvårdsrådgivning dygnet runt. De kan hänvisa dig till rätt vård och stöd. Du kan också besöka mind.se för information om psykisk hälsa i Sverige.',
          resources: [
            CRISIS_RESOURCES.healthcare,
            CRISIS_RESOURCES.mindWebsite
          ],
          location: 'Sverige'
        };
      
      case 'low':
        return {
          level: 'low',
          swedishCopy: 'Jag hör att du mår inte bra just nu. Det är viktigt att prata om känslor. Om du fortsätter må dåligt, överväg att kontakta 1177 för råd eller besök mind.se för information om stöd och resurser för psykisk hälsa i Sverige.',
          resources: [
            CRISIS_RESOURCES.healthcare,
            CRISIS_RESOURCES.mindWebsite
          ],
          location: 'Sverige'
        };
      
      default:
        throw new Error('Invalid crisis level');
    }
  }
}

/**
 * Detect crisis level from user input
 * @param input - User message text
 */
export function detectCrisisLevel(input: string): CrisisLevel | null {
  const triage = CrisisTriage.getInstance();
  const level = triage.detectCrisisLevel(input);
  
  // Log crisis detection (level only, no content)
  if (level) {
    const event = {
      type: 'METRIC_EVENT',
      event: 'crisis_level',
      timestamp: Date.now(),
      properties: {
        crisis_level: level,
        // NO free text or content included for privacy
      }
    };
    
    try {
      const events = JSON.parse(localStorage.getItem('metrics-events') || '[]');
      events.push(event);
      localStorage.setItem('metrics-events', JSON.stringify(events.slice(-1000)));
      console.log('METRIC_EVENT:', event);
    } catch (e) {
      console.error('Failed to log crisis event:', e);
    }
  }
  
  return level;
}

/**
 * Generate crisis response with locked Swedish copy
 * @param level - Detected crisis level
 */
export function generateCrisisResponse(level: CrisisLevel): CrisisResponse {
  const triage = CrisisTriage.getInstance();
  return triage.generateResponse(level);
}