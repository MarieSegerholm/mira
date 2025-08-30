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
    { icon: "🚀", text: "Obegränsat antal chattar med Mira", benefit: "Prata så mycket du behöver!" },
    { icon: "🌟", text: "Hormonväder för 14 dagar framåt", benefit: "Planera dina bästa dagar" },
    { icon: "⚡", text: "Blixtstöd när du behöver det", benefit: "Prioriterat stöd" },
    { icon: "🎯", text: "Spåra din superkraft-utveckling", benefit: "Se hur du växer varje dag" },
    { icon: "📊", text: "Spara alla dina framsteg", benefit: "Export av data" }
  ];

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      data-testid="paywall-modal"
    >
      <div className="glass-card rounded-2xl p-8 max-w-md w-full">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-lila-400 to-rosa-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <div className="text-3xl">🦋</div>
          </div>
          
          <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-lila-400 to-rosa-400 bg-clip-text text-transparent" data-testid="paywall-title">
            Lås upp dina superkrafter! 
          </h3>
          
          <p className="text-gray-300 mb-6 text-lg" data-testid="paywall-description">
            ✨ Få tillgång till ALLT Mira kan erbjuda - bli den bästa versionen av dig själv!
          </p>
          
          <div className="space-y-4 mb-8">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start text-left bg-gradient-to-r from-lila-50 to-rosa-50 p-3 rounded-xl border border-lila-200">
                <div className="text-xl mr-3 flex-shrink-0">{feature.icon}</div>
                <div>
                  <div className="font-semibold text-gray-800">{feature.text}</div>
                  <div className="text-sm text-gray-600">{feature.benefit}</div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="space-y-3">
            <button 
              onClick={handleUpgrade}
              className="w-full bg-gradient-to-r from-lila-500 to-rosa-500 text-white py-4 rounded-xl font-bold text-lg hover:from-lila-600 hover:to-rosa-600 transition-all transform hover:scale-105 shadow-lg"
              data-testid="button-upgrade"
            >
              🦋 Aktivera superkrafter - 99 kr/mån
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
