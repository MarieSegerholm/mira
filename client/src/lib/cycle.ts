export type CyclePhase = 'mens' | 'follikulär' | 'ovulation' | 'luteal';

export interface CycleDay {
  day: number;
  cycleDay: number;
  phase: CyclePhase;
  date: Date;
}

export function getDayOfCycle(lastPeriodStart: string, cycleLength: number): number {
  const startDate = new Date(lastPeriodStart);
  const today = new Date();
  const daysPassed = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  return (daysPassed % cycleLength) + 1;
}

export function getCyclePhase(cycleDay: number, periodLength: number): CyclePhase {
  if (cycleDay <= periodLength) {
    return 'mens';
  } else if (cycleDay <= 13) {
    return 'follikulär';
  } else if (cycleDay <= 16) {
    return 'ovulation';
  } else {
    return 'luteal';
  }
}

export function getPhaseColor(phase: CyclePhase): string {
  const colors = {
    mens: '#ef4444',
    follikulär: '#10b981',
    ovulation: '#facc15',
    luteal: '#8b5cf6'
  };
  return colors[phase];
}

export function getPhaseDescription(phase: CyclePhase): string {
  const descriptions = {
    mens: 'Vila och återhämtning är viktigt',
    follikulär: 'Energi och fokus ökar. Bra tid för nya projekt!',
    ovulation: 'Hög energi och kreativitet',
    luteal: 'Tid för reflektion och planering'
  };
  return descriptions[phase];
}

export function generateCalendarDays(
  lastPeriodStart: string, 
  cycleLength: number, 
  periodLength: number
): CycleDay[] {
  const startDate = new Date(lastPeriodStart);
  const days: CycleDay[] = [];

  for (let i = 0; i < cycleLength; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);
    
    const cycleDay = i + 1;
    const phase = getCyclePhase(cycleDay, periodLength);
    
    days.push({
      day: currentDate.getDate(),
      cycleDay,
      phase,
      date: currentDate
    });
  }

  return days;
}

export function getHormoneWeatherForecast(
  currentCycleDay: number,
  cycleLength: number,
  periodLength: number,
  days: number = 14
): Array<{ day: number; phase: CyclePhase; description: string }> {
  const forecast = [];
  
  for (let i = 1; i <= days; i++) {
    const futureDay = ((currentCycleDay + i - 1) % cycleLength) + 1;
    const phase = getCyclePhase(futureDay, periodLength);
    
    let description = '';
    switch (phase) {
      case 'mens':
        description = 'Vila och återhämtning';
        break;
      case 'follikulär':
        description = 'Ökande energi och fokus';
        break;
      case 'ovulation':
        description = 'Topp energi och kreativitet';
        break;
      case 'luteal':
        description = 'Reflektion och planering';
        break;
    }
    
    forecast.push({
      day: futureDay,
      phase,
      description
    });
  }
  
  return forecast;
}
