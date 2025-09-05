import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, ArrowLeft, Sparkles } from 'lucide-react';
import { useLocation } from 'wouter';

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ offer }: { offer: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/subscription-success`,
      },
    });

    if (error) {
      toast({
        title: "Betalning misslyckades",
        description: error.message,
        variant: "destructive",
      });
      setIsProcessing(false);
    } else {
      toast({
        title: "Tack så mycket! 🎉",
        description: "Välkommen till Premium! Du får omedelbar åtkomst till alla funktioner.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full h-12 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold"
      >
        {isProcessing ? (
          <span className="flex items-center gap-2">
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
            Bearbetar betalning...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            {offer === 'welcome-premium' ? 'Aktivera välkomsterbjudande' : 'Starta Premium'}
          </span>
        )}
      </Button>
    </form>
  );
};

export default function CheckoutPage() {
  const [clientSecret, setClientSecret] = useState("");
  const [offer, setOffer] = useState("");
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Get offer type from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const offerType = urlParams.get('offer') || 'standard';
    setOffer(offerType);

    // Create subscription
    fetch('/api/create-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        offerType,
        campaignId: '#5' // Track conversion source
      })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.clientSecret) {
          setClientSecret(data.clientSecret);
        } else {
          throw new Error(data.error || 'Failed to create subscription');
        }
      })
      .catch((error) => {
        console.error('Subscription creation failed:', error);
        setLocation('/signup');
      });
  }, []);

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center py-8">
            <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mb-4" />
            <p className="text-gray-600">Förbereder din betalning...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <button
              onClick={() => setLocation('/signup')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Tillbaka
            </button>
            
            <CardTitle className="text-center">
              {offer === 'welcome-premium' ? (
                <div>
                  <div className="text-2xl font-bold text-purple-600 mb-2">🎉 Välkomsterbjudande</div>
                  <div className="text-lg text-gray-600">Första månaden gratis + 50% rabatt</div>
                </div>
              ) : (
                <div className="text-2xl font-bold text-purple-600">Mira Premium</div>
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        {/* Offer Details */}
        {offer === 'welcome-premium' && (
          <Card className="border-2 border-purple-200">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-purple-600 mb-2">
                  <span className="line-through text-gray-400 text-xl">199kr/mån</span>
                  <span className="block">0kr första månaden</span>
                </div>
                <div className="text-lg text-gray-600">Sedan 99kr/mån i 3 månader</div>
                <div className="text-sm text-green-600 font-semibold mt-2">💰 Du sparar 398kr totalt!</div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Obegränsade AI-samtal</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Avancerade verktyg</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Premium community</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Djupanalys & insights</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Payment Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Betalningsinformation</CardTitle>
          </CardHeader>
          <CardContent>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm offer={offer} />
            </Elements>
            
            <div className="text-center text-sm text-gray-500 mt-4">
              <div className="flex items-center justify-center gap-4 mb-2">
                <span>🔒 Säker betalning</span>
                <span>↩️ Kan sägas upp när som helst</span>
              </div>
              <p>Powered by Stripe • All data krypterad och säker</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}