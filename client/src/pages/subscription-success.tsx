import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Sparkles, Users, MessageCircle } from 'lucide-react';
import { useLocation } from 'wouter';

export default function SubscriptionSuccessPage() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Track successful conversion
    try {
      fetch('/api/analytics/conversion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: 'subscription-completed',
          campaignId: '#5',
          timestamp: new Date().toISOString()
        })
      });
    } catch (error) {
      console.warn('Failed to track conversion:', error);
    }
  }, []);

  const handleGetStarted = () => {
    setLocation('/onboarding');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center py-8">
          <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            Välkommen till Mira Premium! 🎉
          </CardTitle>
          
          <p className="text-xl text-gray-600">
            Tack för att du blev en del av vår community. Du har nu tillgång till alla Premium-funktioner!
          </p>
        </CardHeader>

        <CardContent className="space-y-8 pb-8">
          {/* What's Next */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4 text-center">🚀 Vad händer nu?</h3>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold mb-2">Personlig profil</h4>
                <p className="text-sm text-gray-600">Skapa din ADHD-profil för skräddarsydda råd</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-pink-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold mb-2">AI-coach Mira</h4>
                <p className="text-sm text-gray-600">Obegränsade samtal med din personliga coach</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold mb-2">Premium Community</h4>
                <p className="text-sm text-gray-600">Delta i djupare diskussioner och få specialråd</p>
              </div>
            </div>
          </div>

          {/* Premium Features Unlocked */}
          <div className="bg-white rounded-xl p-6 border border-purple-200">
            <h3 className="text-lg font-semibold mb-4 text-center">✨ Du har nu tillgång till:</h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Obegränsade AI-samtal med Mira</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Avancerad cykelspårning</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Djupanalys av dina mönster</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Premium planerings-verktyg</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Prioriterat community-stöd</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Exportera din data</span>
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <Button
              onClick={handleGetStarted}
              className="h-14 px-8 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold text-lg"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Börja använda Premium nu!
            </Button>
            
            <p className="text-sm text-gray-500 mt-4">
              Du kan när som helst säga upp din prenumeration i inställningar
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}