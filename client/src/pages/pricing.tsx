import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Check, Crown, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const PRICING_PLANS = [
  {
    id: "gratis",
    name: "Gratis",
    price: "0 kr",
    period: "alltid gratis",
    description: "Testa Mira risk-fritt",
    features: [
      "3 chattar per dag",
      "Grundläggande fokusverktyg",
      "Cykelspårning",
      "Akutkit för stress",
      "Community-tillgång"
    ],
    limitations: [
      "Begränsade chattar",
      "Grundfunktioner endast"
    ],
    cta: "Kom igång gratis",
    popular: false,
    color: "from-gray-400 to-gray-500"
  },
  {
    id: "premium",
    name: "Premium",
    price: "199 kr",
    period: "per månad",
    description: "För dig som vill ha full tillgång",
    features: [
      "Obegränsade chattar",
      "Alla interaktiva verktyg",
      "Personliga insikter",
      "Avancerad cykelanalys",
      "Månadstrender",
      "Export av data",
      "Prioriterad support"
    ],
    limitations: [],
    cta: "Börja Premium",
    popular: true,
    color: "from-rosa-400 to-lila-400"
  },
  {
    id: "pro",
    name: "Pro",
    price: "299 kr", 
    period: "per månad",
    description: "För djupare utveckling och coaching",
    features: [
      "Allt i Premium",
      "Personlig utvecklingsplan",
      "Månatlig coachingsession",
      "Anpassade verktyg",
      "Avancerad rapportering",
      "API-tillgång",
      "White-label funktioner"
    ],
    limitations: [],
    cta: "Välj Pro",
    popular: false,
    color: "from-gul-400 to-rosa-400"
  }
];

export default function PricingPage() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleUpgrade = async (planId: string) => {
    if (planId === "gratis") {
      // Redirect to signup for free plan
      window.location.href = "/signup";
      return;
    }

    setIsLoading(true);
    
    try {
      // Redirect to checkout with the selected plan
      window.location.href = `/checkout?plan=${planId}`;
    } catch (error) {
      console.error("Error redirecting to checkout:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button 
              variant="outline" 
              size="sm"
              className="glass-card hover:bg-white/20"
              data-testid="button-back-home"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Välj din plan</h1>
            <p className="text-gray-800 mt-2">Hitta den plan som passar dina behov bäst</p>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {PRICING_PLANS.map((plan) => (
            <Card key={plan.id} className={`glass-card border-2 border-white/30 relative ${plan.popular ? 'ring-2 ring-rosa-300 border-rosa-300/50' : ''}`}>
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-rosa-300 to-lila-300 text-gray-800 px-4 py-1 rounded-full text-sm font-medium flex items-center gap-1">
                    <Crown className="w-4 h-4" />
                    Mest populär
                  </div>
                </div>
              )}
              
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-gray-900 text-xl">{plan.name}</CardTitle>
                <div className="py-4">
                  <div className="text-3xl font-bold text-gray-900">{plan.price}</div>
                  <div className="text-gray-700 text-sm">{plan.period}</div>
                </div>
                <CardDescription className="text-gray-800">{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Features */}
                <div className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2 text-gray-800">
                      <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Limitations */}
                {plan.limitations.length > 0 && (
                  <div className="border-t border-white/20 pt-4 space-y-2">
                    <p className="text-gray-700 text-xs font-medium">Begränsningar:</p>
                    {plan.limitations.map((limitation, index) => (
                      <div key={index} className="flex items-center gap-2 text-gray-800">
                        <span className="text-xs">•</span>
                        <span className="text-xs">{limitation}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* CTA Button */}
                <Button
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={isLoading}
                  className={`w-full mt-6 bg-gradient-to-r ${plan.color} hover:opacity-90 transition-all duration-200 hover:scale-105 focus:scale-105`}
                  data-testid={`button-select-${plan.id}`}
                >
                  {plan.popular && <Sparkles className="w-4 h-4 mr-2" />}
                  {plan.cta}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* FAQ Section */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-gray-900">Vanliga frågor</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-gray-900 font-medium">Kan jag byta plan när som helst?</h3>
              <p className="text-gray-800 text-sm">Ja, du kan uppgradera eller nedgradera din plan när som helst. Ändringar träder i kraft nästa faktureringsperiod.</p>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-gray-900 font-medium">Vad händer med min data om jag avbryter?</h3>
              <p className="text-gray-800 text-sm">Din data sparas i 30 dagar efter avbokning. Du kan exportera all din data innan du avslutar prenumerationen.</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-gray-900 font-medium">Finns det support på svenska?</h3>
              <p className="text-gray-800 text-sm">Ja, all vår support är på svenska och anpassad för svenska förhållanden och ADHD-stöd.</p>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}