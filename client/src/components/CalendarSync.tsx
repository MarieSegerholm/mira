import { useState, useEffect } from "react";
import { loadCycleData } from "@/lib/memory";
import { 
  CalendarSyncManager, 
  loadCalendarSyncConfig, 
  saveCalendarSyncConfig,
  downloadICalFile,
  generateCycleEvents,
  generateMoodEvents,
  type CalendarProvider,
  type CalendarSyncConfig 
} from "@/lib/calendarSync";
import type { CycleData } from "@shared/schema";

interface ProviderOption {
  id: CalendarProvider;
  name: string;
  icon: string;
  description: string;
  supportsBidirectional: boolean;
}

const CALENDAR_PROVIDERS: ProviderOption[] = [
  {
    id: 'google',
    name: 'Google Calendar',
    icon: '📅',
    description: 'Synka med Google Calendar (kräver inloggning)',
    supportsBidirectional: true
  },
  {
    id: 'apple',
    name: 'Apple Calendar',
    icon: '🍎',
    description: 'Exportera till Apple Kalender via iCal-fil',
    supportsBidirectional: false
  },
  {
    id: 'outlook',
    name: 'Microsoft Outlook',
    icon: '📧',
    description: 'Exportera till Outlook via iCal-fil',
    supportsBidirectional: false
  },
  {
    id: 'ical',
    name: 'iCal (universell)',
    icon: '📄',
    description: 'Ladda ner iCal-fil för valfri kalenderapp',
    supportsBidirectional: false
  }
];

