import { useState, useEffect } from "react";
import fokusNuLogo from "@/assets/fokusnu-logo.png";
import miraButterfly from "@/assets/mira-butterfly.png";
import MiraDrawer from "@/components/ui/MiraDrawer";
import { loadTheme, saveTheme, applyTheme, type Theme } from "@/lib/themeManager";
import { Memory } from "@/lib/memory";

interface LayoutProps {
  children: React.ReactNode;
  showHeader?: boolean;
}

export default function Layout({ children, showHeader = true }: LayoutProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>('normal');
  const [colorBlindSafe, setColorBlindSafe] = useState(false);

  useEffect(() => {
    const savedTheme = loadTheme();
    setTheme(savedTheme);
    applyTheme(savedTheme);
    
    // Load color-blind safe preference
    const prefs = Memory.getPrefs();
    const isColorBlindSafe = prefs.theme?.colorBlindSafe || false;
    setColorBlindSafe(isColorBlindSafe);
    
    // Apply color-blind safe class
    if (isColorBlindSafe) {
      document.body.classList.add('cb-safe');
    }
  }, []);

  const handleThemeToggle = () => {
    const newTheme = theme === 'normal' ? 'calm' : 'normal';
    setTheme(newTheme);
    saveTheme(newTheme);
    applyTheme(newTheme);
    
    // Update memory preferences
    const prefs = Memory.getPrefs();
    Memory.setPrefs({
      ...prefs,
      theme: { 
        ...prefs.theme, 
        calm: newTheme === 'calm'
      }
    });
  };
  
  const handleColorBlindToggle = () => {
    const newColorBlindSafe = !colorBlindSafe;
    setColorBlindSafe(newColorBlindSafe);
    
    // Apply/remove class
    if (newColorBlindSafe) {
      document.body.classList.add('cb-safe');
    } else {
      document.body.classList.remove('cb-safe');
    }
    
    // Update memory preferences
    const prefs = Memory.getPrefs();
    Memory.setPrefs({
      ...prefs,
      theme: { 
        ...prefs.theme, 
        colorBlindSafe: newColorBlindSafe
      }
    });
  };

  const navigateToTab = (tab: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    window.location.href = url.toString();
    setIsDrawerOpen(false);
  };

  return (
    <div className="h-full text-white gradient-bg">
      {showHeader && (
        <header className="sticky top-0 z-50 glass-card">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 flex items-center justify-center">
                <img 
                  src={miraButterfly} 
                  alt="Mira butterfly symbol" 
                  className="w-8 h-8"
                />
              </div>
              <img 
                src={fokusNuLogo} 
                alt="FokusNu logo" 
                className="h-8"
              />
            </div>
            
            <div className="flex items-center gap-4">
              {/* Theme Toggle */}
              <button
                type="button"
                onClick={handleThemeToggle}
                className="text-sm px-3 py-1 rounded-lg glass-card hover:bg-white hover:bg-opacity-10 transition-colors focus:outline-none focus:ring-2 focus:ring-fokus-purple"
                data-testid="button-theme-toggle"
                aria-label={theme === 'calm' ? 'Växla till normalt läge' : 'Växla till lugnt läge'}
              >
                {theme === 'calm' ? '🌙 Normalt läge' : '🌅 Lugnt läge'}
              </button>

              {/* Menu Button */}
              <button 
                type="button"
                className="glass-card px-4 py-2 rounded-lg hover:bg-white hover:bg-opacity-20 transition-colors focus:outline-none focus:ring-2 focus:ring-fokus-purple"
                aria-label="Öppna meny"
                aria-expanded={isDrawerOpen}
                aria-controls="mira-drawer"
                data-testid="button-menu"
                onClick={() => setIsDrawerOpen(true)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            { id: 'verktyg', label: 'Verktyg', icon: '🛠️' },
            { id: 'cykelkalender', label: 'Miras Cykelkalender', icon: '📅' },
            { id: 'chatta', label: 'Chatta', icon: '💬' },
            { id: 'historik', label: 'Historik', icon: '📊' }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToTab(item.id)}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-fokus-purple hover:bg-opacity-20 hover:text-white transition-colors text-left focus:outline-none focus:ring-2 focus:ring-fokus-purple"
              data-testid={`nav-${item.id}`}
            >
              <span className="text-xl" role="img" aria-hidden="true">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
        
        <div className="mt-8 pt-6 border-t border-white border-opacity-20 space-y-2">
          <button
            type="button"
            onClick={handleThemeToggle}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-fokus-purple hover:bg-opacity-20 hover:text-white transition-colors text-left focus:outline-none focus:ring-2 focus:ring-fokus-purple"
            data-testid="nav-theme-toggle"
          >
            <span className="text-xl" role="img" aria-hidden="true">
              {theme === 'calm' ? '🌙' : '🌅'}
            </span>
            <span className="font-medium">
              {theme === 'calm' ? 'Normalt läge' : 'Lugnt läge'}
            </span>
          </button>
          
          <button
            type="button"
            onClick={handleColorBlindToggle}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-fokus-purple hover:bg-opacity-20 hover:text-white transition-colors text-left focus:outline-none focus:ring-2 focus:ring-fokus-purple"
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
        </div>
      </MiraDrawer>

      {children}
    </div>
  );
}
