import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar as CalendarIcon, Heart, AlertCircle, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { saveCycleData, loadCycleData } from '@/lib/memory';

interface CycleData {
  date: string;
  phase: 'menstrual' | 'follicular' | 'ovulation' | 'luteal';
  symptoms: string[];
  mood: number; // 1-5 scale
  energy: number; // 1-5 scale
  focus: number; // 1-5 scale
  notes?: string;
}

const PHASES = {
  menstrual: { 
    name: 'Menstruation', 
    color: 'bg-red-500', 
    description: 'Dagar 1-5: Blödning och låg energi',
    adhdTips: '💜 Idag är det okej att ta det lugnt! Vila, varma bad och snälla tankar till dig själv. Du behöver extra kärlek nu.',
    icon: '🔴'
  },
  follicular: { 
    name: 'Follikelfas', 
    color: 'bg-rosa-500', 
    description: 'Dagar 6-14: Energin stiger gradvis',
    adhdTips: '🌱 Perfect timing för nya projekt! Din kreativitet blommar - använd energin för planering och brainstorming.',
    icon: '🌸'
  },
  ovulation: { 
    name: 'Ägglossning', 
    color: 'bg-lila-500', 
    description: 'Dagar 15-17: Topp energi och fokus',
    adhdTips: '🚀 Du är oslagbar nu! Perfekt för viktiga möten, svåra beslut och allt som kräver topprestanda. Kör hårt!',
    icon: '⭐'
  },
  luteal: { 
    name: 'Lutealfas', 
    color: 'bg-blå-500', 
    description: 'Dagar 18-28: Energin minskar gradvis',
    adhdTips: '🛡️ PMS på väg - var extra snäll mot dig själv! Mindre stress, mer struktur och gott om tid för återhämtning.',
    icon: '🟡'
  }
};

const SYMPTOMS = [
  'Smärta/kramper', 'Huvudvärk', 'Trötthet', 'Illamående', 'Humörsvängningar',
  'Ångest', 'Irritation', 'Koncentrationssvårigheter', 'Hyperaktivitet',
  'Rastlöshet', 'Glömskhet', 'Impulsivitet'
];

