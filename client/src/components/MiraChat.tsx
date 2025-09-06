import { Memory } from "@/lib/memory";
import { useEffect, useRef, useState, useCallback, useMemo, memo } from "react";
import { useMutation } from "@tanstack/react-query";
import { loadUserStats, saveUserStats, loadChatHistory, saveChatHistory } from "@/lib/memory";
import { checkEntitlement, updateDailyUsage } from "@/lib/entitlements";
import PaywallModal from "@/components/PaywallModal";
import { userLearning } from "@/lib/userLearning";
import { getCyclePhase } from "@/lib/cycle";
import { splitForIntro, stopCurrentAudio, isAudioPlaying } from "@/lib/voiceUtils";

type Msg = { role: "user"|"assistant"; content: string };

const MiraChat = memo(function MiraChat({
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
  const [buttonText, setButtonText] = useState('🎤 Tryck för att prata');
  const [conversationCount, setConversationCount] = useState(0);
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingMessage, setThinkingMessage] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [chatHistory, setChatHistory] = useState<Msg[]>([]);
  
  // New voice modes according to specification
  const [quietMode, setQuietMode] = useState(false); // Tyst läge - defaulting to false for voice
  const [handsfreeMode, setHandsfreeMode] = useState(false); // One-tap handsfree
  const [fewerReminders, setFewerReminders] = useState(false); // Mindre påminnelser
  const [autoInactivityTimer, setAutoInactivityTimer] = useState<NodeJS.Timeout | null>(null);
  
  // Settings state
  const [showSettings, setShowSettings] = useState(false);
  const [preferredVoice, setPreferredVoice] = useState<'sv-SE-Chirp3-HD-Gacrux' | 'sv-SE-Chirp3-HD-Umbriel'>('sv-SE-Chirp3-HD-Gacrux');
  const [silenceTimeout, setSilenceTimeout] = useState(3000); // milliseconds - längre för svenska
  const [volume, setVolume] = useState(0.7);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [textMode, setTextMode] = useState(false);
  
  // Onboarding state
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  // Audio playback
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const bargeInRecognitionRef = useRef<any>(null);
  const bargeInTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const recRef = useRef<any>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const transcriptRef = useRef<string>("");
  const hasPlayedInitialGreeting = useRef(false);

  // Feature detection - memoized to avoid recalculation
  const sttSupported = useMemo(() => typeof window !== "undefined" && 
    (((window as any).webkitSpeechRecognition) || ((window as any).SpeechRecognition)), []);
  const SRCtor: any = useMemo(() => sttSupported && (((window as any).webkitSpeechRecognition) || ((window as any).SpeechRecognition)), [sttSupported]);

  // Get current hormone phase from stored cycle data - memoized
  const getHormonePhase = useCallback(() => {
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
  }, []);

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
    if (initialGreeting && ttsEnabled && !hasPlayedInitialGreeting.current && messages.length === 0) {
      hasPlayedInitialGreeting.current = true;
      // Small delay to ensure component is ready
      const timer = setTimeout(() => {
        playMiraVoice(initialGreeting);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [initialGreeting, ttsEnabled, messages.length]);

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
    if (!text || !ttsEnabled) {
      return;
    }
    
    // Stop any existing audio before starting new TTS
    stopCurrentAudio();
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    
    // Filter text for TTS to remove emojis
    const filteredText = filterTextForTTS(text);
    if (!filteredText) {
      return;
    }
    
    // Stop any ongoing playback first
    stopTTS();
    
    try {
      setButtonState('speaking');
      setButtonText(handsfreeMode ? 'Coachen talar (tryck för att prata)' : '🔊 Coachen talar - börja prata för att avbryta');
      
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
      audio.volume = volume;
      currentAudioRef.current = audio;
      
      setIsSpeaking(true);
      
      // Mycket enkel barge-in med klick eller tangent
      console.log('🎤 TTS startar, barge-in tillgänglig');
      
      // Lyssna på klick för att avbryta
      const handleBargeIn = () => {
        if (currentAudioRef.current && isSpeaking) {
          console.log('🔇 Barge-in! Avbryter TTS');
          currentAudioRef.current.pause();
          currentAudioRef.current.currentTime = 0;
          URL.revokeObjectURL(audioUrl);
          currentAudioRef.current = null;
          setIsSpeaking(false);
          setButtonState('idle');
          setButtonText('🎤 Tryck för att prata');
          
          // Starta lyssning direkt
          setTimeout(() => {
            if (!listening) {
              startListening();
            }
          }, 100);
          
          // Ta bort event listeners
          document.removeEventListener('keydown', keyHandler);
          document.removeEventListener('click', handleBargeIn);
        }
      };
      
      // Lyssna på valfri tangent för att avbryta
      const keyHandler = (e: KeyboardEvent) => {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
          e.preventDefault();
          handleBargeIn();
        }
      };
      
      // Aktivera barge-in efter kort väntan
      setTimeout(() => {
        if (currentAudioRef.current && isSpeaking) {
          setButtonText('🔊💬 Klicka eller tryck MELLANSLAG för att avbryta');
          document.addEventListener('keydown', keyHandler);
          document.addEventListener('click', handleBargeIn);
          
          // Auto-cleanup efter 30 sekunder
          setTimeout(() => {
            document.removeEventListener('keydown', keyHandler);
            document.removeEventListener('click', handleBargeIn);
          }, 30000);
        }
      }, 500);
      
      // Även röst-baserad barge-in om tillgängligt
      if (sttSupported) {
        bargeInTimeoutRef.current = setTimeout(() => {
          if (currentAudioRef.current && isSpeaking) {
            try {
              console.log('🎤 Startar röst-barge-in...');
              const bargeInRecognition = new SRCtor();
              bargeInRecognition.lang = 'sv-SE';
              bargeInRecognition.continuous = true;
              bargeInRecognition.interimResults = true;
              
              bargeInRecognition.onresult = (event: any) => {
                if (event.results && event.results.length > 0) {
                  const transcript = event.results[0][0].transcript.trim();
                  if (transcript.length > 1) {
                    console.log('🎤 Röst-barge-in aktiverad:', transcript);
                    handleBargeIn();
                  }
                }
              };
              
              bargeInRecognition.onerror = () => {
                console.log('🎤 Röst-barge-in fel, men klick/tangent fungerar fortfarande');
              };
              
              bargeInRecognitionRef.current = bargeInRecognition;
              bargeInRecognition.start();
              
            } catch (error) {
              console.log('🎤 Röst-barge-in ej tillgängligt, men klick/tangent fungerar');
            }
          }
        }, 1000);
      }
      
      audio.onended = () => {
        setIsSpeaking(false);
        setButtonState('idle');
        setButtonText(handsfreeMode ? '🎤 Du kan prata nu (säg "stoppa" för att stänga av)' : '🎤 Tryck för att prata');
        currentAudioRef.current = null;
        URL.revokeObjectURL(audioUrl);
        
        // Clean up barge-in
        if (bargeInTimeoutRef.current) {
          clearTimeout(bargeInTimeoutRef.current);
          bargeInTimeoutRef.current = null;
        }
        if (bargeInRecognitionRef.current) {
          try {
            bargeInRecognitionRef.current.stop();
          } catch (e) {
            // Ignore cleanup errors
          }
          bargeInRecognitionRef.current = null;
        }
        
        // Rensa event listeners
        document.removeEventListener('keydown', keyHandler);
        document.removeEventListener('click', handleBargeIn);
        
        // Auto-start listening in handsfree mode
        if (handsfreeMode && !listening) {
          setTimeout(() => {
            if (handsfreeMode && !listening && !isSpeaking) {
              console.log('🤖 Auto-startar lyssning efter TTS slutat');
              startListening();
            }
          }, 500); // Snabbare auto-start efter TTS
        }
      };
      
      audio.onerror = (e) => {
        console.error('🔊 Audio playback error:', e);
        setIsSpeaking(false);
        setButtonState('idle');
        setButtonText(handsfreeMode ? '🎤 Du kan prata nu' : '🎤 Tryck för att prata');
        currentAudioRef.current = null;
        URL.revokeObjectURL(audioUrl);
        
        // Clean up barge-in
        if (bargeInTimeoutRef.current) {
          clearTimeout(bargeInTimeoutRef.current);
          bargeInTimeoutRef.current = null;
        }
        if (bargeInRecognitionRef.current) {
          try {
            bargeInRecognitionRef.current.stop();
          } catch (e) {
            // Ignore cleanup errors
          }
          bargeInRecognitionRef.current = null;
        }
      };
      
      await audio.play();
      
    } catch (error) {
      console.error('🔊 TTS error:', error);
      setIsSpeaking(false);
      setButtonState('idle');
      setButtonText(handsfreeMode ? '🎤 Du kan prata nu' : '🎤 Tryck för att prata');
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
      setButtonText('🎤 Tryck och prata');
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
    
    // Set input for handleSendMessage to use
    setInput(text);
    
    // Clear transcript
    setTranscript("");
    transcriptRef.current = "";
    
    // Send message with voice flag - handleSendMessage will add to chat
    handleSendMessage(text, true);
  };

  // Start listening with silence detection
  const startListening = () => {
    if (!sttSupported || listening) return;
    
    // Barge-in: stop any playing audio when mic starts
    stopTTS(); // Stop main TTS system
    stopCurrentAudio(); // Stop secondary audio system
    
    // Rensa eventuella barge-in processer
    if (bargeInTimeoutRef.current) {
      clearTimeout(bargeInTimeoutRef.current);
      bargeInTimeoutRef.current = null;
    }
    if (bargeInRecognitionRef.current) {
      try {
        bargeInRecognitionRef.current.stop();
      } catch (e) {
        // Ignore errors
      }
      bargeInRecognitionRef.current = null;
    }
    
    // Also stop browser speech synthesis if running
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    
    // Set speaking state to false to interrupt TTS
    setIsSpeaking(false);
    
    try {
      const recognition = new SRCtor();
      recognition.lang = 'sv-SE';
      recognition.continuous = true; // Keep listening
      recognition.interimResults = true;
      recognition.maxAlternatives = 1; // Fokusera på bästa alternativet
      recognition.serviceURI = ''; // Använd standardtjänst för bättre svenska
      
      let lastSpeechTime = Date.now();
      
      recognition.onstart = () => {
        setListening(true);
        setButtonState('listening');
        setButtonText('🎤 Lyssnar... Tala tydligt!');
        setTranscript("");
        transcriptRef.current = "";
      };
      
      recognition.onresult = (event: any) => {
        let fullTranscript = '';
        
        for (let i = 0; i < event.results.length; i++) {
          fullTranscript += event.results[i][0].transcript;
        }
        
        setTranscript(fullTranscript);
        transcriptRef.current = fullTranscript; // Fix: Update ref så sendTranscript() kan använda det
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
        let errorMessage = '';
        
        switch(event.error) {
          case 'no-speech':
            errorMessage = 'Kunde inte höra dig. Tala högre och tydligare.';
            break;
          case 'audio-capture':
            errorMessage = 'Mikrofonen fungerar inte. Kontrollera tillåtelsen.';
            break;
          case 'not-allowed':
            errorMessage = 'Mikrofonåtkomst nekad. Aktivera i webbläsaren.';
            break;
          case 'network':
            errorMessage = 'Nätverksproblem. Kontrollera internetanslutningen.';
            break;
          case 'service-not-allowed':
            errorMessage = 'Taligenligenkänning inte tillgänglig. Prova igen.';
            break;
          default:
            if (event.error !== 'aborted') {
              errorMessage = 'Problem med mikrofonen. Prova att tala tydligare.';
            }
        }
        
        if (errorMessage) {
          setRecognitionError(errorMessage);
          setTimeout(() => setRecognitionError(""), 5000); // Längre tid för läsning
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
    setButtonText('🎤 Tryck och prata');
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
      // Show thinking indicator
      setIsThinking(true);
      setThinkingMessage('Mira tänker...');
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
        if (lowerMessage.includes('stoppa') || lowerMessage.includes('tyst') || lowerMessage === 'stoppa' || lowerMessage.includes('sluta')) {
          setHandsfreeMode(false);
          setConversationCount(0);
          stopListening();
          setButtonText('🎤 Tryck för att prata');
          return { response: "Okej, jag stänger av röstläget. Tryck på mikrofonknappen när du vill prata igen." };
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
    onSuccess: async (data, variables) => {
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
      
      // Voice response: only play automatically for voice-initiated messages
      if (!quietMode && ttsEnabled && variables.isVoice) {
        // Play the full response with Mira's voice (only for voice messages)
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
      
      // Smart handsfree: aktivera efter första röstkonversationen
      if (!handsfreeMode && conversationCount >= 1 && variables.isVoice) {
        console.log('🤖 Aktiverar handsfree mode efter röstkonversation');
        setHandsfreeMode(true);
        setButtonText('🎤 Handsfree aktivt - säg "stoppa" för att stänga av');
      }
      
      // Auto-return to listening in handsfree mode after response
      if (handsfreeMode && !listening) {
        // Wait for TTS to complete before starting to listen again
        setTimeout(() => {
          if (handsfreeMode && buttonState !== 'speaking' && !isSpeaking) {
            console.log('🤖 Återgår till lyssning i handsfree mode');
            startListening();
          }
        }, 800); // Mycket snabbare för flyt i konversationen
      }
      
      // Räkna konversationer
      setConversationCount(prev => prev + 1);
      
      // Clear thinking indicator
      setIsThinking(false);
      setThinkingMessage('');
    },
    onError: (error) => {
      console.error("Chat error:", error);
      
      // Clear thinking indicator on error
      setIsThinking(false);
      setThinkingMessage('');
      
      const errorMessage: Msg = {
        role: "assistant",
        content: "Oj, något gick fel. Försök igen om en stund! 🌟"
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  });

  // Handle sending message - more robust
  const handleSendMessage = (text?: string, isVoice = false) => {
    const trimmedInput = text || input.trim();
    if (!trimmedInput || sendMessage.isPending) {
      return;
    }
    
    
    // Track user engagement
    userLearning.trackSignal({
      type: 'click',
      value: trimmedInput,
      context: isVoice ? 'voice_message_send' : 'message_send',
      timestamp: new Date().toISOString()
    });
    
    // Clear input immediately to prevent double-sending
    setInput("");
    
    // Add user message to UI immediately for better feedback
    const userMessage: Msg = { role: "user", content: trimmedInput };
    setMessages(prev => [...prev, userMessage]);
    
    sendMessage.mutate({ content: trimmedInput, isVoice });
  };

  // Enhanced auto-scroll to bottom - ChatGPT style
  const scrollToBottom = (smooth = true) => {
    if (chatContainerRef.current) {
      const container = chatContainerRef.current;
      const scrollOptions: ScrollToOptions = {
        top: container.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto'
      };
      container.scrollTo(scrollOptions);
    }
  };

  // Auto-scroll when messages change
  useEffect(() => {
    // Use requestAnimationFrame to ensure DOM is updated
    requestAnimationFrame(() => {
      scrollToBottom(true);
    });
  }, [messages]);

  // Auto-scroll when pending state changes (typing indicator)
  useEffect(() => {
    if (sendMessage.isPending) {
      requestAnimationFrame(() => {
        scrollToBottom(true);
      });
    }
  }, [sendMessage.isPending]);

  return (
    <>
      <section className={`mira-chat ${chrome ? "chrome" : ""} flex flex-col h-screen max-h-screen overflow-hidden`}>
        {/* Compact Header Controls - ADHD-friendly colors */}
        <div className="flex items-center justify-between px-2 sm:px-3 py-2 sm:py-3 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 flex-shrink-0 z-10">
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Text/Voice Mode Toggle - Mobile optimized */}
            <button
              type="button"
              onClick={() => {
                setTextMode(!textMode);
                setHandsfreeMode(false);
                stopListening();
              }}
              className={`px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all min-h-[36px] sm:min-h-[40px] ${
                textMode
                  ? 'bg-blue-100 text-blue-800 shadow-sm'
                  : 'text-slate-600 hover:bg-blue-50'
              }`}
              data-testid="mode-toggle-text"
            >
              📝 <span className="hidden xs:inline">Text</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (textMode) {
                  setTextMode(false);
                } else {
                  handleVoiceButtonClick();
                }
              }}
              className={`px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all min-h-[36px] sm:min-h-[40px] ${
                !textMode && (listening || isSpeaking)
                  ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                  : !textMode
                  ? 'bg-blue-100 text-blue-800 shadow-sm'
                  : 'text-slate-600 hover:bg-blue-50'
              }`}
              data-testid="mode-toggle-voice"
            >
              🎙️ <span className="hidden xs:inline">Röst</span>
            </button>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Settings Toggle - Mobile optimized */}
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="p-1.5 sm:p-2 text-slate-600 hover:bg-blue-50 rounded-lg transition-all min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px]"
              data-testid="settings-toggle"
            >
              ⚙️
            </button>
          </div>
        </div>

        {/* Simple Stop Button - calm design */}
        {(isSpeaking || listening) && (
          <div className="mb-4 text-center">
            <button
              type="button"
              onClick={() => {
                // Barge-in: stop any audio and mic
                stopCurrentAudio();
                if (recRef.current) {
                  recRef.current.stop();
                }
                stopListening();
                stopTTS();
              }}
              className="px-6 py-3 bg-[var(--card)] text-[var(--text)] rounded-lg text-sm border border-gray-600 hover:bg-[var(--bg)] min-h-[44px] flex items-center gap-2"
              data-testid="stop-main-button"
            >
              Stoppa
            </button>
          </div>
        )}
        
        {/* Chat Messages - Properly calculated height with mobile optimization */}
        <div 
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto px-3 sm:px-4 py-2 sm:py-4 space-y-3 sm:space-y-4"
          style={{ 
            height: 'calc(100vh - 120px)', // Optimized for mobile: header + input
            maxHeight: 'calc(100vh - 120px)',
            paddingBottom: '10px',
            WebkitOverflowScrolling: 'touch' // Smooth scrolling on iOS
          }}
          onScroll={() => {
            // Barge-in: stop audio when user scrolls
            stopCurrentAudio();
          }}
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-blue-100 to-blue-50 text-blue-900 border border-blue-200 shadow-sm"
                    : "bg-gradient-to-r from-slate-50 to-gray-50 text-slate-800 border border-slate-200 shadow-sm"
                } p-3 rounded-xl`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
                {/* Read Aloud button for assistant messages */}
                {msg.role === "assistant" && ttsEnabled && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await playMiraVoice(msg.content);
                      }}
                      className="text-xs px-2 py-1 bg-slate-100 text-slate-700 rounded-lg border border-slate-200 hover:bg-slate-200 transition-colors min-h-[32px] flex items-center gap-1"
                      data-testid={`read-aloud-${i}`}
                    >
                      🔊 Läs upp
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {sendMessage.isPending && (
            <div className="flex justify-start">
              <div className="max-w-[80%] p-3 rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-800 border border-amber-200 shadow-sm">
                <p className="animate-pulse">Mira tänker...</p>
              </div>
            </div>
          )}
        </div>

        {/* Error message - ADHD-friendly */}
        {recognitionError && (
          <div className="mb-3 text-center text-sm bg-orange-50 text-orange-700 border border-orange-200 rounded-lg p-2 mx-4">
            ⚠️ {recognitionError}
          </div>
        )}

        {/* Live transcript - ADHD-friendly */}
        {listening && transcript && (
          <div className="mb-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl mx-4 border border-blue-200 shadow-sm">
            <div className="text-sm text-blue-700 font-medium">Du säger:</div>
            <div className="text-sm text-blue-900 mt-1 font-medium">"{transcript}"</div>
            {silenceTimeout && (
              <div className="text-xs text-blue-600 mt-2">
                Skickas automatiskt efter {silenceTimeout/1000}s tystnad
              </div>
            )}
          </div>
        )}




        {/* Settings Panel */}
        {showSettings && (
          <div className="mb-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-900 mb-4">Inställningar</h3>
            
            {/* Chat Mode */}
            <div className="mb-4">
              <label className="text-xs text-gray-800 mb-2 block">Chatläge</label>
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
                    ? 'bg-gray-100 text-gray-800 border border-gray-300'
                    : 'bg-gray-800 text-white border border-gray-600'
                }`}
                data-testid="quiet-mode-setting"
              >
                {quietMode ? 'Tyst läge' : 'Tal aktivt'}
              </button>
              <p className="text-xs text-gray-700 mt-1">
                {quietMode ? 
                  'Kortare, lugnare textmeddelanden utan uppläsning' : 
                  'Mira pratar högt och ger mer utförliga svar'
                }
              </p>
            </div>
            
            {/* Reminders */}
            <div className="mb-4">
              <label className="text-xs text-gray-800 mb-2 block">Påminnelser</label>
              <button
                type="button"
                onClick={() => setFewerReminders(!fewerReminders)}
                className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                  fewerReminders
                    ? 'bg-gray-100 text-gray-800 border border-gray-300'
                    : 'bg-gray-800 text-white border border-gray-600'
                }`}
                data-testid="reminders-setting"
              >
                {fewerReminders ? '🔕 Mindre påminnelser' : '🔔 Normala påminnelser'}
              </button>
              <p className="text-xs text-gray-700 mt-1">
                {fewerReminders ? 
                  'Bara viktiga tips och påminnelser' : 
                  'Får tips om rutiner, strategier och ADHD-verktyg'
                }
              </p>
            </div>
            
            {/* Voice Selection */}
            <div className="mb-4">
              <label className="text-xs text-gray-800 mb-2 block">Röst</label>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => changePreferredVoice('sv-SE-Chirp3-HD-Gacrux')}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                    preferredVoice === 'sv-SE-Chirp3-HD-Gacrux'
                      ? 'bg-gray-800 text-white border border-gray-600'
                      : 'bg-[var(--card)] text-[var(--muted-text)] border border-gray-300 hover:bg-[var(--bg)]'
                  }`}
                >
                  👩 Kvinnlig (HD Premium)
                </button>
                <button
                  type="button"
                  onClick={() => changePreferredVoice('sv-SE-Chirp3-HD-Umbriel')}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                    preferredVoice === 'sv-SE-Chirp3-HD-Umbriel'
                      ? 'bg-gray-800 text-white border border-gray-600'
                      : 'bg-[var(--card)] text-[var(--muted-text)] border border-gray-300 hover:bg-[var(--bg)]'
                  }`}
                >
                  👨 Manlig (HD Premium)
                </button>
              </div>
            </div>
            
            {/* Silence Timeout */}
            <div className="mb-4">
              <label className="text-xs text-gray-800 mb-2 block">Tystnadstimeout</label>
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
              <label className="text-xs text-gray-800 mb-2 block">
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
                    : 'bg-gray-100 text-gray-800 border border-gray-300'
                }`}
              >
                {ttsEnabled ? '📢 Uppläsning på' : '🔇 Uppläsning av'}
              </button>
            </div>
          </div>
        )}
        

        

        {/* Simple status when active */}
        {(listening || isSpeaking) && (
          <div className="mb-4 text-center">
            <div className="inline-block px-4 py-2 bg-gray-100 text-gray-700 rounded-lg border border-gray-200">
              {listening ? 'Lyssnar på dig...' : 'Mira svarar...'}
            </div>
          </div>
        )}

        {/* First-time onboarding tooltip */}
        {showOnboarding && buttonState === 'idle' && (
          <div className="mb-4 text-center">
            <div className="inline-block px-4 py-2 bg-gray-800 text-white text-sm rounded-lg shadow-lg">
              {handsfreeMode ? 
                'Handsfree aktivt! Prata när du vill, Mira lyssnar kontinuerligt.' :
                'Prata och sluta när du är klar. Mira skickar automatiskt efter en kort paus.'
              }
            </div>
          </div>
        )}
        
        
        
        {/* Security Notice - According to specification */}
        <div className="mt-2 mb-3 text-center">
          <p className="text-xs text-gray-700">
            {handsfreeMode ? 
              'Handsfree: Lyssnar kontinuerligt när aktivt. Ljud sparas aldrig.' :
              'Lyssnar bara när ringen lyser. Ljud sparas inte.'
            }
          </p>
        </div>

        
        
        {/* Fixed Input Area - ADHD-friendly colors */}
        <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-blue-50 via-slate-50 to-white border-t border-blue-200 px-3 sm:px-4 py-3 shadow-[0_-2px_20px_rgba(59,130,246,0.15)] z-20">
          <div className="max-w-3xl mx-auto">
            {/* Voice Mode Status - ChatGPT style */}
            {!textMode && (listening || isSpeaking) && (
              <div className="mb-2 flex justify-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200 text-sm shadow-sm">
                  {listening ? (
                    <>
                      <span className="animate-pulse">🎤</span>
                      <span>Lyssnar...</span>
                      {transcript && <span className="font-medium max-w-xs truncate">"{transcript}"</span>}
                    </>
                  ) : (
                    <>
                      <span>🔊</span>
                      <span>Mira svarar...</span>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      stopCurrentAudio();
                      if (recRef.current) {
                        recRef.current.stop();
                      }
                      stopListening();
                      stopTTS();
                    }}
                    className="ml-1 px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full text-xs hover:bg-orange-200 transition-colors"
                  >
                    Stop
                  </button>
                </div>
              </div>
            )}

            {/* Main Input Form */}
            <form onSubmit={(e) => { 
              e.preventDefault(); 
              if (input.trim() && !sendMessage.isPending) {
                handleSendMessage(input, false);
              }
            }}>
              {/* Input Container - ADHD-friendly styling */}
              <div className="flex items-end gap-2 p-2 rounded-2xl border border-blue-200 bg-gradient-to-r from-white to-blue-50 shadow-sm focus-within:shadow-lg focus-within:border-blue-300 transition-all">
                {/* Text Input - ChatGPT Style */}
                {textMode ? (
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
                    placeholder="Meddelande till Mira"
                    className="flex-1 px-2 py-2 text-base bg-transparent resize-none focus:outline-none"
                    rows={1}
                    style={{
                      minHeight: '24px',
                      maxHeight: '120px',
                      fontSize: '16px' // Prevents zoom on iOS
                    }}
                    data-testid="chat-input"
                    disabled={sendMessage.isPending}
                  />
                ) : (
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !sendMessage.isPending) {
                        e.preventDefault();
                        if (input.trim()) {
                          handleSendMessage(input, false);
                        }
                      }
                    }}
                    placeholder="Meddelande till Mira"
                    className="flex-1 px-2 py-2 text-base bg-transparent focus:outline-none"
                    style={{
                      fontSize: '16px' // Prevents zoom on iOS
                    }}
                    data-testid="chat-input"
                    disabled={sendMessage.isPending}
                  />
                )}

                {/* Action Buttons */}
                <div className="flex items-center gap-1">
                  {/* Voice Button - ChatGPT Style */}
                  {!textMode && (
                    <button
                      type="button"
                      onClick={handleVoiceButtonClick}
                      className={`flex items-center justify-center rounded-full transition-all w-8 h-8 ${
                        listening || isSpeaking
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : 'text-slate-500 hover:text-slate-700 hover:bg-blue-100'
                      }`}
                      data-testid="voice-button"
                      disabled={sendMessage.isPending}
                    >
                      🎙️
                    </button>
                  )}

                  {/* Send Button - ChatGPT Style */}
                  <button
                    type="submit"
                    disabled={!input.trim() || sendMessage.isPending}
                    className={`flex items-center justify-center rounded-full w-8 h-8 transition-all ${
                      input.trim() && !sendMessage.isPending
                        ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                        : 'text-slate-400 cursor-not-allowed'
                    }`}
                    data-testid="send-button"
                  >
                    {sendMessage.isPending ? '⏳' : '↗️'}
                  </button>
                </div>
              </div>

              {/* Status Message - ADHD-friendly */}
              {sendMessage.isPending && (
                <div className="mt-2 text-sm text-amber-700 text-center bg-amber-50 rounded-lg py-1 px-2">
                  💭 Mira tänker på ditt svar...
                </div>
              )}
            </form>
            
            {/* GDPR Privacy Notice - ADHD-friendly */}
            <div className="mt-2 text-center">
              <p className="text-xs text-slate-600">
                🔒 Din röst sparas aldrig. <a href="/privacy" className="underline hover:text-blue-600 text-blue-600">Integritetspolicy</a>
              </p>
            </div>
          </div>
        </div>

        {/* GDPR Privacy Notice - moved to input area */}
      </section>

      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} />}
    </>
  );
});

export default MiraChat;