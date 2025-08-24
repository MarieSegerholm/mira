import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Lock, Settings, BarChart3, Target, Cookie, Info } from "lucide-react";
import type { ConsentPreferences } from "./CookieBanner";
import { getCurrentConsent, saveConsent, DEFAULT_CONSENT } from "@/lib/consent";
import { validateCookieModalContrastAAA } from "@/lib/contrastUtils";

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
  // Use strict GDPR defaults - ensure non-essential categories start OFF
  const [preferences, setPreferences] = useState<ConsentPreferences>(() => {
    // Always start with strict defaults, then overlay any existing consent
    const strictDefaults = {
      necessary: true,
      analysis: false,
      personalization: false, 
      marketing: false,
      timestamp: Date.now(),
      version: '1.0'
    };
    
    // If user has previously given consent, respect it
    if (currentConsent && currentConsent.timestamp) {
      return currentConsent;
    }
    
    // Otherwise, enforce strict GDPR defaults
    return strictDefaults;
  });

  useEffect(() => {
    // Only update if we have explicit consent (not first time)
    if (currentConsent && currentConsent.timestamp) {
      setPreferences(currentConsent);
    } else {
      // Maintain strict defaults for new users
      setPreferences({
        necessary: true,
        analysis: false,
        personalization: false,
        marketing: false,
        timestamp: Date.now(),
        version: '1.0'
      });
    }
  }, [currentConsent]);

  // Run WCAG AA contrast validation in development
  useEffect(() => {
    if (isOpen && process.env.NODE_ENV === 'development') {
      // Small delay to ensure styles are applied
      const timer = setTimeout(() => {
        validateCookieModalContrastAAA();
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

  const getWarningMessage = (categoryId: string): string => {
    switch (categoryId) {
      case 'analysis':
        return 'Mindre insikter. Vi samlar inte in anonym data som förbättrar appen.';
      case 'personalization':
        return 'Mira blir mindre personlig. Aktivera för mer skräddarsydd hjälp.';
      case 'marketing':
        return 'Inga marknadsföringscookies. Du får ingen personaliserad marknadsföring.';
      default:
        return 'Vissa funktioner kan vara begränsade när denna kategori är inaktiverad.';
    }
  };

  const handleSave = () => {
    const finalPreferences = {
      ...preferences,
      timestamp: Date.now()
    };
    onSave(finalPreferences);
    
    // Dispatch consent change event for script gating
    window.dispatchEvent(new CustomEvent('mira-consent-changed', { detail: finalPreferences }));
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
    
    // Dispatch consent change event for script gating
    window.dispatchEvent(new CustomEvent('mira-consent-changed', { detail: allAccepted }));
  };

  const rejectAll = () => {
    // GDPR-compliant: Only strictly necessary cookies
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
    
    // Dispatch consent change event for script gating
    window.dispatchEvent(new CustomEvent('mira-consent-changed', { detail: onlyNecessary }));
  };

  const getColorClasses = (color: string) => {
    // WCAG 2.1 AAA compliant colors for both modes
    return 'border-[#6B7280] bg-[#111827] text-[#F3F4F6] calm:border-[#6B7280] calm:bg-[#0F172A] calm:text-[#F3F4F6]';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto bg-[#0F172A] text-[#FFFFFF] border border-[#6B7280] calm:bg-[#0B1220] calm:border-[#6B7280]">
        <DialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <Cookie className="h-5 w-5 text-[#FFFFFF]" />
            <DialogTitle className="text-xl font-semibold text-[#FFFFFF]">
              Cookie-inställningar
            </DialogTitle>
          </div>
          <DialogDescription className="text-base text-[#F3F4F6]">
            Välj vilka cookies du vill använda.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Quick Actions */}
          <div className="flex gap-3 p-3 bg-[#111827] rounded border border-[#6B7280] calm:bg-[#0F172A] calm:border-[#6B7280]">
            <Button
              onClick={acceptAll}
              className="bg-[#166534] hover:bg-[#14532D] text-[#FFFFFF] px-4 py-2 min-h-[44px] text-base font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD] calm:bg-[#14532D] calm:hover:bg-[#0F3F24] calm:text-[#FFFFFF]"
              data-testid="button-accept-all-detailed"
            >
              Acceptera alla
            </Button>
            <Button
              onClick={rejectAll}
              className="bg-[#6B7280] hover:bg-[#4B5563] text-[#FFFFFF] px-4 py-2 min-h-[44px] text-base font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD] calm:bg-[#4B5563] calm:hover:bg-[#374151] calm:text-[#FFFFFF]"
              data-testid="button-reject-all-detailed"
            >
              Avböj alla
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
                          <h3 className="font-semibold text-[#FFFFFF] text-xl">
                            {category.name}
                          </h3>
                          {category.required && (
                            <Badge variant="secondary" className="bg-[#065F46] text-[#ECFDF5] border-[#065F46] text-xs calm:bg-[#065F46] calm:text-[#ECFDF5] calm:border-[#065F46]">
                              Krävs
                            </Badge>
                          )}
                        </div>
                        <p className="text-[#F3F4F6] text-base leading-relaxed">
                          {category.description}
                        </p>
                        
                        {/* Disabled notice when category is OFF */}
                        {!preferences[category.id] && (
                          <div className="mt-3 p-3 bg-[#78350F] text-[#FFFBEB] rounded-md calm:bg-[#7C2D12] calm:text-[#FFF7ED]">
                            <div className="flex items-start gap-2 mb-2">
                              <span className="text-[#FCD34D] mt-0.5">⚠️</span>
                              <div className="flex-1">
                                <p className="text-base">
                                  {getWarningMessage(category.id)}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2 mt-3">
                              <button
                                onClick={() => updatePreference(category.id, true)}
                                className="text-[#FFFBEB] hover:text-[#FFFFFF] underline text-sm font-medium calm:text-[#FFF7ED] calm:hover:text-[#FFFFFF]"
                                data-testid={`button-enable-${category.id}`}
                              >
                                Aktivera
                              </button>
                              <span className="text-[#FFFBEB] text-sm calm:text-[#FFF7ED]">•</span>
                              <button
                                className="text-[#FFFBEB] hover:text-[#FFFFFF] underline text-sm font-medium calm:text-[#FFF7ED] calm:hover:text-[#FFFFFF]"
                                data-testid={`button-keep-disabled-${category.id}`}
                              >
                                Behåll av
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex-shrink-0">
                      <Switch
                        role="switch"
                        aria-checked={preferences[category.id]}
                        aria-disabled={category.required}
                        checked={preferences[category.id]}
                        onCheckedChange={(checked) => updatePreference(category.id, checked)}
                        disabled={category.required}
                        data-testid={`switch-${category.id}`}
                        data-toggle={category.id}
                        className={`focus-visible:ring-2 focus-visible:ring-[#93C5FD] focus-visible:ring-offset-2 ${
                          preferences[category.id] 
                            ? 'data-[state=checked]:bg-[#16A34A]'
                            : 'data-[state=unchecked]:bg-[#D97706] calm:data-[state=unchecked]:bg-[#B45309] data-[state=unchecked]:border data-[state=unchecked]:border-[#F59E0B] calm:data-[state=unchecked]:border-[#D97706]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Details */}
                  <div className="pt-4 border-t border-[#6B7280]">
                    <div>
                      <h4 className="font-medium text-[#FFFFFF] text-lg mb-2 flex items-center gap-2">
                        <Info className="h-4 w-4" />
                        Användningsområden
                      </h4>
                      <ul className="text-base text-[#F3F4F6] space-y-1">
                        {category.purposes.map((purpose, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-current">•</span>
                            <span>{purpose}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3">
                        <a 
                          href="/cookie-policy" 
                          className="text-[#BFDBFE] hover:text-[#FFFFFF] underline text-sm focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD]"
                          data-testid="link-cookie-details"
                        >
                          Visa detaljer i cookiepolicyn
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>


          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-[#6B7280] calm:border-[#6B7280]">
            <Button
              onClick={onClose}
              variant="outline"
              className="bg-transparent text-[#FFFFFF] border border-[#E5E7EB] hover:bg-[#1F2937] min-h-[44px] text-base font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD]"
              data-testid="button-cancel-settings"
            >
              Avbryt
            </Button>
            <Button
              onClick={handleSave}
              className="bg-[#166534] hover:bg-[#14532D] text-[#FFFFFF] min-h-[44px] text-base font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD]"
              data-testid="button-save-settings"
            >
              Spara
            </Button>
          </div>

          {/* Footer Links */}
          <div className="text-center text-base text-[#F3F4F6] pt-4 border-t border-[#6B7280]">
            Läs mer: {" "}
            <a href="/cookie-policy" className="text-[#BFDBFE] hover:text-[#FFFFFF] underline focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD]">
              Cookie Policy
            </a>
            {" • "}
            <a href="/privacy" className="text-[#BFDBFE] hover:text-[#FFFFFF] underline focus:outline-2 focus:outline-offset-2 focus:outline-[#93C5FD]">
              Integritetspolicy
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}