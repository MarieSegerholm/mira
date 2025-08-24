import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { loadTheme, saveTheme, applyTheme, type Theme } from '@/lib/themeManager';
import { 
  Brain, 
  Calendar, 
  Trophy, 
  Heart, 
  MessageCircle, 
  Target,
  Clock,
  Sparkles,
  ArrowRight,
  CheckCircle,
  LogOut
} from 'lucide-react';

interface UserProfile {
  name: string;
  primaryGoal: string;
  adhdType: string;
}

const GOAL_INFO = {
  focus: {
    icon: <Brain className="w-8 h-8" />,
    title: "Bättre fokus",
    description: "Förbättra din koncentrationsförmåga",
    color: "from-blå-500 to-lila-500"
  },
  routine: {
    icon: <Calendar className="w-8 h-8" />,
    title: "Stabila rutiner", 
    description: "Skapa och hålla dagliga rutiner",
    color: "from-rosa-500 to-lila-500"
  },
  productivity: {
    icon: <Trophy className="w-8 h-8" />,
    title: "Högre produktivitet",
    description: "Få mer gjort under dagen", 
    color: "from-gul-500 to-rosa-500"
  },
  emotional: {
    icon: <Heart className="w-8 h-8" />,
    title: "Känslomässig balans",
    description: "Hantera stress och känslor bättre",
    color: "from-rosa-500 to-lila-500"
  }
};

