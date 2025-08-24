import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Lock, Settings, BarChart3, Target, Cookie, Info } from "lucide-react";
import type { ConsentPreferences } from "./CookieBanner";

interface CookieSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  currentConsent: ConsentPreferences;
  onSave: (preferences: ConsentPreferences) => void;
}

interface CookieCategory {
  id: keyof Omit<ConsentPreferences, 'timestamp' | 'version'>;
  name: string;
  description: string;
  icon: React.ReactNode;
  required: boolean;
  color: string;
  examples: string[];
  purposes: string[];
}

const COOKIE_CATEGORIES: CookieCategory[] = [
  {
    id: 'necessary',
    name: 'Strikt nödvändiga cookies',
    description: 'Dessa cookies är avgörande för att webbplatsen ska fungera och kan inte stängas av.',
    icon: <Lock className="h-5 w-5" />,
    required: true,
    color: 'success',
    examples: ['mira_session', 'auth_token', 'csrf_token', 'consent_preferences'],
    purposes: [
      'Säkerhet och autentisering',
      'Session-hantering',
      'Grundläggande funktionalitet',
      'Spara dina cookie-inställningar'
    ]
  },
  {
    id: 'functional',
    name: 'Funktionella cookies',
    description: 'Dessa cookies möjliggör förbättrad funktionalitet och personalisering.',
    icon: <Settings className="h-5 w-5" />,
    required: false,
    color: 'info',
    examples: ['theme_preference', 'language_setting', 'coach_preferences'],
    purposes: [
      'Kom ihåg dina preferenser',
      'Anpassa användarupplevelse',
      'Språk- och tema-inställningar',
      'AI-coach personalisering'
    ]
  },
  {
    id: 'analytics',
    name: 'Prestanda & Analytics cookies',
    description: 'Dessa cookies hjälper oss förstå hur du använder webbplatsen så vi kan förbättra den.',
    icon: <BarChart3 className="h-5 w-5" />,
    required: false,
    color: 'warning',
    examples: ['_analytics_session', 'page_performance', 'feature_usage'],
    purposes: [
      'Mäta webbplatsens prestanda',
      'Förstå användningsmönster',
      'Identifiera populära funktioner',
      'Förbättra tjänsten baserat på data'
    ]
  },
  {
    id: 'marketing',
    name: 'Marknadsföring cookies',
    description: 'Dessa cookies används för att visa relevanta annonser och mäta kampanjeffektivitet.',
    icon: <Target className="h-5 w-5" />,
    required: false,
    color: 'accent',
    examples: ['marketing_id', 'campaign_tracking', 'conversion_pixel'],
    purposes: [
      'Personaliserade annonser',
      'Mäta reklameffektivitet',
      'Förhindra upprepade annonser',
      'Förbättra marknadsföring'
    ]
  }
];

