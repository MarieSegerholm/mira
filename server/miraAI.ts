// Import crisis detection and response generation
const detectCrisisLevel = (input: string): 'low' | 'medium' | 'high' | null => {
  const lowerInput = input.toLowerCase();
  
  // High-risk keywords
  const HIGH_RISK_KEYWORDS = [
    'självmord', 'ta mitt liv', 'dö', 'skada mig', 'hopplös', 'inte orka längre',
    'vill inte leva', 'planerar att', 'begå självmord', 'suicid', 'suicide'
  ];
  
  // Medium-risk keywords
  const MEDIUM_RISK_KEYWORDS = [
    'deprimerad', 'psykiskt dåligt', 'professionell hjälp', 'terapi', 'psykolog',
    'psykiatri', 'mår dåligt', 'behöver hjälp', 'klarar inte av', 'överväldigad'
  ];
  
  if (HIGH_RISK_KEYWORDS.some(keyword => lowerInput.includes(keyword))) {
    return 'high';
  }
  
  if (MEDIUM_RISK_KEYWORDS.some(keyword => lowerInput.includes(keyword))) {
    return 'medium';
  }
  
  if (lowerInput.includes('nedstämd') || lowerInput.includes('känner mig dålig')) {
    return 'low';
  }
  
  return null;
};

const generateCrisisResponse = (level: 'low' | 'medium' | 'high'): { swedishCopy: string } => {
  switch (level) {
    case 'high':
      return {
        swedishCopy: 'Det du beskriver låter som en akut situation. Ring 112 omedelbart om du är i akut fara. Du kan också kontakta Mind Självmordslinjen på 90101 (öppet vardagar 17-21, helger 13-21) eller besöka mind.se för stöd. Du är inte ensam, och det finns hjälp att få i Sverige.'
      };
    case 'medium':
      return {
        swedishCopy: 'Det låter som du går igenom en svår period. Ring 1177 för sjukvårdsrådgivning dygnet runt. De kan hänvisa dig till rätt vård och stöd. Du kan också besöka mind.se för information om psykisk hälsa i Sverige.'
      };
    case 'low':
      return {
        swedishCopy: 'Jag hör att du mår inte bra just nu. Det är viktigt att prata om känslor. Om du fortsätter må dåligt, överväg att kontakta 1177 för råd eller besök mind.se för information om stöd och resurser för psykisk hälsa i Sverige.'
      };
    default:
      throw new Error('Invalid crisis level');
  }
};

export interface ToolSuggestion {
  id: string;
  name: string;
  description: string;
  reason: string;
  url: string;
}

export interface MiraAnalysisResult {
  crisisLevel: 'low' | 'medium' | 'high' | null;
  needsSupport: boolean;
  shouldRespond: boolean;
  response: string | null;
  suggestedTools: ToolSuggestion[];
  hormoneContext: any;
  responseType: 'crisis' | 'support' | 'tools' | 'discussion' | 'none';
}

// Keywords that trigger Mira's support response
const SUPPORT_KEYWORDS = [
  'hjälp', 'vet inte', 'förstår inte', 'överväldigad', 'stressad', 'orkar inte',
  'fungerar inte', 'går inte', 'svårt', 'problem', 'kris', 'dåligt',
  'nedstämd', 'ledsen', 'arg', 'frustrerad', 'ensam', 'isolerad'
];

const DISCUSSION_STARTERS = [
  'Har någon annan upplevt något liknande?',
  'Vad hjälpte dig i en liknande situation?',
  'Finns det andra strategier som fungerat för er?',
  'Vilka verktyg använder ni för detta?',
  'Hur hanterar ni det när det blir överväldigande?'
];

// Tool mapping based on content analysis
const TOOL_SUGGESTIONS: Record<string, ToolSuggestion> = {
  packlista: {
    id: 'packlista',
    name: 'Smart Packlista',
    description: 'ADHD-anpassad packlista för resor och aktiviteter',
    reason: 'För att organisera och inte glömma saker',
    url: '/verktyg/packlista'
  },
  mikrosteg: {
    id: 'mikrosteg',
    name: 'Mikrosteg',
    description: 'Bryta ner stora uppgifter i hanterbara bitar',
    reason: 'För att komma igång med överväldigande uppgifter',
    url: '/verktyg/mikrosteg'
  },
  rutiner: {
    id: 'rutiner',
    name: 'Rutiner',
    description: 'Skapa ADHD-vänliga dagliga rutiner',
    reason: 'För struktur och mindre beslutsmättnad',
    url: '/verktyg/rutiner'
  },
  planering: {
    id: 'planering',
    name: 'Planering Templates',
    description: 'Printbara ADHD-optimerade planeringsmallar',
    reason: 'För bättre överblick och planering',
    url: '/interaktiva-verktyg'
  }
};

export class MiraAI {
  