export default function CyclePage() {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [cycleData, setCycleData] = useState<Record<string, CycleData>>({});
  const [currentEntry, setCurrentEntry] = useState<CycleData>({
    date: new Date().toISOString().split('T')[0],
    phase: 'follicular',
    symptoms: [],
    mood: 3,
    energy: 3,
    focus: 3
  });
  const [isLoading, setIsLoading] = useState(false);

  // Load existing cycle data
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await loadCycleData();
        // loadCycleData returns a single CycleData object or null, not an array
        if (data) {
          // For now, we'll work with a simpler data structure
          // In a full implementation, you'd want to store daily entries separately
          console.log('📡 Loaded cycle data:', data);
        }
        setCycleData({}); // Initialize with empty data for now
      } catch (error) {
        console.error('📡 Failed to load cycle data:', error);
      }
    };
    loadData();
  }, []);

  // Update current entry when date changes
  useEffect(() => {
    const dateKey = selectedDate.toISOString().split('T')[0];
    const existingEntry = cycleData[dateKey];
    
    if (existingEntry) {
      setCurrentEntry(existingEntry);
    } else {
      setCurrentEntry({
        date: dateKey,
        phase: 'follicular',
        symptoms: [],
        mood: 3,
        energy: 3,
        focus: 3
      });
    }
  }, [selectedDate, cycleData]);

  // Auto-save cycle entry 
  const autoSaveCycleEntry = async () => {
    try {
      const cycleDataToSave = {
        id: `cycle-${Date.now()}`,
        userId: 'current-user',
        lastPeriodStart: currentEntry.date,
        cycleLength: 28,
        periodLength: 5,
        moodTracking: { [currentEntry.date]: currentEntry.mood },
        symptomTracking: { [currentEntry.date]: currentEntry.symptoms },
        energyLevels: { [currentEntry.date]: currentEntry.energy },
        adhdSymptoms: { [currentEntry.date]: currentEntry.focus },
        customSymptoms: {},
        predictions: {},
        lastUpdated: new Date()
      };
      
      await saveCycleData(cycleDataToSave);
      
      // Update local state
      setCycleData(prev => ({
        ...prev,
        [currentEntry.date]: currentEntry
      }));
      
      console.log('📡 Auto-saved cycle data');
    } catch (error) {
      console.error('📡 Failed to auto-save cycle data:', error);
    }
  };

  // Manual save for button click
  const saveCycleEntry = async () => {
    setIsLoading(true);
    try {
      await autoSaveCycleEntry();
      toast({
        title: "Data sparad! 📊",
        description: "Din cykeldata har sparats",
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "Kunde inte spara",
        description: "Något gick fel vid sparning",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-save when entry changes
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      autoSaveCycleEntry();
    }, 1000); // Auto-save after 1 second of inactivity

    return () => clearTimeout(timeoutId);
  }, [currentEntry]);

  // Toggle symptom
  const toggleSymptom = (symptom: string) => {
    setCurrentEntry(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  // Get calendar day modifier for cycle data
  const getDateModifiers = () => {
    const modifiers: Record<string, Date[]> = {};
    
    Object.entries(cycleData).forEach(([dateStr, data]) => {
      const date = new Date(dateStr);
      const key = `phase-${data.phase}`;
      if (!modifiers[key]) modifiers[key] = [];
      modifiers[key].push(date);
    });
    
    return modifiers;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('sv-SE', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getScaleColor = (value: number) => {
    if (value <= 2) return 'text-red-600';
    if (value <= 3) return 'text-rosa-600';
    if (value <= 4) return 'text-lila-600';
    return 'text-blå-600';
  };

  const getCurrentPhaseInfo = () => PHASES[currentEntry.phase];

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="bg-white/80 border-rosa-200 hover:bg-rosa-50"
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-rosa-600 to-lila-600 bg-clip-text text-transparent">
            Cykelspegling
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Calendar */}
          <div className="lg:col-span-1">
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-rosa-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <CalendarIcon className="w-5 h-5 text-rosa-600" />
                  <CardTitle className="text-lg text-gray-800">Välj datum</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  modifiers={getDateModifiers()}
                  className="rounded-md border"
                  data-testid="cycle-calendar"
                />
                
                {/* Legend */}
                <div className="mt-4 space-y-2">
                  <h4 className="text-sm font-medium text-gray-700">Faser:</h4>
                  {Object.entries(PHASES).map(([key, phase]) => (
                    <div key={key} className="flex items-center gap-2 text-xs">
                      <div className={`w-3 h-3 rounded-full ${phase.color}`}></div>
                      <span className="text-gray-600">{phase.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Entry Form */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Date & Phase */}
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-lila-200">
              <CardHeader>
                <CardTitle className="text-lg text-gray-800">
                  {formatDate(selectedDate)}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded-full ${getCurrentPhaseInfo().color}`}></div>
                  <span className="text-sm text-gray-600">{getCurrentPhaseInfo().name}</span>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                
                {/* Phase Selection */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-3 block">
                    Cykelfas
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(PHASES).map(([key, phase]) => (
                      <Button
                        key={key}
                        variant={currentEntry.phase === key ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => setCurrentEntry(prev => ({ ...prev, phase: key as any }))}
                        className={currentEntry.phase === key ? `${phase.color} text-white` : ''}
                        data-testid={`button-phase-${key}`}
                      >
                        {phase.name}
                      </Button>
                    ))}
                  </div>
                  <div className="mt-2 p-3 bg-gradient-to-r from-rosa-50 to-lila-50 rounded-lg border border-rosa-200">
                    <p className="text-sm text-gray-700">
                      <strong>ADHD-tips:</strong> {getCurrentPhaseInfo().adhdTips}
                    </p>
                  </div>
                </div>

                {/* Simple Icon Rating */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Humör - Simplified */}
                  <div className="text-center">
                    <label className="text-sm font-medium text-gray-700 mb-3 block">
                      Humör idag
                    </label>
                    <div className="flex justify-center gap-2">
                      {[
                        { value: 1, icon: '🔴', label: 'Dåligt' },
                        { value: 3, icon: '🟡', label: 'Okej' },
                        { value: 5, icon: '🟢', label: 'Bra' }
                      ].map(({ value, icon, label }) => (
                        <button
                          key={value}
                          onClick={() => setCurrentEntry(prev => ({ ...prev, mood: value }))}
                          className={`p-3 rounded-xl border-2 transition-all ${
                            currentEntry.mood === value
                              ? 'border-rosa-500 bg-rosa-50 shadow-md'
                              : 'border-gray-200 hover:border-rosa-300 hover:bg-rosa-25'
                          }`}
                          data-testid={`button-mood-${value}`}
                        >
                          <div className="text-2xl mb-1">{icon}</div>
                          <div className="text-xs text-gray-600">{label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Energi - Simplified */}
                  <div className="text-center">
                    <label className="text-sm font-medium text-gray-700 mb-3 block">
                      Energi idag
                    </label>
                    <div className="flex justify-center gap-2">
                      {[
                        { value: 1, icon: '🔴', label: 'Låg' },
                        { value: 3, icon: '🟡', label: 'Medel' },
                        { value: 5, icon: '🟢', label: 'Hög' }
                      ].map(({ value, icon, label }) => (
                        <button
                          key={value}
                          onClick={() => setCurrentEntry(prev => ({ ...prev, energy: value }))}
                          className={`p-3 rounded-xl border-2 transition-all ${
                            currentEntry.energy === value
                              ? 'border-lila-500 bg-lila-50 shadow-md'
                              : 'border-gray-200 hover:border-lila-300 hover:bg-lila-25'
                          }`}
                          data-testid={`button-energy-${value}`}
                        >
                          <div className="text-2xl mb-1">{icon}</div>
                          <div className="text-xs text-gray-600">{label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Fokus - Simplified */}
                  <div className="text-center">
                    <label className="text-sm font-medium text-gray-700 mb-3 block">
                      Fokus idag
                    </label>
                    <div className="flex justify-center gap-2">
                      {[
                        { value: 1, icon: '🔴', label: 'Svårt' },
                        { value: 3, icon: '🟡', label: 'Okej' },
                        { value: 5, icon: '🟢', label: 'Bra' }
                      ].map(({ value, icon, label }) => (
                        <button
                          key={value}
                          onClick={() => setCurrentEntry(prev => ({ ...prev, focus: value }))}
                          className={`p-3 rounded-xl border-2 transition-all ${
                            currentEntry.focus === value
                              ? 'border-blå-500 bg-blå-50 shadow-md'
                              : 'border-gray-200 hover:border-blå-300 hover:bg-blå-25'
                          }`}
                          data-testid={`button-focus-${value}`}
                        >
                          <div className="text-2xl mb-1">{icon}</div>
                          <div className="text-xs text-gray-600">{label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Symptoms */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-3 block">
                    Symtom & upplevelser
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {SYMPTOMS.map(symptom => (
                      <Badge
                        key={symptom}
                        variant={currentEntry.symptoms.includes(symptom) ? "default" : "outline"}
                        className={`cursor-pointer text-center justify-center py-1 ${
                          currentEntry.symptoms.includes(symptom) 
                            ? 'bg-rosa-500 hover:bg-rosa-600' 
                            : 'hover:bg-rosa-50 border-rosa-200'
                        }`}
                        onClick={() => toggleSymptom(symptom)}
                        data-testid={`symptom-${symptom.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                      >
                        {symptom}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Anteckningar
                  </label>
                  <textarea
                    value={currentEntry.notes || ''}
                    onChange={(e) => setCurrentEntry(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Lägg till personliga anteckningar om dagen..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rosa-500 focus:border-transparent resize-none"
                    rows={3}
                    data-testid="textarea-notes"
                  />
                </div>

                {/* Save Button */}
                <Button
                  onClick={saveCycleEntry}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white"
                  data-testid="button-save-cycle-data"
                >
                  {isLoading ? "Sparar..." : "Spara data"}
                </Button>

              </CardContent>
            </Card>

            {/* Info Card */}
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-blå-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-blå-600" />
                  <CardTitle className="text-lg text-gray-800">Varför spåra cykeln?</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="flex items-start gap-3">
                    <Heart className="w-5 h-5 text-rosa-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Förstå dina mönster</p>
                      <p className="text-gray-600">Hormoner påverkar ADHD-symtom kraftigt. Spåra för att förutse och förbereda.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-lila-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Anpassa dina strategier</p>
                      <p className="text-gray-600">Vissa dagar behöver du mer struktur, andra dagar kan du ta större utmaningar.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CalendarIcon className="w-5 h-5 text-blå-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Planera smartare</p>
                      <p className="text-gray-600">Lägg viktiga möten och deadlines när du vet att du mår som bäst.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}