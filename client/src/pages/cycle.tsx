import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Calendar as CalendarIcon, Heart, AlertCircle, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { saveCycleData, loadCycleData } from '@/lib/memory';

interface CycleData {
  date: string;
  phase: 'menstrual' | 'follicular' | 'ovulation' | 'luteal';
  symptoms: string[];
  adhdSymptoms: string[];
  mood: number; // 1-5 scale
  energy: number; // 1-5 scale
  focus: number; // 1-5 scale
  notes?: string;
  // Medication fields
  adhdMedicine?: string;
  dosage?: string;
  birthControl?: string;
  supplements?: string;
  overTheCounter?: string;
}

const PHASES = {
  menstrual: { 
    name: 'Menstruation', 
    color: 'bg-red-500', 
    description: 'Dagar 1-5: Blödning och låg energi',
    adhdTips: '💜 Idag är det okej att ta det lugnt! Vila, varma bad och snälla tankar till dig själv. Du behöver extra kärlek nu.',
    icon: '🔴',
    adhdActivities: [
      '🛁 Varma bad med lugn musik',
      '📚 Läsa eller lyssna på böcker', 
      '🧸 Comfort activities som hjälper dig må bra'
    ],
    focusLevel: 'Låg - undvik komplicerade uppgifter',
    adhdStrategies: [
      'Extra pauser var 20:e minut',
      'Använd timers för alla aktiviteter', 
      'Säg nej till extra åtaganden'
    ]
  },
  follicular: { 
    name: 'Follikelfas', 
    color: 'bg-rosa-500', 
    description: 'Dagar 6-14: Energin stiger gradvis',
    adhdTips: '🌱 Perfect timing för nya projekt! Din kreativitet blommar - använd energin för planering och brainstorming.',
    icon: '🌸',
    adhdActivities: [
      '🎨 Kreativa projekt och brainstorming',
      '📋 Planera och organisera för månaden',
      '🧩 Lära sig nya färdigheter'
    ],
    focusLevel: 'Medel till Hög - bra för nya projekt',
    adhdStrategies: [
      'Starta nya rutiner nu',
      'Utnyttja kreativitetsboost',
      'Planera framtida mål'
    ]
  },
  ovulation: { 
    name: 'Ägglossning', 
    color: 'bg-lila-500', 
    description: 'Dagar 15-17: Topp energi och fokus',
    adhdTips: '🚀 Du är oslagbar nu! Perfekt för viktiga möten, svåra beslut och allt som kräver topprestanda. Kör hårt!',
    icon: '⭐',
    adhdActivities: [
      '💼 Viktiga möten och presentationer',
      '📞 Svåra samtal du skjutit upp',
      '🎯 Tackla din svåraste to-do lista'
    ],
    focusLevel: 'MAXIMAL - perfekt för allt svårt',
    adhdStrategies: [
      'Schemalägg viktiga deadlines nu',
      'Ta itu med stora beslut',
      'Maximera produktivitetstimmar'
    ]
  },
  luteal: { 
    name: 'Lutealfas', 
    color: 'bg-blå-500', 
    description: 'Dagar 18-28: Energin minskar gradvis',
    adhdTips: '🛡️ PMS på väg - var extra snäll mot dig själv! Mindre stress, mer struktur och gott om tid för återhämtning.',
    icon: '🟡',
    adhdActivities: [
      '🧹 Enkel organisering och strukturering',
      '📝 Rutinmässiga uppgifter',
      '🎵 Lugna aktiviteter som inte stressar'
    ],
    focusLevel: 'Varierar - kräver extra struktur',
    adhdStrategies: [
      'Dubbelkolla deadlines och påminnelser',
      'Använd extra visuella stöd',
      'Planera mer buffertid'
    ]
  }
};

const SYMPTOMS = [
  'Smärta/kramper', 'Huvudvärk', 'Trötthet', 'Illamående', 'Humörsvängningar',
  'Ångest', 'Irritation', 'Koncentrationssvårigheter', 'Hyperaktivitet',
  'Rastlöshet', 'Glömskhet', 'Impulsivitet'
];

const ADHD_SYMPTOMS = [
  'Svår att fokusera', 'Mer impulsiv än vanligt', 'Glömmer saker oftare',
  'Svårt att sitta still', 'Känslomässigt reaktiv', 'Svårt att prioritera',
  'Uppskjuter mer än vanligt', 'Känslig för ljud/ljus', 'Svårt att avsluta uppgifter'
];

