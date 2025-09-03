import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card as ShadcnCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Card } from '@/components/Card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Brain, Clock, Heart, Target, Lightbulb, BookOpen, Headphones, Trophy } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import MiraPlanningTemplates from '@/components/MiraPlanningTemplates'; // [MIRA-TOOLS]
import { ToolsFunctionalTest } from './tools-functional-test';

interface Tool {
  id: string;
  name: string;
  description: string;
  category: string;
  instructions: string[];
  difficulty: 'Nybörjare' | 'Medel' | 'Avancerad';
  timeRequired: string;
  benefits: string[];
}

const TOOL_CATEGORIES = {
  focus: { name: 'Fokus & Koncentration', icon: Target, color: '#8B5CF6', light: '#EDE9FE', dark: '#6D28D9' }, // Purple (Focus)
  stress: { name: 'Stress & Ångest', icon: Heart, color: '#EF4444', light: '#FEE2E2', dark: '#B91C1C' }, // Red (Emergency)
  memory: { name: 'Minne & Organisation', icon: Brain, color: '#F59E0B', light: '#FEF3C7', dark: '#B45309' }, // Orange (Quiz)
  energy: { name: 'Energi & Motivation', icon: Lightbulb, color: '#10B981', light: '#D1FAE5', dark: '#047857' }, // Green (Tools)
  sleep: { name: 'Sömn & Vila', icon: Clock, color: '#06B6D4', light: '#CCFBF1', dark: '#0E7490' }, // Teal (Cycle)
  social: { name: 'Sociala Situationer', icon: Headphones, color: '#3B82F6', light: '#DBEAFE', dark: '#1D4ED8' } // Blue (Coach)
};

const SAMPLE_TOOLS: Tool[] = [
  {
    id: 'pomodoro',
    name: 'Pomodoro-teknik',
    description: 'Arbeta i korta, fokuserade intervall med regelbundna pauser.',
    category: 'focus',
    instructions: [
      'Välj en uppgift att fokusera på',
      'Sätt en timer på 25 minuter',
      'Arbeta fokuserat utan avbrott',
      'Ta en 5-minuters paus när timern ringer',
      'Upprepa 4 cykler, ta sedan en längre paus (15-30 min)'
    ],
    difficulty: 'Nybörjare',
    timeRequired: '25-30 minuter',
    benefits: ['Förbättrad fokus', 'Minskar prokrastinering', 'Bättre tidsuppfattning']
  },
  {
    id: 'brain-dump',
    name: 'Hjärndumpning',
    description: 'Töm huvudet på alla tankar för att minska mental belastning.',
    category: 'stress',
    instructions: [
      'Ta fram papper och penna (eller öppna en anteckningsapp)',
      'Sätt en timer på 10-15 minuter',
      'Skriv ner ALLT som kommer upp i huvudet',
      'Döm inte, bara skriv',
      'När tiden är slut, kategorisera eller släng pappret'
    ],
    difficulty: 'Nybörjare',
    timeRequired: '10-15 minuter',
    benefits: ['Minskar mental stress', 'Ökar klarhet', 'Hjälper med överväldigande känslor']
  },
  {
    id: 'body-doubling',
    name: 'Body Doubling',
    description: 'Arbeta bredvid någon annan för ökad fokus och motivation.',
    category: 'focus',
    instructions: [
      'Hitta en vän, kollega eller online body doubling-session',
      'Bestäm vad ni ska arbeta med (kan vara olika uppgifter)',
      'Sätt upp videolänk eller träffas fysiskt',
      'Arbeta parallellt utan att prata',
      'Ta korta checkins och pauser tillsammans'
    ],
    difficulty: 'Medel',
    timeRequired: '1-3 timmar',
    benefits: ['Ökar ansvarskänsla', 'Minskar ensamhet', 'Förbättrar produktivitet']
  },
  {
    id: 'external-brain',
    name: 'Externt hjärna-system',
    description: 'Använd appar och verktyg som ditt andra hjärna för att komma ihåg allt.',
    category: 'memory',
    instructions: [
      'Välj EN huvudapp för allt (t.ex. Notion, Obsidian, eller papper)',
      'Skapa enkla mallar för uppgifter, möten, idéer',
      'Lägg ALLT där - inget i huvudet',
      'Gör en daglig genomgång (5 min)',
      'Ha systemet alltid tillgängligt'
    ],
    difficulty: 'Avancerad',
    timeRequired: '30 min setup, 5 min/dag',
    benefits: ['Aldrig glömma viktigt', 'Minskar mental belastning', 'Bättre organisation']
  },
  {
    id: 'time-blocking',
    name: 'Tidsblockering',
    description: 'Planera dagen i specifika tidsblock för olika aktiviteter.',
    category: 'focus',
    instructions: [
      'Öppna din kalender',
      'Blockera tid för viktiga uppgifter (inte bara möten)',
      'Inkludera bufferttid mellan block',
      'Sätt realistiska tidsuppskattningar',
      'Respektera blocken som riktiga möten med dig själv'
    ],
    difficulty: 'Medel',
    timeRequired: '15 min planering/dag',
    benefits: ['Bättre tidshantering', 'Minskar stress', 'Ökar produktivitet']
  },
  {
    id: 'energy-management',
    name: 'Energihantering',
    description: 'Matcha uppgifter med din naturliga energinivå under dagen.',
    category: 'energy',
    instructions: [
      'Spåra din energi varje timme i en vecka (1-5 skala)',
      'Identifiera dina högenergitider',
      'Schemalägg krävande uppgifter under högenergitider',
      'Gör enkla, rutinmässiga uppgifter när energin är låg',
      'Respektera din naturliga rytm'
    ],
    difficulty: 'Medel',
    timeRequired: '1 vecka spårning, sedan löpande',
    benefits: ['Bättre prestanda', 'Mindre utmattning', 'Naturligare arbetsflöde']
  }
];

