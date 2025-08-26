import { useState, useEffect } from "react";
import { loadCycleData, Memory } from "@/lib/memory";
import { getDayOfCycle, getCyclePhase } from "@/lib/cycle";
import { 
  calculateHormoneLevels, 
  generateHormoneInsights, 
  getHormoneForecast,
  calculateADHDCorrelation,
  type HormoneLevel,
  type HormoneInsight 
} from "@/lib/hormoneInsights";
import type { CycleData } from "@shared/schema";

interface HormoneChartProps {
  hormones: HormoneLevel;
  title: string;
}

function HormoneChart({ hormones, title }: HormoneChartProps) {
  const [colorBlindSafe, setColorBlindSafe] = useState(false);
  
  useEffect(() => {
    const loadPrefs = async () => {
      const prefs = await Memory.getPrefs();
      setColorBlindSafe(prefs.theme?.colorBlindSafe || false);
    };
    loadPrefs();
  }, []);

  const hormoneData = [
    { 
      name: 'Östrogen', 
      value: hormones.estrogen, 
      color: colorBlindSafe ? 'var(--chart-1)' : '#f472b6',
      pattern: colorBlindSafe ? 'diagonal' : undefined,
      label: colorBlindSafe ? 'Östrogen (diagonal)' : 'Östrogen'
    },
    { 
      name: 'Progesteron', 
      value: hormones.progesterone, 
      color: colorBlindSafe ? 'var(--chart-3)' : '#a78bfa',
      pattern: colorBlindSafe ? 'dots' : undefined,
      label: colorBlindSafe ? 'Progesteron (prickad)' : 'Progesteron'
    },
    { 
      name: 'Testosteron', 
      value: hormones.testosterone, 
      color: colorBlindSafe ? 'var(--chart-1)' : '#60a5fa',
      pattern: colorBlindSafe ? 'crosshatch' : undefined,
      label: colorBlindSafe ? 'Testosteron (korsad)' : 'Testosteron'
    },
    { 
      name: 'Kortisol', 
      value: hormones.cortisol, 
      color: colorBlindSafe ? 'var(--chart-2)' : '#fb923c',
      pattern: colorBlindSafe ? 'dashed' : undefined,
      label: colorBlindSafe ? 'Kortisol (streckad)' : 'Kortisol'
    }
  ];

  return (
    <div className="bg-white/5 rounded-xl p-4">
      <h4 className="text-sm font-semibold mb-3 text-center">{title}</h4>
      
      {/* Color-blind safe legend */}
      {colorBlindSafe && (
        <div className="mb-4 p-3 bg-white/5 rounded-lg">
          <h5 className="text-xs font-semibold mb-2">Förklaring:</h5>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {hormoneData.map((hormone, index) => (
              <div key={index} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 border-2 rounded" 
                  style={{ 
                    backgroundColor: hormone.color,
                    borderColor: hormone.color
                  }}
                />
                <span>{hormone.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="space-y-3">
        {hormoneData.map((hormone, index) => (
          <div key={index} className="flex items-center justify-between">
            <span className="text-xs font-medium flex items-center gap-2">
              {colorBlindSafe && (
                <div 
                  className="w-2 h-2 border rounded" 
                  style={{ 
                    backgroundColor: hormone.color,
                    borderColor: hormone.color 
                  }}
                />
              )}
              {hormone.name}
            </span>
            <div className="flex-1 mx-3 bg-gray-600 rounded-full h-3 border">
              <div 
                className={`h-3 rounded-full transition-all ${colorBlindSafe ? 'border-2' : ''}`}
                style={{ 
                  width: `${hormone.value}%`,
                  backgroundColor: hormone.color,
                  borderColor: colorBlindSafe ? hormone.color : 'transparent'
                }}
              />
            </div>
            <span className="text-xs w-8 text-right font-semibold">{Math.round(hormone.value)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface InsightCardProps {
  insight: HormoneInsight;
}

function InsightCard({ insight }: InsightCardProps) {
  const [colorBlindSafe, setColorBlindSafe] = useState(false);
  
  useEffect(() => {
    const loadPrefs = async () => {
      const prefs = await Memory.getPrefs();
      setColorBlindSafe(prefs.theme?.colorBlindSafe || false);
    };
    loadPrefs();
  }, []);
  
  const getSeverityColor = (severity: string) => {
    const baseClasses = colorBlindSafe ? 'border-4' : 'border-2';
    switch (severity) {
      case 'high': return `${baseClasses} border-red-600 bg-red-500/10 status-danger`;
      case 'moderate': return `${baseClasses} border-orange-600 bg-orange-500/10 status-warning`;
      default: return `${baseClasses} border-green-600 bg-green-500/10 status-success`;
    }
  };
  
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high': return '⚠️';
      case 'moderate': return '⚡';
      default: return '✅';
    }
  };
  
  const getSeverityLabel = (severity: string) => {
    switch (severity) {
      case 'high': return 'Hög prioritet';
      case 'moderate': return 'Medelhög prioritet';
      default: return 'Låg prioritet';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'energy': return '⚡';
      case 'mood': return '😊';
      case 'focus': return '🎯';
      case 'adhd': return '🧠';
      case 'physical': return '💪';
      case 'prediction': return '🔮';
      default: return '💡';
    }
  };

  return (
    <div className={`rounded-xl p-4 ${getSeverityColor(insight.severity)}`}>
      <div className="flex items-start gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xl" role="img" aria-label={insight.type}>{getTypeIcon(insight.type)}</span>
          {colorBlindSafe && (
            <span className="text-sm" role="img" aria-label={getSeverityLabel(insight.severity)}>
              {getSeverityIcon(insight.severity)}
            </span>
          )}
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-sm mb-1 flex items-center gap-2">
            {insight.title}
            {colorBlindSafe && (
              <span className="text-xs px-2 py-1 rounded bg-white/20">
                {getSeverityLabel(insight.severity)}
              </span>
            )}
          </h4>
          <p className="text-xs opacity-80 mb-2">{insight.description}</p>
          <p className="text-xs bg-white/10 rounded-lg p-2">{insight.recommendation}</p>
        </div>
      </div>
    </div>
  );
}

export default function HormoneInsights() {
  const [cycleData, setCycleData] = useState<CycleData | null>(null);
  const [currentHormones, setCurrentHormones] = useState<HormoneLevel | null>(null);
  const [insights, setInsights] = useState<HormoneInsight[]>([]);
  const [forecast, setForecast] = useState<any[]>([]);
  const [adhdCorrelation, setAdhdCorrelation] = useState<any>(null);
  const [selectedTab, setSelectedTab] = useState<'today' | 'insights' | 'forecast' | 'adhd'>('today');

  useEffect(() => {
    const loadData = async () => {
      const savedCycleData = await loadCycleData();
      if (savedCycleData) {
        setCycleData(savedCycleData);
        
        const currentDay = getDayOfCycle(savedCycleData.lastPeriodStart, savedCycleData.cycleLength);
        const currentPhase = getCyclePhase(currentDay, savedCycleData.periodLength);
        
        // Calculate current hormone levels
        const hormones = calculateHormoneLevels(currentDay, savedCycleData.cycleLength);
        setCurrentHormones(hormones);
        
        // Generate insights
        const generatedInsights = generateHormoneInsights(
          currentDay, 
          currentPhase, 
          savedCycleData.cycleLength
        );
        setInsights(generatedInsights);
        
        // Get forecast
        const forecastData = getHormoneForecast(currentDay, savedCycleData.cycleLength, 7);
        setForecast(forecastData);
        
        // Calculate ADHD correlation
        const adhdData = calculateADHDCorrelation(currentDay, savedCycleData.cycleLength);
        setAdhdCorrelation(adhdData);
      }
    };

    loadData();
  }, []);

  if (!cycleData || !currentHormones) {
    return (
      <section className="glass-card rounded-2xl p-6">
        <div className="text-center py-8">
          <p className="text-gray-300">Inga cykeldata tillgängliga ännu.</p>
          <p className="text-sm text-gray-400 mt-2">Konfigurera din cykel för att se hormoninsikter.</p>
        </div>
      </section>
    );
  }

  const currentDay = getDayOfCycle(cycleData.lastPeriodStart, cycleData.cycleLength);
  const currentPhase = getCyclePhase(currentDay, cycleData.periodLength);

  return (
    <section className="glass-card rounded-2xl p-6" data-testid="hormone-insights">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold flex items-center">
          <span className="text-2xl mr-3">🧬</span>
          Hormoninsikter
        </h2>
        <div className="text-sm text-gray-300">
          Dag {currentDay} • {currentPhase}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
        {[
          { id: 'today', label: 'Idag', icon: '📊' },
          { id: 'insights', label: 'Insikter', icon: '💡' },
          { id: 'forecast', label: 'Prognos', icon: '📈' },
          { id: 'adhd', label: 'ADHD', icon: '🧠' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id as any)}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap border-2 ${
              selectedTab === tab.id 
                ? 'bg-fokus-purple border-fokus-purple text-white shadow-lg' 
                : 'bg-white/5 border-white/20 text-gray-200 hover:bg-white/15 hover:border-white/40'
            }`}
            data-testid={`tab-${tab.id}`}
          >
            <span className="text-lg">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {selectedTab === 'today' && (
        <div className="space-y-6">
          <HormoneChart 
            hormones={currentHormones} 
            title={`Hormonnivåer Dag ${currentDay}`}
          />
          
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-white/5 rounded-xl p-4">
              <div className="text-2xl mb-1">
                {currentHormones.estrogen > 70 ? '🔥' : 
                 currentHormones.estrogen > 40 ? '⚡' : '😴'}
              </div>
              <div className="text-sm font-semibold">Energinivå</div>
              <div className="text-xs text-gray-300">
                {currentHormones.estrogen > 70 ? 'Hög' : 
                 currentHormones.estrogen > 40 ? 'Måttlig' : 'Låg'}
              </div>
            </div>
            
            <div className="bg-white/5 rounded-xl p-4">
              <div className="text-2xl mb-1">
                {currentHormones.cortisol > 60 ? '😰' : 
                 currentHormones.cortisol > 30 ? '😐' : '😌'}
              </div>
              <div className="text-sm font-semibold">Stressnivå</div>
              <div className="text-xs text-gray-300">
                {currentHormones.cortisol > 60 ? 'Hög' : 
                 currentHormones.cortisol > 30 ? 'Måttlig' : 'Låg'}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'insights' && (
        <div className="space-y-4">
          {insights.length > 0 ? (
            insights.map((insight, index) => (
              <InsightCard key={index} insight={insight} />
            ))
          ) : (
            <div className="text-center py-8 text-gray-300">
              <p>Inga specifika insikter för idag.</p>
            </div>
          )}
        </div>
      )}

      {selectedTab === 'forecast' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold mb-4">7-dagarsprognos</h3>
          {forecast.map((day, index) => (
            <div key={index} className="bg-white/5 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="font-semibold">Dag {day.day}</div>
                <div className="text-sm text-gray-300 capitalize">{day.phase}</div>
              </div>
              <div className="text-sm text-gray-300 mb-3">{day.insight}</div>
              
              {/* Mini hormone chart */}
              <div className="grid grid-cols-4 gap-2 text-xs">
                <div className="text-center">
                  <div className="bg-pink-400 rounded-full h-1 mb-1" style={{ width: `${day.hormones.estrogen/2}%`, minWidth: '4px' }} />
                  <div>Ö: {Math.round(day.hormones.estrogen)}</div>
                </div>
                <div className="text-center">
                  <div className="bg-purple-400 rounded-full h-1 mb-1" style={{ width: `${day.hormones.progesterone/2}%`, minWidth: '4px' }} />
                  <div>P: {Math.round(day.hormones.progesterone)}</div>
                </div>
                <div className="text-center">
                  <div className="bg-blue-400 rounded-full h-1 mb-1" style={{ width: `${day.hormones.testosterone/2}%`, minWidth: '4px' }} />
                  <div>T: {Math.round(day.hormones.testosterone)}</div>
                </div>
                <div className="text-center">
                  <div className="bg-orange-400 rounded-full h-1 mb-1" style={{ width: `${day.hormones.cortisol/2}%`, minWidth: '4px' }} />
                  <div>K: {Math.round(day.hormones.cortisol)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedTab === 'adhd' && adhdCorrelation && (
        <div className="space-y-6">
          <div className="bg-white/5 rounded-xl p-6 text-center">
            <div className="text-3xl mb-2">🧠</div>
            <h3 className="text-lg font-semibold mb-2">ADHD-Hormon Korrelation</h3>
            <div className="text-3xl font-bold mb-2" style={{ 
              color: adhdCorrelation.score > 60 ? '#ef4444' : 
                     adhdCorrelation.score > 30 ? '#f59e0b' : '#10b981' 
            }}>
              {Math.round(adhdCorrelation.score)}%
            </div>
            <p className="text-sm text-gray-300">{adhdCorrelation.description}</p>
          </div>
          
          <div className="bg-white/5 rounded-xl p-4">
            <h4 className="font-semibold mb-3">📋 Rekommendationer</h4>
            <div className="space-y-2">
              {adhdCorrelation.recommendations.map((rec: string, index: number) => (
                <div key={index} className="flex items-start gap-2 text-sm">
                  <span className="text-green-400 mt-0.5">•</span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white/5 rounded-xl p-4">
            <h4 className="font-semibold mb-3">🔬 Hormonell Påverkan</h4>
            <div className="space-y-3 text-sm">
              <div>
                <strong>Östrogen:</strong> {currentHormones.estrogen < 40 ? 'Låg' : 'Normal'} nivå
                <div className="text-xs text-gray-300">
                  {currentHormones.estrogen < 40 
                    ? 'Lågt östrogen kan förstärka ADHD-symtom genom minskad dopaminproduktion'
                    : 'Östrogennivån stödjer kognitiv funktion'}
                </div>
              </div>
              <div>
                <strong>Kortisol:</strong> {currentHormones.cortisol > 60 ? 'Förhöjd' : 'Normal'} nivå
                <div className="text-xs text-gray-300">
                  {currentHormones.cortisol > 60 
                    ? 'Högt kortisol kan påverka koncentration och impulskontroll negativt'
                    : 'Stressnivån är hanterbar'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}