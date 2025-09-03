import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Crown, Star } from "lucide-react";
import { updateEntitlements } from "@/lib/entitlements";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  yearlyPrice?: number;
  priceId: string;
  yearlyPriceId?: string;
  interval: 'month' | 'year';
  description: string;
  features: string[];
  icon: React.ReactNode;
  popular?: boolean;
  free?: boolean;
  savings?: string;
  color: string;
}

// Get Price IDs from environment variables
const getPriceId = (plan: string, interval: 'monthly' | 'yearly') => {
  const key = `STRIPE_PRICE_ID_${plan.toUpperCase()}_${interval.toUpperCase()}`;
  return import.meta.env[key] || `price_${plan}_${interval}`;
};

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'freemium',
    name: 'Freemium',
    price: 0,
    priceId: 'free',
    interval: 'month',
    description: 'Kom igång gratis och upptäck Mira',
    features: [
      '3 chattar per dag (text eller röst)',
      'Dagplanerare + veckoschema',
      'Basversion av cykelkalendern',
      'Motiverande puffar'
    ],
    icon: <Zap className="w-6 h-6" />,
    free: true,
    color: 'from-blue-500 to-blue-600'
  },
  {
    id: 'premium',
    name: '🌟 Premium',
    price: 149,
    yearlyPrice: 1499,
    priceId: getPriceId('premium', 'monthly'),
    yearlyPriceId: getPriceId('premium', 'yearly'),
    interval: 'month',
    description: 'Mest populära valet för ADHD-kvinnor',
    features: [
      'Obegränsad chatt (text & röst)',
      'Alla 6 ADHD-verktyg',
      'Full cykel- & hormonstöd',
      'Motivation & streaks',
      'PDF-utskrifter',
      'Prioriterad support'
    ],
    icon: <Crown className="w-6 h-6" />,
    popular: true,
    savings: 'Årsplan: spara 2 månader',
    color: 'from-purple-500 to-purple-600'
  },
  {
    id: 'pro',
    name: '🚀 Pro',
    price: 299,
    yearlyPrice: 2999,
    priceId: getPriceId('pro', 'monthly'),
    yearlyPriceId: getPriceId('pro', 'yearly'),
    interval: 'month',
    description: 'Komplett ADHD-ekosystem för proffs',
    features: [
      'Allt i Premium',
      'Smartare anpassning',
      'Kalender- & påminnelsesynk (Google/Apple/Outlook)',
      'Veckoinsikter & analyser',
      'Exklusiva ADHD & hormon life-hacks'
    ],
    icon: <Star className="w-6 h-6" />,
    savings: 'Årsplan: spara 3 månader',
    color: 'from-gradient-start to-gradient-end'
  }
];

const SubscribeForm = ({ selectedPlan }: { selectedPlan: SubscriptionPlan }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/dashboard?welcome=true`,
      },
    });

    if (error) {
      toast({
        title: "Betalning misslyckades",
        description: error.message,
        variant: "destructive",
      });
    } else {
      // Set user plan based on successful payment
      const planType = selectedPlan.id as 'premium' | 'pro';
      updateEntitlements(planType);
      
      toast({
        title: "Välkommen till Mira! 🎉",
        description: `Du är nu prenumerant på ${selectedPlan.name}-planen!`,
      });
    }

    setIsLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement className="mb-6" />
      <Button 
        type="submit" 
        disabled={!stripe || isLoading}
        className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
            Processar betalning...
          </span>
        ) : (
          `Starta ${selectedPlan.name} - ${selectedPlan.price} kr/mån`
        )}
      </Button>
    </form>
  );
};

export default function Subscribe() {
  const [clientSecret, setClientSecret] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>(SUBSCRIPTION_PLANS[1]); // Premium som default

  useEffect(() => {
    // Get plan from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const planId = urlParams.get('plan');
    if (planId) {
      const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
      if (plan) setSelectedPlan(plan);
    }

    // Skip Stripe setup for free plans
    if (selectedPlan.free) {
      setClientSecret('free-plan');
      return;
    }

    // Create subscription as soon as the page loads
    apiRequest("POST", "/api/create-subscription", { 
      priceId: selectedPlan.priceId,
      planName: selectedPlan.name 
    })
      .then((res) => res.json())
      .then((data) => {
        setClientSecret(data.clientSecret)
      })
      .catch((error) => {
        console.error('Subscription creation error:', error);
      });
  }, [selectedPlan.priceId, selectedPlan.name, selectedPlan.free]);

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 to-lila-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-rosa-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-xl font-medium text-gray-700 dark:text-gray-300">Förbereder din prenumeration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 to-lila-50 dark:from-gray-900 dark:to-gray-800 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-rosa-600 to-lila-600 bg-clip-text text-transparent mb-4">
            Välj din Mira-prenumeration
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Få tillgång till Sveriges mest avancerade ADHD-stödsystem, anpassat för kvinnor
          </p>
        </div>

        {/* Plan Selection */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <Card 
              key={plan.id}
              className={`relative cursor-pointer transition-all duration-200 ${
                selectedPlan.id === plan.id 
                  ? 'ring-2 ring-rosa-500 transform scale-105 shadow-xl' 
                  : 'hover:shadow-lg hover:transform hover:scale-102'
              } ${plan.popular ? 'border-rosa-300' : ''}`}
              onClick={() => setSelectedPlan(plan)}
            >
              {plan.popular && (
                <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-rosa-500 text-white">
                  Mest populär
                </Badge>
              )}
              <CardHeader className="text-center pb-4">
                <div className={`w-16 h-16 mx-auto rounded-full bg-gradient-to-r ${plan.color} flex items-center justify-center text-white mb-4`}>
                  {plan.icon}
                </div>
                <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  {plan.free ? (
                    <span className="text-green-600">Gratis</span>
                  ) : (
                    <>{plan.price} kr<span className="text-lg font-normal text-gray-500">/mån</span></>
                  )}
                </div>
                {plan.yearlyPrice && (
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    År: {plan.yearlyPrice} kr ({plan.savings})
                  </div>
                )}
                <CardDescription className="text-base mt-2">{plan.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-gul-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Payment Form */}
        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">
              {selectedPlan.free 
                ? `Börja använda ${selectedPlan.name}` 
                : `Slutför din ${selectedPlan.name}-prenumeration`
              }
            </CardTitle>
            <CardDescription className="text-lg">
              {selectedPlan.free 
                ? 'Kom igång direkt med Miras ADHD-stöd. Inga bindningar eller kostnader.' 
                : 'Säker betalning via Stripe. Du kan avbryta när som helst.'
              }
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {selectedPlan.free ? (
              <div className="text-center space-y-4">
                <Button 
                  onClick={() => {
                    // Set user to freemium plan
                    updateEntitlements('freemium');
                    window.location.href = '/dashboard?welcome=true&plan=freemium';
                  }}
                  className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600"
                  data-testid="button-start-free"
                >
                  🎆 Starta gratis nu
                </Button>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Ingen registrering krävs. Börja chatta med Mira direkt!
                </p>
              </div>
            ) : (
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <SubscribeForm selectedPlan={selectedPlan} />
              </Elements>
            )}
          </CardContent>
        </Card>

        {/* Trust indicators */}
        <div className="text-center mt-12 text-sm text-gray-500 dark:text-gray-400">
          <p>🔒 Säker betalning • 📞 Svensk support • 🚀 Starta direkt • ❌ Avbryt när som helst</p>
        </div>
      </div>
    </div>
  );
}