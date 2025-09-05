import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Clock, MessageCircle, Target, Brain, Calendar, Wrench } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface HistoryItem {
  id: string;
  actionType: string;
  actionData: any;
  createdAt: string;
  duration?: number;
}

const ACTION_TYPES = {
  chat_message: { 
    name: 'Chatt med Mira', 
    icon: MessageCircle, 
    color: 'bg-rosa-500',
    descriptions: [
      'Fantastiskt! Du tog steget att prata med din coach',
      'Så bra att du sökte hjälp när du behövde det!',
      'Vilket smart drag att chatta med Mira!',
      'Du visar verklig självinsikt genom att fråga!'
    ],
    encouragements: [
      'Varje fråga du ställer är ett steg framåt! 🌟',
      'Du är så modig som vågar söka stöd! 💪',
      'Kommunikation är superkraft - fortsätt! 🗣️✨',
      'Varje samtal gör dig starkare! 🌱'
    ]
  },
  focus_session: { 
    name: 'Fokussession', 
    icon: Target, 
    color: 'bg-blå-500',
    descriptions: [
      'Wow, du genomförde en hel fokussession!',
      'Vilken koncentration du visade upp!',
      'Du bevisade att fokus går att träna!',
      'Så imponerad av din uthållighet!'
    ],
    encouragements: [
      'Du bevisar att du kan fokusera - så stolt över dig! 🎯',
      'Varje minut fokus bygger mental styrka! 💎',
      'Du utvecklar din superpower - fokus! ⚡',
      'Fortsätt träna din koncentration så! 🧠💪'
    ]
  },
  quiz_completed: { 
    name: 'Quiz slutfört', 
    icon: Brain, 
    color: 'bg-lila-500',
    descriptions: [
      'Grattis! Du expanderade din ADHD-kunskap',
      'Vilken lärsugenhet du visar!',
      'Du investerar i din egen utveckling!',
      'Så smart att utbilda dig själv!'
    ],
    encouragements: [
      'Kunskap är makt - du investerar i dig själv! 🧠✨',
      'Varje fråga du svarar på gör dig starkare! 📚',
      'Du bygger verktyg för framtiden! 🔨✨',
      'Lärande är livslång superkraft! 🎓🌟'
    ]
  },
  tool_used: { 
    name: 'Verktyg aktiverat', 
    icon: Wrench, 
    color: 'bg-gul-500',
    descriptions: [
      'Bra jobbat! Du använde ett ADHD-verktyg',
      'Smart val att ta hjälp av verktyg!',
      'Du utnyttjar resurserna som finns!',
      'Perfekt - du använder det som fungerar!'
    ],
    encouragements: [
      'Du tar ansvar för din utveckling - så imponerande! 🛠️',
      'Verktyg är dina vänner - använd dem! 🔧💛',
      'Du visar klokhet genom att söka stöd! 🌟',
      'Varje verktyg du använder stärker dig! ⚙️💪'
    ]
  },
  cycle_tracking: { 
    name: 'Cykelspårning', 
    icon: Calendar, 
    color: 'bg-rosa-400',
    descriptions: [
      'Perfekt! Du spårade din hormoncykel',
      'Så bra att du lyssnar på din kropp!',
      'Vilken självkännedom du utvecklar!',
      'Smart att följa dina naturliga rytmer!'
    ],
    encouragements: [
      'Självkännedom är supermakt - fortsätt så! 🌸',
      'Du lär känna dig själv bättre varje dag! 🌺',
      'Din kropp är din allierade! 💃✨',
      'Varje notering ger värdefull insikt! 📝🌙'
    ]
  },
  primary_cta: {
    name: 'Tog initiativ',
    icon: Target,
    color: 'bg-blå-600',
    descriptions: [
      'Toppen! Du tog ett aktivt steg framåt',
      'Så bra att du agerade när möjligheten kom!',
      'Du visar mod genom att ta initiativ!',
      'Perfekt timing att handla nu!'
    ],
    encouragements: [
      'Varje klick är en handling mot dina mål! 💪',
      'Handlingskraft är din styrka! ⚡',
      'Du rör dig mot dina drömmar! 🎯✨',
      'Initiativ är första steget till framgång! 🚀'
    ]
  },
  pdf_download: {
    name: 'Planering hämtad',
    icon: Wrench,
    color: 'bg-gul-600',
    descriptions: [
      'Smart! Du hämtade en planeringsmall',
      'Så bra att du förbereder dig inför framtiden!',
      'Vilken framsynt handling!',
      'Du tar kontroll över din vardag!'
    ],
    encouragements: [
      'Förberedelse är nyckeln till framgång! 📋🌟',
      'Planering är din hemliga superkraft! 📅✨',
      'Du bygger struktur som stöttar dig! 🏗️💛',
      'Varje plan du gör stärker din framtid! 🗂️🌈'
    ]
  }
};