export default function Tools() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedTool, setExpandedTool] = useState<string | null>(null);

  // Calculate category statistics
  const categoryStats = tools.reduce((acc, tool) => {
    acc[tool.category] = (acc[tool.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Filter tools based on selected category
  const filteredTools = selectedCategory === 'all' 
    ? tools 
    : tools.filter(tool => tool.category === selectedCategory);

  useEffect(() => {
    // Use sample tools directly
    console.log('📡 Using sample tools directly:', SAMPLE_TOOLS.length);
    setTools(SAMPLE_TOOLS);
    setIsLoading(false);
  }, []);

  const toggleTool = (toolId: string) => {
    setExpandedTool(expandedTool === toolId ? null : toolId);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Nybörjare': return 'bg-green-500/20 text-green-300 dark:bg-green-500/10 dark:text-green-400';
      case 'Medel': return 'bg-yellow-500/20 text-yellow-300 dark:bg-yellow-500/10 dark:text-yellow-400';
      case 'Avancerad': return 'bg-red-500/20 text-red-300 dark:bg-red-500/10 dark:text-red-400';
      default: return 'bg-white/10 text-white/70';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-fokus-purple/30 border-t-fokus-purple rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-fokus-purple dark:text-fokus-purple font-medium">Laddar ADHD-verktyg...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-bg">
      <div id="verktyg-page" className="container mx-auto px-4 py-6 max-w-6xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="glass-card hover:bg-white/20 dark:hover:bg-white/10 transition-all"
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-white dark:text-white">
            ADHD Verktygskit
          </h1>
        </div>

        {/* Interaktiva Verktyg - Nytt! */}
        <div className="mb-8 glass-card border-2 border-dashed border-white/30 dark:border-white/20 rounded-xl p-6 text-center">
          <div className="text-4xl mb-3">🚀</div>
          <h3 className="text-2xl font-bold text-white dark:text-white mb-2">Nya! Interaktiva Mira-verktyg</h3>
          <p className="text-white/90 dark:text-white/80 mb-4 max-w-2xl mx-auto">
            Smarta verktyg med drag-&-släpp, sparade profiler, timers och mer! 
            Fungerar både digitalt och som utskriftsvänliga mallar.
          </p>
          <Link href="/interaktiva-verktyg" className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-semibold rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg">
            ✨ Prova interaktiva verktyg →
          </Link>
        </div>

        {/* [MIRA-TOOLS] Stable Planning Templates Section */}
        <MiraPlanningTemplates />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Sidebar - Categories */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Category Filter */}
            <ShadcnCard className="glass-card rounded-2xl border-0">
              <CardHeader>
                <CardTitle className="text-lg text-white dark:text-white">Kategorier</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant={selectedCategory === 'all' ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory('all')}
                  className="w-full justify-start"
                  data-testid="category-all"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Alla verktyg ({tools.length})
                </Button>
                
                {Object.entries(TOOL_CATEGORIES).map(([key, category]) => {
                  const count = categoryStats[key] || 0;
                  if (count === 0) return null;
                  
                  const IconComponent = category.icon;
                  return (
                    <Button
                      key={key}
                      variant={selectedCategory === key ? "secondary" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(key)}
                      className="w-full justify-start"
                      data-testid={`category-${key}`}
                    >
                      <IconComponent className="w-4 h-4 mr-2" />
                      {category.name} ({count})
                    </Button>
                  );
                })}
              </CardContent>
            </ShadcnCard>

            {/* Stats */}
            <ShadcnCard className="glass-card rounded-2xl border-0">
              <CardHeader>
                <CardTitle className="text-lg text-white dark:text-white">Statistik</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <span className="text-sm text-white/80 dark:text-white/70">{tools.length} verktyg tillgängliga</span>
                </div>
                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-purple-500" />
                  <span className="text-sm text-white/80 dark:text-white/70">{filteredTools.length} verktyg just nu</span>
                </div>
              </CardContent>
            </ShadcnCard>

          </div>

          {/* Main Content - Tools */}
          <div className="lg:col-span-3">
            <ShadcnCard className="glass-card rounded-2xl border-0">
              <CardHeader>
                <CardTitle className="text-xl text-white dark:text-white">
                  {selectedCategory === 'all' 
                    ? 'Alla ADHD-verktyg' 
                    : TOOL_CATEGORIES[selectedCategory as keyof typeof TOOL_CATEGORIES]?.name
                  }
                </CardTitle>
                <p className="text-white/80 dark:text-white/70">
                  Praktiska tekniker för att hantera ADHD-utmaningar i vardagen.
                </p>
              </CardHeader>
              <CardContent>

                {filteredTools.length === 0 ? (
                  <div className="text-center py-8">
                    <Brain className="w-12 h-12 text-white/40 dark:text-white/30 mx-auto mb-4" />
                    <p className="text-white/60 dark:text-white/50">Inga verktyg hittades för denna kategori.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredTools.map((tool) => {
                      const isExpanded = expandedTool === tool.id;
                      const category = TOOL_CATEGORIES[tool.category as keyof typeof TOOL_CATEGORIES];
                      
                      return (
                        <div key={tool.id} className="glass-card rounded-xl overflow-hidden border border-white/20 dark:border-white/10">
                          
                          {/* Header */}
                          <div 
                            className="p-4 cursor-pointer hover:bg-white/10 dark:hover:bg-white/5 transition-colors"
                            onClick={() => toggleTool(tool.id)}
                            data-testid={`tool-${tool.id}`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div 
                                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                                  style={{ backgroundColor: category.color }}
                                >
                                  <category.icon className="w-5 h-5" />
                                </div>
                                <div>
                                  <h3 className="font-semibold text-white dark:text-white">{tool.name}</h3>
                                  <p className="text-sm text-white/80 dark:text-white/70">{tool.description}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge className={getDifficultyColor(tool.difficulty)}>
                                  {tool.difficulty}
                                </Badge>
                                <Badge variant="outline">
                                  {tool.timeRequired}
                                </Badge>
                              </div>
                            </div>
                          </div>

                          {/* Expanded Content */}
                          {isExpanded && (
                            <div className="border-t border-white/20 dark:border-white/10 p-4 bg-white/5 dark:bg-white/5">
                              
                              {/* Instructions */}
                              <div className="mb-4">
                                <h4 className="font-medium text-white dark:text-white mb-2">Så här gör du:</h4>
                                <ol className="space-y-1">
                                  {tool.instructions.map((instruction, index) => (
                                    <li key={index} className="text-sm text-white/80 dark:text-white/70 flex items-start gap-2">
                                      <span className="w-5 h-5 bg-fokus-purple/20 text-fokus-purple dark:bg-fokus-purple/10 dark:text-fokus-purple rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 mt-0.5">
                                        {index + 1}
                                      </span>
                                      {instruction}
                                    </li>
                                  ))}
                                </ol>
                              </div>

                              {/* Benefits */}
                              <div>
                                <h4 className="font-medium text-white dark:text-white mb-2">Fördelar:</h4>
                                <div className="flex flex-wrap gap-1">
                                  {tool.benefits.map((benefit, index) => (
                                    <Badge key={index} variant="outline" className="text-xs bg-white/10 dark:bg-white/5 text-white/90 dark:text-white/80 border-white/20 dark:border-white/10">
                                      {benefit}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

              </CardContent>
            </ShadcnCard>
          </div>

        </div>

      </div>
    </div>
  );
}