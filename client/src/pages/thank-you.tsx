import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Gift, Sparkles, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function ThankYouPage() {
  const { user } = useAuth();
  const [planName, setPlanName] = useState("Premium");

  useEffect(() => {
    // Get plan from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const plan = urlParams.get('plan');
    
    if (plan === 'pro') {
      setPlanName("Pro");
    } else if (plan === 'premium') {
      setPlanName("Premium");
    }

    // Update user entitlements in localStorage
    const entitlements = {
      plan: plan || 'premium',
      chatLimit: plan === 'pro' ? -1 : -1, // Unlimited for both paid plans
      features: plan === 'pro' 
        ? ['unlimited_chats', 'all_tools', 'advanced_insights', 'coaching_sessions', 'api_access']
        : ['unlimited_chats', 'all_tools', 'advanced_insights', 'data_export']
    };
    
    localStorage.setItem('user_entitlements', JSON.stringify(entitlements));
    
    // Store success message for other components
    localStorage.setItem('subscription_success', 'true');
  }, []);

  const benefits = [
    {
      icon: <Sparkles className="w-6 h-6 text-gul-400" />,
      title: "Obegränsade chattar",
      description: "Chatta med Mira när du behöver, utan begränsningar"
    },
    {
      icon: <Gift className="w-6 h-6 text-rosa-400" />,
      title: "Alla verktyg tillgängliga", 
      description: "Tillgång till alla interaktiva ADHD-verktyg och mallar"
    },
    {
      icon: <CheckCircle className="w-6 h-6 text-green-400" />,
      title: "Personliga insikter",
      description: "Djupare analys av dina mönster och framsteg"
    }
  ];

  if (planName === "Pro") {
    benefits.push({
      icon: <ArrowRight className="w-6 h-6 text-lila-400" />,
      title: "Månatlig coaching",
      description: "Personliga coachingsessioner med ADHD-specialister"
    });
  }

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <Card className="glass-card border-2 border-white/30 max-w-2xl w-full">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-green-300 to-green-400 rounded-full flex items-center justify-center border-2 border-green-200">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          
          <div>
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
              Tack för ditt förtroende! 🎉
            </CardTitle>
            <p className="text-gray-800">
              Din {planName}-prenumeration är nu aktiv och redo att användas
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-8">
          {/* Confirmation Details */}
          <div className="bg-white/10 rounded-lg p-4 text-center">
            <h3 className="text-gray-900 font-medium mb-2">Prenumeration bekräftad</h3>
            <div className="text-2xl font-bold text-gray-900">{planName}</div>
            <p className="text-gray-700 text-sm mt-1">
              Fakturering sker månadsvis • Avsluta när som helst
            </p>
          </div>

          {/* Benefits */}
          <div className="space-y-4">
            <h3 className="text-gray-900 font-medium text-center">Vad du nu har tillgång till:</h3>
            <div className="grid gap-4">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-start gap-3 bg-white/5 rounded-lg p-3">
                  {benefit.icon}
                  <div>
                    <div className="text-gray-900 font-medium">{benefit.title}</div>
                    <div className="text-gray-800 text-sm">{benefit.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Next Steps */}
          <div className="space-y-4">
            <h3 className="text-gray-900 font-medium text-center">Nästa steg:</h3>
            <div className="grid gap-3">
              <Link href="/dashboard">
                <Button 
                  className="w-full bg-gradient-to-r from-rosa-400 to-lila-400 hover:opacity-90 transition-all duration-200 hover:scale-105 focus:scale-105"
                  data-testid="button-go-dashboard"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Gå till din dashboard
                </Button>
              </Link>
              
              <Link href="/chat">
                <Button 
                  variant="outline" 
                  className="w-full glass-card hover:bg-white/20 transition-all duration-200 hover:scale-105 focus:scale-105"
                  data-testid="button-start-chat"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Börja chatta med Mira
                </Button>
              </Link>
            </div>
          </div>

          {/* Support Info */}
          <div className="text-center text-white/90 text-sm border-t border-white/20 pt-4">
            <p className="text-gray-800">Behöver du hjälp? Kontakta oss på support@fokusnu.se</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}