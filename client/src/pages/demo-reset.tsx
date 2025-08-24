import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RefreshCcw, ArrowRight, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function DemoResetPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const resetDemo = () => {
    // Clear all localStorage data
    localStorage.removeItem('temp_user_id');
    localStorage.removeItem('user_profile');
    localStorage.removeItem('onboarding_completed');
    localStorage.removeItem('user_consents');
    
    toast({
      title: "Demo återställd! 🔄",
      description: "Nu kan du testa onboarding-flödet igen.",
      variant: "default"
    });
    
    // Navigate to signup
    setTimeout(() => {
      setLocation('/signup');
    }, 1000);
  };

  const goToDashboard = () => {
    setLocation('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blå-500 to-lila-500 rounded-full flex items-center justify-center">
              <RefreshCcw className="text-white w-8 h-8" />
            </div>
          </div>
          
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blå-600 to-lila-600 bg-clip-text text-transparent">
            Demo-kontroll
          </CardTitle>
          
          <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
            Du har redan slutfört onboarding-flödet. Vad vill du göra?
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Button
              onClick={goToDashboard}
              className="w-full h-12 text-lg font-medium bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white rounded-xl shadow-lg transition-all duration-200"
              data-testid="button-go-dashboard"
            >
              <span className="flex items-center justify-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Se Dashboard
                <ArrowRight className="w-5 h-5" />
              </span>
            </Button>

            <Button
              onClick={resetDemo}
              variant="outline"
              className="w-full h-12 text-lg font-medium border-2 border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 rounded-xl transition-all duration-200"
              data-testid="button-reset-demo"
            >
              <span className="flex items-center justify-center gap-2">
                <RefreshCcw className="w-5 h-5" />
                Återställ & Testa Igen
              </span>
            </Button>
          </div>

          <div className="text-center text-xs text-gray-500 dark:text-gray-400 pt-2">
            <p>Återställning rensar all demo-data från localStorage</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}