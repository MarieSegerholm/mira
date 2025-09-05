import { useState, useEffect } from "react";
import fokusNuLogo from "@/assets/fokusnu-logo.png";
import miraButterfly from "@/assets/mira-butterfly.png";
import MiraDrawer from "@/components/ui/MiraDrawer";
import ThemeToggle from "@/components/ThemeToggle";
import { Memory } from "@/lib/memory";
import { CookieSettings } from "@/components/CookieSettings";
import type { ConsentPreferences } from "@/components/CookieBanner";
import { useAuth } from "@/hooks/useAuth";
import { COMPANY } from "@/config/company";

interface LayoutProps {
  children: React.ReactNode;
  showHeader?: boolean;
}

export default function Layout({ children, showHeader = true }: LayoutProps) {
  const { user, signOut } = useAuth();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [colorBlindSafe, setColorBlindSafe] = useState(false);
  const [showCookieSettings, setShowCookieSettings] = useState(false);
  const [currentConsent, setCurrentConsent] = useState<ConsentPreferences>({
    necessary: true,
    analysis: false,
    personalization: false,
    marketing: false,
    timestamp: Date.now(),
    version: '1.0'
  });

  useEffect(() => {
    const loadPreferences = async () => {
      // Load color-blind safe preference
      const prefs = await Memory.getPrefs();
      const isColorBlindSafe = prefs.theme?.colorBlindSafe || false;
      setColorBlindSafe(isColorBlindSafe);
      
      // Apply color-blind safe class
      if (isColorBlindSafe) {
        document.body.classList.add('cb-safe');
      }
    };
    loadPreferences();

    // Load current consent preferences
    const storedConsent = localStorage.getItem('mira_cookie_consent');
    if (storedConsent) {
      try {
        const parsed = JSON.parse(storedConsent);
        setCurrentConsent(parsed);
      } catch {
        // Invalid stored consent, use defaults
      }
    }
  }, []);

  // Global keyboard navigation for better accessibility
  useEffect(() => {
    const handleGlobalKeyPress = (event: KeyboardEvent) => {
      // Only handle Enter key
      if (event.key !== 'Enter') return;
      
      const activeElement = document.activeElement as HTMLElement;
      if (!activeElement) return;

      // Don't interfere with form inputs where Enter has default behavior
      if (
        activeElement.tagName === 'INPUT' || 
        activeElement.tagName === 'TEXTAREA' ||
        activeElement.contentEditable === 'true' ||
        activeElement.closest('form')
      ) {
        return; // Let default behavior handle it
      }

      // Handle buttons, links, and interactive elements
      if (
        activeElement.tagName === 'BUTTON' ||
        activeElement.role === 'button' ||
        activeElement.tagName === 'A' ||
        activeElement.getAttribute('tabindex') === '0' ||
        activeElement.classList.contains('cursor-pointer')
      ) {
        event.preventDefault();
        activeElement.click();
      }
    };

    document.addEventListener('keydown', handleGlobalKeyPress);
    return () => {
      document.removeEventListener('keydown', handleGlobalKeyPress);
    };
  }, []);
  
  const handleColorBlindToggle = async () => {
    const newColorBlindSafe = !colorBlindSafe;
    setColorBlindSafe(newColorBlindSafe);
    
    // Apply/remove class
    if (newColorBlindSafe) {
      document.body.classList.add('cb-safe');
    } else {
      document.body.classList.remove('cb-safe');
    }
    
    // Update memory preferences
    const prefs = await Memory.getPrefs();
    Memory.setPrefs({
      ...prefs,
      theme: { 
        ...prefs.theme, 
        colorBlindSafe: newColorBlindSafe
      }
    });
  };

  const navigateToTab = (tab: string, directUrl?: string) => {
    if (directUrl) {
      window.location.href = directUrl;
    } else {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.location.href = url.toString();
    }
    setIsDrawerOpen(false);
  };

  const handleCookieSettingsOpen = () => {
    setShowCookieSettings(true);
    setIsDrawerOpen(false);
  };

  const handleCookieSettingsSave = (preferences: ConsentPreferences) => {
    setCurrentConsent(preferences);
    localStorage.setItem('mira_cookie_consent', JSON.stringify(preferences));
    setShowCookieSettings(false);
    
    // Save to backend as well
    saveConsentToBackend(preferences);
  };

  const resetCookieConsent = () => {
    localStorage.removeItem('mira_cookie_consent');
    setCurrentConsent({
      necessary: true,
      analysis: false,
      personalization: false,
      marketing: false,
      timestamp: Date.now(),
      version: '1.0'
    });
    window.location.reload();
  };

  const isDevelopment = import.meta.env.DEV;

  const saveConsentToBackend = async (preferences: ConsentPreferences) => {
    try {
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

  return (
    <div className="h-full text-white gradient-bg">
      {showHeader && (
        <header className="sticky top-0 z-50 glass-card">
          <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <img 
                src={fokusNuLogo} 
                alt="FokusNu logotyp" 
                className="h-5 sm:h-6 w-auto"
              />
            </div>
            
            <div className="flex items-center gap-2 sm:gap-4">
              {/* User Info - mobilanpassad */}
              {user && (
                <div className="flex items-center gap-2 text-xs sm:text-sm">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-r from-fokus-pink to-fokus-purple flex items-center justify-center text-white font-semibold text-xs">
                    {user.user_metadata?.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <span className="text-white/90 hidden sm:inline">
                    {user.user_metadata?.name || user.email?.split('@')[0]}
                  </span>
                </div>
              )}
              
              {/* Theme Toggle - mindre på mobil */}
              <div className="scale-90 sm:scale-100">
                <ThemeToggle />
              </div>

              {/* Menu Button - mobilanpassad */}
              <button 
                type="button"
                className="glass-card px-3 py-2 sm:px-4 sm:py-2 rounded-lg hover:bg-white hover:bg-opacity-20 transition-colors focus:outline-none focus:ring-2 focus:ring-fokus-purple"
                aria-label="Öppna meny"
                aria-expanded={isDrawerOpen}
                aria-controls="mira-drawer"
                data-testid="button-menu"
                onClick={() => setIsDrawerOpen(true)}
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </header>
      )}
      
      {/* Drawer */}
      <MiraDrawer
        open={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Meny"
      >
        <nav className="space-y-2" data-testid="drawer-nav">
          {[
            { id: 'idag', label: 'Idag', icon: '🏠' },
            { id: 'chatta', label: 'Chatta med Mira', icon: '💬' },
            { id: 'min-resa', label: 'Min utveckling', icon: '🚀', url: '/history' },
            { id: 'energi-nu', label: 'Energi nu', icon: '⚡' },
            { id: 'fokus-nu', label: 'Fokus nu!', icon: '🎯' },
            { id: 'cykelkalender', label: 'Min cykel', icon: '🌸' },
            { id: 'verktyg', label: 'Alla verktyg', icon: '🛠️' },
            { id: 'rutiner', label: 'Mina rutiner', icon: '🌟' },
            { id: 'systerhood', label: 'Systerhood', icon: '💕', url: '/community' },
            { id: 'mina-monster', label: 'Statistik', icon: '📊' },
            { id: 'upptack', label: 'Quiz & Test', icon: '🌈' }
          ].map((item: any) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToTab(item.id, item.url)}
              className="w-full flex items-center gap-3 p-3 sm:p-4 rounded-lg text-white hover:bg-gray-700 hover:bg-opacity-80 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-fokus-purple min-h-[48px] touch-manipulation"
              data-testid={`nav-${item.id}`}
            >
              <span className="text-lg sm:text-xl flex-shrink-0" role="img" aria-hidden="true">{item.icon}</span>
              <span className="font-medium text-sm sm:text-base leading-tight">{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="mt-8 pt-6 border-t border-white border-opacity-20 space-y-2">
          <button
            type="button"
            onClick={handleColorBlindToggle}
            className="w-full flex items-center gap-3 p-3 rounded-lg text-white hover:bg-gray-700 hover:bg-opacity-80 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-fokus-purple"
            data-testid="nav-colorblind-toggle"
            aria-label={colorBlindSafe ? 'Inaktivera färgblind-säkert läge' : 'Aktivera färgblind-säkert läge'}
          >
            <span className="text-xl" role="img" aria-hidden="true">
              {colorBlindSafe ? '👁️' : '🎨'}
            </span>
            <span className="font-medium">
              {colorBlindSafe ? 'Normal färgvisning' : 'Färgblind-säkert läge'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCookieSettingsOpen}
            className="w-full flex items-center gap-3 p-3 rounded-lg text-white hover:bg-gray-700 hover:bg-opacity-80 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-fokus-purple"
            data-testid="nav-cookie-settings"
          >
            <span className="text-xl" role="img" aria-hidden="true">🍪</span>
            <span className="font-medium">Cookie-inställningar</span>
          </button>

          {isDevelopment && (
            <button
              type="button"
              onClick={resetCookieConsent}
              className="w-full flex items-center gap-3 p-3 rounded-lg text-white hover:bg-red-700 hover:bg-opacity-80 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-red-500"
              data-testid="nav-reset-cookies"
            >
              <span className="text-xl" role="img" aria-hidden="true">🔄</span>
              <span className="font-medium">Återställ cookies (dev)</span>
            </button>
          )}
          
          {/* Authentication Section */}
          <div className="pt-4 border-t border-white border-opacity-20">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-700 bg-opacity-50">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-fokus-pink to-fokus-purple flex items-center justify-center text-white font-semibold">
                    {user.user_metadata?.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-white">
                      {user.user_metadata?.name || user.email?.split('@')[0]}
                    </div>
                    <div className="text-xs text-gray-400">{user.email}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setIsDrawerOpen(false);
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg text-white hover:bg-red-700 hover:bg-opacity-80 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-red-500"
                  data-testid="nav-logout"
                >
                  <span className="text-xl" role="img" aria-hidden="true">🚪</span>
                  <span className="font-medium">Logga ut</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <a
                  href="/login"
                  className="w-full flex items-center gap-3 p-3 rounded-lg text-white hover:bg-green-700 hover:bg-opacity-80 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-green-500"
                  data-testid="nav-login"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  <span className="text-xl" role="img" aria-hidden="true">🔐</span>
                  <span className="font-medium">Logga in</span>
                </a>
                <a
                  href="/signup"
                  className="w-full flex items-center gap-3 p-3 rounded-lg text-white hover:bg-blue-700 hover:bg-opacity-80 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-blue-500"
                  data-testid="nav-signup"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  <span className="text-xl" role="img" aria-hidden="true">✨</span>
                  <span className="font-medium">Skapa konto</span>
                </a>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-white border-opacity-20">
            <div className="flex gap-2 text-xs text-gray-400">
              <a 
                href="/privacy" 
                className="hover:text-white transition-colors"
                onClick={() => setIsDrawerOpen(false)}
              >
                Integritet
              </a>
              <span>•</span>
              <a 
                href="/cookie-policy" 
                className="hover:text-white transition-colors"
                onClick={() => setIsDrawerOpen(false)}
              >
                Cookies
              </a>
              <span>•</span>
              <a 
                href="/terms" 
                className="hover:text-white transition-colors"
                onClick={() => setIsDrawerOpen(false)}
              >
                Villkor
              </a>
            </div>
          </div>
        </div>
      </MiraDrawer>

      {/* Cookie Settings Modal */}
      {showCookieSettings && (
        <CookieSettings
          isOpen={showCookieSettings}
          onClose={() => setShowCookieSettings(false)}
          currentConsent={currentConsent}
          onSave={handleCookieSettingsSave}
        />
      )}

      {children}
      
      {/* Footer */}
      <footer className="bg-black bg-opacity-30 border-t border-white border-opacity-20 py-6 mt-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-gray-300 mb-2">
            © {new Date().getFullYear()} FokusNu.se · Drivs av {COMPANY.name}
          </p>
          <p className="text-xs text-gray-400">
            Org.nr: {COMPANY.orgnr} · {COMPANY.address}, {COMPANY.zip} {COMPANY.city}
          </p>
        </div>
      </footer>
    </div>
  );
}
