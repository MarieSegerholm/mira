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
          <Card className="mx-auto max-w-6xl bg-white border border-gray-300 shadow-lg calm:bg-white calm:border-gray-300">
            <div className="p-6">
              <div className="flex items-center justify-between gap-8">
                {/* Logga till vänster */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-lg">🦋</span>
                    </div>
                    <span className="text-xl font-bold text-gray-900 calm:text-gray-900">FokusNu</span>
                  </div>
                </div>
                
                {/* Text i mitten */}
                <div className="flex-1 max-w-md">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 calm:text-gray-900">
                    Den här webbplatsen använder cookies
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed calm:text-gray-700">
                    Vi använder cookies för att personalisera innehåll och annonser, tillhandahålla funktioner för sociala medier och analysera vår trafik.
                  </p>
                </div>

                {/* Knappar till höger */}
                <div className="flex gap-3 flex-shrink-0">
                  <Button
                    onClick={acceptNecessaryOnly}
                    variant="outline"
                    className="border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-2 font-medium calm:border-gray-400 calm:text-gray-800 calm:hover:bg-gray-100"
                    data-testid="button-accept-necessary-cookies"
                  >
                    Avböj
                  </Button>
                  
                  <Button
                    onClick={() => setShowSettings(true)}
                    variant="outline"
                    className="border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-2 font-medium calm:border-gray-400 calm:text-gray-800 calm:hover:bg-gray-100"
                    data-testid="button-cookie-settings"
                  >
                    Anpassa
                  </Button>
                  
                  <Button
                    onClick={acceptAll}
                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-2 font-medium calm:bg-green-600 calm:hover:bg-green-700"
                    data-testid="button-accept-all-cookies"
                  >
                    Acceptera alla
                  </Button>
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