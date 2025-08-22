interface PaywallModalProps {
  onClose: () => void;
}

export default function PaywallModal({ onClose }: PaywallModalProps) {
  // Local-only mode: no paywall UI
  if (typeof window !== "undefined" && import.meta.env.VITE_LOCAL_ONLY === "1") {
    return null;
  }
  const handleUpgrade = () => {
    // Redirect to Lovable checkout (would use REPLIT_DOMAINS in real implementation)
    window.open('https://checkout.lovable.dev/fokusnu-premium', '_blank');
    
    // Post paywall event to parent if in widget mode
    if (window.parent) {
      window.parent.postMessage({
        type: "mira:paywall",
        data: { action: "upgrade_clicked" }
      }, "*");
    }
  };

  const features = [
    "Obegränsat antal chattar",
    "14-dagars hormonväder",
    "Prioriterat stöd",
    "Avancerad progress-tracking",
    "Export av data"
  ];

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      data-testid="paywall-modal"
    >
      <div className="glass-card rounded-2xl p-8 max-w-md w-full">
        <div className="text-center">
          <div className="w-16 h-16 bg-fokus-yellow rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-900" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6z"/>
            </svg>
          </div>
          
          <h3 className="text-2xl font-bold mb-4" data-testid="paywall-title">
            Lås upp obegränsad coaching
          </h3>
          
          <p className="text-gray-300 mb-6" data-testid="paywall-description">
            Rösttjänsten är inte tillgänglig i denna miljö.
          </p>
          
          <div className="space-y-3 mb-6">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center text-sm text-left">
                <svg className="w-4 h-4 text-green-400 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                </svg>
                {feature}
              </div>
            ))}
          </div>
          
          <div className="space-y-3">
            <button 
              onClick={handleUpgrade}
              className="w-full bg-fokus-yellow text-gray-900 py-4 rounded-xl font-semibold text-lg hover:bg-yellow-300 transition-colors"
              data-testid="button-upgrade"
            >
              Uppgradera nu - 99 kr/mån
            </button>
            
            <button 
              onClick={onClose}
              className="w-full glass-card py-3 rounded-xl hover:bg-white hover:bg-opacity-20 transition-all"
              data-testid="button-close-paywall"
            >
              Stäng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
