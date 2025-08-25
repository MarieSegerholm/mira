import { Memory } from "@/lib/memory";
import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { loadUserStats, saveUserStats, loadChatHistory, saveChatHistory } from "@/lib/memory";
import { checkEntitlement, updateDailyUsage } from "@/lib/entitlements";
import PaywallModal from "@/components/PaywallModal";

type Msg = { role: "user"|"assistant"; content: string };

export default function MiraChat({
  greeting = "",
  chrome = false
}: { greeting?: string; chrome?: boolean; }) {

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [dailyChats, setDailyChats] = useState(0);
  const [quota] = useState(3); // Free tier quota
  const [transcript, setTranscript] = useState(""); // Current transcript
  const [recognitionError, setRecognitionError] = useState<string>(""); // Error message
  const [initialGreeting, setInitialGreeting] = useState<string>(""); // Store greeting for later TTS
  
  // ADHD-friendly voice button state
  const [buttonState, setButtonState] = useState<'idle' | 'listening' | 'speaking'>('idle');
  const [buttonText, setButtonText] = useState('Tryck och prata');
  
  // Settings state
  const [showSettings, setShowSettings] = useState(false);
  const [preferredVoice, setPreferredVoice] = useState<'sv-SE-Standard-A' | 'sv-SE-Standard-B'>('sv-SE-Standard-A');
  const [silenceTimeout, setSilenceTimeout] = useState(2000); // milliseconds
  const [volume, setVolume] = useState(0.7);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  
  // Onboarding state
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  // Audio playback
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const recRef = useRef<any>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const transcriptRef = useRef<string>("");

  // Feature detection
  const sttSupported = typeof window !== "undefined" && 
    (((window as any).webkitSpeechRecognition) || ((window as any).SpeechRecognition));
  const SRCtor: any = sttSupported && (((window as any).webkitSpeechRecognition) || ((window as any).SpeechRecognition));

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        // Load all preferences from localStorage
        let savedPreferredVoice = localStorage.getItem('preferredVoice');
        
        // Migrate old voice names to new ones
        if (savedPreferredVoice === 'sv-SE-Neural2-C') {
          savedPreferredVoice = 'sv-SE-Standard-A';
          localStorage.setItem('preferredVoice', savedPreferredVoice);
        } else if (savedPreferredVoice === 'sv-SE-Neural2-B') {
          savedPreferredVoice = 'sv-SE-Standard-B';
          localStorage.setItem('preferredVoice', savedPreferredVoice);
        }
        
        if (savedPreferredVoice === 'sv-SE-Standard-B') {
          setPreferredVoice('sv-SE-Standard-B');
        } else if (savedPreferredVoice === 'sv-SE-Standard-A') {
          setPreferredVoice('sv-SE-Standard-A');
        }
        
        const savedSilenceTimeout = localStorage.getItem('silenceTimeout');
        if (savedSilenceTimeout) {
          setSilenceTimeout(parseInt(savedSilenceTimeout, 10));
        }
        
        const savedVolume = localStorage.getItem('volume');
        if (savedVolume) {
          setVolume(parseFloat(savedVolume));
        }
        
        const savedTtsEnabled = localStorage.getItem('ttsEnabled');
        if (savedTtsEnabled !== null) {
          setTtsEnabled(savedTtsEnabled === 'true');
        }
        
        // Check if onboarding should be shown
        const onboardingSeen = localStorage.getItem('onboardingSeen');
        if (!onboardingSeen) {
          setShowOnboarding(true);
        }
        
        // Load user profile for personalized greeting
        const userProfile = localStorage.getItem('user_profile');
        let userName = '';
        if (userProfile) {
          try {
            const profile = JSON.parse(userProfile);
            // Extract only first name
            if (profile.name) {
              userName = profile.name.split(' ')[0] || '';
            }
          } catch (e) {
            console.error('Failed to parse user profile:', e);
          }
        }
        
        // Load chat history
        const chatHistory = await loadChatHistory();
        
        // Create personalized greeting
        let personalizedGreeting = "";
        if (chatHistory.length > 0) {
          // User has previous conversations
          const formattedMessages = chatHistory.map(msg => ({
            role: msg.isUser ? "user" as const : "assistant" as const,
            content: msg.message
          }));
          
          // Get last user message topic for context
          const lastUserMessage = chatHistory.filter(msg => msg.isUser).pop();
          
          if (userName) {
            personalizedGreeting = `Hej ${userName}! Ska vi fortsätta där vi var sist, eller vill du prata om något annat idag?`;
          } else {
            personalizedGreeting = "Välkommen tillbaka! Ska vi fortsätta där vi var sist, eller vill du prata om något annat idag?";
          }
          
          // Add greeting first, then load history
          setMessages([
            { role: "assistant", content: personalizedGreeting },
            ...formattedMessages
          ]);
          
          // Store greeting for TTS playback
          setInitialGreeting(personalizedGreeting);
        } else {
          // First time user or no history
          if (userName) {
            personalizedGreeting = `Hej ${userName}! Vad vill du prata om idag?`;
          } else {
            personalizedGreeting = greeting || "Hej! Vad vill du ha hjälp med just nu?";
          }
          setMessages([{ role: "assistant", content: personalizedGreeting }]);
          
          // Store greeting for TTS playback
          setInitialGreeting(personalizedGreeting);
        }
        
        // Load user stats
        const stats = await loadUserStats();
        if (stats) {
          setDailyChats(stats.dailyChats);
        }
      } catch (error) {
        console.error('Failed to load initial data:', error);
        // Fallback greeting on error
        setMessages([{ role: "assistant", content: "Hej! Vad vill du ha hjälp med just nu?" }]);
      }
    };

    loadInitialData();
  }, [greeting]);

  // Update transcript ref
  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  // Play initial greeting with TTS when component mounts
  useEffect(() => {
    if (initialGreeting && ttsEnabled) {
      // Small delay to ensure component is ready
      const timer = setTimeout(() => {
        playMiraVoice(initialGreeting);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [initialGreeting, ttsEnabled]);

  // Google TTS integration
  const playMiraVoice = async (text: string): Promise<void> => {
    if (!text || !ttsEnabled) return;
    
    // Stop any ongoing playback
    stopTTS();
    
    try {
      setButtonState('speaking');
      setButtonText('Mira talar');
      
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, voice: preferredVoice }),
      });

      if (!response.ok) {
        throw new Error(`TTS API failed: ${response.status}`);
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audio.volume = volume; // Use user preference
      currentAudioRef.current = audio;
      
      setIsSpeaking(true);
      
      audio.onended = () => {
        setIsSpeaking(false);
        setButtonState('idle');
        setButtonText('Tryck och prata');
        currentAudioRef.current = null;
        URL.revokeObjectURL(audioUrl);
      };
      
      audio.onerror = () => {
        setIsSpeaking(false);
        setButtonState('idle');
        setButtonText('Tryck och prata');
        currentAudioRef.current = null;
        URL.revokeObjectURL(audioUrl);
      };
      
      await audio.play();
      
    } catch (error) {
      console.error('TTS error:', error);
      setIsSpeaking(false);
      setButtonState('idle');
      setButtonText('Tryck och prata');
      currentAudioRef.current = null;
    }
  };

  // Stop TTS playback
  const stopTTS = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
      URL.revokeObjectURL(currentAudioRef.current.src);
      currentAudioRef.current = null;
      setIsSpeaking(false);
      setButtonState('idle');
      setButtonText('Tryck och prata');
    }
  };

  // Save preferences
  const savePreference = (key: string, value: any) => {
    localStorage.setItem(key, value.toString());
  };
  
  const changePreferredVoice = (voice: 'sv-SE-Standard-A' | 'sv-SE-Standard-B') => {
    setPreferredVoice(voice);
    localStorage.setItem('preferredVoice', voice);
  };
  
  const changeSilenceTimeout = (timeout: number) => {
    setSilenceTimeout(timeout);
    savePreference('silenceTimeout', timeout);
  };
  
  const changeVolume = (vol: number) => {
    setVolume(vol);
    savePreference('volume', vol);
  };
  
  const changeTtsEnabled = (enabled: boolean) => {
    setTtsEnabled(enabled);
    savePreference('ttsEnabled', enabled);
  };

  // Send the transcribed message
  const sendTranscript = () => {
    const text = transcriptRef.current.trim();
    if (!text) return;
    
    // Add message to chat
    const userMessage: Msg = {
      role: "user",
      content: text
    };
    setMessages(prev => [...prev, userMessage]);
    setInput(text);
    
    // Clear transcript
    setTranscript("");
    transcriptRef.current = "";
    
    // Send message
    setTimeout(() => {
      handleSendMessage(text);
    }, 100);
  };

  // Start listening with silence detection
  const startListening = () => {
    if (!sttSupported || listening) return;
    
    try {
      const recognition = new SRCtor();
      recognition.lang = 'sv-SE';
      recognition.continuous = true; // Keep listening
      recognition.interimResults = true;
      
      let lastSpeechTime = Date.now();
      
      recognition.onstart = () => {
        setListening(true);
        setButtonState('listening');
        setButtonText('Lyssnar...');
        setTranscript("");
        transcriptRef.current = "";
      };
      
      recognition.onresult = (event: any) => {
        let fullTranscript = '';
        
        for (let i = 0; i < event.results.length; i++) {
          fullTranscript += event.results[i][0].transcript;
        }
        
        setTranscript(fullTranscript);
        lastSpeechTime = Date.now();
        
        // Clear existing silence timer
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
        
        // Start new silence timer
        silenceTimerRef.current = setTimeout(() => {
          // Check if we have text
          if (transcriptRef.current.trim()) {
            // Stop recognition and send
            if (recRef.current) {
              recRef.current.stop();
            }
            sendTranscript();
            stopListening();
          }
        }, silenceTimeout);
      };
      
      recognition.onspeechend = () => {
        // Speech has ended, wait for silence timeout
        if (!silenceTimerRef.current && transcriptRef.current.trim()) {
          silenceTimerRef.current = setTimeout(() => {
            if (recRef.current) {
              recRef.current.stop();
            }
            sendTranscript();
            stopListening();
          }, silenceTimeout);
        }
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setRecognitionError('Fel med mikrofonen');
          setTimeout(() => setRecognitionError(""), 3000);
        }
        stopListening();
      };
      
      recognition.onend = () => {
        // Recognition ended
        if (transcriptRef.current.trim() && listening) {
          sendTranscript();
        }
        stopListening();
      };
      
      recRef.current = recognition;
      recognition.start();
      
    } catch (error) {
      console.error('Failed to start recognition:', error);
      setRecognitionError('Kunde inte starta mikrofonen');
      setTimeout(() => setRecognitionError(""), 3000);
    }
  };
  
  // Stop listening
  const stopListening = () => {
    // Clear timer
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    
    // Stop recognition
    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch (e) {
        // Already stopped
      }
      recRef.current = null;
    }
    
    setListening(false);
    setButtonState('idle');
    setButtonText('Tryck och prata');
  };

  // Main voice button handler
  const handleVoiceButtonClick = () => {
    // Hide onboarding on first use
    if (showOnboarding) {
      setShowOnboarding(false);
      localStorage.setItem('onboardingSeen', 'true');
    }
    
    if (buttonState === 'speaking') {
      stopTTS();
    } else if (buttonState === 'listening') {
      // If listening and we have text, send it
      if (transcript.trim()) {
        if (recRef.current) {
          recRef.current.stop();
        }
        sendTranscript();
      }
      stopListening();
    } else {
      startListening();
    }
  };
  
  // Handle Enter key press
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        handleVoiceButtonClick();
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [buttonState, showOnboarding, transcript]);

  // Send message mutation
  const sendMessage = useMutation({
    mutationFn: async (content: string) => {
      // Check entitlement
      const canSend = await checkEntitlement();
      if (!canSend) {
        setShowPaywall(true);
        return null;
      }
      
      // Update daily usage
      await updateDailyUsage();
      
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: content })
      });
      return response.json();
    },
    onSuccess: async (data) => {
      if (!data) return;
      
      const assistantMessage: Msg = {
        role: "assistant",
        content: data.response || data.reply  // Handle both response and reply
      };
      setMessages(prev => [...prev, assistantMessage]);
      
      // Auto-play response
      await playMiraVoice(data.response || data.reply);
      
      // Save chat history
      const allMessages = [...messages, assistantMessage];
      const formattedHistory = allMessages.map((msg, index) => ({
        id: `msg-${Date.now()}-${index}`,
        userId: 'user',
        message: msg.content,
        isUser: msg.role === 'user',
        timestamp: new Date()
      }));
      await saveChatHistory(formattedHistory);
      
      // Update stats
      const stats = await loadUserStats();
      if (stats) {
        stats.xp += 20;
        stats.dailyChats += 1;
        setDailyChats(stats.dailyChats);
        await saveUserStats(stats);
      }
    },
    onError: (error) => {
      console.error("Chat error:", error);
      const errorMessage: Msg = {
        role: "assistant",
        content: "Oj, något gick fel. Försök igen om en stund! 🌟"
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  });

  // Handle sending message
  const handleSendMessage = (text?: string) => {
    const trimmedInput = text || input.trim();
    if (!trimmedInput || sendMessage.isPending) return;
    
    setInput("");
    sendMessage.mutate(trimmedInput);
  };

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <>
      <section className={`mira-chat ${chrome ? "chrome" : ""}`}>
        {/* Stop TTS Button - only show when speaking */}
        {isSpeaking && (
          <div className="mb-4 text-center">
            <button
              type="button"
              onClick={stopTTS}
              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all"
              data-testid="stop-tts-button"
              aria-label="Stoppa uppspelning"
            >
              ⏹️ Stop
            </button>
          </div>
        )}
        
        {/* Chat Messages */}
        <div 
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-4"
          style={{ maxHeight: '500px' }}
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-lg ${
                  msg.role === "user"
                    ? "bg-blue-100 text-blue-900"
                    : "bg-gray-100 text-gray-900"
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
          {sendMessage.isPending && (
            <div className="flex justify-start">
              <div className="max-w-[80%] p-3 rounded-lg bg-gray-100 text-gray-900">
                <p className="animate-pulse">Mira tänker...</p>
              </div>
            </div>
          )}
        </div>

        {/* Error message */}
        {recognitionError && (
          <div className="mb-3 text-center text-sm text-red-600">
            ⚠️ {recognitionError}
          </div>
        )}

        {/* Live transcript */}
        {listening && transcript && (
          <div className="mb-3 p-3 bg-gray-50 rounded-lg">
            <div className="text-sm text-gray-600">Du säger:</div>
            <div className="text-sm text-gray-800 mt-1">"{transcript}"</div>
            {silenceTimeout && (
              <div className="text-xs text-gray-500 mt-2">
                Skickas automatiskt efter {silenceTimeout/1000}s tystnad
              </div>
            )}
          </div>
        )}

        {/* Settings button */}
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            className="px-3 py-1 text-xs text-gray-500 hover:text-gray-700 transition-all"
            data-testid="settings-button"
          >
            ⚙️ Inställningar
          </button>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mb-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-4">Inställningar</h3>
            
            {/* Voice Selection */}
            <div className="mb-4">
              <label className="text-xs text-gray-600 mb-2 block">Röst</label>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => changePreferredVoice('sv-SE-Standard-A')}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                    preferredVoice === 'sv-SE-Standard-A'
                      ? 'bg-blue-100 text-blue-800 border border-blue-300'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  👩 Kvinnlig
                </button>
                <button
                  type="button"
                  onClick={() => changePreferredVoice('sv-SE-Standard-B')}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                    preferredVoice === 'sv-SE-Standard-B'
                      ? 'bg-blue-100 text-blue-800 border border-blue-300'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  👨 Manlig
                </button>
              </div>
            </div>
            
            {/* Silence Timeout */}
            <div className="mb-4">
              <label className="text-xs text-gray-600 mb-2 block">Tystnadstimeout</label>
              <select
                value={silenceTimeout}
                onChange={(e) => changeSilenceTimeout(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 rounded border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="1000">1s</option>
                <option value="2000">2s (standard)</option>
                <option value="3000">3s</option>
              </select>
            </div>
            
            {/* Volume */}
            <div className="mb-4">
              <label className="text-xs text-gray-600 mb-2 block">
                Volym: {Math.round(volume * 100)}%
              </label>
              <input
                type="range"
                min="0.5"
                max="1.0"
                step="0.1"
                value={volume}
                onChange={(e) => changeVolume(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
            
            {/* TTS Toggle */}
            <div className="mb-2">
              <button
                type="button"
                onClick={() => changeTtsEnabled(!ttsEnabled)}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                  ttsEnabled
                    ? 'bg-green-100 text-green-800 border border-green-300'
                    : 'bg-gray-100 text-gray-600 border border-gray-300'
                }`}
              >
                {ttsEnabled ? '📢 Uppläsning på' : '🔇 Uppläsning av'}
              </button>
            </div>
          </div>
        )}
        
        {/* Main Voice Button */}
        <div className="mb-3 text-center relative">
          <button
            type="button"
            onClick={handleVoiceButtonClick}
            className={`px-6 py-3 rounded-full text-lg font-medium transition-all ${
              buttonState === 'listening' 
                ? 'bg-red-500 text-white animate-pulse' 
                : buttonState === 'speaking'
                ? 'bg-green-500 text-white'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
            data-testid="voice-button"
            aria-label={buttonState === 'listening' ? 'Stoppa mikrofon' : buttonState === 'speaking' ? 'Stoppa uppspelning' : 'Starta mikrofon'}
          >
            {buttonState === 'listening' ? '🔴' : buttonState === 'speaking' ? '🔊' : '🎤'} {buttonText}
          </button>
          
          {/* First-time onboarding tooltip */}
          {showOnboarding && buttonState === 'idle' && (
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-4 py-2 bg-gray-800 text-white text-sm rounded-lg shadow-lg z-50">
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-gray-800"></div>
              Prata och sluta när du är klar. Mira skickar automatiskt efter en kort paus.
            </div>
          )}
        </div>
        
        {/* Manual send button when listening */}
        {listening && transcript && (
          <div className="mb-3 text-center">
            <button
              type="button"
              onClick={() => {
                if (recRef.current) {
                  recRef.current.stop();
                }
                sendTranscript();
                stopListening();
              }}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all"
            >
              ✅ Skicka nu
            </button>
          </div>
        )}
        
        {/* GDPR Privacy Notice */}
        <div className="mt-3 px-3 py-2">
          <p className="text-sm text-gray-500 text-center leading-relaxed">
            🔒 Din röst sparas aldrig. All bearbetning sker i realtid med Google TTS/STT. Vi följer GDPR. <a href="/privacy" className="underline hover:text-gray-700">Integritetspolicy</a>
          </p>
        </div>
      </section>

      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} />}
    </>
  );
}