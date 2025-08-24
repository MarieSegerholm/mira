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
          <Card className="mx-auto max-w-4xl bg-gray-900 border-2 border-gray-600 shadow-2xl calm:bg-white calm:border-gray-300">
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <Cookie className="h-8 w-8 text-orange-400 calm:text-orange-600" />
                </div>
                
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-3 calm:text-gray-900">
                      🍪 Få den bästa upplevelsen av Mira
                    </h3>
                    <p className="text-gray-100 text-base leading-relaxed calm:text-gray-800">
                      Vi använder cookies för att ge dig personliga rekommendationer, 
                      spara dina framsteg och förbättra din ADHD-coaching. 
                      <span className="text-white font-bold calm:text-gray-900">Acceptera alla för den bästa upplevelsen.</span>
                    </p>
                  </div>

                  <div className="text-sm text-gray-300 mb-3 font-medium calm:text-gray-600">
                    Inkluderar: Nödvändiga • Funktionalitet • Personalisering • Analys
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <Button
                      onClick={acceptAll}
                      className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-xl transform hover:scale-105 transition-all duration-300 flex-1 sm:flex-none"
                      data-testid="button-accept-all-cookies"
                    >
                      🚀 Acceptera alla - Bäst upplevelse!
                    </Button>
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={acceptNecessaryOnly}
                        variant="outline"
                        size="sm"
                        className="border-gray-400 text-gray-200 hover:bg-gray-700 text-sm calm:border-gray-400 calm:text-gray-700 calm:hover:bg-gray-100"
                        data-testid="button-accept-necessary-cookies"
                      >
                        Endast nödvändiga
                      </Button>
                      
                      <Button
                        onClick={() => setShowSettings(true)}
                        variant="ghost"
                        size="sm"
                        className="text-gray-300 hover:text-gray-100 text-sm calm:text-gray-600 calm:hover:text-gray-800"
                        data-testid="button-cookie-settings"
                      >
                        <Settings className="h-3 w-3 mr-1" />
                        Anpassa
                      </Button>
                    </div>
                  </div>

                  <div className="text-xs text-gray-400 calm:text-gray-600">
                    Läs mer i vår{" "}
                    <a href="/cookie-policy" className="text-blue-400 hover:underline calm:text-blue-600">
                      Cookie Policy
                    </a>{" "}
                    och{" "}
                    <a href="/privacy" className="text-blue-400 hover:underline calm:text-blue-600">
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