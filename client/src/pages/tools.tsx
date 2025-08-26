import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card as ShadcnCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Card } from '@/components/Card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Brain, Clock, Heart, Target, Lightbulb, BookOpen, Headphones, Trophy } from 'lucide-react';
import { supabase } from '@/lib/supabase';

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

export default function ToolsPage() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedTool, setExpandedTool] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load tools from Supabase (fallback to sample data)
  useEffect(() => {
    const loadTools = async () => {
      try {
        console.log('📡 Loading ADHD tools from Supabase');
        const { data, error } = await supabase
          .from('tools')
          .select('*')
          .eq('active', true);

        if (error) {
          console.error('📡 Supabase error loading tools:', error);
          console.log('📡 Using sample tools as fallback');
          setTools(SAMPLE_TOOLS);
        } else if (data && data.length > 0) {
          console.log('📡 Loaded tools from database:', data.length);
          const formattedTools = data.map(tool => ({
            id: tool.id,
            name: tool.name,
            description: tool.description,
            category: tool.category,
            instructions: tool.instructions,
            difficulty: tool.difficulty,
            timeRequired: tool.time_required,
            benefits: tool.benefits
          }));
          setTools(formattedTools);
        } else {
          console.log('📡 No tools in database, using sample tools');
          setTools(SAMPLE_TOOLS);
        }
      } catch (error) {
        console.error('📡 Failed to load tools:', error);
        setTools(SAMPLE_TOOLS);
      } finally {
        setIsLoading(false);
      }
    };

    loadTools();
  }, []);

  const filteredTools = selectedCategory === 'all' 
    ? tools 
    : tools.filter(tool => tool.category === selectedCategory);

  const useTool = async (tool: Tool) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('📡 No authenticated user, cannot log tool usage');
        return;
      }

      console.log('📡 Logging tool usage to history:', tool.name);
      const { error } = await supabase
        .from('history')
        .insert({
          user_id: user.id,
          action_type: 'tool_used',
          action_data: {
            toolId: tool.id,
            toolName: tool.name,
            category: tool.category,
            difficulty: tool.difficulty
          },
          created_at: new Date().toISOString()
        });

      if (error) {
        console.error('📡 Failed to log tool usage:', error);
      } else {
        console.log('✅ Tool usage logged successfully');
      }
    } catch (error) {
      console.error('📡 Failed to log tool usage:', error);
    }
  };

  const getCategoryStats = () => {
    const stats: Record<string, number> = {};
    tools.forEach(tool => {
      stats[tool.category] = (stats[tool.category] || 0) + 1;
    });
    return stats;
  };

  const categoryStats = getCategoryStats();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-purple-600 font-medium">Laddar ADHD-verktyg...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="bg-white/80 border-purple-200 hover:bg-purple-50"
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            ADHD Verktygskit
          </h1>
        </div>

        {/* MEGA SYNLIG PLANERINGSMALLAR SEKTION */}
        <div className="w-full bg-red-500 text-white p-8 rounded-lg mb-8 border-4 border-yellow-400" style={{fontSize: '20px', fontWeight: 'bold'}}>
          <h2 className="text-3xl font-black mb-6 text-center">📋 PLANERINGSMALLAR FÖR ADHD</h2>
          <p className="text-xl mb-6 text-center">Klicka för att öppna utskrivbara mallar:</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => {
                console.log('Opening veckoschema...');
                window.open('/verktyg/veckoschema.html', '_blank');
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg text-lg"
            >
              📅 VECKOSCHEMA
            </button>
            
            <button 
              onClick={() => {
                console.log('Opening dagplanner...');
                window.open('/verktyg/dagplanner.html', '_blank');
              }}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-lg text-lg"
            >
              📋 DAGPLANNER
            </button>
            
            <button 
              onClick={() => {
                console.log('Opening budget...');
                window.open('/verktyg/budget.html', '_blank');
              }}
              className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 px-6 rounded-lg text-lg"
            >
              💰 BUDGET
            </button>
            
            <button 
              onClick={() => {
                console.log('Opening matsedel...');
                window.open('/verktyg/matsedel-inkop.html', '_blank');
              }}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 px-6 rounded-lg text-lg"
            >
              🍽️ MATSEDEL
            </button>
            
            <button 
              onClick={() => {
                console.log('Opening packlista...');
                window.open('/verktyg/packlista.html', '_blank');
              }}
              className="bg-pink-600 hover:bg-pink-700 text-white font-bold py-4 px-6 rounded-lg text-lg"
            >
              🎒 PACKLISTA
            </button>
            
            <button 
              onClick={() => {
                console.log('Opening vanor-tracker...');
                window.open('/verktyg/vanor-tracker.html', '_blank');
              }}
              className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-4 px-6 rounded-lg text-lg"
            >
              🎯 VANOR TRACKER
            </button>
          </div>
          
          <p className="text-center mt-6 text-lg">💡 Mallarna öppnas i nytt fönster. Fyll i och skriv ut!</p>
        </div>

        {/* PLANERINGSMALLAR - Direkt synlig sektion */}
        <div style={{backgroundColor: '#f0f9ff', padding: '24px', marginBottom: '32px', borderRadius: '12px', border: '2px solid #0369a1'}}>
          <h2 style={{fontSize: '24px', fontWeight: 'bold', color: '#0c4a6e', marginBottom: '16px'}}>
            📋 Planeringsmallar för ADHD
          </h2>
          <p style={{color: '#475569', marginBottom: '20px'}}>
            Klicka på knapparna för att öppna utskrivbara planeringsmallar:
          </p>
          
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px'}}>
            
            <button 
              onClick={() => window.open('/verktyg/veckoschema.html', '_blank')}
              style={{
                backgroundColor: '#3b82f6', 
                color: 'white', 
                padding: '16px', 
                borderRadius: '8px', 
                border: 'none',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              📅 Veckoschema
            </button>
            
            <button 
              onClick={() => window.open('/verktyg/dagplanner.html', '_blank')}
              style={{
                backgroundColor: '#10b981', 
                color: 'white', 
                padding: '16px', 
                borderRadius: '8px', 
                border: 'none',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              📋 Daglig planner
            </button>
            
            <button 
              onClick={() => window.open('/verktyg/budget.html', '_blank')}
              style={{
                backgroundColor: '#f59e0b', 
                color: 'white', 
                padding: '16px', 
                borderRadius: '8px', 
                border: 'none',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              💰 Budget
            </button>
            
            <button 
              onClick={() => window.open('/verktyg/matsedel-inkop.html', '_blank')}
              style={{
                backgroundColor: '#8b5cf6', 
                color: 'white', 
                padding: '16px', 
                borderRadius: '8px', 
                border: 'none',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              🍽️ Matsedel & inköp
            </button>
            
            <button 
              onClick={() => window.open('/verktyg/packlista.html', '_blank')}
              style={{
                backgroundColor: '#ef4444', 
                color: 'white', 
                padding: '16px', 
                borderRadius: '8px', 
                border: 'none',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              🎒 Packlista
            </button>
            
            <button 
              onClick={() => window.open('/verktyg/vanor-tracker.html', '_blank')}
              style={{
                backgroundColor: '#06b6d4', 
                color: 'white', 
                padding: '16px', 
                borderRadius: '8px', 
                border: 'none',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              🎯 Vanor tracker
            </button>
            
          </div>
          
          <p style={{marginTop: '16px', fontSize: '14px', color: '#64748b'}}>
            💡 Tips: Mallarna öppnas i nytt fönster. Fyll i och skriv ut som PDF!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Sidebar - Categories */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Category Filter */}
            <ShadcnCard className="bg-white shadow-md rounded-2xl border-0">
              <CardHeader>
                <CardTitle className="text-lg text-gray-800">Kategorier</CardTitle>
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

            {/* Quick Info */}
            <ShadcnCard className="bg-white shadow-md rounded-2xl border-0">
              <CardHeader>
                <CardTitle className="text-lg text-gray-800">Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-gray-700">
                <div className="p-3 bg-gradient-to-r from-violet-50 to-pink-50 rounded-lg border border-violet-200">
                  <p><strong>💡 Börja enkelt:</strong> Välj verktyg märkta "Nybörjare" först.</p>
                </div>
                <div className="p-3 bg-gradient-to-r from-pink-50 to-blue-50 rounded-lg border border-pink-200">
                  <p><strong>🎯 Var konsekvent:</strong> Testa ett verktyg i minst en vecka.</p>
                </div>
                <div className="p-3 bg-gradient-to-r from-blue-50 to-violet-50 rounded-lg border border-blue-200">
                  <p><strong>🔄 Anpassa:</strong> Modifiera tekniken så den passar dig.</p>
                </div>
              </CardContent>
            </ShadcnCard>

          </div>

          {/* Main Content - Tools Grid */}
          <div className="lg:col-span-3">
            <ShadcnCard className="bg-white shadow-md rounded-2xl border-0">
              <CardHeader>
                <CardTitle className="text-lg text-gray-800">
                  {selectedCategory === 'all' 
                    ? 'Alla ADHD-verktyg' 
                    : TOOL_CATEGORIES[selectedCategory as keyof typeof TOOL_CATEGORIES]?.name
                  }
                  <span className="text-sm font-normal text-gray-600 ml-2">
                    ({filteredTools.length} verktyg)
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                
                {filteredTools.length === 0 ? (
                  <div className="text-center py-12">
                    <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Inga verktyg i denna kategori</h3>
                    <p className="text-gray-600 mb-4">Välj "Alla verktyg" för att se alla tillgängliga verktyg.</p>
                    <Button
                      onClick={() => setSelectedCategory('all')}
                      className="bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white"
                    >
                      Visa alla verktyg
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredTools.map((tool) => {
                      const category = TOOL_CATEGORIES[tool.category as keyof typeof TOOL_CATEGORIES];
                      const isExpanded = expandedTool === tool.id;
                      
                      return (
                        <div 
                          key={tool.id}
                          className="border border-gray-200 rounded-lg hover:shadow-md transition-all"
                          data-testid={`tool-${tool.id}`}
                        >
                          {/* Tool Header */}
                          <div className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                {category && (
                                  <div className={`w-8 h-8 rounded-lg ${category.color} flex items-center justify-center text-white flex-shrink-0`}>
                                    <category.icon className="w-4 h-4" />
                                  </div>
                                )}
                                <div>
                                  <h3 className="font-semibold text-gray-800">{tool.name}</h3>
                                  <p className="text-xs text-gray-600">{category?.name}</p>
                                </div>
                              </div>
                              <div className="flex flex-col gap-1">
                                <Badge variant="outline" className="text-xs">
                                  {tool.difficulty}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {tool.timeRequired}
                                </Badge>
                              </div>
                            </div>
                            
                            <p className="text-sm text-gray-600 mb-3">{tool.description}</p>
                            
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => setExpandedTool(isExpanded ? null : tool.id)}
                                variant="outline"
                                className="flex-1"
                                data-testid={`button-expand-${tool.id}`}
                              >
                                {isExpanded ? 'Dölj' : 'Visa instruktioner'}
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => useTool(tool)}
                                className="bg-gradient-to-r from-violet-500 to-pink-500 hover:from-violet-600 hover:to-pink-600 text-white"
                                data-testid={`button-use-${tool.id}`}
                              >
                                Använd verktyg
                              </Button>
                            </div>
                          </div>

                          {/* Expanded Content */}
                          {isExpanded && (
                            <div className="border-t border-gray-200 p-4 bg-gray-50">
                              
                              {/* Instructions */}
                              <div className="mb-4">
                                <h4 className="font-medium text-gray-800 mb-2">Så här gör du:</h4>
                                <ol className="space-y-1">
                                  {tool.instructions.map((instruction, index) => (
                                    <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                                      <span className="w-5 h-5 bg-lila-100 text-lila-600 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 mt-0.5">
                                        {index + 1}
                                      </span>
                                      {instruction}
                                    </li>
                                  ))}
                                </ol>
                              </div>

                              {/* Benefits */}
                              <div>
                                <h4 className="font-medium text-gray-800 mb-2">Fördelar:</h4>
                                <div className="flex flex-wrap gap-1">
                                  {tool.benefits.map((benefit, index) => (
                                    <Badge key={index} variant="outline" className="text-xs bg-white">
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

        {/* Planeringsmallar section - moved up for visibility */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">🗂️ Planeringsmallar</h2>
          <p className="text-gray-600 mb-6">Testa att klicka på knapparna nedan för att öppna planeringsmallarna:</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => window.open('/verktyg/veckoschema.html', '_blank')}
              className="p-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              📅 Veckoschema
            </button>
            <button 
              onClick={() => window.open('/verktyg/dagplanner.html', '_blank')}
              className="p-4 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              📋 Dagplanner
            </button>
            <button 
              onClick={() => window.open('/verktyg/budget.html', '_blank')}
              className="p-4 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
            >
              💰 Budget
            </button>
          </div>
        </div>

        {/* [MIRA-TOOLS] start */}
        <section className="mt-8 hidden" data-section="mira-planners">
          <ShadcnCard className="bg-white shadow-md rounded-2xl border-0">
            <CardHeader>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Planeringsmallar (Mira ADHD-verktyg)
              </CardTitle>
              <p className="text-gray-600">Enkla verktyg som ger dig struktur, fokus och lugn – steg för steg.</p>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-6">
                Här hittar du utskrivbara och ifyllbara mallar som hjälper dig planera och få översikt på ett ADHD-vänligt sätt.
                Alla mallar följer Miras design och kan skrivas ut i A4-format.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" role="list">
                
                {/* Card 1: Veckoschema */}
                <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all" role="listitem">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white text-lg">
                      📅
                    </div>
                    <h3 className="font-semibold text-gray-800">Veckoschema</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Strukturera veckan timme för timme och följ upp ditt mående. Med Miras veckoschema får du en tydlig överblick över hela veckan. Här finns plats för fokusmål, rutiner och humör.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => window.open('/verktyg/veckoschema.html', '_blank')}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                    data-tool="veckoschema"
                    data-action="open"
                  >
                    Öppna
                  </Button>
                </div>

                {/* Card 2: Daglig planner */}
                <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all" role="listitem">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white text-lg">
                      📋
                    </div>
                    <h3 className="font-semibold text-gray-800">Daglig planner</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Planera dagen med tidsblock, prioriteringar och energispårning. Perfekt för att hålla fokus och få struktur på vardagen.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => window.open('/verktyg/dagplanner.html', '_blank')}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
                    data-tool="dagplanner"
                    data-action="open"
                  >
                    Öppna
                  </Button>
                </div>

                {/* Card 3: Budget */}
                <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all" role="listitem">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center text-white text-lg">
                      💰
                    </div>
                    <h3 className="font-semibold text-gray-800">Budget</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Få koll på ekonomin med enkla kategorier och spårning. ADHD-vänlig budgetmall som gör det lätt att hålla ordning på pengar.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => window.open('/verktyg/budget.html', '_blank')}
                    className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white"
                    data-tool="budget"
                    data-action="open"
                  >
                    Öppna
                  </Button>
                </div>

                {/* Card 4: Matsedel + inköpslista */}
                <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all" role="listitem">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center text-white text-lg">
                      🍽️
                    </div>
                    <h3 className="font-semibold text-gray-800">Matsedel + inköpslista</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Planera veckomeny och skapa automatisk inköpslista. Sparar tid och minskar stress kring mat och handla.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => window.open('/verktyg/matsedel-inkop.html', '_blank')}
                    className="w-full bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white"
                    data-tool="matsedel-inkop"
                    data-action="open"
                  >
                    Öppna
                  </Button>
                </div>

                {/* Card 5: Packlista */}
                <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all" role="listitem">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg flex items-center justify-center text-white text-lg">
                      🎒
                    </div>
                    <h3 className="font-semibold text-gray-800">Packlista</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Checklista för resor och utflykter. Aldrig mer glömma viktiga saker hemma – allt organiserat och tydligt.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => window.open('/verktyg/packlista.html', '_blank')}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
                    data-tool="packlista"
                    data-action="open"
                  >
                    Öppna
                  </Button>
                </div>

                {/* Card 6: Städ- & rutinchecklista */}
                <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all" role="listitem">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-teal-500 to-green-500 rounded-lg flex items-center justify-center text-white text-lg">
                      ✨
                    </div>
                    <h3 className="font-semibold text-gray-800">Städ- & rutinchecklista</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Bryt ner stora uppgifter i små steg. Enkel checklista som gör städning och rutiner hanterbart och överskådligt.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => window.open('/verktyg/stad-rutin.html', '_blank')}
                    className="w-full bg-gradient-to-r from-teal-500 to-green-500 hover:from-teal-600 hover:to-green-600 text-white"
                    data-tool="stad-rutin"
                    data-action="open"
                  >
                    Öppna
                  </Button>
                </div>

                {/* Card 7: Morgon- & kvällsrutin */}
                <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all" role="listitem">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-pink-500 rounded-lg flex items-center justify-center text-white text-lg">
                      🌅
                    </div>
                    <h3 className="font-semibold text-gray-800">Morgon- & kvällsrutin</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Skapa lugna och strukturerade rutiner för morgon och kväll. Hjälper dig starta och avsluta dagen på bästa sätt.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => window.open('/verktyg/morgon-kvall.html', '_blank')}
                    className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white"
                    data-tool="morgon-kvall"
                    data-action="open"
                  >
                    Öppna
                  </Button>
                </div>

                {/* Card 8: Humör- & cykelspårning */}
                <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all" role="listitem">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center text-white text-lg">
                      📊
                    </div>
                    <h3 className="font-semibold text-gray-800">Humör- & cykelspårning</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Spåra humör, energi och menscykel. Hjälper dig förstå mönster och planera efter din naturliga rytm.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => window.open('/verktyg/humor-cykel.html', '_blank')}
                    className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white"
                    data-tool="humor-cykel"
                    data-action="open"
                  >
                    Öppna
                  </Button>
                </div>

                {/* Card 9: Vana-tracker */}
                <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all" role="listitem">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center text-white text-lg">
                      🎯
                    </div>
                    <h3 className="font-semibold text-gray-800">Vana-tracker</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Bygg nya bra vanor och bryt dåliga. Enkel daglig spårning som hjälper dig skapa varaktiga förändringar.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => window.open('/verktyg/vanor-tracker.html', '_blank')}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
                    data-tool="vanor-tracker"
                    data-action="open"
                  >
                    Öppna
                  </Button>
                </div>

                {/* Card 10: Snabbguide tidsblockering */}
                <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all" role="listitem">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center text-white text-lg">
                      ⏰
                    </div>
                    <h3 className="font-semibold text-gray-800">Snabbguide tidsblockering</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Lär dig tidsblockering steg för steg. Praktisk guide med exempel och mallar för bättre tidsplanering.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => window.open('/verktyg/snabbguide-tidsblock.html', '_blank')}
                    className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
                    data-tool="snabbguide-tidsblock"
                    data-action="open"
                  >
                    Öppna
                  </Button>
                </div>

                {/* Card 11: Allt-i-ett */}
                <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all" role="listitem">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center text-white text-lg">
                      📝
                    </div>
                    <h3 className="font-semibold text-gray-800">Allt-i-ett</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">
                    Kombinerad dagbok med alla funktioner. Veckoplanering, humörspårning, vanor och anteckningar på samma ställe.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => window.open('/verktyg/allt-i-ett.html', '_blank')}
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
                    data-tool="allt-i-ett"
                    data-action="open"
                  >
                    Öppna
                  </Button>
                </div>

              </div>
            </CardContent>
          </ShadcnCard>
        </section>
        {/* [MIRA-TOOLS] end */}

      </div>
    </div>
  );
}