import { Link } from 'wouter';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MiraChat from '@/components/MiraChat';

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="bg-white/80 border-rosa-200 hover:bg-rosa-50"
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-rosa-600 to-lila-600 bg-clip-text text-transparent">
            Personlig Coach
          </h1>
        </div>
        
        {/* Chat Interface */}
        <MiraChat 
          greeting="Hej! Jag är Mira, din personliga ADHD-coach. Berätta vad du behöver hjälp med idag! 🌟"
          mic={true}
          tts={true}
          chrome={false}
        />
        
      </div>
    </div>
  );
}