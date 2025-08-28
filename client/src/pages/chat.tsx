import { Link } from 'wouter';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MiraChat from '@/components/MiraChat';

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="bg-white hover:bg-gray-50 border-gray-300"
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center text-gray-700">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">
              Personlig Coach
            </h1>
          </div>
        </div>
        
        {/* Chat Interface */}
        <MiraChat 
          greeting="Hej! Jag är Mira, din personliga ADHD-coach. Berätta vad du behöver hjälp med idag!"
          mic={true}
          tts={true}
          chrome={false}
        />
        
      </div>
    </div>
  );
}