export function CookieSettings({ isOpen, onClose, currentConsent, onSave }: CookieSettingsProps) {
  const [preferences, setPreferences] = useState<ConsentPreferences>(currentConsent);

  useEffect(() => {
    setPreferences(currentConsent);
  }, [currentConsent]);

  const updatePreference = (category: keyof Omit<ConsentPreferences, 'timestamp' | 'version'>, value: boolean) => {
    console.log(`🔄 Updating ${category} to ${value}`);
    setPreferences(prev => {
      const updated = {
        ...prev,
        [category]: value,
        timestamp: Date.now() // Update timestamp when preferences change
      };
      console.log('🔄 Updated preferences:', updated);
      return updated;
    });
  };

  const handleSave = () => {
    onSave(preferences);
  };

  const acceptAll = () => {
    const allAccepted: ConsentPreferences = {
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
      timestamp: Date.now(),
      version: '1.0'
    };
    setPreferences(allAccepted);
    onSave(allAccepted);
  };

  const rejectAll = () => {
    // GDPR-kompatibel: Samla in functional som "nödvändigt" för app-funktionalitet
    const onlyNecessary: ConsentPreferences = {
      necessary: true,
      functional: true, // Legitimt intresse för ADHD-app funktionalitet
      analytics: false,
      marketing: false,
      timestamp: Date.now(),
      version: '1.0'
    };
    setPreferences(onlyNecessary);
    onSave(onlyNecessary);
  };

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'success': return 'border-green-400/60 bg-green-500/15 text-green-300';
      case 'info': return 'border-blue-400/60 bg-blue-500/15 text-blue-300';
      case 'warning': return 'border-yellow-400/60 bg-yellow-500/15 text-yellow-300';
      case 'accent': return 'border-pink-400/60 bg-pink-500/15 text-pink-300';
      default: return 'border-white/40 bg-white/10 text-white';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto glass-card border-2 border-white/20 shadow-2xl">
        <DialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <Cookie className="h-6 w-6 text-fokus-yellow" />
            <DialogTitle className="text-xl text-white">
              Cookie-inställningar
            </DialogTitle>
          </div>
          <DialogDescription className="text-white/90 text-sm">
            ⚠️ <span className="text-yellow-300 font-medium">OBS!</span> Om du stänger av cookies kan din upplevelse påverkas negativt. 
            Vi rekommenderar starkt att acceptera alla för bäst funktionalitet.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-3 p-4 bg-white/10 rounded-lg border border-white/20">
            <Button
              onClick={acceptAll}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-xl transform hover:scale-105 transition-all duration-300"
              data-testid="button-accept-all-detailed"
            >
              🚀 Acceptera alla - Bäst upplevelse!
            </Button>
            <Button
              onClick={rejectAll}
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10"
              data-testid="button-reject-all-detailed"
            >
              Endast nödvändiga (begränsad funktionalitet)
            </Button>
          </div>

          {/* Cookie Categories */}
          <div className="space-y-4">
            {COOKIE_CATEGORIES.map((category) => (
              <Card 
                key={category.id} 
                className={`p-6 border ${getColorClasses(category.color)}`}
              >
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {category.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-white text-lg">
                            {category.name}
                          </h3>
                          {category.required && (
                            <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-400/40 text-xs">
                              Krävs
                            </Badge>
                          )}
                        </div>
                        <p className="text-white/90 text-sm leading-relaxed">
                          {category.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex-shrink-0">
                      <Switch
                        checked={preferences[category.id]}
                        onCheckedChange={(checked) => updatePreference(category.id, checked)}
                        disabled={category.required}
                        data-testid={`switch-${category.id}`}
                      />
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-current/10">
                    <div>
                      <h4 className="font-medium text-white text-sm mb-2 flex items-center gap-2">
                        <Info className="h-4 w-4" />
                        Användningsområden
                      </h4>
                      <ul className="text-xs text-white/70 space-y-1">
                        {category.purposes.map((purpose, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-current">•</span>
                            <span>{purpose}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-white text-sm mb-2 flex items-center gap-2">
                        <Cookie className="h-4 w-4" />
                        Exempel på cookies
                      </h4>
                      <ul className="text-xs text-white/70 space-y-1">
                        {category.examples.map((example, index) => (
                          <li key={index} className="font-mono bg-white/10 px-2 py-1 rounded text-white/90">
                            {example}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Additional Info */}
          <div className="bg-red-500/20 border border-red-400/60 p-4 rounded-lg">
            <h4 className="font-medium text-red-300 mb-2">⚠️ Vad påverkas om du stänger av cookies:</h4>
            <ul className="text-sm text-white/90 space-y-2">
              <li>• <span className="text-red-300">Personliga rekommendationer</span> - Du får generiska tips istället för skräddarsydda</li>
              <li>• <span className="text-red-300">Framstegsspårning</span> - Dina framsteg sparas inte mellan sessioner</li>
              <li>• <span className="text-red-300">Adaptiv coaching</span> - Mira kan inte lära sig dina preferenser</li>
              <li>• <span className="text-red-300">Optimerad prestanda</span> - Längre laddningstider och sämre prestanda</li>
              <li>• <span className="text-yellow-300">Rekommendation:</span> <strong>Acceptera alla för bäst upplevelse</strong></li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-white/20">
            <Button
              onClick={onClose}
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10"
              data-testid="button-cancel-settings"
            >
              Avbryt
            </Button>
            <Button
              onClick={handleSave}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold"
              data-testid="button-save-settings"
            >
              💾 Spara inställningar
            </Button>
          </div>

          {/* Footer Links */}
          <div className="text-center text-sm text-white/70 pt-4 border-t border-white/20">
            Läs mer: {" "}
            <a href="/cookie-policy" className="text-accent hover:underline">
              Cookie Policy
            </a>
            {" • "}
            <a href="/privacy" className="text-accent hover:underline">
              Integritetspolicy
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}