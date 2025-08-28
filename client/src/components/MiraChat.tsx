import { Memory } from "@/lib/memory";
import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { loadUserStats, saveUserStats, loadChatHistory, saveChatHistory } from "@/lib/memory";
import { checkEntitlement, updateDailyUsage } from "@/lib/entitlements";
import PaywallModal from "@/components/PaywallModal";
import { userLearning } from "@/lib/userLearning";
import { getCyclePhase } from "@/lib/cycle";

type Msg = { role: "user"|"assistant"; content: string };

export default function MiraChat({
  greeting = "",
  chrome = false,
  mic = true,
  tts = true
}: { greeting?: string; chrome?: boolean; mic?: boolean; tts?: boolean; }) {

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [dailyChats, setDailyChats] = useState(0);
  const [quota] = useState(3); // Free tier quota
  const [transcript, setTranscript] = useState(""); // Current transcript
  const [recognitionError, setRecognitionError] = useState<string>(""); // Error message
  const [initialGreeting, setInitialGreeting] = useState<string>(""); // Store greeting for later TTS
  const [pendingMicroQuestion, setPendingMicroQuestion] = useState<any>(null); // Current micro-question
  
  // ADHD-friendly voice button state
  const [buttonState, setButtonState] = useState<'idle' | 'listening' | 'speaking'>('idle');
  const [buttonText, setButtonText] = useState('Tryck för att prata');
  
  // New voice modes according to specification
  const [quietMode, setQuietMode] = useState(true); // Tyst läge (default)
  const [handsfreeMode, setHandsfreeMode] = useState(false); // One-tap handsfree
  const [fewerReminders, setFewerReminders] = useState(false); // Mindre påminnelser
  const [autoInactivityTimer, setAutoInactivityTimer] = useState<NodeJS.Timeout | null>(null);
  
  // Settings state
  const [showSettings, setShowSettings] = useState(false);
  const [preferredVoice, setPreferredVoice] = useState<'sv-SE-Chirp3-HD-Gacrux' | 'sv-SE-Chirp3-HD-Umbriel'>('sv-SE-Chirp3-HD-Gacrux');
  const [silenceTimeout, setSilenceTimeout] = useState(2000); // milliseconds
  const [volume, setVolume] = useState(0.7);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [textMode, setTextMode] = useState(false);
  
  // Onboarding state
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  // Audio playback
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const recRef = useRef<any>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const transcriptRef = useRef<string>("");
  const hasPlayedInitialGreeting = useRef(false);

  // Feature detection
  const sttSupported = typeof window !== "undefined" && 
    (((window as any).webkitSpeechRecognition) || ((window as any).SpeechRecognition));
  const SRCtor: any = sttSupported && (((window as any).webkitSpeechRecognition) || ((window as any).SpeechRecognition));

  // Get current hormone phase from stored cycle data
  const getHormonePhase = () => {
    const cycleData = localStorage.getItem('mira-cycle-data');
    if (!cycleData) return null;
    
    try {
      const data = JSON.parse(cycleData);
      const lastPeriodStart = data.lastPeriodStart || data.lastPeriod;
      const cycleLength = data.cycleLength || 28;
      const periodLength = data.periodLength || 5;
      
      if (!lastPeriodStart) return null;
      
      // Calculate current cycle day
      const today = new Date();
      const lastPeriod = new Date(lastPeriodStart);
      const daysSince = Math.floor((today.getTime() - lastPeriod.getTime()) / (1000 * 60 * 60 * 24));
      const cycleDay = (daysSince % cycleLength) + 1;
      
      // Get phase
      const phase = getCyclePhase(cycleDay, periodLength);
      
      // Map Swedish phase names to English for backend
      const phaseMap: Record<string, string> = {
        'mens': 'menstrual',
        'follikulär': 'follicular',
        'ovulation': 'ovulation',
        'luteal': 'luteal'
      };
      
      return phaseMap[phase] || phase;
    } catch (e) {
      console.error('Failed to get hormone phase:', e);
      return null;
    }
  };

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        // Load all preferences from localStorage
        let savedPreferredVoice = localStorage.getItem('preferredVoice');
        
        // Migrate old voice names to new HD voices
        if (savedPreferredVoice === 'sv-SE-Neural2-C' || savedPreferredVoice === 'sv-SE-Standard-A') {
          savedPreferredVoice = 'sv-SE-Chirp3-HD-Gacrux';
          localStorage.setItem('preferredVoice', savedPreferredVoice);
        } else if (savedPreferredVoice === 'sv-SE-Neural2-B' || savedPreferredVoice === 'sv-SE-Standard-B') {
          savedPreferredVoice = 'sv-SE-Chirp3-HD-Umbriel';
          localStorage.setItem('preferredVoice', savedPreferredVoice);
        }
        
        if (savedPreferredVoice === 'sv-SE-Chirp3-HD-Umbriel') {
          setPreferredVoice('sv-SE-Chirp3-HD-Umbriel');
        } else {
          setPreferredVoice('sv-SE-Chirp3-HD-Gacrux');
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
        
        // Get time-based context
        const now = new Date();
        const hour = now.getHours();
        const dayOfWeek = now.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        
        // Time of day greeting
        let timeGreeting = "";
        let contextHint = "";
        
        if (hour >= 5 && hour < 10) {
          timeGreeting = "God morgon";
          contextHint = "Ska vi starta dagen tillsammans?";
        } else if (hour >= 10 && hour < 12) {
          timeGreeting = "God förmiddag";
          contextHint = "Vad behöver du fokusera på just nu?";
        } else if (hour >= 12 && hour < 14) {
          timeGreeting = "Hej";
          contextHint = "Dags för en lunchpaus snart?";
        } else if (hour >= 14 && hour < 17) {
          timeGreeting = "God eftermiddag";
          contextHint = "Hur går det med dagens uppgifter?";
        } else if (hour >= 17 && hour < 21) {
          timeGreeting = "God kväll";
          contextHint = "Dags att varva ner eller har du mer att göra?";
        } else if (hour >= 21 || hour < 5) {
          timeGreeting = "God kväll";
          contextHint = "Kan jag hjälpa dig förbereda för morgondagen?";
        }
        
        // Weekend adjustment
        if (isWeekend && hour >= 10 && hour < 14) {
          contextHint = "Helgmys eller har du något projekt på gång?";
        }
        
        // Track implicit signal - user active at this time
        userLearning.trackSignal({
          type: 'time_spent',
          value: timeGreeting,
          context: 'session_start',
          timestamp: new Date().toISOString()
        });
        
        // Create personalized greeting
        let personalizedGreeting = "";
        if (chatHistory.length > 0) {
          // User has previous conversations
          const formattedMessages = chatHistory.map(msg => ({
            role: msg.isUser ? "user" as const : "assistant" as const,
            content: msg.message
          }));
          
          // Get last conversation topic
          const recentTopics = chatHistory.filter(msg => msg.isUser).slice(-3);
          const hasUnfinishedTask = recentTopics.some(msg => 
            msg.message.toLowerCase().includes("hjälp") || 
            msg.message.toLowerCase().includes("fokus") ||
            msg.message.toLowerCase().includes("svårt")
          );
          
          if (userName) {
            if (hasUnfinishedTask) {
              personalizedGreeting = `${timeGreeting} ${userName}! Ska vi fortsätta där vi var sist?`;
            } else {
              personalizedGreeting = `${timeGreeting} ${userName}! ${contextHint}`;
            }
          } else {
            personalizedGreeting = `${timeGreeting}! ${contextHint}`;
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
            personalizedGreeting = `${timeGreeting} ${userName}! ${contextHint}`;
          } else {
            personalizedGreeting = greeting || `${timeGreeting}! Vad vill du ha hjälp med just nu?`;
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

  // Play initial greeting with TTS when component mounts (only once)
  useEffect(() => {
    if (initialGreeting && ttsEnabled && !hasPlayedInitialGreeting.current) {
      hasPlayedInitialGreeting.current = true;
      // Small delay to ensure component is ready
      const timer = setTimeout(() => {
        playMiraVoice(initialGreeting);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [initialGreeting, ttsEnabled]);

  // Google TTS integration with barge-in support
  // Filter out emojis and special characters for TTS
  const filterTextForTTS = (text: string): string => {
    return text
      // Simple emoji removal for most common ones
      .replace(/[🎤🔊🔴🎙️⚠️⚙️✅🔒🦋🌟🤖]/g, '')
      .replace(/[\u2600-\u27FF]/g, '') // Misc symbols
      // Remove extra whitespace
      .replace(/\s+/g, ' ')
      .trim();
  };

  const playMiraVoice = async (text: string): Promise<void> => {
    if (!text || !ttsEnabled || isSpeaking) return;
    
    // Filter text for TTS to remove emojis
    const filteredText = filterTextForTTS(text);
    if (!filteredText) return;
    
    // Stop any ongoing playback
    stopTTS();
    
    try {
      setButtonState('speaking');
      setButtonText(handsfreeMode ? 'Coachen talar (tryck för att prata)' : 'Coachen talar');
      
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: filteredText, voice: preferredVoice }),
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
        setButtonText(handsfreeMode ? 'Du kan prata nu' : 'Tryck för att prata');
        currentAudioRef.current = null;
        URL.revokeObjectURL(audioUrl);
      };
      
      audio.onerror = () => {
        setIsSpeaking(false);
        setButtonState('idle');
        setButtonText(handsfreeMode ? 'Du kan prata nu' : 'Tryck för att prata');
        currentAudioRef.current = null;
        URL.revokeObjectURL(audioUrl);
      };
      
      await audio.play();
      
    } catch (error) {
      console.error('TTS error:', error);
      setIsSpeaking(false);
      setButtonState('idle');
      setButtonText(handsfreeMode ? 'Du kan prata nu' : 'Tryck för att prata');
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
  
  const changePreferredVoice = (voice: 'sv-SE-Chirp3-HD-Gacrux' | 'sv-SE-Chirp3-HD-Umbriel') => {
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
    
    // Send message with voice flag
    setTimeout(() => {
      handleSendMessage(text, true);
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
    mutationFn: async ({ content, isVoice = false }: { content: string; isVoice?: boolean }) => {
      // Check for voice commands in Swedish
      const lowerMessage = content.toLowerCase().trim();
      if (isVoice) {
        // Voice commands according to specification
        if (lowerMessage.includes('prata') || lowerMessage === 'prata') {
          setHandsfreeMode(true);
          setQuietMode(false);
          startListening();
          return { response: "Handsfree-läge aktiverat. Du kan prata nu." };
        }
        if (lowerMessage.includes('stoppa') || lowerMessage.includes('tyst') || lowerMessage === 'stoppa') {
          setHandsfreeMode(false);
          stopListening();
          return { response: "Handsfree-läge stoppat." };
        }
        if (lowerMessage.includes('textläge') || lowerMessage.includes('text läge')) {
          setQuietMode(true);
          setHandsfreeMode(false);
          stopListening();
          return { response: "Växlat till tyst textchatt." };
        }
        if (lowerMessage.includes('läs upp')) {
          setTtsEnabled(true);
          return { response: "Uppläsning aktiverad." };
        }
        if (lowerMessage.includes('läs inte upp')) {
          setTtsEnabled(false);
          return { response: "Uppläsning avstängd." };
        }
      }
      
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
        body: JSON.stringify({ 
          message: content,
          isVoice,
          quietMode, // Send quiet mode for shorter responses
          fewerReminders,
          microQuestion: pendingMicroQuestion,
          hormonePhase: getHormonePhase()
        })
      });
      return response.json();
    },
    onSuccess: async (data) => {
      if (!data) return;
      
      let responseText = data.response || data.reply; // Handle both response and reply
      
      // Check if there's a micro-question to append
      if (data.microQuestion) {
        setPendingMicroQuestion(data.microQuestion);
        responseText += `\n\n${data.microQuestion.question} (${data.microQuestion.explanation})`;
        
        // Save the question as a learning opportunity
        userLearning.trackSignal({
          type: 'feedback',
          value: data.microQuestion,
          context: 'micro_question_asked',
          timestamp: new Date().toISOString()
        });
      }
      
      const assistantMessage: Msg = {
        role: "assistant",
        content: responseText
      };
      setMessages(prev => [...prev, assistantMessage]);
      
      // Auto-play response in handsfree mode or when TTS is enabled
      if (handsfreeMode || (!quietMode && ttsEnabled)) {
        await playMiraVoice(responseText);
      }
      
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
      
      // Auto-return to listening in handsfree mode after response
      if (handsfreeMode && !listening) {
        setTimeout(() => {
          if (handsfreeMode && buttonState !== 'speaking') {
            startListening();
          }
        }, 1000); // Small delay to let TTS start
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
  const handleSendMessage = (text?: string, isVoice = false) => {
    const trimmedInput = text || input.trim();
    if (!trimmedInput || sendMessage.isPending) return;
    
    // Track user engagement
    userLearning.trackSignal({
      type: 'click',
      value: trimmedInput,
      context: isVoice ? 'voice_message_send' : 'message_send',
      timestamp: new Date().toISOString()
    });
    
    setInput("");
    sendMessage.mutate({ content: trimmedInput, isVoice });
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
              Stop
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
                    ? "bg-fokus-pink bg-opacity-20 text-pink-900"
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

        {/* Settings Menu - Single button for cleaner interface */}
        <div className="mb-3 flex justify-center">
          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            className="px-4 py-2 rounded-full text-sm font-medium bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-50 transition-all flex items-center gap-2"
            data-testid="settings-menu-button"
          >
            ⚙️ Inställningar
          </button>
        </div>

        {/* Quiet Mode Status */}
        {quietMode && (
          <div className="mb-3 text-center">
            <div className="text-xs text-gray-500">
              Tyst läge på. Kortare, lugnare svar.
            </div>
          </div>
        )}


        {/* Settings Panel */}
        {showSettings && (
          <div className="mb-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-4">Inställningar</h3>
            
            {/* Chat Mode */}
            <div className="mb-4">
              <label className="text-xs text-gray-600 mb-2 block">Chatläge</label>
              <button
                type="button"
                onClick={() => {
                  setQuietMode(!quietMode);
                  if (!quietMode) {
                    setHandsfreeMode(false);
                  }
                }}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                  quietMode
                    ? 'bg-purple-100 text-purple-800 border border-purple-300'
                    : 'bg-gray-100 text-gray-600 border border-gray-300'
                }`}
                data-testid="quiet-mode-setting"
              >
                {quietMode ? 'Tyst läge' : 'Tal aktivt'}
              </button>
              <p className="text-xs text-gray-500 mt-1">
                {quietMode ? 
                  'Kortare, lugnare textmeddelanden utan uppläsning' : 
                  'Mira pratar högt och ger mer utförliga svar'
                }
              </p>
            </div>
            
            {/* Reminders */}
            <div className="mb-4">
              <label className="text-xs text-gray-600 mb-2 block">Påminnelser</label>
              <button
                type="button"
                onClick={() => setFewerReminders(!fewerReminders)}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                  fewerReminders
                    ? 'bg-fokus-yellow text-gray-900 border border-yellow-300'
                    : 'bg-gray-100 text-gray-600 border border-gray-300'
                }`}
                data-testid="reminders-setting"
              >
                {fewerReminders ? '🔕 Mindre påminnelser' : '🔔 Normala påminnelser'}
              </button>
              <p className="text-xs text-gray-500 mt-1">
                {fewerReminders ? 
                  'Bara viktiga tips och påminnelser' : 
                  'Får tips om rutiner, strategier och ADHD-verktyg'
                }
              </p>
            </div>
            
            {/* Voice Selection */}
            <div className="mb-4">
              <label className="text-xs text-gray-600 mb-2 block">Röst</label>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => changePreferredVoice('sv-SE-Chirp3-HD-Gacrux')}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                    preferredVoice === 'sv-SE-Chirp3-HD-Gacrux'
                      ? 'bg-fokus-pink text-white border border-pink-300'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  👩 Kvinnlig (HD Premium)
                </button>
                <button
                  type="button"
                  onClick={() => changePreferredVoice('sv-SE-Chirp3-HD-Umbriel')}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                    preferredVoice === 'sv-SE-Chirp3-HD-Umbriel'
                      ? 'bg-fokus-purple text-white border border-purple-300'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  👨 Manlig (HD Premium)
                </button>
              </div>
            </div>
            
            {/* Silence Timeout */}
            <div className="mb-4">
              <label className="text-xs text-gray-600 mb-2 block">Tystnadstimeout</label>
              <select
                value={silenceTimeout}
                onChange={(e) => changeSilenceTimeout(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 rounded border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-fokus-purple"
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
        
        {/* Handsfree Mode Indicator */}
        {handsfreeMode && (
          <div className="mb-3 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-full border-2 border-green-300">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">🎙️ Handsfree aktivt - Prata när du vill!</span>
              <button
                type="button"
                onClick={() => {
                  setHandsfreeMode(false);
                  stopListening();
                }}
                className="ml-2 w-5 h-5 bg-green-200 hover:bg-green-300 rounded-full flex items-center justify-center transition-colors"
                title="Stäng av handsfree"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Handsfree Activation Help */}
        {!handsfreeMode && !listening && (
          <div className="mb-3 text-center">
            <div className="bg-fokus-yellow bg-opacity-20 border border-yellow-200 rounded-lg p-3 mb-2">
              <p className="text-sm text-gray-800 font-medium mb-2">
                ADHD-tips: Slipp trycka på knappar!
              </p>
              <button
                type="button"
                onClick={() => {
                  setHandsfreeMode(true);
                  setQuietMode(false);
                  startListening();
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-fokus-purple text-white rounded-lg hover:bg-purple-600 transition-colors text-sm font-medium"
                data-testid="activate-handsfree-button"
              >
                🎙️ Aktivera Handsfree nu!
              </button>
              <p className="mt-2 text-xs text-gray-600">
                Eller säg bara "prata" så aktiverar Mira handsfree automatiskt
              </p>
            </div>
            <p className="text-xs text-gray-500">
              Med handsfree pratar du när du vill - Mira startar lyssning automatiskt efter varje svar
            </p>
          </div>
        )}

        {/* Chat Mode Toggle */}
        <div className="mb-3 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTextMode(false);
              setHandsfreeMode(false);
              stopListening();
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              !textMode
                ? 'bg-purple-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            data-testid="voice-mode-button"
          >
            Röstchat
          </button>
          <button
            type="button"
            onClick={() => {
              setTextMode(true);
              setHandsfreeMode(false);
              stopListening();
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              textMode
                ? 'bg-purple-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            data-testid="text-mode-button"
          >
            Textchat
          </button>
        </div>

        {/* Enhanced Voice Button with Ring Visual Feedback */}
        {!textMode && (
        <div className="mb-3 text-center relative">
          <div className={`relative inline-block ${
            buttonState === 'listening' ? 'animate-pulse' : ''
          }`}>
            {/* Glowing Ring for "ringen lyser" visual feedback */}
            {buttonState === 'listening' && (
              <div className="absolute inset-0 rounded-full bg-fokus-purple opacity-50 animate-ping"></div>
            )}
            <button
              type="button"
              onClick={handleVoiceButtonClick}
              className={`relative px-8 py-4 rounded-full text-lg font-medium transition-all border-4 ${
                buttonState === 'listening' 
                  ? 'bg-gray-800 text-white border-fokus-purple shadow-lg shadow-fokus-purple/50' 
                  : buttonState === 'speaking'
                  ? 'bg-green-500 text-white border-green-300'
                  : handsfreeMode 
                  ? 'bg-green-600 text-white hover:bg-green-700 border-green-400'
                  : 'bg-purple-600 text-white hover:bg-purple-700 border-purple-400'
              }`}
              data-testid="voice-button"
              aria-label={buttonState === 'listening' ? 'Stoppa mikrofon' : buttonState === 'speaking' ? 'Stoppa uppspelning' : 'Starta mikrofon'}
            >
              <div className="flex items-center gap-2">
                {/* Enhanced mic icon with ring visualization */}
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  buttonState === 'listening' ? 'bg-fokus-purple text-white' : ''
                }`}>
                  {buttonState === 'listening' ? '🔴' : buttonState === 'speaking' ? '🔊' : '🎙️'}
                </div>
                <span>{handsfreeMode && buttonState === 'idle' ? 'Handsfree aktivt' : buttonText}</span>
              </div>
            </button>
          </div>
          
          {/* First-time onboarding tooltip */}
          {showOnboarding && buttonState === 'idle' && (
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-4 py-2 bg-gray-800 text-white text-sm rounded-lg shadow-lg z-50">
              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-gray-800"></div>
              {handsfreeMode ? 
                'Handsfree aktivt! Prata när du vill, Mira lyssnar kontinuerligt.' :
                'Prata och sluta när du är klar. Mira skickar automatiskt efter en kort paus.'
              }
            </div>
          )}
        </div>
        )}
        
        {/* Text Input Mode */}
        {textMode && (
          <div className="mb-3 bg-white border-2 border-purple-200 rounded-lg p-4 shadow-lg" style={{
            backgroundColor: '#FFFFFF',
            borderColor: '#C084FC',
            color: '#1F2937'
          }}>
            <p className="text-sm text-gray-600 mb-3" style={{ color: '#6B7280' }}>💬 Textchat aktivt - Skriv ditt meddelande:</p>
            <form onSubmit={(e) => { 
              e.preventDefault(); 
              if (input.trim()) {
                handleSendMessage(input, false);
              }
            }}>
              <div className="relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      if (input.trim()) {
                        handleSendMessage(input, false);
                      }
                    }
                  }}
                  placeholder="Skriv ditt meddelande här och tryck Enter eller klicka Skicka..."
                  className="w-full px-4 py-3 pr-16 rounded-lg border-2 border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none min-h-[80px]"
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#D1D5DB',
                    color: '#1F2937'
                  }}
                  rows={3}
                  data-testid="text-input"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={!input.trim() || sendMessage.isPending}
                  className="absolute bottom-2 right-2 px-3 py-1.5 bg-purple-500 text-white rounded-md hover:bg-purple-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                  style={{
                    backgroundColor: '#8B5CF6',
                    color: '#FFFFFF'
                  }}
                  data-testid="text-send-button"
                >
                  {sendMessage.isPending ? 'Skickar...' : 'Skicka'}
                </button>
              </div>
            </form>
          </div>
        )}
        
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
        
        {/* Security Notice - According to specification */}
        <div className="mt-2 mb-3 text-center">
          <p className="text-xs text-gray-500">
            {handsfreeMode ? 
              'Handsfree: Lyssnar kontinuerligt när aktivt. Ljud sparas aldrig.' :
              'Lyssnar bara när ringen lyser. Ljud sparas inte.'
            }
          </p>
        </div>

        {/* Voice Commands Help */}
        {handsfreeMode && (
          <div className="mt-2 mb-3 text-center">
            <details className="text-xs text-gray-500">
              <summary className="cursor-pointer hover:text-gray-700">Röstkommandon för handsfree</summary>
              <div className="mt-2 space-y-1">
                <p>• "stoppa" eller "tyst" - Stäng av handsfree</p>
                <p>• "textläge" - Växla till tyst textchatt</p>
                <p>• "läs upp" - Aktivera uppläsning</p>
                <p>• "läs inte upp" - Stäng av uppläsning</p>
              </div>
            </details>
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