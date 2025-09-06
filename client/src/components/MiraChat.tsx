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

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <>
      <section className={`mira-chat ${chrome ? "chrome" : ""}`}>
        {/* Compact Header Controls - ChatGPT style */}
        <div className="flex items-center justify-between p-3 border-b border-gray-200 bg-[var(--card)]">
          <div className="flex items-center gap-2">
            {/* Text/Voice Mode Toggle */}
            <button
              type="button"
              onClick={() => {
                setTextMode(!textMode);
                setHandsfreeMode(false);
                stopListening();
              }}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                textMode
                  ? 'bg-gray-200 text-gray-800'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              data-testid="mode-toggle-text"
            >
              📝 Text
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
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                !textMode && (listening || isSpeaking)
                  ? 'bg-green-100 text-green-700'
                  : !textMode
                  ? 'bg-gray-200 text-gray-800'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              data-testid="mode-toggle-voice"
            >
              🎙️ Röst
            </button>
          </div>
          <div className="flex items-center gap-2">
            {/* Settings Toggle */}
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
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
        
        {/* Chat Messages - Expandable with fixed input */}
        <div 
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 mb-4"
          style={{ maxHeight: 'calc(100vh - 200px)', minHeight: '300px' }}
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
                    ? "bg-rosa-100 text-[var(--text)] border border-rosa-300"
                    : "bg-[var(--card)] text-[var(--text)] border border-gray-200"
                } p-3 rounded-lg`}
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
                      className="text-xs px-2 py-1 bg-[var(--bg)] text-[var(--text)] rounded border border-gray-300 hover:bg-gray-100 transition-colors min-h-[32px] flex items-center gap-1"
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
            <div className="text-sm text-gray-700">Du säger:</div>
            <div className="text-sm text-gray-900 mt-1">"{transcript}"</div>
            {silenceTimeout && (
              <div className="text-xs text-gray-700 mt-2">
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
        
        
        {/* Send button when listening - mobilanpassad */}
        {listening && transcript && (
          <div className="mb-4 text-center">
            <button
              type="button"
              onClick={() => {
                if (recRef.current) {
                  recRef.current.stop();
                }
                sendTranscript();
                stopListening();
              }}
              className="px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 min-h-[48px] touch-manipulation"
            >
              Skicka meddelande
            </button>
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

        {/* Voice Commands Help */}
        {handsfreeMode && (
          <div className="mt-2 mb-3 text-center">
            <details className="text-xs text-gray-700">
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
        
        {/* Settings Button - Moved to bottom for ADHD focus with AA contrast */}
        <div className="mt-4 mb-2 flex justify-center">
          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            className="text-xs text-gray-700 hover:text-gray-900 underline"
            data-testid="settings-menu-button"
          >
            ⚙️ Inställningar
          </button>
        </div>
        
        {/* Fixed Input Area - ChatGPT Style */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
          <div className="max-w-4xl mx-auto">
            {/* Voice Mode Status */}
            {!textMode && (listening || isSpeaking) && (
              <div className="mb-3 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-2 bg-green-50 text-green-700 rounded-lg border border-green-200">
                  {listening ? (
                    <>
                      <span className="animate-pulse">🎤</span>
                      <span>Lyssnar...</span>
                      {transcript && <span className="font-medium">"{transcript}"</span>}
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
                    className="ml-2 px-2 py-1 bg-red-100 text-red-700 rounded text-xs hover:bg-red-200"
                  >
                    Stopp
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
              <div className="flex items-end gap-3">
                {/* Text Input */}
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
                    placeholder="Skriv ditt meddelande här..."
                    className="flex-1 px-4 py-3 text-base rounded-xl border border-gray-300 focus:outline-none focus:border-blue-500 resize-none"
                    rows={1}
                    style={{minHeight: '52px', maxHeight: '150px'}}
                    data-testid="chat-input"
                    autoFocus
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
                    placeholder="Skriv meddelande eller tryck på mikrofonen för att prata..."
                    className="flex-1 px-4 py-3 text-base rounded-xl border border-gray-300 focus:outline-none focus:border-blue-500"
                    style={{height: '52px'}}
                    data-testid="chat-input"
                    disabled={sendMessage.isPending}
                  />
                )}

                {/* Voice Button */}
                {!textMode && (
                  <button
                    type="button"
                    onClick={handleVoiceButtonClick}
                    className={`p-3 rounded-xl transition-all ${
                      listening || isSpeaking
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    style={{height: '52px', width: '52px'}}
                    data-testid="voice-button"
                    disabled={sendMessage.isPending}
                  >
                    🎙️
                  </button>
                )}

                {/* Send Button */}
                <button
                  type="submit"
                  disabled={!input.trim() || sendMessage.isPending}
                  className="p-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  style={{height: '52px', width: '52px'}}
                  data-testid="send-button"
                >
                  {sendMessage.isPending ? '⏳' : '↗️'}
                </button>
              </div>

              {/* Status Message */}
              {sendMessage.isPending && (
                <div className="mt-2 text-sm text-gray-600 text-center">
                  💭 Mira tänker på ditt svar...
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Padding for Fixed Input */}
        <div style={{height: '120px'}} />

        {/* GDPR Privacy Notice with AA contrast */}
        <div className="mt-2 px-3 py-2">
          <p className="text-xs text-gray-700 text-center leading-relaxed">
            🔒 Din röst sparas aldrig. All bearbetning sker i realtid. Vi följer GDPR. <a href="/privacy" className="underline hover:text-gray-900 text-gray-800">Integritetspolicy</a>
          </p>
        </div>
      </section>

      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} />}
    </>
  );
});

export default MiraChat;