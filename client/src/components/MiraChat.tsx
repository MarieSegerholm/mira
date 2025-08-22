import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { loadChatHistory, saveChatHistory, loadUserStats, saveUserStats } from "@/lib/memory";
import { checkEntitlement, updateDailyUsage } from "@/lib/entitlements";
import PaywallModal from "@/components/PaywallModal";
import type { ChatMessage } from "@shared/schema";

interface MiraChatProps {
  isWidget?: boolean;
  greeting?: string;
  mic?: boolean;
  tts?: boolean;
}

export default function MiraChat({ 
  isWidget = false, 
  greeting = "Hej! Vad vill du ha hjälp med just nu?",
  mic = true,
  tts = true 
}: MiraChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [dailyChats, setDailyChats] = useState(0);
  const [quota] = useState(3); // Free tier quota
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat", { message });
      return response.json();
    },
    onSuccess: (data) => {
      const miraMessage: ChatMessage = {
        id: Date.now().toString() + "_mira",
        userId: "current-user",
        message: data.response,
        isUser: false,
        timestamp: new Date(),
      };
      
      setMessages(prev => {
        const updated = [...prev, miraMessage];
        saveChatHistory(updated);
        return updated;
      });

      // Text-to-speech for Mira's response (only if enabled)
      if (tts && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(data.response);
        utterance.lang = 'sv-SE';
        speechSynthesis.speak(utterance);
      }

      // Post message to parent if in widget mode
      if (isWidget && window.parent) {
        window.parent.postMessage({
          type: "mira:message",
          data: { message: data.response, isUser: false }
        }, "*");
      }

      // Update XP and stats
      const stats = loadUserStats();
      if (stats) {
        stats.xp += 10; // Award XP for interaction
        if (stats.xp >= (stats.level * 100)) {
          stats.level += 1;
        }
        saveUserStats(stats);
      }
    }
  });

  useEffect(() => {
    const savedHistory = loadChatHistory();
    if (savedHistory && savedHistory.length > 0) {
      setMessages(savedHistory);
    } else {
      // Add initial greeting message if no chat history
      const greetingMessage: ChatMessage = {
        id: "greeting",
        userId: "mira",
        message: greeting,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages([greetingMessage]);
      saveChatHistory([greetingMessage]);
    }

    const stats = loadUserStats();
    if (stats) {
      setDailyChats(stats.dailyChats);
    }
  }, [greeting]);

  useEffect(() => {
    // Auto-scroll to bottom
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = () => {
    const message = inputMessage.trim();
    if (!message) return;

    // Check entitlement and quota
    const hasAccess = checkEntitlement();
    if (!hasAccess && dailyChats >= quota) {
      setShowPaywall(true);
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      userId: "current-user", 
      message,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => {
      const updated = [...prev, userMessage];
      saveChatHistory(updated);
      return updated;
    });

    setInputMessage("");
    
    // Update daily usage
    updateDailyUsage();
    setDailyChats(prev => prev + 1);

    // Post message to parent if in widget mode
    if (isWidget && window.parent) {
      window.parent.postMessage({
        type: "mira:message",
        data: { message, isUser: true }
      }, "*");
    }

    sendMessageMutation.mutate(message);
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Röstinspelning stöds inte i din webbläsare');
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = 'sv-SE';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputMessage(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      alert('Ett fel uppstod vid röstinspelning');
    };

    recognition.start();
  };

  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString('sv-SE', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <>
      <section className="glass-card rounded-2xl p-6" data-testid="section-chat">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold flex items-center">
            <svg className="w-6 h-6 text-fokus-blue mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            Chatta med Mira
          </h2>
          <div className="text-sm text-gray-300">
            <span data-testid="text-daily-quota">{dailyChats} / {quota}</span> samtal kvar idag
          </div>
        </div>

        {/* Chat Messages */}
        <div 
          ref={chatContainerRef}
          className="h-80 overflow-y-auto mb-4 space-y-4" 
          data-testid="chat-container"
        >
          {messages.length === 0 && (
            <div className="flex justify-start">
              <div className="chat-bubble-mira rounded-2xl px-4 py-3 max-w-xs">
                <p className="text-sm">Hej! Jag är Mira, din personliga coach. Hur mår du idag? 🌟</p>
                <div className="text-xs text-gray-300 mt-1">{formatTime(new Date())}</div>
              </div>
            </div>
          )}
          
          {messages.map((message) => (
            <div 
              key={message.id} 
              className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
              data-testid={`message-${message.isUser ? 'user' : 'mira'}-${message.id}`}
            >
              <div className={`${message.isUser ? 'chat-bubble-user' : 'chat-bubble-mira'} rounded-2xl px-4 py-3 max-w-xs`}>
                <p className={`text-sm ${message.isUser ? 'text-white' : ''}`}>
                  {message.message}
                </p>
                <div className="text-xs text-gray-300 mt-1">
                  {formatTime(message.timestamp)}
                </div>
              </div>
            </div>
          ))}

          {sendMessageMutation.isPending && (
            <div className="flex justify-start">
              <div className="chat-bubble-mira rounded-2xl px-4 py-3 max-w-xs">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Crisis Notice (conditionally shown) */}
        <div className="mb-4 p-4 bg-red-500 bg-opacity-20 border border-red-500 rounded-lg hidden" data-testid="crisis-notice">
          <p className="text-sm">
            <strong>Jag bryr mig.</strong> Om du är i fara – ring 112 nu. Du kan också kontakta Mind Självmordslinjen 90101 eller chatta på mind.se.
          </p>
        </div>

        {/* Chat Input */}
        <div className="flex space-x-2" data-testid="chat-input-container">
          {mic && (
            <button
              onClick={handleVoiceInput}
              className={`glass-card p-3 rounded-lg hover:bg-white hover:bg-opacity-20 transition-all ${
                isListening ? 'bg-red-500 text-white' : ''
              }`}
              aria-label={isListening ? 'Stoppa röstinspelning' : 'Börja röstinspelning'}
              data-testid="button-voice"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.49 6-3.31 6-6.72h-1.7z"/>
              </svg>
            </button>
          )}
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Skriv ditt meddelande här..."
            className="flex-1 glass-card rounded-lg px-4 py-3 text-white placeholder-gray-300 border-0 focus:ring-2 focus:ring-fokus-yellow bg-transparent"
            data-testid="input-message"
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || sendMessageMutation.isPending}
            className="bg-fokus-yellow text-gray-900 px-6 py-3 rounded-lg font-semibold hover:bg-yellow-300 transition-colors disabled:opacity-50"
            aria-label="Skicka meddelande"
            data-testid="button-send"
          >
            Skicka
          </button>
        </div>
      </section>

      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} />}
    </>
  );
}
