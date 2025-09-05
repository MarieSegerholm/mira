import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CheckCircle, Clock, Sparkles, Users, X } from 'lucide-react';

interface PremiumOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
  userEmail?: string;
}

export default function PremiumOfferModal({ isOpen, onClose, onAccept, userEmail }: PremiumOfferModalProps) {
  const [timeLeft, setTimeLeft] = useState(24 * 60 * 60); // 24 hours in seconds
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const testimonials = [
    { name: "Emma", text: "Första månaden gratis var perfekt för att testa - nu kan jag inte vara utan Mira!", avatar: "E" },
    { name: "Sara", text: "Bästa ADHD-appen jag testat. Premium-funktionerna är verkligen värda det.", avatar: "S" },
    { name: "Anna", text: "Sparade 300kr med välkomsterbjudandet och fick så mycket mer än förväntat!", avatar: "A" }
  ];

  useEffect(() => {
    if (isOpen && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isOpen, timeLeft]);

  useEffect(() => {
    const testimonialTimer = setInterval(() => {
      setCurrentTestimonial(prev => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(testimonialTimer);
  }, []);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAccept = () => {
    // Track conversion with id #5
    try {
      fetch('/api/analytics/conversion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: 'offer-accepted',
          campaignId: '#5',
          userEmail,
          offerType: 'welcome-premium',
          timestamp: new Date().toISOString()
        })
      });
    } catch (error) {
      console.warn('Failed to track conversion:', error);
    }
    
    onAccept();
  };

  const handleDecline = () => {
    // Track decline for optimization
    try {
      fetch('/api/analytics/conversion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: 'offer-declined',
          campaignId: '#5',
          userEmail,
          offerType: 'welcome-premium',
          timestamp: new Date().toISOString()
        })
      });
    } catch (error) {
      console.warn('Failed to track decline:', error);
    }
    
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 bg-gradient-to-br from-purple-50 to-pink-50">
        {/* Header */}
        <DialogHeader className="relative p-6 pb-0">
          <button
            onClick={handleDecline}
            className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            
            <div className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold mb-3 animate-pulse inline-block">
              🔥 Exklusivt välkomsterbjudande
            </div>
            
            <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
              Välkommen till Mira-familjen!
            </DialogTitle>
            
            <p className="text-gray-600 text-lg">
              Som ny community-medlem får du vårt bästa erbjudande någonsin
            </p>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          {/* Urgency Timer */}
          <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white p-4 rounded-xl text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Clock className="w-5 h-5" />
              <span className="font-semibold">Erbjudandet löper ut om:</span>
            </div>
            <div className="text-2xl font-mono font-bold">{formatTime(timeLeft)}</div>
          </div>

          {/* Offer Details */}
          <div className="bg-white rounded-xl p-6 border-2 border-purple-200">
            <div className="text-center mb-6">
              <div className="text-4xl font-bold text-purple-600 mb-2">
                <span className="line-through text-gray-400 text-2xl">199kr/mån</span>
                <span className="block">GRATIS första månaden</span>
              </div>
              <div className="text-xl text-gray-600">+ 50% rabatt månader 2-4</div>
              <div className="text-sm text-green-600 font-semibold mt-2">💰 Du sparar 398kr totalt!</div>
            </div>

            {/* Features */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span>AI-coaching personligt anpassad</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span>Avancerade verktyg & spårning</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span>Premium community-funktioner</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span>Djupanalys av dina mönster</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span>Obegränsade AI-samtal</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span>Kan sägas upp när som helst</span>
                </div>
              </div>
            </div>
          </div>

          {/* Social Proof */}
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-purple-600" />
              <span className="font-semibold text-purple-700">834 andra nya medlemmar har redan börjat!</span>
            </div>
            
            <div className="bg-white rounded-lg p-4 border border-purple-200">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                  {testimonials[currentTestimonial].avatar}
                </div>
                <span className="font-semibold">{testimonials[currentTestimonial].name}</span>
              </div>
              <p className="text-gray-700 italic">"{testimonials[currentTestimonial].text}"</p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="space-y-3">
            <Button
              onClick={handleAccept}
              className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl shadow-lg transition-all"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Ja! Ge mig mitt välkomsterbjudande
            </Button>
            
            <Button
              onClick={handleDecline}
              variant="ghost"
              className="w-full text-gray-600 hover:text-gray-800"
            >
              Nej tack, jag föredrar att betala fullpris senare
            </Button>
          </div>

          {/* Trust Badges */}
          <div className="text-center text-sm text-gray-500">
            <div className="flex items-center justify-center gap-4 mb-2">
              <span>🔒 Säker betalning</span>
              <span>📱 Omedelbar åtkomst</span>
              <span>↩️ Kan sägas upp när som helst</span>
            </div>
            <p>Powered by Stripe • Trygg och säker betalning</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}