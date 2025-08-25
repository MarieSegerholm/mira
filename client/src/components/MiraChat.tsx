import { Memory } from "@/lib/memory";
import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { loadUserStats, saveUserStats, loadChatHistory, saveChatHistory } from "@/lib/memory";
import { checkEntitlement, updateDailyUsage } from "@/lib/entitlements";
import PaywallModal from "@/components/PaywallModal";

type Msg = { role: "user"|"assistant"; content: string };

export default function MiraChat({
  greeting = "Hej! Vad vill du ha hjälp med just nu?",
  chrome = false
}: { greeting?: string; chrome?: boolean; }) {

  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: greeting }]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [dailyChats, setDailyChats] = useState(0);
  const [quota] = useState(3); // Free tier quota
  const [interimTranscript, setInterimTranscript] = useState(""); // Live transcript
  const [pendingTranscript, setPendingTranscript] = useState(""); // Pending text to send
  const [recognitionError, setRecognitionError] = useState<string>(""); // Error message
  
  // ADHD-friendly voice button state
  const [buttonState, setButtonState] = useState<'idle' | 'listening' | 'speaking'>('idle');
  const [buttonText, setButtonText] = useState('Tryck och prata');
  
  // Settings state
  const [showSettings, setShowSettings] = useState(false);
  const [preferredVoice, setPreferredVoice] = useState<'sv-SE-Neural2-C' | 'sv-SE-Neural2-B'>('sv-SE-Neural2-C');
  const [silenceTimeout, setSilenceTimeout] = useState(2000); // milliseconds
  const [volume, setVolume] = useState(0.7);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  
  // Onboarding state
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  // Audio playback
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // VAD (Voice Activity Detection) state
  const [vadActive, setVadActive] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const vadTimerRef = useRef<NodeJS.Timeout | null>(null);
  const interimTranscriptRef = useRef<string>("");
  
  // Update ref when interimTranscript changes
  useEffect(() => {
    interimTranscriptRef.current = interimTranscript;
  }, [interimTranscript]);
  const lastSpeechTimeRef = useRef<number>(0);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const recRef = useRef<any>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  // VAD Configuration - ADHD-friendly settings
  const VAD_CONFIG = {
    SILENCE_THRESHOLD: 35,    // dB threshold for silence detection
    SAMPLE_RATE: 100        // How often to check audio levels (ms)
  };

  // Recording safety settings
  const MAX_RECORDING_TIME = 10000; // 10s safety cutoff
  
  // Voice names for display
  const VOICE_NAMES = {
    'sv-SE-Neural2-C': 'Kvinnlig',
    'sv-SE-Neural2-B': 'Manlig'
  };

  // Feature detection
  const sttSupported = typeof window !== "undefined" && 
    (((window as any).webkitSpeechRecognition) || ((window as any).SpeechRecognition));
  const SRCtor: any = sttSupported && (((window as any).webkitSpeechRecognition) || ((window as any).SpeechRecognition));
  
  // Initialize Voice Activity Detection
  const initializeVAD = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.warn("VAD: getUserMedia not supported");
        return false;
      }
      
      // Get microphone stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      micStreamRef.current = stream;
      
      // Create audio context and analyser
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      analyserRef.current.smoothingTimeConstant = 0.8;
      
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      
      return true;
    } catch (error) {
      console.error("VAD initialization error:", error);
      setRecognitionError("Kunde inte komma åt mikrofonen");
      setTimeout(() => setRecognitionError(""), 3000);
      return false;
    }
  };
  
  // Cleanup VAD resources
  const cleanupVAD = () => {
    if (vadTimerRef.current) {
      clearInterval(vadTimerRef.current);
      vadTimerRef.current = null;
    }
    
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop());
      micStreamRef.current = null;
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    analyserRef.current = null;
    setVadActive(false);
  };
  
  // Monitor audio levels for silence detection
  const startVADMonitoring = () => {
    if (!analyserRef.current || vadTimerRef.current) return;
    
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    let lastActivityTime = Date.now();
    let hasSpeech = false;
    
    vadTimerRef.current = setInterval(() => {
      if (!analyserRef.current || !listening) return;
      
      analyserRef.current.getByteFrequencyData(dataArray);
      
      // Calculate average volume
      const average = dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;
      
      // Check if we have speech
      if (average >= VAD_CONFIG.SILENCE_THRESHOLD) {
        // Speech detected
        lastActivityTime = Date.now();
        hasSpeech = true;
        setVadActive(true);
        
        // Clear any existing silence timer
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
      } else {
        // Silence detected
        setVadActive(false);
        
        // Check if enough silence has passed
        const silenceDuration = Date.now() - lastActivityTime;
        
        // If we had speech and now enough silence, trigger send
        if (hasSpeech && silenceDuration >= silenceTimeout && !silenceTimerRef.current) {
          // Use a timer to ensure we don't trigger multiple times
          silenceTimerRef.current = setTimeout(() => {
            const finalText = pendingTranscript.trim();
            const currentInterim = interimTranscriptRef.current.trim();
            const textToSend = finalText || currentInterim;
            
            if (textToSend && listening) {
              handleVADTrigger();
            } else if (listening) {
              // No text, just stop listening after silence
              stopListening();
            }
            silenceTimerRef.current = null;
          }, 100); // Small delay to ensure transcript is finalized
        }
      }
    }, VAD_CONFIG.SAMPLE_RATE);
  };
  
  // Handle VAD-triggered send
  const handleVADTrigger = () => {
    const finalText = pendingTranscript.trim();
    const currentInterim = interimTranscript.trim();
    const text = finalText || currentInterim; // Use final text if available, otherwise interim
    
    if (!text) {
      stopListening();
      return;
    }
    
    // Stop listening before sending
    stopListening();
    
    // Add message to chat and send
    const userMessage: Msg = {
      role: "user",
      content: text
    };
    setMessages(prev => [...prev, userMessage]);
    setInput(text);
    
    // Send the message
    setTimeout(() => {
      handleSendMessage();
      setInput("");
    }, 100);
    
    setPendingTranscript("");
    setInterimTranscript("");
  };

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        // Load all preferences from localStorage
        const savedPreferredVoice = localStorage.getItem('preferredVoice') as 'sv-SE-Neural2-C' | 'sv-SE-Neural2-B';
        if (savedPreferredVoice === 'sv-SE-Neural2-B' || savedPreferredVoice === 'sv-SE-Neural2-C') {
          setPreferredVoice(savedPreferredVoice);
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
        
        // Load chat history
        const chatHistory = await loadChatHistory();
        
        if (chatHistory.length > 0) {
          const formattedMessages = chatHistory.map(msg => ({
            role: msg.isUser ? "user" as const : "assistant" as const,
            content: msg.message
          }));
          setMessages(formattedMessages);
        }
        
        // Load user stats
        const stats = await loadUserStats();
        if (stats) {
          setDailyChats(stats.dailyChats);
        }
      } catch (error) {
        console.error('Failed to load initial data:', error);
      }
    };

    loadInitialData();
  }, []);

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
  
  const changePreferredVoice = (voice: 'sv-SE-Neural2-C' | 'sv-SE-Neural2-B') => {
    setPreferredVoice(voice);
    savePreference('preferredVoice', voice);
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

  // Start listening with Google STT
  const startListening = async () => {
    if (!sttSupported || listening) return;
    
    // Initialize VAD
    const vadInitialized = await initializeVAD();
    if (!vadInitialized) return;
    
    try {
      const recognition = new SRCtor();
      recognition.lang = 'sv-SE';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      
      recognition.onstart = () => {
        setListening(true);
        setButtonState('listening');
        setButtonText('Lyssnar...');
        setPendingTranscript("");
        setInterimTranscript("");
        startVADMonitoring();
      };
      
      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcript + ' ';
          } else {
            interim += transcript;
          }
        }
        
        if (final) {
          setPendingTranscript(prev => prev + final);
        }
        
        if (interim || final) {
          setInterimTranscript(interim);
          
          // Clear any existing silence timer when we get new speech
          if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = null;
          }
          
          // Start a new silence timer
          if (!silenceTimerRef.current) {
            silenceTimerRef.current = setTimeout(() => {
              const finalText = pendingTranscript.trim();
              const currentInterim = interim.trim();
              const textToSend = finalText || currentInterim;
              
              if (textToSend && listening) {
                handleVADTrigger();
              }
              silenceTimerRef.current = null;
            }, silenceTimeout);
          }
        }
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setRecognitionError('Fel med mikrofonen');
        setTimeout(() => setRecognitionError(""), 3000);
        stopListening();
      };
      
      recognition.onend = () => {
        stopListening();
      };
      
      recRef.current = recognition;
      recognition.start();
      
      // Safety timeout
      setTimeout(() => {
        if (listening) {
          stopListening();
        }
      }, MAX_RECORDING_TIME);
      
    } catch (error) {
      console.error('Failed to start recognition:', error);
      setRecognitionError('Kunde inte starta mikrofonen');
      setTimeout(() => setRecognitionError(""), 3000);
      cleanupVAD();
    }
  };
  
  // Stop listening
  const stopListening = () => {
    // Clear any pending timers
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    
    if (recRef.current) {
      recRef.current.stop();
      recRef.current = null;
    }
    cleanupVAD();
    setListening(false);
    setButtonState('idle');
    setButtonText('Tryck och prata');
    setInterimTranscript("");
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
  }, [buttonState, showOnboarding]);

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
        content: data.reply
      };
      setMessages(prev => [...prev, assistantMessage]);
      
      // Auto-play response
      await playMiraVoice(data.reply);
      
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
  const handleSendMessage = () => {
    const trimmedInput = input.trim();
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
        {listening && interimTranscript && (
          <div className="mb-3 text-center text-sm text-gray-500 italic">
            "{interimTranscript}"...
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
                  onClick={() => changePreferredVoice('sv-SE-Neural2-C')}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                    preferredVoice === 'sv-SE-Neural2-C'
                      ? 'bg-blue-100 text-blue-800 border border-blue-300'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  👩 Kvinnlig
                </button>
                <button
                  type="button"
                  onClick={() => changePreferredVoice('sv-SE-Neural2-B')}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                    preferredVoice === 'sv-SE-Neural2-B'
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
        
        {/* Text Input (hidden but available for fallback) */}
        <div className="relative">
          <form onSubmit={(e) => { e.preventDefault(); if (input.trim()) handleSendMessage(); }}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (input.trim()) handleSendMessage();
                }
              }}
              placeholder="Skriv ditt meddelande här..."
              className="w-full px-4 py-3 pr-12 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={1}
              style={{ display: 'none' }}
            />
          </form>
        </div>
        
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