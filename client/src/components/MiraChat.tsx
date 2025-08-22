import { Memory } from "@/lib/memory";
import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { loadUserStats, saveUserStats } from "@/lib/memory";
import { checkEntitlement, updateDailyUsage } from "@/lib/entitlements";
import PaywallModal from "@/components/PaywallModal";

type Msg = { role: "user"|"assistant"; content: string };

/*
TESTING SCENARIOS:
A) ?mic=off&tts=on → typing works, replies are read aloud; "Tala" is disabled.
B) ?mic=on&tts=off → voice input works, replies are not auto-read; "▶ Läs upp" plays a single reply.
C) Toggle via Alt+M and Alt+L; reload → preferences persist.
D) <script data-mic="on" data-tts="off"> → same effect as query params.
*/

export default function MiraChat({
  greeting = "Hej! Vad vill du ha hjälp med just nu?",
  mic = true,        // init från widget/props
  tts = true,        // init från widget/props
  chrome = false
}: { greeting?: string; mic?: boolean; tts?: boolean; chrome?: boolean; }) {

  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: greeting }]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [dailyChats, setDailyChats] = useState(0);
  const [quota] = useState(3); // Free tier quota

  // Initialize state with priority: URL/widget props → Memory.getPrefs() → defaults
  const [micOn, setMicOn] = useState<boolean>(() => {
    const prefs = Memory.getPrefs();
    return mic !== undefined ? mic : (prefs.mic ?? true);
  });
  const [ttsOn, setTtsOn] = useState<boolean>(() => {
    const prefs = Memory.getPrefs();
    return tts !== undefined ? tts : (prefs.tts ?? true);
  });

  const recRef = useRef<any>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Feature detection
  const ttsSupported = typeof window !== "undefined" && "speechSynthesis" in window;
  const sttSupported = typeof window !== "undefined" && 
    ("webkitSpeechRecognition" in window || "SpeechRecognition" in window);

  // Robust TTS helper with voice loading and error handling
  const speak = async (text: string) => {
    if (!ttsOn || !ttsSupported || !text) return;
    try {
      const synth = window.speechSynthesis;

      // Load voices (Chrome may need async wait)
      const ensureVoices = () =>
        new Promise<SpeechSynthesisVoice[]>((resolve) => {
          const v = synth.getVoices();
          if (v && v.length) return resolve(v);
          const handler = () => {
            const vs = synth.getVoices();
            if (vs && vs.length) {
              synth.onvoiceschanged = null as any;
              resolve(vs);
            }
          };
          synth.onvoiceschanged = handler;
          // fallback safety: tick once
          setTimeout(handler, 250);
        });

      const voices = await ensureVoices();
      const sv = voices.find(v => v.lang?.toLowerCase().startsWith("sv"));
      if (synth.speaking || synth.pending) synth.cancel();

      const u = new SpeechSynthesisUtterance(text);
      u.lang = sv?.lang || "sv-SE";
      if (sv) u.voice = sv;

      synth.speak(u);
    } catch (e) {
      console.warn("TTS error:", e);
    }
  };

  // Toggle functions for mic/tts with persistence and postMessage
  const toggleMic = () => {
    const newMicState = !micOn;
    setMicOn(newMicState);
    const newPrefs = { mic: newMicState, tts: ttsOn };
    Memory.setPrefs(newPrefs);
    // Post to parent window
    window.parent?.postMessage({ 
      type: "mira:prefs", 
      payload: newPrefs 
    }, "*");
  };

  const toggleTts = () => {
    const newTtsState = !ttsOn;
    setTtsOn(newTtsState);
    const newPrefs = { mic: micOn, tts: newTtsState };
    Memory.setPrefs(newPrefs);
    // Post to parent window
    window.parent?.postMessage({ 
      type: "mira:prefs", 
      payload: newPrefs 
    }, "*");
  };

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat", { message });
      return response.json();
    },
    onSuccess: (data) => {
      const assistantMessage: Msg = {
        role: "assistant",
        content: data.response
      };
      
      setMessages(prev => [...prev, assistantMessage]);

      // Text-to-speech for Mira's response (only if enabled)
      speak(data.response);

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
    const stats = loadUserStats();
    if (stats) {
      setDailyChats(stats.dailyChats);
    }

    // Post initial preferences to parent
    window.parent?.postMessage({ 
      type: "mira:prefs", 
      payload: { mic: micOn, tts: ttsOn } 
    }, "*");

    // Keyboard shortcuts
    const handleKeyboard = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'm') {
        e.preventDefault();
        toggleMic();
      }
      if (e.altKey && e.key === 'l') {
        e.preventDefault();
        toggleTts();
      }
    };

    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, []);

  useEffect(() => {
    // Auto-scroll to bottom
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = () => {
    const message = input.trim();
    if (!message) return;

    // Check entitlement and quota
    const hasAccess = checkEntitlement();
    if (!hasAccess && dailyChats >= quota) {
      setShowPaywall(true);
      return;
    }

    const userMessage: Msg = {
      role: "user",
      content: message
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    
    // Update daily usage
    updateDailyUsage();
    setDailyChats(prev => prev + 1);

    sendMessageMutation.mutate(message);
  };

  // Start listening helper with mic guard
  const startListening = () => {
    if (!micOn || listening) return;
    handleVoiceInput();
  };

  const handleVoiceInput = () => {
    // STT guard - only create/start if micOn === true and supported
    if (!micOn || listening || !sttSupported) return;
    
    try {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recRef.current = recognition;

      recognition.lang = 'sv-SE';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      
      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
      };

      recognition.onerror = (event: any) => {
        setListening(false);
        if (event.error === 'not-allowed') {
          alert('Mikrofon-åtkomst nekad. Tillåt mikrofon i webbläsarinställningar.');
        } else if (event.error === 'no-speech') {
          // Ignore no-speech errors
        } else {
          console.warn('STT error:', event.error);
        }
      };

      recognition.start();
    } catch (e) {
      console.warn('STT initialization error:', e);
      alert('Röstinspelning kunde inte startas.');
    }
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
          
          {messages.map((message, index) => (
            <div 
              key={index} 
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              data-testid={`message-${message.role}-${index}`}
            >
              <div className={`${message.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-mira'} rounded-2xl px-4 py-3 max-w-xs relative group`}>
                <p className={`text-sm ${message.role === 'user' ? 'text-white' : ''}`}>
                  {message.content}
                </p>
                <div className="text-xs text-gray-300 mt-1 flex items-center justify-between">
                  <span>{new Date().toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}</span>
                  {message.role === 'assistant' && (
                    <button
                      onClick={() => speak(message.content)}
                      className="ml-2 text-xs opacity-70 hover:opacity-100 transition-opacity focus:outline-none focus:ring-2 focus:ring-fokus-yellow rounded"
                      aria-label="Läs upp detta meddelande"
                      title="Läs upp detta meddelande"
                    >
                      ▶ Läs upp
                    </button>
                  )}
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

        {/* Feature Support Status */}
        {(!ttsSupported || !sttSupported) && (
          <div className="mb-3 p-2 bg-yellow-100 border border-yellow-300 rounded-lg text-sm text-yellow-800">
            {!ttsSupported && !sttSupported && "Röst-funktioner stöds inte i denna webbläsare."}
            {!ttsSupported && sttSupported && "Uppläsning stöds inte i denna webbläsare."}
            {ttsSupported && !sttSupported && "Röstinspelning stöds inte i denna webbläsare."}
          </div>
        )}

        {/* Controls - Two pill buttons above input */}
        <div className="mb-4 flex space-x-2 justify-center">
          <button
            onClick={toggleMic}
            disabled={!sttSupported || (!micOn && listening)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-fokus-yellow ${
              !sttSupported ? 'bg-gray-400 text-gray-600 cursor-not-allowed' :
              micOn 
                ? 'bg-fokus-blue text-white hover:bg-blue-600' 
                : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
            } ${listening ? 'animate-pulse' : ''}`}
            aria-label="Slå på/av mikrofon"
            aria-pressed={micOn}
            title={sttSupported ? "Tala (Alt+M)" : "Röstinspelning stöds ej"}
            data-testid="button-toggle-mic"
          >
            🎤 {listening ? 'Lyssnar…' : 'Tala'}
          </button>
          
          <button
            onClick={toggleTts}
            disabled={!ttsSupported}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-fokus-yellow ${
              !ttsSupported ? 'bg-gray-400 text-gray-600 cursor-not-allowed' :
              ttsOn 
                ? 'bg-fokus-purple text-white hover:bg-purple-600' 
                : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
            }`}
            aria-label="Slå på/av uppläsning"
            aria-pressed={ttsOn}
            title={ttsSupported ? "Läs upp (Alt+L)" : "Uppläsning stöds ej"}
            data-testid="button-toggle-tts"
          >
            🔊 Läs upp
          </button>
        </div>

        {/* Chat Input */}
        <div className="flex space-x-2" data-testid="chat-input-container">
          {micOn && (
            <button
              onClick={startListening}
              disabled={!micOn}
              className={`glass-card p-3 rounded-lg hover:bg-white hover:bg-opacity-20 transition-all focus:outline-none focus:ring-2 focus:ring-fokus-yellow ${
                listening ? 'bg-red-500 text-white' : micOn ? '' : 'opacity-50 cursor-not-allowed'
              }`}
              aria-label={listening ? 'Stoppa röstinspelning' : 'Börja röstinspelning'}
              title="Prata (tryck och håll)"
              data-testid="button-voice"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.49 6-3.31 6-6.72h-1.7z"/>
              </svg>
            </button>
          )}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Skriv ditt meddelande här..."
            className="flex-1 glass-card rounded-lg px-4 py-3 text-white placeholder-gray-300 border-0 focus:ring-2 focus:ring-fokus-yellow bg-transparent"
            data-testid="input-message"
          />
          <button
            onClick={handleSendMessage}
            disabled={!input.trim() || sendMessageMutation.isPending}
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
