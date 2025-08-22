// Advanced hormone insights and prediction algorithms

export type HormoneLevel = {
  estrogen: number;    // Relative level 0-100
  progesterone: number; // Relative level 0-100
  testosterone: number; // Relative level 0-100
  cortisol: number;    // Stress hormone level 0-100
};

export type HormoneInsight = {
  type: 'energy' | 'mood' | 'focus' | 'adhd' | 'physical' | 'prediction';
  severity: 'low' | 'moderate' | 'high';
  title: string;
  description: string;
  recommendation: string;
  daysRelevant: number[]; // Which cycle days this applies to
};

export type CyclePhase = 'mens' | 'follikulär' | 'ovulation' | 'luteal';

// Calculate hormone levels based on cycle day and historical data
export function calculateHormoneLevels(cycleDay: number, cycleLength: number = 28): HormoneLevel {
  // Normalize cycle day to 28-day standard for calculations
  const normalizedDay = (cycleDay / cycleLength) * 28;
  
  // Estrogen curve: low during menstruation, peaks before ovulation, secondary peak in luteal
  let estrogen: number;
  if (normalizedDay <= 5) {
    // Menstruation - low estrogen
    estrogen = 15 + (normalizedDay * 3);
  } else if (normalizedDay <= 13) {
    // Follicular phase - rising estrogen
    estrogen = 30 + ((normalizedDay - 5) * 8);
  } else if (normalizedDay <= 15) {
    // Ovulation - peak estrogen
    estrogen = 90 - ((normalizedDay - 13) * 10);
  } else if (normalizedDay <= 21) {
    // Early luteal - moderate estrogen
    estrogen = 60 - ((normalizedDay - 15) * 3);
  } else {
    // Late luteal - declining estrogen
    estrogen = 40 - ((normalizedDay - 21) * 5);
  }
  
  // Progesterone curve: very low until ovulation, high in luteal phase
  let progesterone: number;
  if (normalizedDay <= 14) {
    progesterone = 5 + (normalizedDay * 0.5);
  } else if (normalizedDay <= 21) {
    // Post-ovulation rise
    progesterone = 15 + ((normalizedDay - 14) * 10);
  } else {
    // Late luteal decline
    progesterone = 85 - ((normalizedDay - 21) * 12);
  }
  
  // Testosterone: relatively stable but peaks around ovulation
  let testosterone: number;
  if (normalizedDay <= 12) {
    testosterone = 25 + (normalizedDay * 2);
  } else if (normalizedDay <= 16) {
    testosterone = 45 + ((normalizedDay - 12) * 5);
  } else {
    testosterone = 60 - ((normalizedDay - 16) * 2);
  }
  
  // Cortisol: higher during menstruation and late luteal phase
  let cortisol: number;
  if (normalizedDay <= 5) {
    cortisol = 60 - (normalizedDay * 5);
  } else if (normalizedDay <= 14) {
    cortisol = 35 + (normalizedDay * 1);
  } else if (normalizedDay <= 21) {
    cortisol = 40 + ((normalizedDay - 14) * 1);
  } else {
    cortisol = 50 + ((normalizedDay - 21) * 5);
  }
  
  return {
    estrogen: Math.max(0, Math.min(100, estrogen)),
    progesterone: Math.max(0, Math.min(100, progesterone)),
    testosterone: Math.max(0, Math.min(100, testosterone)),
    cortisol: Math.max(0, Math.min(100, cortisol))
  };
}

