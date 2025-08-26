import { useState, useEffect } from "react";
import { loadCycleData, saveCycleData } from "@/lib/memory";
import { CalendarSyncManager, loadCalendarSyncConfig } from "@/lib/calendarSync";
import { getCyclePhase, getDayOfCycle, getPhaseColor, getPhaseDescription, generateCalendarDays } from "@/lib/cycle";
import { calculateHormoneLevels, generateHormoneInsights } from "@/lib/hormoneInsights";
import { promptDate } from "@/lib/uiPrompt";
import type { CycleData } from "@shared/schema";

export default function CycleCalendar() {
  const [cycleData, setCycleData] = useState<CycleData>({
    id: '',
    userId: '',
    lastPeriodStart: '2024-08-15', // Example date
    cycleLength: 28,
    periodLength: 5,
    moodTracking: {},
    symptomTracking: {},
    energyLevels: {},
    adhdSymptoms: {},
    customSymptoms: {},
    predictions: {},
    lastUpdated: null
  });

  useEffect(() => {
    const loadData = async () => {
      const savedCycleData = await loadCycleData();
      if (savedCycleData) {
        setCycleData(savedCycleData);
    } else {
      // Save default cycle data to localStorage so HormoneInsights can access it
      const defaultData = {
        id: 'default',
        userId: 'default-user',
        lastPeriodStart: '2024-08-15',
        cycleLength: 28,
        periodLength: 5,
        moodTracking: {},
        symptomTracking: {},
        energyLevels: {},
        adhdSymptoms: {},
        customSymptoms: {},
        predictions: {},
        lastUpdated: null
      };
        setCycleData(defaultData);
        saveCycleData(defaultData);
      }
    };
    loadData();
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
          Cykelkalender
        </h2>
        <div className="flex gap-2">
          <button 
            className="text-fokus-yellow hover:underline text-sm"
            data-testid="button-edit-cycle"
            onClick={async () => {
              const newStartDate = await promptDate({
                title: "Miras Cykelkalender",
                message: "Ange startdatum för senaste mensen:",
                value: cycleData.lastPeriodStart
              });
              if (newStartDate) {
                const updatedData = { ...cycleData, lastPeriodStart: newStartDate };
                setCycleData(updatedData);
                saveCycleData(updatedData);
              }
            }}
          >
            Redigera
          </button>
          <button
            className="text-fokus-purple hover:underline text-sm"
            data-testid="button-export-cycle"
            onClick={async () => {
              try {
                const { CalendarSyncManager, loadCalendarSyncConfig } = await import("@/lib/calendarSync");
                const syncConfig = loadCalendarSyncConfig();
                const syncManager = new CalendarSyncManager(syncConfig);
                await syncManager.exportCycleData(cycleData);
              } catch (error) {
                console.error('Calendar export error:', error);
              }
            }}
          >
            📅 Export
          </button>
        </div>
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

      {/* Enhanced Hormone Insights Preview */}
      <div className="pt-6 border-t border-white border-opacity-20" data-testid="hormone-forecast">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Hormoninsikter</h3>
          <button 
            className="text-fokus-yellow hover:underline text-sm" 
            data-testid="view-detailed-insights"
            onClick={() => {
              const hormonInsightsElement = document.querySelector('[data-testid="hormone-insights"]');
              if (hormonInsightsElement) {
                hormonInsightsElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
          >
            Visa detaljer →
          </button>
        </div>
        
        {(() => {
          const currentHormones = calculateHormoneLevels(currentDay, cycleData.cycleLength);
          const insights = generateHormoneInsights(currentDay, currentPhase, cycleData.cycleLength);
          const topInsight = insights[0];
          
          return (
            <div className="space-y-3">
              {/* Current hormone status */}
              <div className="bg-white/5 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">Dagens hormonstatus</span>
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-pink-400" style={{ opacity: currentHormones.estrogen / 100 }} title="Östrogen" />
                    <div className="w-3 h-3 rounded-full bg-purple-400" style={{ opacity: currentHormones.progesterone / 100 }} title="Progesteron" />
                    <div className="w-3 h-3 rounded-full bg-orange-400" style={{ opacity: currentHormones.cortisol / 100 }} title="Kortisol" />
                  </div>
                </div>
                <div className="text-xs text-gray-300">
                  {currentHormones.estrogen > 70 ? '🔥 Hög energi och fokus' :
                   currentHormones.estrogen > 40 ? '⚡ Måttlig energi' :
                   '😴 Låg energi - prioritera vila'}
                </div>
              </div>
              
              {/* Top insight */}
              {topInsight && (
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="flex items-start gap-2">
                    <span className="text-lg">
                      {topInsight.type === 'energy' ? '⚡' :
                       topInsight.type === 'mood' ? '😊' :
                       topInsight.type === 'adhd' ? '🧠' :
                       topInsight.type === 'focus' ? '🎯' : '💡'}
                    </span>
                    <div className="flex-1">
                      <div className="text-sm font-medium mb-1">{topInsight.title}</div>
                      <div className="text-xs text-gray-300">{topInsight.description}</div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Quick forecast */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[1, 3, 7].map(daysAhead => {
                  const futureDay = ((currentDay + daysAhead - 1) % cycleData.cycleLength) + 1;
                  const futureHormones = calculateHormoneLevels(futureDay, cycleData.cycleLength);
                  const energyLevel = futureHormones.estrogen > 70 ? 'Hög' : futureHormones.estrogen > 40 ? 'Måttlig' : 'Låg';
                  
                  return (
                    <div key={daysAhead} className="bg-white/5 rounded-lg p-2 text-center">
                      <div className="font-medium">+{daysAhead}d</div>
                      <div className="text-gray-300">{energyLevel}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    </section>
  );
}
