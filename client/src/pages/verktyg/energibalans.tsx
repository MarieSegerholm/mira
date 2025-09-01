import React, { useState, useEffect } from 'react';
import { InteractiveTemplate, useLocalStorage } from '@/components/InteractiveTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Battery, BatteryLow, Zap, TrendingUp, TrendingDown, Plus, Calendar, BarChart3 } from 'lucide-react';

interface EnergyEntry {
  id: string;
  date: Date;
  morningEnergy: number;
  afternoonEnergy: number;
  eveningEnergy: number;
  activities: string[];
  mood: number;
  sleep: number;
  notes: string;
  energyGainers: string[];
  energyDrains: string[];
}

interface ActivityCategory {
  id: string;
  name: string;
  icon: string;
  type: 'gain' | 'drain' | 'neutral';
  color: string;
}

const DEFAULT_ACTIVITIES: ActivityCategory[] = [
  // Energigivare
  { id: 'exercise', name: 'Motion', icon: '🏃‍♀️', type: 'gain', color: 'bg-green-100 text-green-800' },
  { id: 'nature', name: 'Natur', icon: '🌲', type: 'gain', color: 'bg-green-100 text-green-800' },
  { id: 'music', name: 'Musik', icon: '🎵', type: 'gain', color: 'bg-green-100 text-green-800' },
  { id: 'friends', name: 'Vänner', icon: '👥', type: 'gain', color: 'bg-green-100 text-green-800' },
  { id: 'creative', name: 'Kreativt', icon: '🎨', type: 'gain', color: 'bg-green-100 text-green-800' },
  { id: 'reading', name: 'Läsning', icon: '📚', type: 'gain', color: 'bg-green-100 text-green-800' },
  
  // Energitjuvar
  { id: 'social-media', name: 'Sociala medier', icon: '📱', type: 'drain', color: 'bg-red-100 text-red-800' },
  { id: 'meetings', name: 'Möten', icon: '👔', type: 'drain', color: 'bg-red-100 text-red-800' },
  { id: 'crowds', name: 'Folkmassör', icon: '🏢', type: 'drain', color: 'bg-red-100 text-red-800' },
  { id: 'multitask', name: 'Multitasking', icon: '🤹', type: 'drain', color: 'bg-red-100 text-red-800' },
  { id: 'disorder', name: 'Oordning', icon: '🌪️', type: 'drain', color: 'bg-red-100 text-red-800' },
  { id: 'decisions', name: 'Många beslut', icon: '🤔', type: 'drain', color: 'bg-red-100 text-red-800' },
  
  // Neutrala
  { id: 'work', name: 'Arbete', icon: '💼', type: 'neutral', color: 'bg-gray-100 text-gray-800' },
  { id: 'housework', name: 'Hushåll', icon: '🧹', type: 'neutral', color: 'bg-gray-100 text-gray-800' },
  { id: 'tv', name: 'TV/Film', icon: '📺', type: 'neutral', color: 'bg-gray-100 text-gray-800' }
];

