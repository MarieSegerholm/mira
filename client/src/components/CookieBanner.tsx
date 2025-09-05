import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, Settings, Cookie } from "lucide-react";
import { CookieSettings } from "@/components/CookieSettings";
import fokusNuLogo from '@/assets/fokusnu-logo.png';

export type ConsentType = 'necessary' | 'analysis' | 'personalization' | 'marketing';

export interface ConsentPreferences {
  necessary: boolean;
  analysis: boolean; // renamed from analytics
  personalization: boolean; // renamed from functional  
  marketing: boolean;
  timestamp: number;
  version: string;
}

const DEFAULT_CONSENT: ConsentPreferences = {
  necessary: true, // Always true - required for basic functionality
  analysis: false, // OFF by default per GDPR requirements
  personalization: false, // OFF by default per GDPR requirements
  marketing: false, // OFF by default per GDPR requirements
  timestamp: Date.now(),
  version: '1.0'
};

export function CookieBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [consent, setConsent] = useState<ConsentPreferences>(DEFAULT_CONSENT);

  useEffect(() => {
    // Check if user has already given consent
    const storedConsent = localStorage.getItem('mira_cookie_consent');
    if (!storedConsent) {
      setIsVisible(true);
    } else {
      try {
        const parsed = JSON.parse(storedConsent);
        setConsent(parsed);
      } catch {
        setIsVisible(true);
      }
    }
  }, []);

  const saveConsent = (preferences: ConsentPreferences) => {
    console.log('saveConsent called with:', preferences);
    const consentData = {
      ...preferences,
      timestamp: Date.now(),
      version: '1.0'
    };
    
    console.log('Saving to localStorage:', consentData);
    localStorage.setItem('mira_cookie_consent', JSON.stringify(consentData));
    setConsent(consentData);
    setIsVisible(false);
    setShowSettings(false);
    console.log('Cookie banner should be hidden now');

    // Send consent to backend for GDPR compliance
    saveConsentToBackend(consentData);
  };

  const saveConsentToBackend = async (preferences: ConsentPreferences) => {
    try {
      // Try to get current user ID from localStorage or use anonymous
      const userSession = localStorage.getItem('user_session');
      let userId = 'anonymous-user';
      
      if (userSession) {
        try {
          const session = JSON.parse(userSession);
          userId = session.userId || 'anonymous-user';
        } catch {
          // Invalid session, keep anonymous
        }
      }

      await fetch('/api/user/consents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify({
          consentType: 'cookies',
          consentVersion: preferences.version,
          isGranted: true,
          metadata: JSON.stringify(preferences)
        })
      });
    } catch (error) {
      console.warn('Failed to save consent to backend:', error);
    }
  };

  const acceptAll = () => {
    console.log('🟢 Acceptera alla clicked!');
    const allAccepted = {
      necessary: true,
      analysis: true,
      personalization: true,
      marketing: true,
      timestamp: Date.now(),
      version: '1.0'
    };
    console.log('🟢 Saving consent:', allAccepted);
    saveConsent(allAccepted);
  };

  const acceptNecessaryOnly = () => {
    // GDPR-kompatibel: Endast strikt nödvändiga cookies
    saveConsent({
      necessary: true,
      analysis: false, // Explicit refusal
      personalization: false, // Explicit refusal
      marketing: false, // Explicit refusal
      timestamp: Date.now(),
      version: '1.0'
    });
  };

  if (!isVisible && !showSettings) {
    return null;
  }

  return (
    <>
      {isVisible && (
        <div className="fixed bottom-0 left-0 right-0 z-50 p-3 sm:p-4">
          <Card className="mx-auto max-w-6xl bg-white border border-gray-300 shadow-lg calm:bg-white calm:border-gray-300">
            <div className="p-4 sm:p-6">
              
              {/* Desktop layout */}
              <div className="hidden lg:flex items-center justify-between gap-8">
                {/* Logga till vänster */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <img 
                    src={fokusNuLogo} 
                    alt="FokusNu logo" 
                    className="h-8"
                  />
                </div>
                
                {/* Text i mitten */}
                <div className="flex-1 max-w-md">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 calm:text-gray-900">
                    Hjälp oss göra Mira bättre för kvinnor med ADHD
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed calm:text-gray-700">
                    Vi använder kakor för personliga råd och anonymiserad forskning. Vi säljer aldrig din data. Du kan ändra ditt val när som helst.
                  </p>
                </div>

                {/* Knappar till höger */}
                <div className="flex gap-3 flex-shrink-0">
                  <Button
                    onClick={acceptNecessaryOnly}
                    variant="outline"
                    size="default"
                    data-testid="button-accept-necessary-cookies"
                  >
                    Avböj
                  </Button>
                  
                  <Button
                    onClick={() => setShowSettings(true)}
                    variant="secondary"
                    size="default"
                    data-testid="button-cookie-settings"
                  >
                    Anpassa
                  </Button>
                  
                  <Button
                    onClick={acceptAll}
                    variant="primary"
                    size="default"
                    data-testid="button-accept-all-cookies"
                  >
                    Acceptera alla
                  </Button>
                </div>
              </div>

              {/* Mobile layout */}
              <div className="lg:hidden space-y-4">
                {/* Logo och titel */}
                <div className="flex items-center gap-3 justify-center">
                  <img 
                    src={fokusNuLogo} 
                    alt="FokusNu logo" 
                    className="h-6 sm:h-8"
                  />
                </div>
                
                {/* Text */}
                <div className="text-center">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 calm:text-gray-900">
                    Hjälp oss göra Mira bättre för kvinnor med ADHD
                  </h3>
                  <p className="text-gray-600 text-xs sm:text-sm leading-relaxed calm:text-gray-700">
                    Vi använder kakor för personliga råd och anonymiserad forskning. Vi säljer aldrig din data. Du kan ändra ditt val när som helst.
                  </p>
                </div>

                {/* Knappar - staplad layout för mobil */}
                <div className="space-y-2 sm:space-y-3">
                  <Button
                    onClick={acceptAll}
                    variant="primary"
                    size="default"
                    className="w-full h-11 text-sm font-medium"
                    data-testid="button-accept-all-cookies"
                  >
                    Acceptera alla
                  </Button>
                  
                  <div className="flex gap-2 sm:gap-3">
                    <Button
                      onClick={acceptNecessaryOnly}
                      variant="outline"
                      size="default"
                      className="flex-1 h-10 text-xs sm:text-sm"
                      data-testid="button-accept-necessary-cookies"
                    >
                      Avböj
                    </Button>
                    
                    <Button
                      onClick={() => setShowSettings(true)}
                      variant="secondary"
                      size="default"
                      className="flex-1 h-10 text-xs sm:text-sm"
                      data-testid="button-cookie-settings"
                    >
                      Anpassa
                    </Button>
                  </div>
                </div>
              </div>

            </div>
          </Card>
        </div>
      )}

      {showSettings && (
        <CookieSettings
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
          currentConsent={consent}
          onSave={(newConsent) => {
            saveConsent(newConsent);
            setShowSettings(false);
          }}
        />
      )}
    </>
  );
}