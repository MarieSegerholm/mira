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
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 p-4">
      {/* Beautiful floating decoration */}
      <div className="absolute top-10 right-10 w-6 h-6 bg-rosa-200 rounded-full animate-bounce opacity-60"></div>
      <div className="absolute top-32 left-16 w-4 h-4 bg-lila-200 rounded-full animate-pulse opacity-50"></div>
      <div className="absolute bottom-32 right-32 w-5 h-5 bg-blå-200 rounded-full animate-bounce opacity-40" style={{animationDelay: '1s'}}></div>
      
      <div className="max-w-4xl mx-auto space-y-6 relative z-10">
        
        {/* Welcome Header */}
        <Card className="bg-white/95 backdrop-blur-sm shadow-xl border border-rosa-200 hover:shadow-2xl transition-all duration-300">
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
              <div className="hidden md:flex items-center gap-2 text-green-600 bg-green-50 px-3 py-2 rounded-full">
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm font-medium">Onboarding klar!</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Start Coaching Session */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-rosa-200 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group">
            <Link href="/chat">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-rosa-500 to-lila-500 rounded-xl flex items-center justify-center text-white shadow-md">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg text-gray-800">AI-Coach</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-gray-600">
                  Chatta med din personliga ADHD-coach som förstår dina utmaningar.
                </p>
                <div className="flex items-center text-rosa-600 group-hover:gap-3 transition-all">
                  <span className="text-sm font-medium">Starta session</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Focus Sessions */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-blå-200 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group">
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
                <div className="flex items-center text-blå-600 group-hover:gap-3 transition-all">
                  <span className="text-sm font-medium">Börja fokusera</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Link>
          </Card>

          {/* Cycle Tracking */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-gul-200 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 cursor-pointer group">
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
                <div className="flex items-center text-gul-600 group-hover:gap-3 transition-all">
                  <span className="text-sm font-medium">Visa kalender</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
                      Chatta med AI-coachen om dagens utmaningar
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Emergency Support */}
        <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-red-200 hover:shadow-xl transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-red-400 to-rosa-400 rounded-xl flex items-center justify-center text-white shadow-md">
                  <Heart className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Akut stöd</h3>
                  <p className="text-sm text-gray-600">
                    Andningsövningar och grounding-tekniker
                  </p>
                </div>
              </div>
              <Link href="/emergency">
                <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:scale-105 transition-all duration-200">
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