// Konvertera metrics-events till aktivitetstyper
function getActionTypeFromMetric(eventType: string): string {
  switch (eventType) {
    case 'primary_cta_clicked': return 'primary_cta';
    case 'pdf_downloaded': return 'pdf_download';
    case 'focus_session_completed': return 'focus_session';
    case 'quiz_completed': return 'quiz_completed';
    case 'tool_opened': return 'tool_used';
    case 'cycle_entry_saved': return 'cycle_tracking';
    default: return 'tool_used';
  }
}

export default function HistoryPage() {
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Load history from localStorage och backend API
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const allActivities: HistoryItem[] = [];

        // 1. Ladda chat-meddelanden från backend API
        try {
          const chatResponse = await fetch('/api/chat/history');
          if (chatResponse.ok) {
            const chatData = await chatResponse.json();
            const chatActivities = chatData.map((msg: any) => ({
              id: `chat_${msg.id}`,
              actionType: 'chat_message',
              actionData: { 
                messageLength: msg.content?.length || 0,
                isUser: msg.role === 'user'
              },
              createdAt: msg.timestamp || msg.created_at,
              duration: undefined
            }));
            allActivities.push(...chatActivities);
          }
        } catch (e) {
        }

        // 2. Ladda andra aktiviteter från localStorage metrics
        try {
          const metricsEvents = JSON.parse(localStorage.getItem('metrics-events') || '[]');
          const metricsActivities = metricsEvents
            .filter((event: any) => event.event && event.timestamp)
            .map((event: any) => ({
              id: `metric_${event.timestamp}`,
              actionType: getActionTypeFromMetric(event.event),
              actionData: event.properties || {},
              createdAt: new Date(event.timestamp).toISOString(),
              duration: event.properties?.duration || null
            }));
          allActivities.push(...metricsActivities);
        } catch (e) {
        }

        // 3. Om inga aktiviteter finns, visa exempel-aktiviteter för demo
        if (allActivities.length === 0) {
          const today = new Date();
          const sampleActivities: HistoryItem[] = [
            {
              id: 'demo_1',
              actionType: 'chat_message',
              actionData: { messageLength: 45, isUser: true },
              createdAt: new Date(today.getTime() - 2 * 60 * 60 * 1000).toISOString(), // 2 timmar sedan
              duration: undefined
            },
            {
              id: 'demo_2', 
              actionType: 'tool_used',
              actionData: { tool: 'Pomodoro Timer' },
              createdAt: new Date(today.getTime() - 4 * 60 * 60 * 1000).toISOString(), // 4 timmar sedan
              duration: 25
            },
            {
              id: 'demo_3',
              actionType: 'pdf_download',
              actionData: { template: 'Veckoplanering' },
              createdAt: new Date(today.getTime() - 24 * 60 * 60 * 1000).toISOString(), // 1 dag sedan
              duration: undefined
            }
          ];
          allActivities.push(...sampleActivities);
        }

        // 4. Sortera alla aktiviteter efter datum
        const sortedActivities = allActivities.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        setHistoryItems(sortedActivities);

      } catch (error) {
        setHistoryItems([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadHistory();
  }, []);

  const filteredItems = selectedFilter === 'all' 
    ? historyItems 
    : historyItems.filter(item => item.actionType === selectedFilter);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return 'Just nu';
    if (diffHours < 24) return `${diffHours}h sedan`;
    if (diffDays === 1) return 'Igår';
    if (diffDays < 7) return `${diffDays} dagar sedan`;
    
    return date.toLocaleDateString('sv-SE', { 
      day: 'numeric', 
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Slumpmässigt val baserat på aktivitetens ID för konsistent men varierad upplevelse
  const getVariationIndex = (itemId: string, arrayLength: number) => {
    const hash = itemId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    return Math.abs(hash) % arrayLength;
  };

  const getActionDescription = (item: HistoryItem) => {
    const actionType = ACTION_TYPES[item.actionType as keyof typeof ACTION_TYPES];
    if (!actionType) return 'Okänd aktivitet';

    const descriptions = actionType.descriptions;
    const index = getVariationIndex(item.id, descriptions.length);
    return descriptions[index];
  };

  const getEncouragementMessage = (item: HistoryItem) => {
    const actionType = ACTION_TYPES[item.actionType as keyof typeof ACTION_TYPES];
    if (!actionType) return 'Bra jobbat!';
    
    const encouragements = actionType.encouragements;
    const index = getVariationIndex(item.id, encouragements.length);
    return encouragements[index];
  };

  const getActionTypeStats = () => {
    const stats: Record<string, number> = {};
    historyItems.forEach(item => {
      stats[item.actionType] = (stats[item.actionType] || 0) + 1;
    });
    return stats;
  };

  const actionStats = getActionTypeStats();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blå-50 via-lila-50 to-rosa-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-blå-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-blå-600 font-medium">Laddar historik...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blå-50 via-lila-50 to-rosa-50">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 max-w-6xl">
        
        {/* Header - mobilanpassad */}
        <div className="flex items-center gap-2 sm:gap-4 mb-4 sm:mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="bg-white/80 border-blå-200 hover:bg-blå-50 px-2 sm:px-3"
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Tillbaka</span>
            </Button>
          </Link>
          <div>
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold bg-gradient-to-r from-blå-600 to-lila-600 bg-clip-text text-transparent">
              Din Framstegsresa 🌟
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Varje steg du tar är ett framsteg värt att fira!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          
          {/* Sidebar - Stats & Filters - mobilanpassad */}
          <div className="lg:col-span-1 space-y-4 sm:space-y-6">
            
            {/* Activity Stats - mobilanpassad */}
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-blå-200">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-base sm:text-lg text-gray-800">Dina Prestationer ✨</CardTitle>
                <p className="text-xs text-gray-600 mt-1">Se allt fantastiskt du har gjort!</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-center p-3 sm:p-4 bg-gradient-to-r from-blå-50 to-lila-50 rounded-lg border border-blå-200">
                  <div className="text-xl sm:text-2xl font-bold text-blå-600">{historyItems.length}</div>
                  <div className="text-xs sm:text-sm text-gray-600">Fantastiska insatser! 🎯</div>
                </div>
                
                {Object.entries(ACTION_TYPES).map(([key, actionType]) => {
                  const count = actionStats[key] || 0;
                  if (count === 0) return null;
                  
                  return (
                    <div key={key} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${actionType.color}`}></div>
                        <span className="text-xs sm:text-sm text-gray-700">{actionType.name}</span>
                      </div>
                      <span className="text-xs sm:text-sm font-medium text-gray-800">{count}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Filter - mobilanpassad */}
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-lila-200">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-base sm:text-lg text-gray-800">Filter</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant={selectedFilter === 'all' ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFilter('all')}
                  className="w-full justify-start text-xs sm:text-sm min-h-[40px] sm:min-h-[36px]"
                  data-testid="filter-all"
                >
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
                  <span className="truncate">Alla aktiviteter</span>
                </Button>
                
                {Object.entries(ACTION_TYPES).map(([key, actionType]) => {
                  const count = actionStats[key] || 0;
                  if (count === 0) return null;
                  
                  const IconComponent = actionType.icon;
                  return (
                    <Button
                      key={key}
                      variant={selectedFilter === key ? "secondary" : "outline"}
                      size="sm"
                      onClick={() => setSelectedFilter(key)}
                      className="w-full justify-start text-xs sm:text-sm min-h-[40px] sm:min-h-[36px]"
                      data-testid={`filter-${key}`}
                    >
                      <IconComponent className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
                      <span className="truncate">{actionType.name} ({count})</span>
                    </Button>
                  );
                })}
              </CardContent>
            </Card>

          </div>

          {/* Main Content - History Timeline - mobilanpassad */}
          <div className="lg:col-span-3">
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-rosa-200">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-base sm:text-lg text-gray-800">
                  Aktivitetstidslinje
                  <span className="text-xs sm:text-sm font-normal text-gray-600 ml-2">
                    ({filteredItems.length} aktiviteter)
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                
                {filteredItems.length === 0 ? (
                  <div className="text-center py-8 sm:py-12">
                    <Clock className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
                    <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2">
                      {selectedFilter === 'all' ? 'Ingen aktivitet än' : 'Inga aktiviteter för detta filter'}
                    </h3>
                    <p className="text-sm sm:text-base text-gray-600 mb-4 px-4">
                      {selectedFilter === 'all' 
                        ? 'Börja använda appen för att se din aktivitetshistorik här!'
                        : 'Välj "Alla aktiviteter" för att se fler aktiviteter.'
                      }
                    </p>
                    <Button
                      asChild
                      className="bg-gradient-to-r from-blå-500 to-lila-500 hover:from-blå-600 hover:to-lila-600 text-white min-h-[44px]"
                    >
                      <Link href="/dashboard">Tillbaka till dashboard</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    {filteredItems.map((item, index) => {
                      const actionType = ACTION_TYPES[item.actionType as keyof typeof ACTION_TYPES];
                      const IconComponent = actionType?.icon || Clock;
                      
                      return (
                        <div 
                          key={item.id}
                          className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                          data-testid={`history-item-${item.id}`}
                        >
                          
                          {/* Icon - mobilanpassad */}
                          <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full ${actionType?.color || 'bg-gray-500'} flex items-center justify-center text-white flex-shrink-0`}>
                            <IconComponent className="w-4 h-4 sm:w-5 sm:h-5" />
                          </div>

                          {/* Content - mobilanpassad */}
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-sm sm:text-base text-gray-800 mb-1">
                                  {actionType?.name || 'Okänd aktivitet'}
                                </h3>
                                <p className="text-xs sm:text-sm text-gray-700 mb-2 font-medium leading-relaxed">
                                  {getActionDescription(item)}
                                </p>
                                <p className="text-xs sm:text-sm text-rosa-600 dark:text-rosa-500 font-medium italic leading-relaxed">
                                  {getEncouragementMessage(item)}
                                </p>
                              </div>
                              <div className="text-xs text-gray-500 flex-shrink-0 sm:ml-4">
                                {formatDate(item.createdAt)}
                              </div>
                            </div>
                            
                            {/* Action Data Details (if any) */}
                            {item.actionData && Object.keys(item.actionData).length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1">
                                {item.actionType === 'quiz_completed' && (
                                  <Badge variant="outline" className="text-xs">
                                    {Math.round((item.actionData.score / item.actionData.totalQuestions) * 100)}% rätt
                                  </Badge>
                                )}
                                {item.actionType === 'focus_session' && item.actionData.type && (
                                  <Badge variant="outline" className="text-xs">
                                    {item.actionData.type === 'focus' ? 'Fokus' : 'Paus'}
                                  </Badge>
                                )}
                                {item.actionType === 'tool_used' && item.actionData.category && (
                                  <Badge variant="outline" className="text-xs">
                                    {item.actionData.category}
                                  </Badge>
                                )}
                              </div>
                            )}
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}

              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}