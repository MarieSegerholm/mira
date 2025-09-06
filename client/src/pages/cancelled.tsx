import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle, ArrowLeft, RefreshCw, MessageCircle } from "lucide-react";

export default function CancelledPage() {
  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4">
      <Card className="glass-card border-2 border-white/30 max-w-2xl w-full">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-orange-300 to-orange-400 rounded-full flex items-center justify-center border-2 border-orange-200">
            <XCircle className="w-8 h-8 text-white" />
          </div>
          
          <div>
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
              Betalning avbruten
            </CardTitle>
            <p className="text-gray-800">
              Ingen betalning har genomförts. Ditt konto är oförändrat.
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-8">
          {/* Information */}
          <div className="bg-white/10 rounded-lg p-4 text-center">
            <h3 className="text-gray-900 font-medium mb-2">Vad som hände</h3>
            <p className="text-gray-800 text-sm">
              Du avbröt betalningsprocessen innan den slutfördes. 
              Inga pengar har dragits från ditt konto.
            </p>
          </div>

          {/* Current Status */}
          <div className="space-y-4">
            <h3 className="text-gray-900 font-medium text-center">Din nuvarande plan:</h3>
            <div className="bg-white/5 rounded-lg p-4 text-center">
              <div className="text-xl font-bold text-gray-900">Gratis</div>
              <div className="text-gray-700 text-sm">3 chattar per dag • Grundfunktioner</div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-4">
            <h3 className="text-gray-900 font-medium text-center">Vad vill du göra nu?</h3>
            <div className="grid gap-3">
              <Link href="/priser">
                <Button 
                  className="w-full bg-gradient-to-r from-rosa-400 to-lila-400 hover:opacity-90 transition-all duration-200 hover:scale-105 focus:scale-105"
                  data-testid="button-try-again"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Försök igen med prenumeration
                </Button>
              </Link>
              
              <Link href="/dashboard">
                <Button 
                  variant="outline" 
                  className="w-full glass-card hover:bg-white/20 transition-all duration-200 hover:scale-105 focus:scale-105"
                  data-testid="button-continue-free"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Fortsätt med gratis plan
                </Button>
              </Link>

              <Link href="/chat">
                <Button 
                  variant="outline" 
                  className="w-full glass-card hover:bg-white/20 transition-all duration-200 hover:scale-105 focus:scale-105"
                  data-testid="button-chat-free"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Chatta gratis (3 per dag)
                </Button>
              </Link>
            </div>
          </div>

          {/* Help Section */}
          <div className="space-y-4">
            <h3 className="text-gray-900 font-medium text-center">Behöver du hjälp?</h3>
            <div className="bg-white/5 rounded-lg p-4 space-y-3">
              <div className="text-gray-900 text-sm">
                Om du hade tekniska problem under betalningen eller har frågor om våra planer:
              </div>
              <div className="space-y-2">
                <div className="text-gray-900 text-sm">
                  📧 Email: support@fokusnu.se
                </div>
                <div className="text-gray-900 text-sm">
                  💬 Live chat: Tillgänglig vardagar 9-17
                </div>
              </div>
            </div>
          </div>

          {/* Alternative Options */}
          <div className="text-center border-t border-white/20 pt-4">
            <p className="text-gray-700 text-sm mb-3">
              Vill du testa premium-funktioner först?
            </p>
            <Link href="/dashboard">
              <Button 
                variant="ghost" 
                className="text-white/80 hover:text-white hover:bg-white/10"
                data-testid="button-explore-features"
              >
                Utforska alla funktioner
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}