  static analyzePost(content: string, title: string, userId: string): MiraAnalysisResult {
    const fullText = `${title} ${content}`.toLowerCase();
    
    // 1. Crisis Detection (Highest Priority)
    const crisisLevel = detectCrisisLevel(fullText);
    if (crisisLevel) {
      const crisisResponse = generateCrisisResponse(crisisLevel);
      return {
        crisisLevel,
        needsSupport: true,
        shouldRespond: true,
        response: crisisResponse.swedishCopy,
        suggestedTools: [],
        hormoneContext: {},
        responseType: 'crisis'
      };
    }

    // 2. Support Detection
    const needsSupport = SUPPORT_KEYWORDS.some(keyword => fullText.includes(keyword));
    if (needsSupport) {
      const supportResponse = this.generateSupportResponse(fullText);
      const suggestedTools = this.getSuggestedTools(fullText);
      
      return {
        crisisLevel: null,
        needsSupport: true,
        shouldRespond: true,
        response: supportResponse,
        suggestedTools,
        hormoneContext: this.getHormoneContext(fullText),
        responseType: 'support'
      };
    }

    // 3. Tool Suggestions
    const suggestedTools = this.getSuggestedTools(fullText);
    if (suggestedTools.length > 0) {
      return {
        crisisLevel: null,
        needsSupport: false,
        shouldRespond: true,
        response: this.generateToolSuggestionResponse(suggestedTools),
        suggestedTools,
        hormoneContext: {},
        responseType: 'tools'
      };
    }

    // 4. Discussion Facilitator
    const shouldFacilitate = Math.random() > 0.7; // 30% chance
    if (shouldFacilitate && !fullText.includes('?')) {
      const discussionPrompt = DISCUSSION_STARTERS[Math.floor(Math.random() * DISCUSSION_STARTERS.length)];
      return {
        crisisLevel: null,
        needsSupport: false,
        shouldRespond: true,
        response: discussionPrompt,
        suggestedTools: [],
        hormoneContext: {},
        responseType: 'discussion'
      };
    }

    return {
      crisisLevel: null,
      needsSupport: false,
      shouldRespond: false,
      response: null,
      suggestedTools: [],
      hormoneContext: {},
      responseType: 'none'
    };
  }

  private static generateSupportResponse(content: string): string {
    const responses = [
      'Jag förstår att det känns tungt just nu. Du är inte ensam med dessa känslor.',
      'Det låter som en utmanande situation. Finns det något specifikt jag kan hjälpa dig med?',
      'Jag hör att du kämpar. Vill du att jag föreslår några verktyg som kan underlätta?',
      'Du gör så gott du kan i en svår situation. Låt oss hitta strategier som kan hjälpa.',
      'Många med ADHD känner igen detta. Du är stark som söker stöd.'
    ];

    // Add hormone-aware responses
    if (content.includes('hormon') || content.includes('mensen') || content.includes('pms')) {
      responses.push(
        'Hormoner påverkar verkligen ADHD-symptom. Du gör rätt som uppmärksammar sambandet.',
        'Det är så viktigt att förstå hur hormonvariationer påverkar oss. Du är inte galen.'
      );
    }

    return responses[Math.floor(Math.random() * responses.length)];
  }

  private static getSuggestedTools(content: string): ToolSuggestion[] {
    const tools: ToolSuggestion[] = [];

    // Analyze content for tool relevance
    if (content.includes('packa') || content.includes('resa') || content.includes('glömmer')) {
      tools.push(TOOL_SUGGESTIONS.packlista);
    }

    if (content.includes('uppgift') || content.includes('stor') || content.includes('börja') || 
        content.includes('prokrastinerar') || content.includes('överlag')) {
      tools.push(TOOL_SUGGESTIONS.mikrosteg);
    }

    if (content.includes('rutin') || content.includes('struktur') || content.includes('morgon') || 
        content.includes('planera')) {
      tools.push(TOOL_SUGGESTIONS.rutiner);
    }

    if (content.includes('planering') || content.includes('översikt') || content.includes('schema')) {
      tools.push(TOOL_SUGGESTIONS.planering);
    }

    return tools.slice(0, 2); // Max 2 suggestions
  }

  private static generateToolSuggestionResponse(tools: ToolSuggestion[]): string {
    if (tools.length === 1) {
      return `Jag tänker att ${tools[0].name} kan vara till hjälp här. ${tools[0].reason}. Vill du prova?`;
    }
    
    const toolNames = tools.map(t => t.name).join(' och ');
    return `Jag har två förslag: ${toolNames}. Båda är designade för ADHD-hjärnor. Vill du kolla in dem?`;
  }

  private static getHormoneContext(content: string): any {
    const context: any = {};
    
    if (content.includes('mensen') || content.includes('mens')) {
      context.phase = 'menstrual';
      context.suggestion = 'Vila och energisparande aktiviteter';
    } else if (content.includes('pms') || content.includes('irriterad')) {
      context.phase = 'luteal';  
      context.suggestion = 'Struktur och planering, lugnare tempo';
    } else if (content.includes('energi') && content.includes('hög')) {
      context.phase = 'ovulation';
      context.suggestion = 'Sociala aktiviteter och kommunikation';
    }

    return context;
  }

  static async generateAIResponse(content: string, context: any = {}): Promise<string> {
    // This would integrate with the existing OpenAI setup
    // For now, return contextual responses
    
    const { hormonePhase, crisisLevel, needsSupport } = context;
    
    if (crisisLevel) {
      const crisisResponse = generateCrisisResponse(crisisLevel);
      return crisisResponse.swedishCopy;
    }

    if (needsSupport) {
      return this.generateSupportResponse(content);
    }

    // Default encouraging response
    return 'Tack för att du delar med dig. Hur kan jag stötta dig bäst?';
  }
}