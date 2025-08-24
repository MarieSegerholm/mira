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
    color: 'accent', // Teal (färgblind-säker ersättning för lila)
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
    // WCAG AA + FÄRGBLIND-SÄKRA FÄRGER (protanoper, deuteranoper, tritanoper)
    switch (color) {
      case 'success': return 'border-green-400 bg-green-800/40 text-green-100 calm:border-green-700 calm:bg-green-100 calm:text-green-900';
      case 'info': return 'border-blue-400 bg-blue-800/40 text-blue-100 calm:border-blue-700 calm:bg-blue-100 calm:text-blue-900';
      case 'warning': return 'border-orange-400 bg-orange-800/40 text-orange-100 calm:border-orange-700 calm:bg-orange-100 calm:text-orange-900';
      case 'accent': return 'border-teal-400 bg-teal-800/40 text-teal-100 calm:border-teal-700 calm:bg-teal-100 calm:text-teal-900';
      default: return 'border-gray-400 bg-gray-800/40 text-gray-100 calm:border-gray-600 calm:bg-gray-100 calm:text-gray-900';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-900 border-2 border-gray-600 shadow-2xl calm:bg-white calm:border-gray-300">
        <DialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <Cookie className="h-6 w-6 text-orange-400 calm:text-orange-600" />
            <DialogTitle className="text-xl text-white calm:text-gray-900">
              Cookie-inställningar
            </DialogTitle>
          </div>
          <DialogDescription className="text-gray-100 text-sm calm:text-gray-700">
            ⚠️ <span className="text-orange-300 font-medium calm:text-orange-800">OBS!</span> Om du stänger av cookies kan din upplevelse påverkas negativt. 
            Vi rekommenderar starkt att acceptera alla för bäst funktionalitet.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-3 p-4 bg-gray-800 rounded-lg border border-gray-600 calm:bg-gray-100 calm:border-gray-300">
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
              className="border-gray-400 text-gray-100 hover:bg-gray-700 calm:border-gray-400 calm:text-gray-700 calm:hover:bg-gray-100"
              data-testid="button-reject-all-detailed"
            >
              ⚠️ Endast nödvändiga (begränsad funktionalitet)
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
                          <h3 className="font-semibold text-white text-lg calm:text-gray-900">
                            {category.name}
                          </h3>
                          {category.required && (
                            <Badge variant="secondary" className="bg-green-600 text-white border-green-500 text-xs calm:bg-green-600 calm:text-white calm:border-green-500">
                              Krävs
                            </Badge>
                          )}
                        </div>
                        <p className="text-gray-100 text-sm leading-relaxed calm:text-gray-700">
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
                      <h4 className="font-medium text-white text-sm mb-2 flex items-center gap-2 calm:text-gray-900">
                        <Info className="h-4 w-4" />
                        Användningsområden
                      </h4>
                      <ul className="text-xs text-gray-200 space-y-1 calm:text-gray-600">
                        {category.purposes.map((purpose, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-current">•</span>
                            <span>{purpose}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-white text-sm mb-2 flex items-center gap-2 calm:text-gray-900">
                        <Cookie className="h-4 w-4" />
                        Exempel på cookies
                      </h4>
                      <ul className="text-xs text-gray-200 space-y-1 calm:text-gray-600">
                        {category.examples.map((example, index) => (
                          <li key={index} className="font-mono bg-gray-800 px-2 py-1 rounded text-gray-100 calm:bg-gray-100 calm:text-gray-800">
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
          <div className="bg-orange-800/40 border border-orange-400 p-4 rounded-lg calm:bg-orange-100 calm:border-orange-600">
            <h4 className="font-medium text-orange-200 mb-2 calm:text-orange-900">⚠️ Vad påverkas om du stänger av cookies:</h4>
            <ul className="text-sm text-gray-100 space-y-2 calm:text-gray-800">
              <li>• <span className="text-orange-200 font-medium calm:text-orange-800">Personliga rekommendationer</span> - Du får generiska tips istället för skräddarsydda</li>
              <li>• <span className="text-orange-200 font-medium calm:text-orange-800">Framstegsspårning</span> - Dina framsteg sparas inte mellan sessioner</li>
              <li>• <span className="text-orange-200 font-medium calm:text-orange-800">Adaptiv coaching</span> - Mira kan inte lära sig dina preferenser</li>
              <li>• <span className="text-orange-200 font-medium calm:text-orange-800">Optimerad prestanda</span> - Längre laddningstider och sämre prestanda</li>
              <li>• <span className="text-blue-300 font-bold calm:text-blue-800">Rekommendation:</span> <strong>Acceptera alla för bäst upplevelse</strong></li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-600 calm:border-gray-300">
            <Button
              onClick={onClose}
              variant="outline"
              className="border-gray-400 text-gray-100 hover:bg-gray-700 calm:border-gray-400 calm:text-gray-700 calm:hover:bg-gray-100"
              data-testid="button-cancel-settings"
            >
              Avbryt
            </Button>
            <Button
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold calm:bg-blue-600 calm:hover:bg-blue-700"
              data-testid="button-save-settings"
            >
              💾 Spara inställningar
            </Button>
          </div>

          {/* Footer Links */}
          <div className="text-center text-sm text-gray-200 pt-4 border-t border-gray-600 calm:border-gray-300 calm:text-gray-600">
            Läs mer: {" "}
            <a href="/cookie-policy" className="text-blue-300 hover:underline calm:text-blue-700">
              Cookie Policy
            </a>
            {" • "}
            <a href="/privacy" className="text-blue-300 hover:underline calm:text-blue-700">
              Integritetspolicy
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}