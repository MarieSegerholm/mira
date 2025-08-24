import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  CheckCircle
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
    color: "from-blue-500 to-purple-500"
  },
  routine: {
    icon: <Calendar className="w-8 h-8" />,
    title: "Stabila rutiner", 
    description: "Skapa och hålla dagliga rutiner",
    color: "from-green-500 to-teal-500"
  },
  productivity: {
    icon: <Trophy className="w-8 h-8" />,
    title: "Högre produktivitet",
    description: "Få mer gjort under dagen", 
    color: "from-yellow-500 to-orange-500"
  },
  emotional: {
    icon: <Heart className="w-8 h-8" />,
    title: "Känslomässig balans",
    description: "Hantera stress och känslor bättre",
    color: "from-pink-500 to-rose-500"
  }
};

export default function DashboardPage() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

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
  }, []);

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
          <CardContent className="p-8 text-center space-y-4">
            <h2 className="text-lg font-semibold">Välkommen till FokusNu!</h2>
            <p className="text-gray-600 dark:text-gray-400">Börja med att skapa ditt konto.</p>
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
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Welcome Header */}
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
          <CardContent className="p-8">
            <div className="flex items-center gap-6">
              <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${goalInfo.color} flex items-center justify-center text-white`}>
                {goalInfo.icon}
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-rosa-600 to-lila-600 bg-clip-text text-transparent mb-2">
                  Hej {userProfile.name}! 👋
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-lg">
                  Redo att jobba mot ditt mål: <span className="font-semibold text-gray-800 dark:text-gray-200">{goalInfo.title}</span>?
                </p>
              </div>
              <div className="hidden md:flex items-center gap-2 text-green-600 dark:text-green-400">
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm font-medium">Onboarding klar!</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Start Coaching Session */}
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300 cursor-pointer group">
            <Link href="/chat">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-rosa-500 to-lila-500 rounded-xl flex items-center justify-center text-white">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg">AI-Coach</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600 dark:text-gray-400">
                  Chatta med din personliga ADHD-coach som förstår dina utmaningar.
                </p>
                <div className="flex items-center text-rosa-600 dark:text-rosa-400 group-hover:gap-3 transition-all">
                  <span className="text-sm font-medium">Starta session</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Focus Sessions */}
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300 cursor-pointer group">
            <Link href="/focus">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blå-500 to-lila-500 rounded-xl flex items-center justify-center text-white">
                    <Target className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg">Fokussession</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600 dark:text-gray-400">
                  Strukturerade arbetspass med pauser anpassade för ADHD.
                </p>
                <div className="flex items-center text-blå-600 dark:text-blå-400 group-hover:gap-3 transition-all">
                  <span className="text-sm font-medium">Börja fokusera</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Cycle Tracking */}
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300 cursor-pointer group">
            <Link href="/cycle">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-gul-500 to-rosa-500 rounded-xl flex items-center justify-center text-white">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg">Cykelspegling</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600 dark:text-gray-400">
                  Spåra din menscykel och hur den påverkar ADHD-symtomen.
                </p>
                <div className="flex items-center text-gul-600 dark:text-gul-400 group-hover:gap-3 transition-all">
                  <span className="text-sm font-medium">Visa kalender</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Link>
          </Card>

        </div>

        {/* Today's Insights */}
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-gul-400 to-orange-400 rounded-lg flex items-center justify-center text-white">
                <Sparkles className="w-5 h-5" />
              </div>
              <CardTitle className="text-xl">Dagens fokus</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gradient-to-r from-rosa-50 to-lila-50 dark:from-rosa-900/20 dark:to-lila-900/20 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-gradient-to-r from-rosa-500 to-lila-500 rounded-lg flex items-center justify-center text-white flex-shrink-0 mt-1">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">
                    Personlig rekommendation för {userProfile.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-3">
                    Baserat på ditt mål "{goalInfo.title}" och ADHD-typ "{userProfile.adhdType}", 
                    här är dagens fokusområden:
                  </p>
                  <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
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
                      Chatta med AI-coachen om dagens utmaningar
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Emergency Support */}
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-red-400 to-pink-400 rounded-xl flex items-center justify-center text-white">
                  <Heart className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-200">Akut stöd</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Andningsövningar och grounding-tekniker
                  </p>
                </div>
              </div>
              <Link href="/emergency">
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20">
                  Öppna akutkit
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}