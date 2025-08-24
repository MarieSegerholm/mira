import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Lock, Settings, BarChart3, Target, Cookie, Info } from "lucide-react";
import type { ConsentPreferences } from "./CookieBanner";
import { validateCookieModalContrast } from "@/lib/contrastUtils";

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
  disabledNotice?: string; // Notice shown when this category is disabled
  icon: React.ReactNode;
  required: boolean;
  color: string;
  examples: string[];
  purposes: string[];
}

const COOKIE_CATEGORIES: CookieCategory[] = [
  {
    id: 'necessary',
    name: 'Strikt nödvändiga (krävs)',
    description: 'Säker inloggning, drift och skydd mot missbruk.',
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
    id: 'analysis',
    name: 'Analys & forskning – Förbättrar Mira',
    description: 'Hjälp oss förstå mönster hos kvinnor med ADHD. Data är alltid anonymiserad.',
    disabledNotice: 'Du kan använda Mira, men vi samlar inte in anonym data som förbättrar appen för dig och andra.',
    icon: <BarChart3 className="h-5 w-5" />,
    required: false,
    color: 'warning',
    examples: ['_analytics_session', 'usage_patterns', 'feature_effectiveness'],
    purposes: [
      'Förstå ADHD-mönster hos kvinnor',
      'Förbättra AI-coachens råd',
      'Identifiera vilka funktioner som hjälper mest',
      'Utveckla bättre ADHD-stöd'
    ]
  },
  {
    id: 'personalization',
    name: 'Personlig coachning – Förbättrar Mira',
    description: 'Bättre råd och tips anpassade till din vardag.',
    disabledNotice: 'Mira blir mindre personlig. Aktivera för att få mer skräddarsydd hjälp.',
    icon: <Settings className="h-5 w-5" />,
    required: false,
    color: 'info',
    examples: ['coaching_preferences', 'personal_patterns', 'adaptive_responses'],
    purposes: [
      'Anpassa råd till din ADHD-typ',
      'Kom ihåg vad som fungerar för dig',
      'Förbättra coaching-kvalitet',
      'Skräddarsydd ADHD-stöd'
    ]
  },
  {
    id: 'marketing',
    name: 'Marknadsföring',
    description: 'Gör att vi kan ge relevanta erbjudanden. Avstängt påverkar inte Mira som coach.',
    icon: <Target className="h-5 w-5" />,
    required: false,
    color: 'accent',
    examples: ['marketing_id', 'campaign_tracking', 'conversion_pixel'],
    purposes: [
      'Relevanta erbjudanden',
      'Information om nya funktioner',
      'ADHD-relaterat innehåll',
      'Partnerskap med ADHD-organisationer'
    ]
  }
];

