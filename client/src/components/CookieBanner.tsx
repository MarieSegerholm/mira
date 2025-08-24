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
    saveConsent({
      necessary: true,
      functional: false,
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
          <Card className="mx-auto max-w-4xl glass-card border-2 border-white/20 shadow-2xl">
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <Cookie className="h-8 w-8 text-fokus-yellow" />
                </div>
                
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      🍪 Vi använder cookies för en bättre upplevelse
                    </h3>
                    <p className="text-white/90 text-sm leading-relaxed">
                      Vi använder cookies och liknande teknologier för att förbättra din upplevelse, 
                      tillhandahålla personliga funktioner och analysera användning. Vissa cookies 
                      är nödvändiga för att webbplatsen ska fungera.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-400/30">
                      🔒 Nödvändiga
                    </Badge>
                    <Badge variant="outline" className="border-purple-400/50 text-purple-300 bg-purple-400/15">
                      ⚙️ Funktionella
                    </Badge>
                    <Badge variant="outline" className="border-pink-400/50 text-pink-300 bg-pink-400/15">
                      📊 Analytics
                    </Badge>
                    <Badge variant="outline" className="border-yellow-400/50 text-yellow-300 bg-yellow-400/15">
                      🎯 Marknadsföring
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button
                      onClick={acceptAll}
                      className="bg-green-500 hover:bg-green-600 text-white font-semibold text-lg px-6 py-3 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-200"
                      data-testid="button-accept-all-cookies"
                    >
                      ✅ Acceptera alla
                    </Button>
                    
                    <Button
                      onClick={acceptNecessaryOnly}
                      variant="outline"
                      className="border-white/30 text-white hover:bg-white/10"
                      data-testid="button-accept-necessary-cookies"
                    >
                      Endast nödvändiga
                    </Button>
                    
                    <Button
                      onClick={() => setShowSettings(true)}
                      variant="ghost"
                      className="text-white/70 hover:text-white"
                      data-testid="button-cookie-settings"
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Anpassa val
                    </Button>
                  </div>

                  <div className="text-xs text-white/60">
                    Läs mer i vår{" "}
                    <a href="/cookie-policy" className="text-fokus-yellow hover:underline">
                      Cookie Policy
                    </a>{" "}
                    och{" "}
                    <a href="/privacy" className="text-fokus-yellow hover:underline">
                      Integritetspolicy
                    </a>
                  </div>
                </div>

                <Button
                  onClick={() => setIsVisible(false)}
                  variant="ghost"
                  size="sm"
                  className="text-white/70 hover:text-white"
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