export default function Energibalans() {
  const [entries, setEntries] = useLocalStorage('mira-energy-entries', []);
  const [activities, setActivities] = useLocalStorage('mira-energy-activities', DEFAULT_ACTIVITIES);
  const [currentEntry, setCurrentEntry] = useState({
    morningEnergy: 5,
    afternoonEnergy: 5,
    eveningEnergy: 5,
    mood: 5,
    sleep: 8,
    notes: '',
    energyGainers: [] as string[],
    energyDrains: [] as string[]
  });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewPeriod, setViewPeriod] = useState<'week' | 'month'>('week');

  // Hämta entry för specifikt datum
  const getEntryForDate = (date: string) => {
    return entries.find((entry: EnergyEntry) => 
      new Date(entry.date).toISOString().split('T')[0] === date
    );
  };

  // Spara dagens energidata
  const saveEntry = () => {
    const existingEntryIndex = entries.findIndex((entry: EnergyEntry) => 
      new Date(entry.date).toISOString().split('T')[0] === selectedDate
    );

    const newEntry: EnergyEntry = {
      id: existingEntryIndex >= 0 ? entries[existingEntryIndex].id : Date.now().toString(),
      date: new Date(selectedDate),
      morningEnergy: currentEntry.morningEnergy,
      afternoonEnergy: currentEntry.afternoonEnergy,
      eveningEnergy: currentEntry.eveningEnergy,
      activities: [...currentEntry.energyGainers, ...currentEntry.energyDrains],
      mood: currentEntry.mood,
      sleep: currentEntry.sleep,
      notes: currentEntry.notes,
      energyGainers: currentEntry.energyGainers,
      energyDrains: currentEntry.energyDrains
    };

    if (existingEntryIndex >= 0) {
      setEntries((prev: EnergyEntry[]) => 
        prev.map((entry: EnergyEntry, index: number) => 
          index === existingEntryIndex ? newEntry : entry
        )
      );
    } else {
      setEntries((prev: EnergyEntry[]) => [...prev, newEntry]);
    }
  };

  // Ladda entry när datum ändras
  useEffect(() => {
    const existingEntry = getEntryForDate(selectedDate);
    if (existingEntry) {
      setCurrentEntry({
        morningEnergy: existingEntry.morningEnergy,
        afternoonEnergy: existingEntry.afternoonEnergy,
        eveningEnergy: existingEntry.eveningEnergy,
        mood: existingEntry.mood,
        sleep: existingEntry.sleep,
        notes: existingEntry.notes,
        energyGainers: existingEntry.energyGainers,
        energyDrains: existingEntry.energyDrains
      });
    } else {
      setCurrentEntry({
        morningEnergy: 5,
        afternoonEnergy: 5,
        eveningEnergy: 5,
        mood: 5,
        sleep: 8,
        notes: '',
        energyGainers: [],
        energyDrains: []
      });
    }
  }, [selectedDate, entries]);

  // Beräkna genomsnittlig energi för period
  const getAverageEnergy = () => {
    if (entries.length === 0) return 0;
    
    const periodEntries = entries.filter((entry: EnergyEntry) => {
      const entryDate = new Date(entry.date);
      const now = new Date();
      const daysDiff = Math.floor((now.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff <= (viewPeriod === 'week' ? 7 : 30);
    });

    if (periodEntries.length === 0) return 0;

    const totalEnergy = periodEntries.reduce((sum: number, entry: EnergyEntry) => {
      return sum + (entry.morningEnergy + entry.afternoonEnergy + entry.eveningEnergy) / 3;
    }, 0);

    return Math.round(totalEnergy / periodEntries.length);
  };

  // Hitta mest energigivande aktiviteter
  const getTopEnergyGainers = () => {
    const counts: { [key: string]: number } = {};
    entries.forEach((entry: EnergyEntry) => {
      entry.energyGainers.forEach((activityId: string) => {
        counts[activityId] = (counts[activityId] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([activityId, count]) => {
        const activity = activities.find((a: ActivityCategory) => a.id === activityId);
        return { activity, count };
      })
      .filter(item => item.activity);
  };

  // Generera senaste 7 dagarna för heatmap
  const getRecentDays = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push(date);
    }
    return days;
  };

  const averageEnergy = getAverageEnergy();
  const topGainers = getTopEnergyGainers();
  const recentDays = getRecentDays();

  const getEnergyColor = (energy: number) => {
    if (energy >= 8) return 'bg-green-500';
    if (energy >= 6) return 'bg-yellow-500';
    if (energy >= 4) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getEnergyIcon = (energy: number) => {
    if (energy >= 8) return <Battery className="w-5 h-5 text-green-600" />;
    if (energy >= 6) return <Zap className="w-5 h-5 text-yellow-600" />;
    if (energy >= 4) return <BatteryLow className="w-5 h-5 text-orange-600" />;
    return <BatteryLow className="w-5 h-5 text-red-600" />;
  };

  return (
    <InteractiveTemplate
      title="⚖️ Energibalans"
      subtitle="Daglig energireflektion med heatmap"
    >
      <div className="space-y-6">
        
        {/* Energiöversikt */}
        <Card className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{averageEnergy}/10</div>
              <div className="text-sm text-gray-600 flex items-center justify-center gap-1">
                {getEnergyIcon(averageEnergy)}
                Snitt energi
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{entries.length}</div>
              <div className="text-sm text-gray-600">dagar loggade</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{topGainers.length}</div>
              <div className="text-sm text-gray-600">energigivare</div>
            </div>
            <div className="text-center">
              <div className="text-2xl">
                {averageEnergy >= 7 ? '🌟' : averageEnergy >= 5 ? '👍' : '💪'}
              </div>
              <div className="text-sm text-gray-600">energistatus</div>
            </div>
          </div>
        </Card>

        {/* Energi-heatmap */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Energi senaste veckan
          </h3>
          
          <div className="grid grid-cols-7 gap-2">
            {recentDays.map((day, index) => {
              const dateString = day.toISOString().split('T')[0];
              const entry = getEntryForDate(dateString);
              const avgEnergy = entry 
                ? Math.round((entry.morningEnergy + entry.afternoonEnergy + entry.eveningEnergy) / 3)
                : 0;
              
              return (
                <div key={index} className="text-center">
                  <div className="text-xs text-gray-600 mb-1">
                    {['S', 'M', 'T', 'O', 'T', 'F', 'L'][day.getDay()]}
                  </div>
                  <div 
                    className={`w-8 h-8 rounded mx-auto mb-1 ${
                      entry ? getEnergyColor(avgEnergy) : 'bg-gray-200'
                    }`}
                    title={`${day.toLocaleDateString('sv-SE')}: ${avgEnergy}/10`}
                  />
                  <div className="text-xs font-medium">
                    {day.getDate()}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Huvudinnehåll */}
        <Tabs defaultValue="today">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="today">Idag</TabsTrigger>
            <TabsTrigger value="insights">Insikter</TabsTrigger>
            <TabsTrigger value="history">Historik</TabsTrigger>
          </TabsList>

          {/* Dagens loggning */}
          <TabsContent value="today" className="space-y-6">
            <Card className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Energiloggning</h3>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="border rounded px-3 py-1"
                />
              </div>

              <div className="space-y-6">
                {/* Energinivåer */}
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Morgon-energi</label>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">🌅</span>
                      <span className="font-medium">{currentEntry.morningEnergy}/10</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={currentEntry.morningEnergy}
                      onChange={(e) => setCurrentEntry(prev => ({ 
                        ...prev, 
                        morningEnergy: parseInt(e.target.value) 
                      }))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Eftermiddag-energi</label>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">☀️</span>
                      <span className="font-medium">{currentEntry.afternoonEnergy}/10</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={currentEntry.afternoonEnergy}
                      onChange={(e) => setCurrentEntry(prev => ({ 
                        ...prev, 
                        afternoonEnergy: parseInt(e.target.value) 
                      }))}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Kväll-energi</label>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">🌙</span>
                      <span className="font-medium">{currentEntry.eveningEnergy}/10</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={currentEntry.eveningEnergy}
                      onChange={(e) => setCurrentEntry(prev => ({ 
                        ...prev, 
                        eveningEnergy: parseInt(e.target.value) 
                      }))}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Aktiviteter */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-green-700 mb-3">🔋 Energigivare idag</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {activities
                        .filter((a: ActivityCategory) => a.type === 'gain')
                        .map((activity: ActivityCategory) => (
                          <Button
                            key={activity.id}
                            variant={currentEntry.energyGainers.includes(activity.id) ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => {
                              setCurrentEntry(prev => ({
                                ...prev,
                                energyGainers: prev.energyGainers.includes(activity.id)
                                  ? prev.energyGainers.filter(id => id !== activity.id)
                                  : [...prev.energyGainers, activity.id]
                              }));
                            }}
                            className="text-xs justify-start"
                          >
                            <span className="mr-1">{activity.icon}</span>
                            {activity.name}
                          </Button>
                        ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-red-700 mb-3">🔻 Energitjuvar idag</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {activities
                        .filter((a: ActivityCategory) => a.type === 'drain')
                        .map((activity: ActivityCategory) => (
                          <Button
                            key={activity.id}
                            variant={currentEntry.energyDrains.includes(activity.id) ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => {
                              setCurrentEntry(prev => ({
                                ...prev,
                                energyDrains: prev.energyDrains.includes(activity.id)
                                  ? prev.energyDrains.filter(id => id !== activity.id)
                                  : [...prev.energyDrains, activity.id]
                              }));
                            }}
                            className="text-xs justify-start"
                          >
                            <span className="mr-1">{activity.icon}</span>
                            {activity.name}
                          </Button>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Anteckningar */}
                <div>
                  <label className="block text-sm font-medium mb-2">Reflektion (valfritt)</label>
                  <Textarea
                    placeholder="Vad påverkade din energi idag?"
                    value={currentEntry.notes}
                    onChange={(e) => setCurrentEntry(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                  />
                </div>

                <Button onClick={saveEntry} className="w-full">
                  Spara dagens energi
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Insikter */}
          <TabsContent value="insights" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Dina energiinsikter</h3>
              
              {topGainers.length > 0 ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-green-700 mb-3">🌟 Bästa energigivarna</h4>
                    <div className="space-y-2">
                      {topGainers.map(({ activity, count }) => (
                        <div key={activity?.id} className="flex items-center justify-between p-3 bg-green-50 rounded">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{activity?.icon}</span>
                            <span className="font-medium">{activity?.name}</span>
                          </div>
                          <Badge className="bg-green-100 text-green-800">
                            {count} dagar
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">💡 Personlig rekommendation</h4>
                    <p className="text-blue-700 text-sm">
                      Baserat på din data verkar <strong>{topGainers[0]?.activity?.name.toLowerCase()}</strong> ge dig mest energi. 
                      Försök att inkludera detta i din dag när du känner dig trött.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Battery className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Logga några dagar först för att se dina energimönster</p>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Historik */}
          <TabsContent value="history" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Energihistorik</h3>
              
              {entries.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Ingen historik än</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {entries
                    .sort((a: EnergyEntry, b: EnergyEntry) => 
                      new Date(b.date).getTime() - new Date(a.date).getTime()
                    )
                    .map((entry: EnergyEntry) => {
                      const avgEnergy = Math.round((entry.morningEnergy + entry.afternoonEnergy + entry.eveningEnergy) / 3);
                      return (
                        <div key={entry.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-4">
                            {getEnergyIcon(avgEnergy)}
                            <div>
                              <div className="font-medium">
                                {new Date(entry.date).toLocaleDateString('sv-SE')}
                              </div>
                              <div className="text-sm text-gray-600">
                                Morgon: {entry.morningEnergy} • Dag: {entry.afternoonEnergy} • Kväll: {entry.eveningEnergy}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-lg">{avgEnergy}/10</div>
                            <div className="text-xs text-gray-500">Snitt energi</div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>

        {/* ADHD-tips */}
        <Card className="p-6 bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200">
          <h3 className="text-lg font-semibold text-orange-800 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5" />
            ADHD-tips för energibalans
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-orange-700 mb-2">🔋 Energimedvetenhet</h4>
              <p className="text-orange-600">
                ADHD-hjärnan använder mer energi. Lär dig känna igen dina naturliga energicykler.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-orange-700 mb-2">📊 Mönsteranalys</h4>
              <p className="text-orange-600">
                Spåra vad som ger och tar energi. Personliga mönster hjälper dig planera bättre.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-orange-700 mb-2">⚖️ Energibudget</h4>
              <p className="text-orange-600">
                Planera energikrävande aktiviteter när du mår bäst. Spara lättare saker till lågenergidagar.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-orange-700 mb-2">🔄 Återhämtning</h4>
              <p className="text-orange-600">
                Planera vila efter stimulerande aktiviteter. ADHD-hjärnan behöver längre återhämtning.
              </p>
            </div>
          </div>
        </Card>

      </div>
    </InteractiveTemplate>
  );
}