// Generate personalized insights based on cycle phase and hormone levels
export function generateHormoneInsights(
  cycleDay: number, 
  phase: CyclePhase,
  cycleLength: number = 28,
  historicalData?: any
): HormoneInsight[] {
  const hormones = calculateHormoneLevels(cycleDay, cycleLength);
  const insights: HormoneInsight[] = [];
  
  // Phase-specific insights
  switch (phase) {
    case 'mens':
      insights.push({
        type: 'energy',
        severity: 'moderate',
        title: 'Låg energi under mensen',
        description: 'Både östrogen och progesteron är låga, vilket kan påverka energinivåer.',
        recommendation: 'Prioritera vila, lätt träning och järnrik kost. Ta det lugnt med intensiva projekt.',
        daysRelevant: [1, 2, 3, 4, 5]
      });
      
      if (hormones.cortisol > 50) {
        insights.push({
          type: 'adhd',
          severity: 'moderate',
          title: 'ADHD-symtom kan förstärkas',
          description: 'Låga östrogennivåer kan påverka dopaminproduktionen negativt.',
          recommendation: 'Använd extra struktur och organisationsverktyg. Var tålmodig med dig själv.',
          daysRelevant: [1, 2, 3, 4, 5]
        });
      }
      break;
      
    case 'follikulär':
      insights.push({
        type: 'energy',
        severity: 'low',
        title: 'Ökande energi och motivation',
        description: 'Stigande östrogennivåer ger gradvis bättre humör och energi.',
        recommendation: 'Perfekt tid att starta nya projekt! Öka träningsintensiteten gradvis.',
        daysRelevant: [6, 7, 8, 9, 10, 11, 12, 13]
      });
      
      insights.push({
        type: 'focus',
        severity: 'low',
        title: 'Förbättrat fokus och minne',
        description: 'Östrogen stödjer kognitiva funktioner och koncentration.',
        recommendation: 'Utnyttja denna period för viktiga beslut och inlärning.',
        daysRelevant: [8, 9, 10, 11, 12, 13]
      });
      break;
      
    case 'ovulation':
      insights.push({
        type: 'energy',
        severity: 'high',
        title: 'Toppenergி och kreativitet',
        description: 'Östrogen- och testosterontopp ger maximal energi och social förmåga.',
        recommendation: 'Perfekt för presentationer, viktiga möten och krävande uppgifter.',
        daysRelevant: [14, 15, 16]
      });
      
      insights.push({
        type: 'mood',
        severity: 'high',
        title: 'Optimalt humör och självförtroende',
        description: 'Hormonbalansen ger dig ditt bästa jag.',
        recommendation: 'Ta tillfället att tackla utmanande situationer och sociala aktiviteter.',
        daysRelevant: [14, 15, 16]
      });
      break;
      
    case 'luteal':
      const isEarlyLuteal = cycleDay <= 21;
      
      if (isEarlyLuteal) {
        insights.push({
          type: 'mood',
          severity: 'low',
          title: 'Stabil energi med fokus inåt',
          description: 'Progesteron ger lugn men kan minska social energi.',
          recommendation: 'Bra tid för detaljarbete, planering och reflektion.',
          daysRelevant: [17, 18, 19, 20, 21]
        });
      } else {
        insights.push({
          type: 'mood',
          severity: 'moderate',
          title: 'PMS-symtom kan börja',
          description: 'Fallande progesteron kan påverka humör och energi.',
          recommendation: 'Förbered dig mentalt, öka självomsorgen och minska stress.',
          daysRelevant: [22, 23, 24, 25, 26, 27, 28]
        });
        
        insights.push({
          type: 'adhd',
          severity: 'moderate',
          title: 'ADHD-symtom kan förstärkas innan mensen',
          description: 'Sjunkande östrogen påverkar dopamin och kan förstärka ADHD-symtom.',
          recommendation: 'Använd extra strukturer, undvik stora förändringar, öka omega-3 intag.',
          daysRelevant: [24, 25, 26, 27, 28]
        });
      }
      break;
  }
  
  // Cortisol-related insights
  if (hormones.cortisol > 70) {
    insights.push({
      type: 'physical',
      severity: 'high',
      title: 'Förhöjda stressnivåer',
      description: 'Höga kortisolnivåer kan påverka sömn och allmänt välbefinnande.',
      recommendation: 'Prioritera stresshantering: meditation, djupandning, yoga eller promenader.',
      daysRelevant: [cycleDay]
    });
  }
  
  // Predictions for upcoming days
  const nextWeekDay = (cycleDay + 7) % cycleLength || cycleLength;
  const nextWeekHormones = calculateHormoneLevels(nextWeekDay, cycleLength);
  
  if (nextWeekHormones.estrogen > hormones.estrogen + 20) {
    insights.push({
      type: 'prediction',
      severity: 'low',
      title: 'Energiökning väntar nästa vecka',
      description: 'Stigande östrogennivåer kommer ge bättre humör och energi.',
      recommendation: 'Planera viktiga uppgifter till nästa vecka när du känner dig starkare.',
      daysRelevant: [nextWeekDay]
    });
  }
  
  return insights;
}