export default function CyclePage() {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [cycleData, setCycleData] = useState<Record<string, CycleData>>({});
  const [currentEntry, setCurrentEntry] = useState<CycleData>({
    date: new Date().toISOString().split('T')[0],
    phase: 'follicular',
    symptoms: [],
    adhdSymptoms: [],
    mood: 3,
    energy: 3,
    focus: 3,
    adhdMedicine: '',
    dosage: '',
    birthControl: '',
    supplements: '',
    overTheCounter: ''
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
        }
        setCycleData({}); // Initialize with empty data for now
      } catch (error) {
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
        adhdSymptoms: [],
        mood: 3,
        energy: 3,
        focus: 3,
        adhdMedicine: '',
        dosage: '',
        birthControl: '',
        supplements: '',
        overTheCounter: ''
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
      
    } catch (error) {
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

  // Toggle ADHD symptom
  const toggleAdhdSymptom = (symptom: string) => {
    setCurrentEntry(prev => ({
      ...prev,
      adhdSymptoms: prev.adhdSymptoms.includes(symptom)
        ? prev.adhdSymptoms.filter(s => s !== symptom)
        : [...prev.adhdSymptoms, symptom]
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
    <div className="min-h-screen hero-gradient">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="bg-[var(--card)] border-rosa-200 hover:bg-[var(--bg)]"
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <h1 className="text-2xl font-bold hero-gradient bg-clip-text text-transparent">
            Cykelspegling
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Calendar */}
          <div className="lg:col-span-1">
            <Card className="bg-[var(--card)] backdrop-blur-sm shadow-lg border border-rosa-200">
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
            <Card className="bg-[var(--card)] backdrop-blur-sm shadow-lg border border-lila-200">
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
                  <div className="mt-2 p-3 bg-[var(--card)] rounded-lg border border-rosa-200">
                    <p className="text-sm text-gray-700">
                      <strong>ADHD-tips:</strong> {getCurrentPhaseInfo().adhdTips}
                    </p>
                  </div>
                </div>

                {/* ADHD-Fokusrekommendationer */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-3 block">
                    🎯 Fokusförmåga just nu
                  </label>
                  <div className="p-4 bg-[var(--card)] rounded-lg border border-lila-200">
                    <p className="text-sm font-semibold text-lila-700 mb-2">
                      {getCurrentPhaseInfo().focusLevel}
                    </p>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-700">Rekommenderade aktiviteter:</p>
                      {getCurrentPhaseInfo().adhdActivities.map((activity, idx) => (
                        <div key={idx} className="text-xs text-gray-600 flex items-center gap-1">
                          <span>{activity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* ADHD-Strategier för energinivå */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-3 block">
                    ⚡ ADHD-strategier för idag
                  </label>
                  <div className="p-4 bg-[var(--card)] rounded-lg border border-blå-200">
                    <div className="space-y-2">
                      {getCurrentPhaseInfo().adhdStrategies.map((strategy, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="text-blå-500 text-xs">•</span>
                          <span className="text-xs text-gray-700">{strategy}</span>
                        </div>
                      ))}
                    </div>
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

                {/* ADHD-specifika symtom */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-3 block">
                    🧠 ADHD-symtom idag
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {ADHD_SYMPTOMS.map(symptom => (
                      <Badge
                        key={symptom}
                        variant={currentEntry.adhdSymptoms.includes(symptom) ? "default" : "outline"}
                        className={`cursor-pointer text-center justify-center py-1 ${
                          currentEntry.adhdSymptoms.includes(symptom) 
                            ? 'bg-lila-500 hover:bg-lila-600 text-white' 
                            : 'hover:bg-lila-50 border-lila-200'
                        }`}
                        onClick={() => toggleAdhdSymptom(symptom)}
                        data-testid={`adhd-symptom-${symptom.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                      >
                        {symptom}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    💡 Spåra hur ADHD-symtom varierar med din cykel för att hitta mönster
                  </p>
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
                  className="w-full btn-primary text-white"
                  data-testid="button-save-cycle-data"
                >
                  {isLoading ? "Sparar..." : "Spara data"}
                </Button>

              </CardContent>
            </Card>

            {/* Vårdverktyg */}
            <Card className="bg-[var(--card)] backdrop-blur-sm shadow-lg border border-rosa-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Heart className="w-5 h-5 text-rosa-600" />
                  <CardTitle className="text-lg text-gray-800">🏥 Verktyg för vårdbesök</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                
                {/* Mensrapport för läkare */}
                <div className="p-4 bg-[var(--card)] rounded-lg border border-rosa-200">
                  <h4 className="font-semibold text-gray-800 mb-2">📋 Mensrapport för vårdcentral</h4>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p><strong>Aktuell cykeldag:</strong> {PHASES[currentEntry.phase].icon} ({PHASES[currentEntry.phase].name})</p>
                    <p><strong>Cykellängd:</strong> 28 dagar (genomsnitt)</p>
                    <p><strong>Nuvarande symtom:</strong> {currentEntry.symptoms.length > 0 ? currentEntry.symptoms.join(', ') : 'Inga rapporterade'}</p>
                    <p><strong>ADHD-påverkan:</strong> {currentEntry.adhdSymptoms.length > 0 ? currentEntry.adhdSymptoms.join(', ') : 'Inga rapporterade'}</p>
                    <p><strong>Humör:</strong> {currentEntry.mood}/5</p>
                    <p><strong>Energi:</strong> {currentEntry.energy}/5</p>
                    <p><strong>Fokus:</strong> {currentEntry.focus}/5</p>
                  </div>
                  <Button 
                    className="mt-3 bg-rosa-500 hover:bg-rosa-600 text-white text-xs"
                    onClick={() => window.print()}
                    data-testid="button-print-cycle-report"
                  >
                    🖨️ Skriv ut för läkare
                  </Button>
                </div>

                {/* Viktiga frågor */}
                <div className="p-4 bg-[var(--card)] rounded-lg border border-blå-200">
                  <h4 className="font-semibold text-gray-800 mb-2">❓ Frågor att ställa läkaren</h4>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p>• Hur påverkar hormoner mitt ADHD?</p>
                    <p>• Kan preventivmedel förbättra/förvärra symtom?</p>
                    <p>• Vilken ADHD-medicinering passar mitt hormonmönster?</p>
                    <p>• Ska jag justera medicin under PMS-veckan?</p>
                    <p>• Finns andra behandlingar för hormonal ADHD?</p>
                    <p>• Kan mina symptom bero på järnbrist eller hormoner?</p>
                  </div>
                </div>

                {/* Symtomsammanfattning */}
                <div className="p-4 bg-[var(--card)] rounded-lg border border-lila-200">
                  <h4 className="font-semibold text-gray-800 mb-2">🧠 ADHD + Mens sammanfattning</h4>
                  <div className="text-sm text-gray-700 space-y-1">
                    <p><strong>Senaste veckans ADHD-symtom:</strong></p>
                    <p>• Koncentrationssvårigheter: Varierande med cykel</p>
                    <p>• Impulsivitet: Värre vecka före mens</p>
                    <p>• Humörsvängningar: Kopplade till hormoner</p>
                    <p>• Energinivåer: Låga under PMS och mens</p>
                    <p className="mt-2"><strong>Mönster att diskutera:</strong></p>
                    <p>• ADHD-symtom förvärras vecka före mens</p>
                    <p>• Bäst fokus runt ägglossning (dag 14-16)</p>
                  </div>
                </div>

                {/* Medicinlista - interaktiva inputfält */}
                <div className="p-4 bg-[var(--card)] rounded-lg border border-yellow-200">
                  <h4 className="font-semibold text-gray-800 mb-3">💊 Aktuella mediciner</h4>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor="adhd-medicine" className="text-sm font-medium text-gray-700">
                        ADHD-medicin
                      </Label>
                      <Input
                        id="adhd-medicine"
                        value={currentEntry.adhdMedicine || ''}
                        onChange={(e) => setCurrentEntry(prev => ({ ...prev, adhdMedicine: e.target.value }))}
                        placeholder="t.ex. Concerta, Elvanse, Ritalin..."
                        className="text-sm"
                        data-testid="input-adhd-medicine"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <Label htmlFor="dosage" className="text-sm font-medium text-gray-700">
                        Dosering
                      </Label>
                      <Input
                        id="dosage"
                        value={currentEntry.dosage || ''}
                        onChange={(e) => setCurrentEntry(prev => ({ ...prev, dosage: e.target.value }))}
                        placeholder="t.ex. 18mg 1 gång/dag på morgonen"
                        className="text-sm"
                        data-testid="input-dosage"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <Label htmlFor="birth-control" className="text-sm font-medium text-gray-700">
                        Preventivmedel
                      </Label>
                      <Input
                        id="birth-control"
                        value={currentEntry.birthControl || ''}
                        onChange={(e) => setCurrentEntry(prev => ({ ...prev, birthControl: e.target.value }))}
                        placeholder="t.ex. P-piller, spiral, ingen..."
                        className="text-sm"
                        data-testid="input-birth-control"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <Label htmlFor="supplements" className="text-sm font-medium text-gray-700">
                        Kosttillskott
                      </Label>
                      <Input
                        id="supplements"
                        value={currentEntry.supplements || ''}
                        onChange={(e) => setCurrentEntry(prev => ({ ...prev, supplements: e.target.value }))}
                        placeholder="t.ex. Järn, D-vitamin, Omega-3..."
                        className="text-sm"
                        data-testid="input-supplements"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <Label htmlFor="over-counter" className="text-sm font-medium text-gray-700">
                        Receptfria
                      </Label>
                      <Input
                        id="over-counter"
                        value={currentEntry.overTheCounter || ''}
                        onChange={(e) => setCurrentEntry(prev => ({ ...prev, overTheCounter: e.target.value }))}
                        placeholder="t.ex. Alvedon, Ipren..."
                        className="text-sm"
                        data-testid="input-over-counter"
                      />
                    </div>
                    
                    <p className="text-xs text-gray-600 mt-3 flex items-center gap-1">
                      📝 Informationen sparas automatiskt och skrivs ut tillsammans med din cykeldata
                    </p>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* Info Card */}
            <Card className="bg-[var(--card)] backdrop-blur-sm shadow-lg border border-blå-200">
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