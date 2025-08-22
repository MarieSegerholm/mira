import { useState, useEffect } from "react";
import { loadCycleData, saveCycleData } from "@/lib/memory";
import { getCyclePhase, getDayOfCycle, getPhaseColor, getPhaseDescription, generateCalendarDays } from "@/lib/cycle";
import type { CycleData } from "@shared/schema";

export default function CycleCalendar() {
  const [cycleData, setCycleData] = useState<CycleData>({
    id: '',
    userId: '',
    lastPeriodStart: '2024-08-15', // Example date
    cycleLength: 28,
    periodLength: 5
  });

  useEffect(() => {
    const savedCycleData = loadCycleData();
    if (savedCycleData) {
      setCycleData(savedCycleData);
    }
  }, []);

  const today = new Date();
  const currentDay = getDayOfCycle(cycleData.lastPeriodStart, cycleData.cycleLength);
  const currentPhase = getCyclePhase(currentDay, cycleData.periodLength);
  const calendarDays = generateCalendarDays(cycleData.lastPeriodStart, cycleData.cycleLength, cycleData.periodLength);

  const phaseInfo = {
    mens: { name: 'Mens', color: 'bg-red-500', description: 'Vila och återhämtning är viktigt' },
    follikulär: { name: 'Follikulär fas', color: 'bg-green-500', description: 'Energi och fokus ökar. Bra tid för nya projekt!' },
    ovulation: { name: 'Ägglossning', color: 'bg-fokus-yellow', description: 'Hög energi och kreativitet' },
    luteal: { name: 'Luteal fas', color: 'bg-fokus-purple', description: 'Tid för reflektion och planering' }
  };

  const currentPhaseInfo = phaseInfo[currentPhase];

  return (
    <section className="glass-card rounded-2xl p-6" data-testid="section-cycle">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold flex items-center">
          <svg className="w-6 h-6 text-fokus-pink mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Cykkelkalender
        </h2>
        <button 
          className="text-fokus-yellow hover:underline text-sm"
          data-testid="button-edit-cycle"
        >
          Redigera
        </button>
      </div>

      {/* Current Phase Info */}
      <div className="mb-6 text-center" data-testid="current-phase-info">
        <div className="text-lg font-semibold mb-2">Nuvarande fas</div>
        <div className={`inline-flex items-center ${currentPhaseInfo.color} text-white px-4 py-2 rounded-full`}>
          <div className="w-3 h-3 bg-white rounded-full mr-2"></div>
          <span data-testid="text-current-phase">{currentPhaseInfo.name} - Dag {currentDay}</span>
        </div>
        <p className="text-sm text-gray-300 mt-2" data-testid="text-phase-description">
          {currentPhaseInfo.description}
        </p>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mb-4" data-testid="calendar-grid">
        <div className="text-center text-xs font-semibold py-2">M</div>
        <div className="text-center text-xs font-semibold py-2">T</div>
        <div className="text-center text-xs font-semibold py-2">O</div>
        <div className="text-center text-xs font-semibold py-2">T</div>
        <div className="text-center text-xs font-semibold py-2">F</div>
        <div className="text-center text-xs font-semibold py-2">L</div>
        <div className="text-center text-xs font-semibold py-2">S</div>
        
        {calendarDays.map((day, index) => {
          const isToday = day.cycleDay === currentDay;
          const phaseClass = `cycle-${day.phase}`;
          
          return (
            <div 
              key={index}
              className={`cycle-day ${phaseClass} ${isToday ? 'border-2 border-white' : ''}`}
              data-testid={`calendar-day-${day.cycleDay}`}
            >
              {day.cycleDay}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-6" data-testid="cycle-legend">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
          Mens
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-green-500 rounded-full mr-2"></div>
          Follikulär
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-fokus-yellow rounded-full mr-2"></div>
          Ägglossning
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-fokus-purple rounded-full mr-2"></div>
          Luteal
        </div>
      </div>

      {/* Hormone Weather Forecast */}
      <div className="pt-6 border-t border-white border-opacity-20" data-testid="hormone-forecast">
        <h3 className="text-lg font-semibold mb-4">Hormonväder - Nästa 14 dagar</h3>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 rounded-lg bg-green-500 bg-opacity-20">
            <span className="text-sm" data-testid="forecast-tomorrow">Imorgon - Dag {currentDay + 1}</span>
            <span className="text-xs">Fortsatt hög energi</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-fokus-yellow bg-opacity-20">
            <span className="text-sm" data-testid="forecast-ovulation">Om 5 dagar - Dag {(currentDay + 5) % cycleData.cycleLength || cycleData.cycleLength}</span>
            <span className="text-xs">Ägglossning närmar sig</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-fokus-purple bg-opacity-20">
            <span className="text-sm" data-testid="forecast-luteal">Om 10 dagar - Dag {(currentDay + 10) % cycleData.cycleLength || cycleData.cycleLength}</span>
            <span className="text-xs">Luteal fas börjar</span>
          </div>
        </div>
      </div>
    </section>
  );
}
