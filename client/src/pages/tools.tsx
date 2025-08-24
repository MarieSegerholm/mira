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
      <div className="min-h-screen bg-gradient-to-br from-lila-50 via-rosa-50 to-blå-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-lila-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-lila-600 font-medium">Laddar ADHD-verktyg...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-lila-50 via-rosa-50 to-blå-50">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="bg-white/80 border-lila-200 hover:bg-lila-50"
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-lila-600 to-rosa-600 bg-clip-text text-transparent">
            ADHD Verktygskit
          </h1>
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
                <div className="p-3 bg-gradient-to-r from-lila-50 to-rosa-50 rounded-lg border border-lila-200">
                  <p><strong>💡 Börja enkelt:</strong> Välj verktyg märkta "Nybörjare" först.</p>
                </div>
                <div className="p-3 bg-gradient-to-r from-rosa-50 to-blå-50 rounded-lg border border-rosa-200">
                  <p><strong>🎯 Var konsekvent:</strong> Testa ett verktyg i minst en vecka.</p>
                </div>
                <div className="p-3 bg-gradient-to-r from-blå-50 to-lila-50 rounded-lg border border-blå-200">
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
                      className="bg-gradient-to-r from-lila-500 to-rosa-500 hover:from-lila-600 hover:to-rosa-600 text-white"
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
                                className="bg-gradient-to-r from-lila-500 to-rosa-500 hover:from-lila-600 hover:to-rosa-600 text-white"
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
      </div>
    </div>
  );
}