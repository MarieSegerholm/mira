import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Brain, Calendar, Trophy, Heart } from 'lucide-react';

interface UserProfile {
  name: string;
  primaryGoal: string;
  adhdType: string;
}

const GOAL_INFO = {
  focus: {
    icon: <Brain className="w-8 h-8" />,
    title: "Bättre fokus",
    description: "Förbättra din koncentrationsförmåga"
  },
  routine: {
    icon: <Calendar className="w-8 h-8" />,
    title: "Stabila rutiner", 
    description: "Skapa och hålla dagliga rutiner"
  },
  productivity: {
    icon: <Trophy className="w-8 h-8" />,
    title: "Högre produktivitet",
    description: "Få mer gjort under dagen"
  },
  emotional: {
    icon: <Heart className="w-8 h-8" />,
    title: "Känslomässig balans",
    description: "Hantera stress och känslor bättre"
  }
};

export default function SimpleDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const profileData = localStorage.getItem('user_profile');
    if (profileData) {
      try {
        setUserProfile(JSON.parse(profileData));
      } catch (error) {
        console.error('Error parsing user profile:', error);
      }
    } else if (user) {
      const defaultProfile: UserProfile = {
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'Användare',
        primaryGoal: 'focus',
        adhdType: 'combined'
      };
      setUserProfile(defaultProfile);
      localStorage.setItem('user_profile', JSON.stringify(defaultProfile));
    }
  }, [user]);

  const changeGoal = () => {
    const goalOptions = [
      'focus - Bättre fokus',
      'routine - Stabila rutiner', 
      'productivity - Högre produktivitet',
      'emotional - Känslomässig balans'
    ];
    
    const choice = prompt(
      `Välj ditt nya mål:\n\n${goalOptions.map((opt, i) => `${i + 1}. ${opt}`).join('\n')}\n\nSkriv: focus, routine, productivity, eller emotional`
    );
    
    if (choice && ['focus', 'routine', 'productivity', 'emotional'].includes(choice) && userProfile) {
      const updatedProfile = { ...userProfile, primaryGoal: choice };
      setUserProfile(updatedProfile);
      localStorage.setItem('user_profile', JSON.stringify(updatedProfile));
      toast({
        title: "Mål uppdaterat!",
        description: `Ditt nya mål är: ${GOAL_INFO[choice as keyof typeof GOAL_INFO]?.title}`,
        variant: "default"
      });
    }
  };

  if (!userProfile) {
    return <div className="p-8 text-center">Laddar...</div>;
  }

  const goalInfo = GOAL_INFO[userProfile.primaryGoal as keyof typeof GOAL_INFO] || GOAL_INFO.focus;

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Hej {userProfile.name}! 👋</h1>
          
          <div className="bg-white rounded-2xl p-8 shadow-lg mb-6">
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-rosa-500 to-lila-500 flex items-center justify-center text-white">
                {goalInfo.icon}
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-gray-800">Ditt mål: {goalInfo.title}</h2>
                <p className="text-gray-600">{goalInfo.description}</p>
              </div>
            </div>
            
            <Button
              onClick={changeGoal}
              className="bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white font-bold px-8 py-3 rounded-full"
            >
              🎯 Byt mål
            </Button>
          </div>

          <div className="flex gap-4 justify-center">
            <Link href="/dashboard">
              <Button variant="outline">Tillbaka till Dashboard</Button>
            </Link>
            <Link href="/chat">
              <Button className="bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600">
                💬 Chatta med Mira
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}