export default function DashboardPage() {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [theme, setTheme] = useState<Theme>('normal');
  
  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Utloggad",
        description: "Du har loggats ut. Välkommen tillbaka!",
        variant: "default"
      });
    } catch (error) {
      console.error('Sign out error:', error);
      toast({
        title: "Fel vid utloggning",
        description: "Något gick fel. Försök igen.",
        variant: "destructive"
      });
    }
  };
  
  const handleThemeToggle = () => {
    const newTheme = theme === 'normal' ? 'calm' : 'normal';
    setTheme(newTheme);
    saveTheme(newTheme);
    applyTheme(newTheme);
  };

  useEffect(() => {
    // Get user profile from localStorage
    const profileData = localStorage.getItem('user_profile');
    if (profileData) {
      try {
        setUserProfile(JSON.parse(profileData));
      } catch (error) {
        console.error('Error parsing user profile:', error);
      }
    }
    
    // Load and apply theme
    const savedTheme = loadTheme();
    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm shadow-xl border border-rosa-200">
          <CardContent className="p-8 text-center space-y-4">
            <h2 className="text-lg font-semibold">Välkommen till FokusNu!</h2>
            <p className="text-gray-600">Börja med att skapa ditt konto.</p>
            <Link href="/signup">
              <Button className="w-full bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white">
                Kom igång
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const goalInfo = GOAL_INFO[userProfile.primaryGoal as keyof typeof GOAL_INFO] || GOAL_INFO.focus;

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50">
      {/* Header with logout */}
      <header className="bg-white/95 backdrop-blur-sm shadow-sm border-b border-rosa-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="flex items-center gap-2">
              {/* Fjäril-logotyp SVG */}
              <svg className="w-8 h-8" viewBox="0 0 100 100" fill="none">
                <path d="M20 30C15 25 15 35 20 40C25 45 30 40 30 35C30 30 25 25 20 30Z" fill="#4DD0E1" />
                <path d="M30 35C30 30 35 25 40 30C45 35 45 45 40 50C35 55 30 50 30 45C30 40 30 35 30 35Z" fill="#4DD0E1" />
                <path d="M70 30C75 25 75 35 70 40C65 45 60 40 60 35C60 30 65 25 70 30Z" fill="#4DD0E1" />
                <path d="M60 35C60 30 55 25 50 30C45 35 45 45 50 50C55 55 60 50 60 45C60 40 60 35 60 35Z" fill="#4DD0E1" />
                <rect x="48" y="30" width="4" height="40" fill="#4DD0E1" />
              </svg>
              <span className="text-xl font-bold bg-gradient-to-r from-[#4DD0E1] to-[#FF6B9D] bg-clip-text text-transparent">
                FokusNu
              </span>
            </div>
          </Link>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-700">
                Välkommen, {userProfile.name}!
              </p>
              <p className="text-xs text-gray-500">
                {user?.email}
              </p>
            </div>
            
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={handleThemeToggle}
              className="text-sm px-4 py-2 rounded-lg bg-white/80 hover:bg-white/95 transition-colors focus:outline-none focus:ring-2 focus:ring-lila-500 border-2 border-rosa-400 font-semibold shadow-lg text-gray-800"
              aria-label={theme === 'calm' ? 'Växla till normalt läge' : 'Växla till lugnt läge'}
              style={{ 
                minWidth: '130px',
                backdropFilter: 'blur(10px)'
              }}
            >
              {theme === 'calm' ? '🌙 Normalt läge' : '🌅 Lugnt läge'}
            </button>
            
            <Button
              onClick={handleSignOut}
              variant="outline"
              size="sm"
              className="border-rosa-200 text-rosa-600 hover:bg-rosa-50 hover:border-rosa-300 gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logga ut</span>
            </Button>
          </div>
        </div>
      </header>
      
      <div className="p-4">
        {/* Subtle decorative elements */}
        <div className="absolute top-10 right-10 w-6 h-6 bg-rosa-200 rounded-full opacity-30"></div>
        <div className="absolute top-32 left-16 w-4 h-4 bg-lila-200 rounded-full opacity-25"></div>
        <div className="absolute bottom-32 right-32 w-5 h-5 bg-blå-200 rounded-full opacity-20"></div>
        
        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
        
        {/* Welcome Header */}
        <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-rosa-200">
          <CardContent className="p-8">
            <div className="flex items-center gap-6">
              <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${goalInfo.color} flex items-center justify-center text-white shadow-lg`}>
                {goalInfo.icon}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-rosa-600 to-lila-600 bg-clip-text text-transparent mb-2">
                  Hej {userProfile.name}! 👋
                </h1>
                <p className="text-gray-600 text-lg">
                  Redo att jobba mot ditt mål: <span className="font-semibold text-gray-800">{goalInfo.title}</span>?
                </p>
              </div>
              <div className="hidden md:flex items-center gap-2 text-green-600 bg-green-50 px-3 py-2 rounded-full border border-green-200">
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm font-medium">Onboarding klar!</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Start Coaching Session */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-rosa-200 hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <Link href="/chat">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-rosa-500 to-lila-500 rounded-xl flex items-center justify-center text-white shadow-md">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg text-gray-800">Personlig Coach</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Prata med din personliga ADHD-coach som förstår dina utmaningar.
                </p>
                <div className="flex items-center gap-2 text-rosa-600">
                  <span className="text-sm font-medium">Starta session</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Focus Sessions */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-blå-200 hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <Link href="/focus">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blå-500 to-lila-500 rounded-xl flex items-center justify-center text-white shadow-md">
                    <Target className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg text-gray-800">Fokussession</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Strukturerade arbetspass med pauser anpassade för ADHD.
                </p>
                <div className="flex items-center gap-2 text-blå-600">
                  <span className="text-sm font-medium">Börja fokusera</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Cycle Tracking */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-gul-200 hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <Link href="/cycle">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-gul-500 to-rosa-500 rounded-xl flex items-center justify-center text-white shadow-md">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg text-gray-800">Cykelspegling</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Spåra din menscykel och hur den påverkar ADHD-symtomen.
                </p>
                <div className="flex items-center gap-2 text-gul-600">
                  <span className="text-sm font-medium">Visa kalender</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* ADHD Quiz */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-rosa-200 hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <Link href="/quiz">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-rosa-500 to-gul-500 rounded-xl flex items-center justify-center text-white shadow-md">
                    <Brain className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg text-gray-800">ADHD Quiz</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Lär dig mer om din ADHD-typ och få personliga rekommendationer.
                </p>
                <div className="flex items-center gap-2 text-rosa-600">
                  <span className="text-sm font-medium">Börja quiz</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* ADHD Tools */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-lila-200 hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <Link href="/tools">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-lila-500 to-blå-500 rounded-xl flex items-center justify-center text-white shadow-md">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg text-gray-800">ADHD Verktyg</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Upptäck praktiska verktyg och tekniker för att hantera ADHD.
                </p>
                <div className="flex items-center gap-2 text-lila-600">
                  <span className="text-sm font-medium">Utforska verktyg</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Emergency Support */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-red-200 hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <Link href="/emergency">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-rosa-500 rounded-xl flex items-center justify-center text-white shadow-md">
                    <Heart className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg text-gray-800">Akutkit</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Andnings- och jordningstekniker för stressiga stunder.
                </p>
                <div className="flex items-center gap-2 text-red-600">
                  <span className="text-sm font-medium">Använd nu</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

        </div>

        {/* Today's Insights */}
        <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-lila-200">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-gul-400 to-rosa-400 rounded-lg flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <CardTitle className="text-xl text-gray-800">Dagens fokus</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gradient-to-r from-rosa-50 to-lila-50 rounded-xl p-6 border border-rosa-200">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-gradient-to-r from-rosa-500 to-lila-500 rounded-lg flex items-center justify-center text-white flex-shrink-0 mt-1 shadow-md">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Personlig rekommendation för {userProfile.name}
                  </h3>
                  <p className="text-gray-600 mb-3">
                    Baserat på ditt mål "{goalInfo.title}" och ADHD-typ "{userProfile.adhdType}", 
                    här är dagens fokusområden:
                  </p>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      Börja dagen med en 15-minuters morgonrutin
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      Använd 25-minuters fokusblock med 5 min pauser
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      Prata med din coach om dagens utmaningar
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>


        </div>
      </div>
    </div>
  );
}