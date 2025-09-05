// Helper function to handle template opening with improved error handling
const openTemplate = (templatePath: string) => {
  try {
    // Get current base URL to handle deployment URLs
    const baseUrl = window.location.origin;
    // Add cache-busting parameter
    const cacheBuster = `?v=${Date.now()}`;
    const fullUrl = `${baseUrl}${templatePath}${cacheBuster}`;
    
    console.log('Opening template:', fullUrl);
    
    // For better user experience, always open in same tab on mobile
    const isMobile = window.innerWidth < 768;
    
    if (isMobile) {
      // Direct navigation on mobile for best experience
      window.location.href = fullUrl;
      return;
    }
    
    // Desktop: Try window.open with simplified parameters
    const newWindow = window.open(fullUrl, '_blank');
    
    // Immediate check for popup blocking
    if (!newWindow) {
      console.log('Popup blocked - opening in same tab');
      window.location.href = fullUrl;
      return;
    }
    
    // Focus the new window
    setTimeout(() => {
      if (newWindow && !newWindow.closed) {
        newWindow.focus();
      }
    }, 100);
    
  } catch (error) {
    console.error('Error opening template:', error);
    // Direct navigation as fallback
    const cacheBuster = `?v=${Date.now()}`;
    window.location.href = `${templatePath}${cacheBuster}`;
  }
};

export default function MinResaContent() {
  return (
    <div className="space-y-8">
      <div className="glass-card rounded-xl p-8 text-center" data-testid="section-min-resa">
        <h2 className="text-2xl font-semibold mb-4">🚀 Min resa</h2>
        <p className="opacity-70 mb-6">
          Se din personliga utveckling och alla framsteg du gjort på din ADHD-resa.
        </p>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card p-6 rounded-xl">
            <h3 className="font-semibold mb-2 text-fokus-purple">Humörhistorik</h3>
            <p className="text-sm opacity-70">Kommande funktion</p>
          </div>
          <div className="glass-card p-6 rounded-xl">
            <h3 className="font-semibold mb-2 text-fokus-pink">Symtomtrender</h3>
            <p className="text-sm opacity-70">Kommande funktion</p>
          </div>
        </div>
      </div>
      
      {/* Vårdbesöksmallar sektion */}
      <div className="glass-card rounded-xl p-8">
        <h2 className="text-2xl font-semibold mb-4 text-center">🏥 Vårdbesöksmallar</h2>
        <p className="opacity-70 mb-6 text-center">
          Utskriftsbara mallar att ta med dig till läkarbesök och andra vårdkontakter
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 bg-[var(--card)] bg-opacity-20 rounded-lg backdrop-blur-sm hover:bg-opacity-30 transition-all cursor-pointer" 
               onClick={() => openTemplate('/verktyg/symtom-vardbesok.html')}
               data-testid="template-symtom-vardbesok">
            <div className="text-3xl mb-3 text-center">🏥</div>
            <h3 className="text-lg font-medium mb-2">Symtom för vårdbesök</h3>
            <p className="text-sm opacity-80 mb-4">
              Dokumentera dina ADHD-symtom inför vårdbesök. Utskrivbar mall att ta med dig.
            </p>
            <div className="text-xs opacity-60">Klicka för att öppna och skriva ut</div>
          </div>
          
          <div className="p-6 bg-[var(--card)] bg-opacity-20 rounded-lg backdrop-blur-sm hover:bg-opacity-30 transition-all cursor-pointer"
               onClick={() => openTemplate('/verktyg/medicin-tracker.html')}
               data-testid="template-medicin-tracker">
            <div className="text-3xl mb-3 text-center">💊</div>
            <h3 className="text-lg font-medium mb-2">Medicin- & biverkningstracker</h3>
            <p className="text-sm opacity-80 mb-4">
              Håll koll på medicin, effekter och biverkningar. Perfekt för läkarbesök.
            </p>
            <div className="text-xs opacity-60">Klicka för att öppna och skriva ut</div>
          </div>
          
          <div className="p-6 bg-[var(--card)] bg-opacity-20 rounded-lg backdrop-blur-sm hover:bg-opacity-30 transition-all cursor-pointer"
               onClick={() => openTemplate('/verktyg/fragor-vardgivare.html')}
               data-testid="template-fragor-vardgivare">
            <div className="text-3xl mb-3 text-center">❓</div>
            <h3 className="text-lg font-medium mb-2">Frågor till vårdgivaren</h3>
            <p className="text-sm opacity-80 mb-4">
              Samla dina frågor inför vårdbesök. Prioriterade frågor med plats för svar.
            </p>
            <div className="text-xs opacity-60">Klicka för att öppna och skriva ut</div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-blue-500 bg-opacity-20 rounded-lg text-center">
          <p className="text-sm opacity-90">
            <strong>💡 Tips:</strong> Skriv ut mallarna innan ditt vårdbesök och fyll i dem i lugn och ro hemma. 
            Ta sedan med dig de ifyllda mallarna för att få ut mer av din tid med vårdgivaren.
          </p>
        </div>
      </div>
    </div>
  );
}