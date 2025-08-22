import fokusNuLogo from "@/assets/fokusnu-logo.png";
import miraButterfly from "@/assets/mira-butterfly.png";

interface LayoutProps {
  children: React.ReactNode;
  showHeader?: boolean;
}

export default function Layout({ children, showHeader = true }: LayoutProps) {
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
            <button 
              className="glass-card px-4 py-2 rounded-lg hover:bg-white hover:bg-opacity-20 transition-all"
              aria-label="Öppna meny"
              data-testid="button-menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </header>
      )}
      {children}
    </div>
  );
}
