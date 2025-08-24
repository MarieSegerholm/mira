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
    console.log(`Updating ${category} to ${value}`);
    setPreferences(prev => {
      const updated = {
        ...prev,
        [category]: value,
        timestamp: Date.now() // Update timestamp when preferences change
      };
      console.log('Updated preferences:', updated);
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
    const onlyNecessary: ConsentPreferences = {
      necessary: true,
      functional: false,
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
      case 'success': return 'border-success/30 bg-success/5 text-success';
      case 'info': return 'border-info/30 bg-info/5 text-info';
      case 'warning': return 'border-warning/30 bg-warning/5 text-warning';
      case 'accent': return 'border-accent/30 bg-accent/5 text-accent';
      default: return 'border-gray-300 bg-gray/5 text-gray-300';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-panel backdrop-blur-lg border-2 border-gray-500 shadow-2xl cookie-settings-dialog">
        <DialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <Cookie className="h-6 w-6 text-accent" />
            <DialogTitle className="text-xl text-white">
              Cookie-inställningar
            </DialogTitle>
          </div>
          <DialogDescription className="text-white/90 text-sm">
            Hantera dina cookie-preferenser för en personlig upplevelse som respekterar din integritet.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-3 p-4 bg-accent/5 rounded-lg border border-accent/20">
            <Button
              onClick={acceptAll}
              className="bg-accent hover:bg-accent/80"
              data-testid="button-accept-all-detailed"
            >
              Acceptera alla
            </Button>
            <Button
              onClick={rejectAll}
              variant="outline"
              className="border-gray-600 hover:bg-panel/50"
              data-testid="button-reject-all-detailed"
            >
              Avvisa alla icke-nödvändiga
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
                            <Badge variant="secondary" className="bg-success/20 text-success border-success/30 text-xs">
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
                          <li key={index} className="font-mono bg-black/20 px-2 py-1 rounded text-white/80">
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
          <div className="bg-info/10 border border-info/20 p-4 rounded-lg">
            <h4 className="font-medium text-white mb-2">💡 Viktigt att veta</h4>
            <ul className="text-sm text-white/80 space-y-2">
              <li>• Du kan ändra dina val när som helst via cookie-inställningarna</li>
              <li>• Nödvändiga cookies kan inte stängas av utan att påverka grundfunktioner</li>
              <li>• Vi lagrar dina preferenser i 13 månader</li>
              <li>• Vissa funktioner kan begränsas om du avvisar cookies</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-600">
            <Button
              onClick={onClose}
              variant="outline"
              className="border-gray-600"
              data-testid="button-cancel-settings"
            >
              Avbryt
            </Button>
            <Button
              onClick={handleSave}
              className="bg-accent hover:bg-accent/80"
              data-testid="button-save-settings"
            >
              Spara inställningar
            </Button>
          </div>

          {/* Footer Links */}
          <div className="text-center text-sm text-white/70 pt-4 border-t border-gray-600">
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