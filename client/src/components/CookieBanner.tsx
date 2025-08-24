import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, Settings, Cookie } from "lucide-react";
import { CookieSettings } from "@/components/CookieSettings";

export type ConsentType = 'necessary' | 'functional' | 'analytics' | 'marketing';

export interface ConsentPreferences {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: number;
  version: string;
}

const DEFAULT_CONSENT: ConsentPreferences = {
  necessary: true, // Always true - required for basic functionality
  functional: false,
  analytics: false,
  marketing: false,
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
      functional: true,
      analytics: true,
      marketing: true,
      timestamp: Date.now(),
      version: '1.0'
    };
    console.log('🟢 Saving consent:', allAccepted);
    saveConsent(allAccepted);
  };

  const acceptNecessaryOnly = () => {
    // GDPR-kompatibel: Samla in functional som \"nödvändigt\" för app-funktionalitet
    saveConsent({
      necessary: true,
      functional: true, // Legitimt intresse för ADHD-app funktionalitet
      analytics: false,
      marketing: false,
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
        <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
          <Card className="mx-auto max-w-4xl bg-gray-800 border border-gray-600 shadow-lg calm:bg-gray-50 calm:border-gray-400">
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <Cookie className="h-6 w-6 text-gray-400 calm:text-gray-600" />
                </div>
                
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-100 mb-2 calm:text-gray-700">
                      Cookies
                    </h3>
                    <p className="text-gray-300 text-sm calm:text-gray-600">
                      Vi använder cookies för funktionalitet och förbättringar.
                    </p>
                  </div>


                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <Button
                      onClick={acceptAll}
                      className="bg-gray-700 hover:bg-gray-600 text-gray-100 px-6 py-2 calm:bg-gray-200 calm:hover:bg-gray-300 calm:text-gray-800"
                      data-testid="button-accept-all-cookies"
                    >
                      Acceptera alla
                    </Button>
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={acceptNecessaryOnly}
                        variant="outline"
                        size="sm"
                        className="border-gray-500 text-gray-300 hover:bg-gray-700 text-sm calm:border-gray-400 calm:text-gray-600 calm:hover:bg-gray-100"
                        data-testid="button-accept-necessary-cookies"
                      >
                        Avböj
                      </Button>
                      
                      <Button
                        onClick={() => setShowSettings(true)}
                        variant="ghost"
                        size="sm"
                        className="text-gray-400 hover:text-gray-200 text-sm calm:text-gray-500 calm:hover:text-gray-700"
                        data-testid="button-cookie-settings"
                      >
                        Inställningar
                      </Button>
                    </div>
                  </div>

                  <div className="text-xs text-gray-300 calm:text-gray-600">
                    Läs mer i vår{" "}
                    <a href="/cookie-policy" className="text-blue-300 hover:underline calm:text-blue-700">
                      Cookie Policy
                    </a>{" "}
                    och{" "}
                    <a href="/privacy" className="text-blue-300 hover:underline calm:text-blue-700">
                      Integritetspolicy
                    </a>
                  </div>
                </div>

                <Button
                  onClick={() => setIsVisible(false)}
                  variant="ghost"
                  size="sm"
                  className="text-gray-300 hover:text-gray-100 calm:text-gray-600 calm:hover:text-gray-800"
                  data-testid="button-close-banner"
                >
                  <X className="h-4 w-4" />
                </Button>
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