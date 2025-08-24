import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { loadTheme, saveTheme, applyTheme, type Theme } from '@/lib/themeManager';
import fokusNuLogo from '@/assets/fokusnu-logo.png';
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
            <img 
              src={fokusNuLogo} 
              alt="FokusNu logotyp" 
              className="h-8 w-auto"
            />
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
              className="theme-toggle-button text-sm px-4 py-2 rounded-lg bg-white/80 hover:bg-white/95 transition-colors focus:outline-none focus:ring-2 focus:ring-lila-500 border-2 border-rosa-400 font-semibold shadow-lg text-gray-800"
              aria-label={theme === 'calm' ? 'Växla till normalt läge' : 'Växla till lugnt läge'}
              style={{ 
                minWidth: '170px',
                backdropFilter: 'blur(10px)'
              }}
            >
{theme === 'calm' ? '⚪ Byt till Normal-läge' : '🌈 Byt till Calm-läge'}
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
        
        <div className="max-w-4xl mx-auto space-y-8 relative z-10">
        
        {/* Section 1: Greeting + Dagens fokus */}
        <div className="dashboard-section space-y-6">
          {/* Welcome Header */}
          <Card className="accent-card bg-white/95 backdrop-blur-sm shadow-lg">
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

          {/* Today's Focus */}
          <Card className="accent-card bg-white/95 backdrop-blur-sm shadow-lg">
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
                    <h3 className="font-semibold text-gray-800 mb-2">Morgonrutiner för bättre fokus</h3>
                    <p className="text-gray-600 text-sm">Börja dagen med 5 minuters mindfulness eller lätt stretching för att förbereda hjärnan för fokuserade uppgifter.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Section 2: Primära funktioner */}
        <div className="dashboard-section">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Huvudfunktioner</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Start Coaching Session */}
          <Card className="accent-card accent-coach hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <div className="accent-border"></div>
            <Link href="/chat">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 icon-bg rounded-xl flex items-center justify-center text-white shadow-md">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg card-title">Personlig Coach</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Prata med din personliga ADHD-coach som förstår dina utmaningar.
                </p>
                <div className="flex items-center gap-2 accent-text">
                  <span className="text-sm font-medium">Starta session</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Focus Sessions */}
          <Card className="accent-card accent-focus hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <div className="accent-border"></div>
            <Link href="/focus">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 icon-bg rounded-xl flex items-center justify-center text-white shadow-md">
                    <Target className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg card-title">Fokussession</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Strukturerade arbetspass med pauser anpassade för ADHD.
                </p>
                <div className="flex items-center gap-2 accent-text">
                  <span className="text-sm font-medium">Börja fokusera</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Cycle Tracking */}
          <Card className="accent-card accent-cycle hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <div className="accent-border"></div>
            <Link href="/cycle">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 icon-bg rounded-xl flex items-center justify-center text-white shadow-md">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg card-title">Cykelspegling</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Spåra din menscykel och hur den påverkar ADHD-symtomen.
                </p>
                <div className="flex items-center gap-2 accent-text">
                  <span className="text-sm font-medium">Visa kalender</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

          </div>
        </div>

        {/* Section 3: Sekundära funktioner */}
        <div className="dashboard-section">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Verktyg & Resurser</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* ADHD Quiz */}
          <Card className="accent-card accent-quiz light-accent-quiz hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <div className="accent-border"></div>
            <Link href="/quiz">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 icon-bg rounded-xl flex items-center justify-center text-white shadow-md">
                    <Brain className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg card-title">ADHD Quiz</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Lär dig mer om din ADHD-typ och få personliga rekommendationer.
                </p>
                <div className="flex items-center gap-2 accent-text">
                  <span className="text-sm font-medium">Börja quiz</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* ADHD Tools */}
          <Card className="accent-card accent-tools light-accent-tools hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <div className="accent-border"></div>
            <Link href="/tools">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 icon-bg rounded-xl flex items-center justify-center text-white shadow-md">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg card-title">ADHD Verktyg</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Upptäck praktiska verktyg och tekniker för att hantera ADHD.
                </p>
                <div className="flex items-center gap-2 accent-text">
                  <span className="text-sm font-medium">Utforska verktyg</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Emergency Support */}
          <Card className="accent-card accent-emergency light-accent-emergency hover:shadow-xl transition-shadow duration-200 cursor-pointer group">
            <div className="accent-border"></div>
            <Link href="/emergency">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 icon-bg rounded-xl flex items-center justify-center text-white shadow-md">
                    <Heart className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg card-title">Akutkit</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Andnings- och jordningstekniker för stressiga stunder.
                </p>
                <div className="flex items-center gap-2 accent-text">
                  <span className="text-sm font-medium">Använd nu</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Link>
          </Card>

          </div>
        </div>

        </div>
      </div>
    </div>
  );
}