import { Link } from 'wouter';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MiraChat from '@/components/MiraChat';

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 accent-coach">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="bg-white/80 border-2 hover:bg-white/95"
              style={{ borderColor: '#3B82F6' }}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 icon-bg rounded-lg flex items-center justify-center text-white">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold accent-text">
              Personlig Coach
            </h1>
          </div>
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