export default function CalendarSync() {
  const [config, setConfig] = useState<CalendarSyncConfig | null>(null);
  const [cycleData, setCycleData] = useState<CycleData | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [lastExport, setLastExport] = useState<Date | null>(null);
  const [exportStatus, setExportStatus] = useState<string>('');

  useEffect(() => {
    // Load configuration and cycle data
    const loadData = async () => {
      const syncConfig = loadCalendarSyncConfig();
      const savedCycleData = await loadCycleData();
      
      setConfig(syncConfig);
      setCycleData(savedCycleData);
    };
    loadData();
  }, []);

  const updateConfig = (updates: Partial<CalendarSyncConfig>) => {
    if (!config) return;
    
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    saveCalendarSyncConfig(newConfig);
  };

  const handleProviderChange = (provider: CalendarProvider) => {
    updateConfig({ provider });
  };

  const handleExport = async () => {
    if (!config || !cycleData) return;
    
    setIsExporting(true);
    setExportStatus('Förbereder export...');
    
    try {
      const syncManager = new CalendarSyncManager(config);
      
      // For demo purposes, we'll use empty daily entries array
      // In a real app, this would come from the database
      const dailyEntries: any[] = [];
      
      setExportStatus('Skapar kalenderhändelser...');
      await syncManager.exportCycleData(cycleData, dailyEntries);
      
      setLastExport(new Date());
      setExportStatus('Export slutförd! Fil nedladdad.');
      
      // Clear status after 3 seconds
      setTimeout(() => setExportStatus(''), 3000);
      
    } catch (error) {
      console.error('Export failed:', error);
      setExportStatus('Export misslyckades. Försök igen.');
      setTimeout(() => setExportStatus(''), 3000);
    } finally {
      setIsExporting(false);
    }
  };

  const getEventPreview = () => {
    if (!cycleData) return [];
    
    const now = new Date();
    const oneWeekAhead = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    return generateCycleEvents(cycleData, now, oneWeekAhead).slice(0, 3);
  };

  if (!config) {
    return (
      <section className="glass-card rounded-2xl p-6">
        <div className="text-center py-8">
          <p className="text-gray-300">Laddar kalendersynkronisering...</p>
        </div>
      </section>
    );
  }

  const selectedProvider = CALENDAR_PROVIDERS.find(p => p.id === config.provider);
  const previewEvents = getEventPreview();

  return (
    <section className="glass-card rounded-2xl p-6" data-testid="calendar-sync">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold flex items-center">
          <span className="text-2xl mr-3">🔄</span>
          Kalendersynkronisering
        </h2>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${config.enabled ? 'bg-green-400' : 'bg-gray-400'}`} />
          <span className="text-sm text-gray-300">
            {config.enabled ? 'Aktiverad' : 'Inaktiverad'}
          </span>
        </div>
      </div>

      {/* Enable/Disable Toggle */}
      <div className="mb-6 p-4 bg-white/5 rounded-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold mb-1">Kalendersynkronisering</h3>
            <p className="text-sm text-gray-300">
              Synka dina cykel- och humördata med extern kalender
            </p>
          </div>
          <button
            onClick={() => updateConfig({ enabled: !config.enabled })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              config.enabled ? 'bg-fokus-purple' : 'bg-gray-600'
            }`}
            data-testid="toggle-sync-enabled"
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                config.enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {config.enabled && (
        <>
          {/* Provider Selection */}
          <div className="mb-6">
            <h3 className="font-semibold mb-4">Välj kalenderleverantör</h3>
            <div className="grid gap-3">
              {CALENDAR_PROVIDERS.map(provider => (
                <button
                  key={provider.id}
                  onClick={() => handleProviderChange(provider.id)}
                  className={`p-4 rounded-xl text-left transition-all border-2 ${
                    config.provider === provider.id
                      ? 'border-fokus-purple bg-fokus-purple/20'
                      : 'border-white/20 bg-white/5 hover:border-white/40'
                  }`}
                  data-testid={`provider-${provider.id}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{provider.icon}</span>
                    <div className="flex-1">
                      <div className="font-semibold">{provider.name}</div>
                      <div className="text-sm text-gray-300 mt-1">{provider.description}</div>
                      {provider.supportsBidirectional && (
                        <div className="text-xs text-fokus-yellow mt-2">
                          ✨ Stödjer dubbelriktad synkronisering
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Sync Options */}
          <div className="mb-6">
            <h3 className="font-semibold mb-4">Vad ska synkas?</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={config.syncCycleEvents}
                  onChange={(e) => updateConfig({ syncCycleEvents: e.target.checked })}
                  className="rounded border-gray-300"
                  data-testid="sync-cycle-events"
                />
                <div>
                  <div className="font-medium">🩸 Cykelhändelser</div>
                  <div className="text-sm text-gray-300">Mens, ägglossning, fasbytes</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={config.syncMoodEvents}
                  onChange={(e) => updateConfig({ syncMoodEvents: e.target.checked })}
                  className="rounded border-gray-300"
                  data-testid="sync-mood-events"
                />
                <div>
                  <div className="font-medium">😊 Humör och energi</div>
                  <div className="text-sm text-gray-300">Dagliga humör- och energinivåer</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={config.syncSymptomEvents}
                  onChange={(e) => updateConfig({ syncSymptomEvents: e.target.checked })}
                  className="rounded border-gray-300"
                  data-testid="sync-symptom-events"
                />
                <div>
                  <div className="font-medium">🤕 Viktiga symtom</div>
                  <div className="text-sm text-gray-300">Kramper, huvudvärk och andra symtom</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                <input
                  type="checkbox"
                  checked={config.syncPredictions}
                  onChange={(e) => updateConfig({ syncPredictions: e.target.checked })}
                  className="rounded border-gray-300"
                  data-testid="sync-predictions"
                />
                <div>
                  <div className="font-medium">🔮 Prediktioner</div>
                  <div className="text-sm text-gray-300">PMS-varningar och energiprognoser</div>
                </div>
              </label>
            </div>
          </div>

          {/* Preview */}
          {previewEvents.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold mb-4">Förhandsvisning - kommande händelser</h3>
              <div className="space-y-2">
                {previewEvents.map(event => (
                  <div key={event.id} className="p-3 rounded-lg bg-white/5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{event.title}</span>
                      <span className="text-xs text-gray-400">
                        {event.start.toLocaleDateString('sv-SE')}
                      </span>
                    </div>
                    {event.description && (
                      <div className="text-xs text-gray-300 mt-1">{event.description}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Export Button */}
          <div className="mb-6">
            <button
              onClick={handleExport}
              disabled={isExporting || !cycleData}
              className="w-full bg-fokus-purple hover:bg-purple-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition-colors"
              data-testid="button-export-calendar"
            >
              {isExporting ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Exporterar...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>{selectedProvider?.icon}</span>
                  Exportera till {selectedProvider?.name}
                </span>
              )}
            </button>
          </div>

          {/* Status Messages */}
          {exportStatus && (
            <div className={`p-3 rounded-lg mb-4 ${
              exportStatus.includes('misslyckades') ? 'bg-red-500/20 text-red-200' : 'bg-green-500/20 text-green-200'
            }`}>
              {exportStatus}
            </div>
          )}

          {/* Last Export Info */}
          {lastExport && (
            <div className="text-sm text-gray-300 text-center">
              Senaste export: {lastExport.toLocaleString('sv-SE')}
            </div>
          )}

          {/* Auto Sync (Future Feature) */}
          {selectedProvider?.supportsBidirectional && (
            <div className="mt-6 p-4 bg-white/5 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="font-medium">Automatisk synkronisering</h4>
                  <p className="text-xs text-gray-300">Synka automatiskt varje dag (kommande funktion)</p>
                </div>
                <button
                  disabled
                  className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-600 cursor-not-allowed"
                >
                  <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-1" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {!config.enabled && (
        <div className="text-center py-8 text-gray-300">
          <p className="text-lg mb-2">Kalendersynkronisering är inaktiverad</p>
          <p className="text-sm">Aktivera för att exportera dina cykel- och humördata till extern kalender</p>
        </div>
      )}
    </section>
  );
}