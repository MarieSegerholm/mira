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
    const consentData = {
      ...preferences,
      timestamp: Date.now(),
      version: '1.0'
    };
    
    localStorage.setItem('mira_cookie_consent', JSON.stringify(consentData));
    setConsent(consentData);
    setIsVisible(false);
    setShowSettings(false);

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
    saveConsent({
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
      timestamp: Date.now(),
      version: '1.0'
    });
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
          <Card className="mx-auto max-w-4xl bg-panel/95 backdrop-blur-lg border border-gray-600">
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <Cookie className="h-8 w-8 text-accent" />
                </div>
                
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">
                      🍪 Vi använder cookies för en bättre upplevelse
                    </h3>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      Vi använder cookies och liknande teknologier för att förbättra din upplevelse, 
                      tillhandahålla personliga funktioner och analysera användning. Vissa cookies 
                      är nödvändiga för att webbplatsen ska fungera.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="bg-success/20 text-success border-success/30">
                      🔒 Nödvändiga
                    </Badge>
                    <Badge variant="outline" className="border-info/30 text-info">
                      ⚙️ Funktionella
                    </Badge>
                    <Badge variant="outline" className="border-warning/30 text-warning">
                      📊 Analytics
                    </Badge>
                    <Badge variant="outline" className="border-accent/30 text-accent">
                      🎯 Marknadsföring
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button
                      onClick={acceptAll}
                      className="bg-accent hover:bg-accent/80"
                      data-testid="button-accept-all-cookies"
                    >
                      Acceptera alla
                    </Button>
                    
                    <Button
                      onClick={acceptNecessaryOnly}
                      variant="outline"
                      className="border-gray-600 hover:bg-panel/50"
                      data-testid="button-accept-necessary-cookies"
                    >
                      Endast nödvändiga
                    </Button>
                    
                    <Button
                      onClick={() => {
                        console.log('Anpassa val clicked, setting showSettings to true');
                        setShowSettings(true);
                      }}
                      variant="ghost"
                      className="text-gray-300 hover:text-white"
                      data-testid="button-cookie-settings"
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      Anpassa val
                    </Button>
                  </div>

                  <div className="text-xs text-gray-400">
                    Läs mer i vår{" "}
                    <a href="/cookie-policy" className="text-accent hover:underline">
                      Cookie Policy
                    </a>{" "}
                    och{" "}
                    <a href="/privacy" className="text-accent hover:underline">
                      Integritetspolicy
                    </a>
                  </div>
                </div>

                <Button
                  onClick={() => setIsVisible(false)}
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-white"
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
          onClose={() => {
            console.log('Closing cookie settings');
            setShowSettings(false);
          }}
          currentConsent={consent}
          onSave={(newConsent) => {
            console.log('Saving consent from settings:', newConsent);
            saveConsent(newConsent);
            setShowSettings(false);
          }}
        />
      )}
      {/* Debug info */}
      {showSettings && <div style={{position: 'fixed', top: '10px', right: '10px', background: 'red', color: 'white', padding: '5px', zIndex: 9999}}>Settings Open: {showSettings.toString()}</div>}
    </>
  );
}