// Get hormone level forecast for next 14 days
export function getHormoneForecast(
  currentCycleDay: number, 
  cycleLength: number = 28,
  days: number = 14
): Array<{ day: number; hormones: HormoneLevel; phase: CyclePhase; insight: string }> {
  const forecast = [];
  
  for (let i = 1; i <= days; i++) {
    const futureDay = ((currentCycleDay + i - 1) % cycleLength) + 1;
    const hormones = calculateHormoneLevels(futureDay, cycleLength);
    
    // Determine phase
    let phase: CyclePhase;
    if (futureDay <= 5) phase = 'mens';
    else if (futureDay <= 13) phase = 'follikulär';
    else if (futureDay <= 16) phase = 'ovulation';
    else phase = 'luteal';
    
    // Generate brief insight
    let insight = '';
    if (hormones.estrogen > 70) insight = 'Hög energi och fokus';
    else if (hormones.progesterone > 70) insight = 'Lugn och stabil energi';
    else if (hormones.cortisol > 60) insight = 'Kräver extra självvård';
    else insight = 'Balanserad hormonell profil';
    
    forecast.push({
      day: futureDay,
      hormones,
      phase,
      insight
    });
  }
  
  return forecast;
}

// Calculate ADHD-hormone correlation score
export function calculateADHDCorrelation(
  cycleDay: number,
  cycleLength: number = 28
): { score: number; description: string; recommendations: string[] } {
  const hormones = calculateHormoneLevels(cycleDay, cycleLength);
  
  // ADHD symptoms often correlate with low estrogen and high cortisol
  const estrogenImpact = (100 - hormones.estrogen) * 0.4; // Higher when estrogen is low
  const cortisolImpact = hormones.cortisol * 0.3; // Higher when cortisol is high
  const progesteroneImpact = Math.max(0, (hormones.progesterone - 50)) * 0.2; // High progesterone can worsen some symptoms
  
  const score = Math.min(100, estrogenImpact + cortisolImpact + progesteroneImpact);
  
  let description = '';
  let recommendations: string[] = [];
  
  if (score < 30) {
    description = 'Låg sannolikhet för förstärkta ADHD-symtom';
    recommendations = ['Utnyttja denna period för viktiga uppgifter', 'Bra tid för inlärning och fokuskrävande arbete'];
  } else if (score < 60) {
    description = 'Måttlig påverkan på ADHD-symtom möjlig';
    recommendations = [
      'Använd extra struktur och tidsplaneringsverktyg',
      'Ta pauser oftare än vanligt',
      'Undvik för många beslut på en gång'
    ];
  } else {
    description = 'Hög sannolikhet för förstärkta ADHD-symtom';
    recommendations = [
      'Använd alla tillgängliga ADHD-verktyg och strategier',
      'Minska stress och förväntningar på dig själv',
      'Öka omega-3, magnesium och B-vitaminer',
      'Prioritera sömn och regelbundna måltider',
      'Överväg att kontakta din läkare om symtomen blir mycket påfrestande'
    ];
  }
  
  return { score, description, recommendations };
}