export function CookieSettings({ isOpen, onClose, currentConsent, onSave }: CookieSettingsProps) {
  const [preferences, setPreferences] = useState<ConsentPreferences>(currentConsent);

  useEffect(() => {
    setPreferences(currentConsent);
  }, [currentConsent]);

  // Run WCAG AA contrast validation in development
  useEffect(() => {
    if (isOpen && process.env.NODE_ENV === 'development') {
      // Small delay to ensure styles are applied
      const timer = setTimeout(() => {
        validateCookieModalContrast();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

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
      analysis: true,
      personalization: true,
      marketing: true,
      timestamp: Date.now(),
      version: '1.0'
    };
    setPreferences(allAccepted);
    onSave(allAccepted);
  };

  const rejectAll = () => {
    // GDPR-kompatibel: Endast strikt nödvändiga cookies
    const onlyNecessary: ConsentPreferences = {
      necessary: true,
      analysis: false, // Explicit refusal
      personalization: false, // Explicit refusal 
      marketing: false, // Explicit refusal
      timestamp: Date.now(),
      version: '1.0'
    };
    setPreferences(onlyNecessary);
    onSave(onlyNecessary);
  };

  const getColorClasses = (color: string) => {
    // WCAG 2.1 AA compliant colors for NORMAL mode
    return 'border-[#374151] bg-[#1F2937] text-[#E5E7EB] calm:border-gray-400 calm:bg-gray-100 calm:text-gray-700';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto bg-[#111827] text-[#F9FAFB] border border-[#374151] calm:bg-gray-50 calm:border-gray-400 calm:text-gray-900">
        <DialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <Cookie className="h-5 w-5 text-[#E5E7EB] calm:text-gray-600" />
            <DialogTitle className="text-lg text-[#FFFFFF] calm:text-gray-700">
              Cookie-inställningar
            </DialogTitle>
          </div>
          <DialogDescription className="text-[#E5E7EB] text-sm calm:text-gray-600">
            Välj vilka cookies du vill använda.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Quick Actions */}
          <div className="flex gap-3 p-3 bg-[#1F2937] rounded border border-[#374151] calm:bg-gray-100 calm:border-gray-400">
            <Button
              onClick={acceptAll}
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 min-h-[44px] text-base font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD] calm:bg-gray-300 calm:hover:bg-gray-400 calm:text-gray-800"
              data-testid="button-accept-all-detailed"
            >
              Acceptera alla
            </Button>
            <Button
              onClick={rejectAll}
              variant="outline"
              className="bg-[#374151] text-[#E5E7EB] border border-[#6B7280] cursor-not-allowed min-h-[44px] text-base font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD] calm:border-gray-400 calm:text-gray-700 calm:hover:bg-gray-100"
              data-testid="button-reject-all-detailed"
            >
              Endast nödvändiga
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
                          <h3 className="font-semibold text-[#FFFFFF] text-lg calm:text-gray-900">
                            {category.name}
                          </h3>
                          {category.required && (
                            <Badge variant="secondary" className="bg-[#065F46] text-[#ECFDF5] border-[#065F46] text-xs calm:bg-green-600 calm:text-white calm:border-green-500">
                              Krävs
                            </Badge>
                          )}
                        </div>
                        <p className="text-[#E5E7EB] text-sm leading-relaxed calm:text-gray-700">
                          {category.description}
                        </p>
                        
                        {/* Disabled notice when category is OFF */}
                        {!preferences[category.id] && category.disabledNotice && (
                          <div className="mt-3 p-3 bg-[#451A03] border border-[#92400E] rounded-md">
                            <p className="text-[#FEF3C7] text-sm calm:text-yellow-800">
                              ⚠️ {category.disabledNotice}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex-shrink-0">
                      <Switch
                        checked={preferences[category.id]}
                        onCheckedChange={(checked) => updatePreference(category.id, checked)}
                        disabled={category.required}
                        data-testid={`switch-${category.id}`}
                        className="data-[state=checked]:bg-[#10B981] data-[state=unchecked]:bg-[#4B5563] focus-visible:ring-2 focus-visible:ring-[#93C5FD] focus-visible:ring-offset-2"
                      />
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-current/10">
                    <div>
                      <h4 className="font-medium text-[#FFFFFF] text-sm mb-2 flex items-center gap-2 calm:text-gray-900">
                        <Info className="h-4 w-4" />
                        Användningsområden
                      </h4>
                      <ul className="text-xs text-[#D1D5DB] space-y-1 calm:text-gray-600">
                        {category.purposes.map((purpose, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-current">•</span>
                            <span>{purpose}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-[#FFFFFF] text-sm mb-2 flex items-center gap-2 calm:text-gray-900">
                        <Cookie className="h-4 w-4" />
                        Exempel på cookies
                      </h4>
                      <ul className="text-xs text-[#D1D5DB] space-y-1 calm:text-gray-600">
                        {category.examples.map((example, index) => (
                          <li key={index} className="font-mono bg-[#0B1324] text-[#E5E7EB] border border-[#374151] px-2 py-1 rounded calm:bg-gray-100 calm:text-gray-800">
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


          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-[#374151] calm:border-gray-300">
            <Button
              onClick={onClose}
              variant="outline"
              className="bg-transparent text-[#E5E7EB] border border-[#9CA3AF] hover:bg-[#374151] min-h-[44px] text-base font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD] calm:border-gray-400 calm:text-gray-700 calm:hover:bg-gray-100"
              data-testid="button-cancel-settings"
            >
              Avbryt
            </Button>
            <Button
              onClick={handleSave}
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white min-h-[44px] text-base font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD] calm:bg-gray-300 calm:hover:bg-gray-400 calm:text-gray-800"
              data-testid="button-save-settings"
            >
              Spara
            </Button>
          </div>

          {/* Footer Links */}
          <div className="text-center text-sm text-[#D1D5DB] pt-4 border-t border-[#374151] calm:border-gray-300 calm:text-gray-600">
            Läs mer: {" "}
            <a href="/cookie-policy" className="text-[#93C5FD] hover:text-white focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD] calm:text-blue-700">
              Cookie Policy
            </a>
            {" • "}
            <a href="/privacy" className="text-[#93C5FD] hover:text-white focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD] calm:text-blue-700">
              Integritetspolicy
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}