import { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card as ShadcnCard, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card } from '@/components/Card';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { loadTheme, saveTheme, applyTheme, type Theme } from '@/lib/themeManager';
import fokusNuLogo from '@/assets/fokusnu-logo.png';
// Optimerad import - ladda endast ikoner som används direkt
import { 
  Brain, 
  Calendar, 
  Trophy, 
  Heart, 
  MessageCircle, 
  Clock,
  Sparkles,
  CheckCircle,
  LogOut,
  Settings,
  Edit,
  Target,
  Users,
  Gamepad2,
  TrendingUp,
  BarChart3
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

// Dagliga fokus-tips som roterar automatiskt
const DAILY_FOCUS_TIPS = [
  {
    title: "Morgonrutiner för bättre fokus",
    description: "Börja dagen med 5 minuters mindfulness eller lätt stretching för att förbereda hjärnan för fokuserade uppgifter.",
    icon: <Clock className="w-4 h-4" />
  },
  {
    title: "Dopamin-boost för motivation",
    description: "Starta med en enkel uppgift du VET att du kan klara - det ger dopamin som hjälper dig fortsätta med svårare saker.",
    icon: <Sparkles className="w-4 h-4" />
  },
  {
    title: "Energisnåla fokusmetoder",
    description: "När du känner dig utmattad - prova 10 minuters focused breathing eller lägg pussel istället för att tvinga produktivitet.",
    icon: <Heart className="w-4 h-4" />
  },
  {
    title: "Hormonbalans och ADHD",
    description: "Menscykeln påverkar din koncentration. Vecka 1-2: kreativa projekt. Vecka 3-4: administrativa uppgifter och vila.",
    icon: <Calendar className="w-4 h-4" />
  },
  {
    title: "Perfektionism-pauser",
    description: "'Bra nog' är ofta bättre än perfekt för ADHD-hjärnan. Sätt timer på 25 minuter och SLUTA sen, även om det inte är klart.",
    icon: <Target className="w-4 h-4" />
  },
  {
    title: "Miljöoptimering för fokus",
    description: "Din omgivning påverkar allt. Rensa skrivbordet, tänd en lampa, sätt på lugnande musik eller total tystnad - vad funkar för DIG?",
    icon: <Brain className="w-4 h-4" />
  },
  {
    title: "Emotional regulation-trick",
    description: "Känner du dig överväldigad? Prova 5-4-3-2-1 tekniken: 5 saker du ser, 4 du hör, 3 du känner, 2 du luktar, 1 du smakar.",
    icon: <Users className="w-4 h-4" />
  },
  {
    title: "Hyperfokus-hantering",
    description: "Fastnar du i detaljer? Sätt en timer varje 45 minuter för att zooma ut och fråga: 'Är detta VIKTIGAST just nu?'",
    icon: <Target className="w-4 h-4" />
  },
  {
    title: "Social energi och gränser",
    description: "ADHD-hjärnan blir snabbt utmattad av social stimuli. Planera in återhämtningstid efter möten och sociala aktiviteter.",
    icon: <Heart className="w-4 h-4" />
  },
  {
    title: "Kreativ produktivitet",
    description: "När 'vanliga' metoder inte fungerar - prova att jobba stående, använda färgade pennor eller sätt dig på golvet. ADHD-hjärnan älskar variation!",
    icon: <Sparkles className="w-4 h-4" />
  }
];

// Funktion för att få dagens fokus baserat på datum
function getDailyFocus() {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const tipIndex = dayOfYear % DAILY_FOCUS_TIPS.length;
  return DAILY_FOCUS_TIPS[tipIndex];
}

const DashboardPage = memo(function DashboardPage() {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [theme, setTheme] = useState<Theme>('normal');
  const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);
  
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
    
    // Theme handled by class-based token system
    localStorage.setItem('MIRA_CALM_MODE', newTheme === 'calm' ? '1' : '0');
  };

  const handleGoalChange = (newGoal: string) => {
    if (userProfile) {
      const updatedProfile = { ...userProfile, primaryGoal: newGoal };
      setUserProfile(updatedProfile);
      localStorage.setItem('user_profile', JSON.stringify(updatedProfile));
      setIsGoalDialogOpen(false);
      toast({
        title: "Mål uppdaterat!",
        description: `Ditt nya mål är: ${GOAL_INFO[newGoal as keyof typeof GOAL_INFO]?.title || newGoal}`,
        variant: "default"
      });
    }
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
    } else if (user) {
      // Create default profile for authenticated users without profile
      const defaultProfile: UserProfile = {
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'Användare',
        primaryGoal: 'focus',
        adhdType: 'combined'
      };
      setUserProfile(defaultProfile);
      localStorage.setItem('user_profile', JSON.stringify(defaultProfile));
    }
    
    // Load and apply theme
    const savedTheme = loadTheme();
    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, [user]);

  if (!userProfile) {
    return (
      <div className="min-h-screen mira-surface-gradient mira-text flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[var(--card)] backdrop-blur-sm shadow-xl border border-rosa-200 rounded-xl p-8">
          <div className="text-center space-y-4">
            <h2 className="text-lg font-semibold">Välkommen till FokusNu!</h2>
            <p className="text-gray-600">Börja med att skapa ditt konto.</p>
            <Button 
              className="w-full btn-primary text-white"
              onClick={() => window.location.href = '/signup'}
              data-testid="button-create-account"
            >
              Kom igång
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const goalInfo = useMemo(() => 
    GOAL_INFO[userProfile.primaryGoal as keyof typeof GOAL_INFO] || GOAL_INFO.focus,
    [userProfile.primaryGoal]
  );
  const dailyFocus = getDailyFocus();

  return (
    <div className="min-h-screen mira-surface-gradient mira-text">
      {/* Header with logout */}
      <header className="bg-[var(--card)] backdrop-blur-sm shadow-sm border-b border-rosa-200 new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-20">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between new-theme-enabled:px-[var(--spacing)] new-theme-enabled:py-[calc(var(--spacing)/2)]">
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
              className="theme-toggle-button text-sm px-4 py-2 rounded-lg bg-[var(--card)] hover:bg-[var(--bg)] transition-colors focus:outline-none focus:ring-2 focus:ring-lila-500 border-2 border-rosa-400 font-semibold shadow-lg text-[var(--text)] new-theme-enabled:min-h-[var(--touch-target)] new-theme-enabled:px-[calc(var(--spacing)/2)] new-theme-enabled:text-[var(--text-sm)] new-theme-enabled:bg-[var(--color-accent)] new-theme-enabled:text-white new-theme-enabled:border-[var(--color-accent)] new-theme-enabled:hover:bg-[var(--color-accent-2)] new-theme-enabled:rounded-[calc(var(--radius)/2)]"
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
          <ShadcnCard className="accent-card bg-[var(--card)] backdrop-blur-sm shadow-lg new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:shadow-[var(--shadow-card)] new-theme-enabled:border new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-20">
            <CardContent className="p-8 new-theme-enabled:p-[var(--spacing)]">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-full from-blå-500 to-lila-500 flex items-center justify-center shadow-lg text-[#ffffff] bg-[#f1d1ee]">
                  {goalInfo.icon}
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-bold hero-gradient bg-clip-text text-transparent mb-2">
                    Hej {userProfile.name}! 👋
                  </h1>
                  <div className="flex items-center gap-3">
                    <p className="text-gray-600 text-lg new-theme-enabled:text-[var(--text-lg)] new-theme-enabled:text-[var(--color-muted)]">
                      Redo att jobba mot ditt mål: <span className="font-semibold text-gray-800">{goalInfo.title}</span>?
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsGoalDialogOpen(true)}
                      className="text-xs border-rosa-200 text-rosa-600 hover:bg-rosa-50 hover:border-rosa-300 gap-1"
                      data-testid="button-change-goal"
                    >
                      <Edit className="w-3 h-3" />
                      Byt mål
                    </Button>
                  </div>
                </div>
                <div className="hidden md:flex items-center gap-2 text-green-600 bg-green-50 px-3 py-2 rounded-full border border-green-200">
                  <CheckCircle className="w-5 h-5" />
                  <span className="text-sm font-medium">Onboarding klar!</span>
                </div>
              </div>
            </CardContent>
          </ShadcnCard>

          {/* Today's Focus */}
          <ShadcnCard className="accent-card bg-[var(--card)] backdrop-blur-sm shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-fokus-yellow rounded-lg flex items-center justify-center text-white shadow-md">
                  <Sparkles className="w-5 h-5" />
                </div>
                <CardTitle className="text-xl text-gray-800">Dagens fokus</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-[var(--card)] rounded-xl p-6 border border-rosa-200">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 btn-primary rounded-lg flex items-center justify-center text-white flex-shrink-0 mt-1 shadow-md">
                    {dailyFocus.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">{dailyFocus.title}</h3>
                    <p className="text-gray-600 text-sm">{dailyFocus.description}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </ShadcnCard>
        </div>

        {/* MEGA Hero Chat Button - direkt efter välkomst */}
        <div className="mb-8">
          <ShadcnCard className="hero-gradient text-white shadow-2xl border-0 transform hover:scale-105 transition-all duration-300">
            <CardContent className="py-12 px-8 text-center">
              <div className="flex flex-col items-center gap-6">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <MessageCircle className="w-12 h-12" />
                </div>
                <div>
                  <h2 className="text-4xl font-black mb-3 tracking-wide">💬 CHATTA MED MIRA 💬</h2>
                  <p className="text-white/95 mb-6 text-xl font-medium">Din personliga ADHD-coach väntar på dig!</p>
                </div>
                <Link href="/chat">
                  <Button 
                    size="lg" 
                    className="bg-[var(--card)] text-rosa-600 hover:bg-[var(--bg)] font-black px-12 py-6 text-2xl shadow-2xl rounded-2xl border-4 border-[var(--card)] transform hover:scale-110 transition-all duration-300"
                    data-testid="button-chat-mega"
                  >
                    <MessageCircle className="w-8 h-8 mr-3" />
                    STARTA CHATT NU!
                  </Button>
                </Link>
              </div>
            </CardContent>
          </ShadcnCard>
        </div>

        {/* Fokus & Cykelspegling - direkt tillgängligt */}
        <div className="dashboard-section mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Focus Sessions */}
            <Card 
              title="Fokussession"
              description="Strukturerade arbetspass med pauser anpassade för ADHD."
              icon={<Target className="w-6 h-6" />}
              accentColor="#8B5CF6"
              ctaLabel="Börja fokusera"
              ctaLink="/focus"
            />

            {/* Cycle Tracking */}
            <Card 
              title="Cykelspegling"
              description="Spåra din menscykel och hur den påverkar ADHD-symtomen."
              icon={<Calendar className="w-6 h-6" />}
              accentColor="#06B6D4"
              ctaLabel="Visa kalender"
              ctaLink="/cycle"
            />
          </div>
        </div>

        {/* Verktyg & Resurser - alla digitala verktyg samlade */}
        <div className="dashboard-section">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Verktyg & Resurser</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* ADHD Quiz */}
          <Card 
            title="ADHD Quiz"
            description="Lär dig mer om din ADHD-typ och få personliga rekommendationer."
            icon={<Brain className="w-6 h-6" />}
            accentColor="#F59E0B"
            ctaLabel="Börja quiz"
            ctaLink="/quiz"
          />

          {/* ADHD Tools */}
          <Card 
            title="ADHD Verktyg"
            description="Upptäck praktiska verktyg och tekniker för att hantera ADHD."
            icon={<Trophy className="w-6 h-6" />}
            accentColor="#10B981"
            ctaLabel="Utforska verktyg"
            ctaLink="/tools"
          />

          {/* Emergency Support */}
          <Card 
            title="Akutkit"
            description="Andnings- och jordningstekniker för stressiga stunder."
            icon={<Heart className="w-6 h-6" />}
            accentColor="#EF4444"
            ctaLabel="Använd nu"
            ctaLink="/emergency"
          />

          {/* Interaktiva verktyg - flyttad hit från Community */}
          <Card 
            title="Interaktiva verktyg"
            description="Praktiska verktyg för vardagen - rutiner, ekonomi, planering."
            icon={<Gamepad2 className="w-6 h-6" />}
            accentColor="#059669"
            ctaLabel="Utforska verktyg"
            ctaLink="/interaktiva-verktyg"
          />

          </div>
        </div>

        {/* Community & Utveckling */}
        <div className="dashboard-section">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Community & Utveckling</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Community/Systerhood */}
          <Card 
            title="Systerhood"
            description="Träffa andra med ADHD. Dela tips, stötta varandra och känn gemenskap."
            icon={<Users className="w-6 h-6" />}
            accentColor="#EC4899"
            ctaLabel="Gå till community"
            ctaLink="/community"
          />

          {/* Min resa/Progress */}
          <Card 
            title="Min resa"
            description="Se din utveckling över tid. Följ framsteg och milstolpar."
            icon={<TrendingUp className="w-6 h-6" />}
            accentColor="#8B5CF6"
            ctaLabel="Visa framsteg"
            ctaLink="/history"
          />

          </div>
        </div>

        {/* Inställningar */}
        <div className="dashboard-section">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Inställningar</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Settings */}
          <Card 
            title="Inställningar"
            description="Anpassa appen efter dina behov. Notifikationer, tema och mer."
            icon={<Settings className="w-6 h-6" />}
            accentColor="#6B7280"
            ctaLabel="Öppna inställningar"
            ctaLink="/settings"
          />

          {/* Metrics/Stats */}
          <Card 
            title="Mina statistik"
            description="Se dina aktivitetsdata och användningsmönster över tid."
            icon={<BarChart3 className="w-6 h-6" />}
            accentColor="#DC2626"
            ctaLabel="Visa data"
            ctaLink="/dev/metrics"
          />

          </div>
        </div>

        </div>
      </div>
      {/* Floating Chat Button - Always visible */}
      <div className="fixed bottom-6 right-6 z-50">
        <Link href="/chat">
          <Button 
            size="lg"
            className="bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white font-bold px-6 py-4 rounded-full shadow-2xl border-4 border-white transform hover:scale-110 transition-all duration-300"
            data-testid="button-chat-floating"
          >
            <MessageCircle className="w-6 h-6 mr-2" />
            CHATTA
          </Button>
        </Link>
      </div>
    </div>
  );
});

export default DashboardPage;