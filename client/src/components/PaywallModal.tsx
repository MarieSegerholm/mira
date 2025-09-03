interface PaywallModalProps {
  onClose: () => void;
  context?: 'chat_limit' | 'feature_discovery' | 'milestone' | 'gentle_nudge';
  userProgress?: {
    chatsUsed: number;
    daysActive: number;
    featuresExplored: number;
  };
}

export default function PaywallModal({ onClose, context = 'chat_limit', userProgress }: PaywallModalProps) {
  // Local-only mode: no paywall UI
  if (typeof window !== "undefined" && import.meta.env.VITE_LOCAL_ONLY === "1") {
    return null;
  }
  const handleUpgrade = () => {
    // Navigate to subscribe page instead of external checkout
    window.location.href = '/subscribe?from=' + context;
    
    // Post paywall event to parent if in widget mode
    if (window.parent) {
      window.parent.postMessage({
        type: "mira:paywall",
        data: { action: "upgrade_clicked", context }
      }, "*");
    }
  };

  const getContextualContent = () => {
    switch (context) {
      case 'milestone':
        return {
          icon: '🎉',
          title: 'Wow! Du gör fantastiska framsteg!',
          description: `Du har använt ${userProgress?.chatsUsed || 3} chattar idag och varit aktiv i ${userProgress?.daysActive || 1} dag${(userProgress?.daysActive || 1) > 1 ? 'ar' : ''}. Redo att ta nästa steg?`,
          buttonText: '✨ Fortsätt växa med Premium - 149 kr/mån'
        };
      case 'feature_discovery':
        return {
          icon: '🔍',
          title: 'Upptäckte du något intressant?',
          description: 'Det finns så mycket mer att utforska! Premium ger dig tillgång till alla verktyg för att nå dina mål.',
          buttonText: '🌟 Utforska allt med Premium - 149 kr/mån'
        };
      case 'gentle_nudge':
        return {
          icon: '💝',
          title: 'Du förtjänar det bästa stödet',
          description: 'Vi tror på dig! Premium hjälper dig att blomstra med obegränsad tillgång till allt Mira erbjuder.',
          buttonText: '💪 Satsa på dig själv - 149 kr/mån'
        };
      default:
        return {
          icon: '🦋',
          title: 'Bra jobbat! Du har använt dina 3 gratis chattar idag',
          description: 'Du visar verkligen engagemang för din utveckling! Redo att ta nästa steg utan gränser?',
          buttonText: '🚀 Fortsätt obegränsat - 149 kr/mån'
        };
    }
  };

  const content = getContextualContent();

  const features = [
    { icon: "💬", text: "Obegränsad chatt (text & röst)", benefit: "Prata så mycket du behöver!" },
    { icon: "🛠️", text: "Alla 6 ADHD-verktyg", benefit: "Komplett verktygslåda" },
    { icon: "🌙", text: "Full cykel- & hormonstöd", benefit: "Förstå din kropp bättre" },
    { icon: "📈", text: "Motivation & streaks", benefit: "Håll dig motiverad" },
    { icon: "📄", text: "PDF-utskrifter", benefit: "Ta med dig planerna" }
  ];

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      data-testid="paywall-modal"
    >
      <div className="glass-card rounded-2xl p-8 max-w-md w-full">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-lila-400 to-rosa-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <div className="text-3xl">{content.icon}</div>
          </div>
          
          <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-lila-400 to-rosa-400 bg-clip-text text-transparent" data-testid="paywall-title">
            {content.title}
          </h3>
          
          <p className="text-gray-600 dark:text-gray-300 mb-6 text-lg" data-testid="paywall-description">
            {content.description}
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
              {content.buttonText}
            </button>
            
            {context === 'chat_limit' && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                💡 Dina gratis chattar resettas imorgon vid midnatt
              </p>
            )}
            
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
