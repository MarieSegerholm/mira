import { Memory } from "@/lib/memory";
import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { loadUserStats, saveUserStats, loadChatHistory, saveChatHistory } from "@/lib/memory";
import { checkEntitlement, updateDailyUsage } from "@/lib/entitlements";
import PaywallModal from "@/components/PaywallModal";
import { getLocalOnly } from "@/lib/ttsWeb";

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
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  
  // Initialize last assistant message with greeting
  useEffect(() => {
    setLastAssistantMessage(greeting);
  }, [greeting]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [listeningStartTime, setListeningStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showPaywall, setShowPaywall] = useState(false);
  const [dailyChats, setDailyChats] = useState(0);
  const [quota] = useState(3); // Free tier quota
  const [interimTranscript, setInterimTranscript] = useState(""); // Live transcript
  const [silenceTimer, setSilenceTimer] = useState<NodeJS.Timeout | null>(null); // Auto-send timer
  const [recognitionError, setRecognitionError] = useState<string>(""); // Error message
  const [pendingTranscript, setPendingTranscript] = useState(""); // Pending text to send
  
  // VAD (Voice Activity Detection) state
  const [vadActive, setVadActive] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const vadTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastSpeechTimeRef = useRef<number>(0);
  
  // TTS Manager state  
  const ttsQueueRef = useRef<SpeechSynthesisUtterance[]>([]);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Voice selection state (female/male)
  const [selectedVoice, setSelectedVoice] = useState<'sv-SE-Neural2-C' | 'sv-SE-Neural2-B'>('sv-SE-Neural2-C'); // Default female
  const [showSettings, setShowSettings] = useState(false);
  const [preferredVoice, setPreferredVoice] = useState<'sv-SE-Neural2-C' | 'sv-SE-Neural2-B'>('sv-SE-Neural2-C');
  
  // Offline Mode state
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineQueue, setOfflineQueue] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  
  // Waveform visualization state
  const [audioLevel, setAudioLevel] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  
  // STT and recording state
  const [recordingState, setRecordingState] = useState<'idle' | 'listening' | 'sending'>('idle');
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const recordingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize state - these will be loaded async in useEffect
  const [micOn, setMicOn] = useState<boolean>(mic ?? true);
  const [ttsOn, setTtsOn] = useState<boolean>(tts ?? true);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [showTtsOffMessage, setShowTtsOffMessage] = useState(false);
  const [voiceCmdOn, setVoiceCmdOn] = useState<boolean>(false);
  const [commandListening, setCommandListening] = useState(false);
  const [lastAssistantMessage, setLastAssistantMessage] = useState<string>("");
  const [commandStatus, setCommandStatus] = useState<string>("");

  // Conversational mode state
  const [convoOn, setConvoOn] = useState<boolean>(false);
  const [convoSec, setConvoSec] = useState<number>(6);
  const [convoWindow, setConvoWindow] = useState(false);
  const [convoLeft, setConvoLeft] = useState(0);
  const convoTimerRef = useRef<number|undefined>(undefined);

  // Smartwatch integration state
  const [smartwatchConnected, setSmartwatchConnected] = useState<boolean>(false);
  const [connectingSmartwatch, setConnectingSmartwatch] = useState<boolean>(false);

  const recRef = useRef<any>(null);
  const cmdRecRef = useRef<any>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  // VAD Configuration - ADHD-friendly settings
  const VAD_CONFIG = {
    SILENCE_THRESHOLD: 35,    // dB threshold for silence detection
    SILENCE_DURATION: 2000,   // ms of silence before auto-send
    SAMPLE_RATE: 100,        // How often to check audio levels (ms)
    MIN_SPEECH_DURATION: 1000 // Minimum speech duration to trigger send
  };

  // Recording safety settings
  const MAX_RECORDING_TIME = 10000; // 10s safety cutoff
  
  // Voice names for display
  const VOICE_NAMES = {
    'sv-SE-Neural2-C': 'Kvinnlig',
    'sv-SE-Neural2-B': 'Manlig'
  };

  // Feature detection with local-only guards
  type AnySR = any;
  const ttsSupported = true; // Always true for Google TTS
  const sttSupported = typeof window !== "undefined" && 
    (((window as AnySR).webkitSpeechRecognition) || ((window as AnySR).SpeechRecognition));
  const localOnly = getLocalOnly();

  const SRCtor: any = sttSupported && (((window as AnySR).webkitSpeechRecognition) || ((window as AnySR).SpeechRecognition));
  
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
      setRecognitionError("Kunde inte komma åt mikrofonen för ljudanalys");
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
    let consecutiveSilentFrames = 0;
    
    vadTimerRef.current = setInterval(() => {
      if (!analyserRef.current || !listening) return;
      
      analyserRef.current.getByteFrequencyData(dataArray);
      
      // Calculate average volume
      const average = dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;
      
      // Update audio level for waveform visualization (0-100 scale)
      const normalizedLevel = Math.min(average / 128, 1);
      setAudioLevel(normalizedLevel * 100);
      
      if (average < VAD_CONFIG.SILENCE_THRESHOLD) {
        consecutiveSilentFrames++;
        
        // Check if we've been silent long enough
        const silenceDuration = consecutiveSilentFrames * VAD_CONFIG.SAMPLE_RATE;
        
        if (silenceDuration >= VAD_CONFIG.SILENCE_DURATION) {
          const timeSinceLastSpeech = Date.now() - lastSpeechTimeRef.current;
          
          // Only trigger if we had recent speech activity
          if (timeSinceLastSpeech > VAD_CONFIG.MIN_SPEECH_DURATION && 
              timeSinceLastSpeech < VAD_CONFIG.SILENCE_DURATION * 2) {
            
            // Trigger auto-send
            if (pendingTranscript && listening) {
              handleVADTrigger();
            }
            
            consecutiveSilentFrames = 0;
            lastSpeechTimeRef.current = 0;
          }
        }
      } else {
        // Speech detected
        consecutiveSilentFrames = 0;
        lastSpeechTimeRef.current = Date.now();
        setVadActive(true);
      }
      
      // Update VAD status
      setVadActive(average >= VAD_CONFIG.SILENCE_THRESHOLD);
    }, VAD_CONFIG.SAMPLE_RATE);
  };
  
  // Handle VAD-triggered send
  const handleVADTrigger = () => {
    const text = pendingTranscript.trim();
    if (!text) return;
    
    setRecordingState('sending');
    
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

  // Load initial preferences and chat history
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        console.log('📡 Loading initial preferences and chat history');
        
        // Load preferences
        const prefs = await Memory.getPrefs();
        console.log('📡 Loaded preferences:', prefs);
        
        setMicOn(mic !== undefined ? mic : (prefs.mic ?? true));
        setTtsOn(tts !== undefined ? tts : (prefs.tts ?? true));
        setVoiceCmdOn(prefs.voiceCmd ?? false);
        setConvoOn(prefs.convo?.on ?? false);
        setConvoSec(prefs.convo?.windowSec ?? 6);
        
        // Load preferred voice from localStorage
        const savedPreferredVoice = localStorage.getItem('preferredVoice') as 'sv-SE-Neural2-C' | 'sv-SE-Neural2-B';
        if (savedPreferredVoice === 'sv-SE-Neural2-B' || savedPreferredVoice === 'sv-SE-Neural2-C') {
          setPreferredVoice(savedPreferredVoice);
          setSelectedVoice(savedPreferredVoice);
        }
        
        // Load offline queue
        const savedQueue = localStorage.getItem('mira-offline-queue');
        if (savedQueue) {
          try {
            const queue = JSON.parse(savedQueue);
            if (Array.isArray(queue)) {
              setOfflineQueue(queue);
            }
          } catch {}
        }
        
        // Load chat history
        const chatHistory = await loadChatHistory();
        console.log('📡 Loaded chat history:', chatHistory.length, 'messages');
        
        if (chatHistory.length > 0) {
          const formattedMessages = chatHistory.map(msg => ({
            role: msg.isUser ? "user" as const : "assistant" as const,
            content: msg.message
          }));
          setMessages(formattedMessages);
          
          // Set last assistant message for TTS
          const lastAssistant = chatHistory.filter(msg => !msg.isUser).pop();
          if (lastAssistant) {
            setLastAssistantMessage(lastAssistant.message);
          }
        }
        
        // Load user stats
        const stats = await loadUserStats();
        if (stats) {
          setDailyChats(stats.dailyChats);
        }
        
        setPrefsLoaded(true);
      } catch (error) {
        console.error('📡 Failed to load initial data:', error);
        setPrefsLoaded(true); // Still mark as loaded to prevent infinite loading
      }
    };

    loadInitialData();
  }, [mic, tts]);

  // Cancel any ongoing TTS playback
  const cancelTTS = () => {
    // Currently we don't have a way to stop HTML5 audio playback once started
    // This is a placeholder for future implementation if needed
    setIsSpeaking(false);
  };
  
  // Google TTS integration - world-class voice experience
  const playMiraVoice = async (text: string): Promise<void> => {
    if (!text || !ttsOn || !ttsEnabled) return;
    
    try {
      console.log(`🎤 Requesting Google TTS (${preferredVoice}) for:`, text.slice(0, 50) + '...');
      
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
      audio.volume = 0.7; // calm default
      currentAudioRef.current = audio;
      
      setIsSpeaking(true);
      
      audio.onplay = () => {
        console.log(`🔊 Playing Google TTS audio (${preferredVoice})`);
      };
      
      audio.onended = () => {
        setIsSpeaking(false);
        currentAudioRef.current = null;
        URL.revokeObjectURL(audioUrl);
        console.log('✅ Google TTS playback completed');
      };
      
      audio.onerror = (error) => {
        console.error('❌ Audio playback error:', error);
        setIsSpeaking(false);
        currentAudioRef.current = null;
        URL.revokeObjectURL(audioUrl);
      };
      
      await audio.play();
      
    } catch (error) {
      console.error('❌ Google TTS error, falling back to text-only:', error);
      setIsSpeaking(false);
      currentAudioRef.current = null;
      // Graceful fallback - no crash, just no audio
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
      console.log('⏹️ TTS playback stopped');
    }
  };

  // Main speak function - uses Google TTS
  const speak = async (text: string) => {
    await playMiraVoice(text);
  };

  // SSR-safe beep function
  const beep = (ms = 120) => {
    try {
      const C = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!C) return;
      const ctx = new C(); const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = 880; g.gain.value = 0.03;
      o.connect(g); g.connect(ctx.destination); o.start();
      setTimeout(() => { try { o.stop(); ctx.close(); } catch {} }, ms);
    } catch {}
  };

  // Replay function removed - we only use Google TTS now

  // Swedish voice command parser
  const parseVoiceCommand = (text: string): string | null => {
    const normalized = text.toLowerCase().trim();
    
    // Mic controls
    if (/(mikrofon.*på|börja lyssna|(^|\s)lyssna($|\s))/.test(normalized)) return "mic_on";
    if (/(mikrofon.*av|sluta lyssna|(^|\s)stoppa($|\s))/.test(normalized)) return "mic_off";
    
    // TTS controls
    if (/(läs upp igen|läs igen|upprepa)/.test(normalized)) return "tts_replay";
    if (/(läs upp\b|läs det|läs svaret)/.test(normalized)) return "tts_speak";
    if (/(läs upp.*av|tysta|stoppa uppläsning|stoppa röst)/.test(normalized)) return "tts_off";
    
    // New commands
    if (/(visa historik|öppna historik|visa chatt)/.test(normalized)) return "show_history";
    if (/(stäng historik|dölj historik)/.test(normalized)) return "hide_history";
    if (/(läs upp.*på)/.test(normalized)) return "tts_on";
    
    // Chat actions
    if (/^skicka\b/.test(normalized)) return "send";
    if (/^rensa\b/.test(normalized)) return "clear";
    
    return null;
  };

  // Execute voice command
  const execCommand = async (action: string) => {
    let statusMsg = "";
    
    switch (action) {
      case "mic_on":
        setMicOn(true);
        if (!listening && recRef.current) startListening();
        statusMsg = "🎤 Mikrofon på";
        break;
      case "mic_off":
        setMicOn(false);
        if (listening) stopListening();
        statusMsg = "🎤 Mikrofon av";
        break;
      case "tts_on":
        setTtsOn(true);
        statusMsg = "🔊 Uppläsning på";
        break;
      case "tts_off":
        setTtsOn(false);
        cancelTTS();
        statusMsg = "🔇 Röst stoppad";
        break;
      case "tts_speak":
      case "tts_replay":
        if (lastAssistantMessage) {
          speak(lastAssistantMessage);
          statusMsg = "🔊 Läser upp";
        }
        break;
      case "send":
        if (input.trim()) {
          await handleSendMessage();
          statusMsg = "✉️ Skickat";
        }
        break;
      case "clear":
        setInput("");
        statusMsg = "🗑️ Rensat";
        break;
      case "stop_all":
        if (listening) stopListening();
        cancelTTS();
        statusMsg = "⏹️ Stoppad";
        break;
      case "show_history":
        setShowHistory(true);
        statusMsg = "📜 Visar historik";
        break;
      case "hide_history":
        setShowHistory(false);
        statusMsg = "📜 Stänger historik";
        break;
    }
    
    // Show status briefly
    if (statusMsg) {
      setCommandStatus(statusMsg);
      setTimeout(() => setCommandStatus(""), 2000);
    }
    
    // Post to parent and update memory
    window.parent?.postMessage({ 
      type: "mira:cmd", 
      payload: { recognized: action, action } 
    }, "*");
    
    try {
      await Memory.setPrefs({ lastCmdAt: Date.now() });
    } catch (error) {
      console.error('📡 Failed to update lastCmdAt:', error);
    }
  };

  // Toggle functions for mic/tts/voiceCmd with persistence and postMessage
  const toggleMic = async () => {
    const newMicState = !micOn;
    // Stop listening immediately when turning mic off
    if (!newMicState && listening) {
      stopListening();
    }
    setMicOn(newMicState);
    const newPrefs = { mic: newMicState, tts: ttsOn, voiceCmd: voiceCmdOn };
    
    try {
      await Memory.setPrefs(newPrefs);
    } catch (error) {
      console.error('📡 Failed to save mic preference:', error);
    }
    
    // Post to parent window
    window.parent?.postMessage({ 
      type: "mira:prefs", 
      payload: newPrefs 
    }, "*");
  };

  const toggleTts = async () => {
    const newTtsState = !ttsOn;
    // Cancel speaking immediately when turning TTS off
    if (!newTtsState) {
      cancelTTS();
    }
    setTtsOn(newTtsState);
    const newPrefs = { mic: micOn, tts: newTtsState, voiceCmd: voiceCmdOn };
    
    try {
      await Memory.setPrefs(newPrefs);
    } catch (error) {
      console.error('📡 Failed to save TTS preference:', error);
    }
    
    // Post to parent window
    window.parent?.postMessage({ 
      type: "mira:prefs", 
      payload: newPrefs 
    }, "*");
  };

  const toggleVoiceCmd = async () => {
    const newVoiceCmdState = !voiceCmdOn;
    setVoiceCmdOn(newVoiceCmdState);
    const newPrefs = { mic: micOn, tts: ttsOn, voiceCmd: newVoiceCmdState };
    
    try {
      await Memory.setPrefs(newPrefs);
    } catch (error) {
      console.error('📡 Failed to save voice command preference:', error);
    }
    
    // Post to parent window
    window.parent?.postMessage({ 
      type: "mira:prefs", 
      payload: newPrefs 
    }, "*");
  };

  // Smartwatch connection function (symbolic logging for V1)
  const connectSmartwatch = async () => {
    if (connectingSmartwatch) return;
    
    setConnectingSmartwatch(true);
    
    try {
      // Simulate device detection
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Log integration to database (symbolic - no real device connection in V1)
      const integration = {
        deviceType: 'apple_watch',
        deviceName: 'Apple Watch (simulerad)',
        status: 'connected',
        dataTypes: ['heart_rate', 'activity', 'sleep'],
        connectedAt: new Date().toISOString()
      };
      
      // In real implementation, this would call API endpoint
      console.log('📱 Smartwatch integration logged:', integration);
      
      setSmartwatchConnected(true);
      
      // Show success message
      console.log('✅ Smartwatch ansluten! (Symbolisk koppling för V1)');
      
    } catch (error) {
      console.error('❌ Smartwatch connection failed:', error);
    } finally {
      setConnectingSmartwatch(false);
    }
  };

  // Unified mic handler for all mic buttons
  const handleMicClick = (e?: React.MouseEvent | React.PointerEvent) => {
    try { e?.preventDefault(); e?.stopPropagation(); } catch {}
    // Barge-in: if TTS is speaking, cancel it first
    if (isSpeaking) cancelTTS();
    if (listening) { stopListening(); } else { startListening(); }
  };

  // Core conversational window functions
  const startConvoWindow = (sec = convoSec) => {
    if (!sttSupported || !micOn || !localOnly) return;         // respect mic, capability & local-only
    setConvoWindow(true); 
    setConvoLeft(sec);
    beep();
    if (!listening) startListening();
    if (convoTimerRef.current) clearInterval(convoTimerRef.current);
    convoTimerRef.current = window.setInterval(() => {
      setConvoLeft(prev => {
        const n = (prev ?? 0) - 1;
        if (n <= 0) {
          stopListening();
          setConvoWindow(false);
          if (convoTimerRef.current) { 
            clearInterval(convoTimerRef.current); 
            convoTimerRef.current = undefined; 
          }
          return 0;
        }
        return n;
      });
    }, 1000);
  };

  const stopConvoWindow = () => {
    if (convoTimerRef.current) { 
      clearInterval(convoTimerRef.current); 
      convoTimerRef.current = undefined; 
    }
    setConvoWindow(false); 
    setConvoLeft(0);
  };

  // Hook assistant reply → speak → auto-listen
  const onAssistantReply = async (replyText: string) => {
    if (listening) stopListening();              // avoid echo
    
    // Cancel any ongoing speech before new response
    cancelTTS();
    
    // Always speak Mira's responses with Google TTS if enabled
    if (ttsOn && replyText) {
      try {
        await playMiraVoice(replyText);
        
        // If in conversation mode, restart listening after speaking
        if (convoOn && micOn && sttSupported) {
          // Wait a bit for speech to finish, then start listening again
          setTimeout(() => {
            if (convoOn && micOn) {
              startListening();
            }
          }, 500);
        }
      } catch (error) {
        console.error("TTS error:", error);
      }
    }
  };

  // Persist & notify parent when convoOn/convoSec change
  useEffect(() => {
    const updateConvoPrefs = async () => {
      if (prefsLoaded) {
        try {
          await Memory.setPrefs({ convo: { on: convoOn, windowSec: convoSec } });
        } catch (error) {
          console.error('📡 Failed to save convo preferences:', error);
        }
      }
    };

    updateConvoPrefs();
    
    try { 
      window.parent?.postMessage({ 
        type: "mira:convo", 
        payload: { on: convoOn, windowSec: convoSec } 
      }, "*"); 
    } catch {}
  }, [convoOn, convoSec, prefsLoaded]);

  // Online/Offline detection
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Process offline queue when back online
      if (offlineQueue.length > 0) {
        processOfflineQueue();
      }
    };
    
    const handleOffline = () => {
      setIsOnline(false);
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [offlineQueue]);
  
  // Process queued messages when back online
  const processOfflineQueue = async () => {
    if (offlineQueue.length === 0 || isSyncing) return;
    
    setIsSyncing(true);
    const queue = [...offlineQueue];
    
    // Add sync notification
    const syncMessage: Msg = {
      role: "assistant",
      content: `🔄 Synkroniserar ${queue.length} väntande meddelanden...`
    };
    setMessages(prev => [...prev, syncMessage]);
    
    // Process each queued message
    for (const message of queue) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between messages
        sendMessageMutation.mutate(message);
      } catch (error) {
        console.error('Failed to send queued message:', error);
      }
    }
    
    // Clear queue after processing
    setOfflineQueue([]);
    localStorage.removeItem('mira-offline-queue');
    setIsSyncing(false);
  };
  
  // Save voice preference
  const changePreferredVoice = (voice: 'sv-SE-Neural2-C' | 'sv-SE-Neural2-B') => {
    setPreferredVoice(voice);
    setSelectedVoice(voice);
    localStorage.setItem('preferredVoice', voice);
    console.log(`Preferred voice changed to: ${VOICE_NAMES[voice]}`);
  };
  
  // Cleanup & safety measures
  useEffect(() => () => { 
    stopConvoWindow(); 
    cancelTTS();
    cleanupVAD();
  }, []);
  useEffect(() => { if (!convoOn) stopConvoWindow(); }, [convoOn]);
  useEffect(() => { if (!ttsOn) cancelTTS(); }, [ttsOn]);   // safety: cancel speech when turning TTS off

  // Save chat history whenever messages change
  useEffect(() => {
    const saveChatToDatabase = async () => {
      if (!prefsLoaded || messages.length <= 1) return; // Don't save just the greeting
      
      try {
        const chatMessages = messages.map((msg, index) => ({
          id: `msg-${Date.now()}-${index}`,
          userId: '', // Will be set by saveChatHistory
          message: msg.content,
          isUser: msg.role === 'user',
          timestamp: new Date()
        }));
        
        await saveChatHistory(chatMessages);
        console.log('📡 Chat history saved to database');
      } catch (error) {
        console.error('📡 Failed to save chat history:', error);
      }
    };

    saveChatToDatabase();
  }, [messages, prefsLoaded]);

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat", { message });
      return response.json();
    },
    onSuccess: async (data) => {
      const assistantMessage: Msg = {
        role: "assistant",
        content: data.response
      };
      
      setMessages(prev => [...prev, assistantMessage]);
      setLastAssistantMessage(data.response);

      // Let onAssistantReply handle TTS to avoid duplicate playback
      await onAssistantReply(data.response);

      // Update XP and stats
      try {
        const stats = await loadUserStats();
        if (stats) {
          stats.xp += 10; // Award XP for interaction
          if (stats.xp >= (stats.level * 100)) {
            stats.level += 1;
          }
          await saveUserStats(stats);
          console.log('📡 User stats updated:', stats);
        }
      } catch (error) {
        console.error('📡 Failed to update user stats:', error);
      }
    }
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const stats = await loadUserStats();
        if (stats) {
          setDailyChats(stats.dailyChats);
        }
      } catch (error) {
        console.error('📡 Failed to load user stats:', error);
      }
    };

    if (prefsLoaded) {
      loadStats();
    }

    // Post initial preferences to parent
    if (prefsLoaded) {
      window.parent?.postMessage({ 
        type: "mira:prefs", 
        payload: { mic: micOn, tts: ttsOn, voiceCmd: voiceCmdOn } 
      }, "*");
    }

    // Keyboard shortcuts
    const handleKeyboard = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (listening || commandListening)) {
        e.preventDefault();
        if (listening) stopListening();
        if (commandListening) stopCommandListening();
      }
      if (e.altKey && e.key === 'm') {
        e.preventDefault();
        toggleMic();
      }
      if (e.altKey && e.key === 'l') {
        e.preventDefault();
        toggleTts();
      }
      if (e.altKey && e.key === 'k') {
        e.preventDefault();
        toggleVoiceCmd();
      }
    };

    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, [prefsLoaded, micOn, ttsOn, voiceCmdOn]);

  useEffect(() => {
    // (Re)create recognizer when mic toggles on
    if (!micOn || !SRCtor) { recRef.current = null; return; }
    const rec = new SRCtor();
    rec.lang = "sv-SE";
    rec.continuous = true;  // Changed to continuous for multi-sentence support
    rec.interimResults = true;  // Enable interim results for live transcript

    rec.onresult = async (e: any) => {
      try {
        // Get all results from this recognition session
        let finalTranscript = "";
        let interim = "";
        
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const result = e.results[i];
          const transcript = result[0].transcript;
          
          if (result.isFinal) {
            finalTranscript += transcript;
          } else {
            interim += transcript;
          }
        }
        
        // Update live transcript display
        if (interim) {
          setInterimTranscript(interim);
          // Show combined pending + interim in input field
          const combined = pendingTranscript ? pendingTranscript + " " + interim : interim;
          setInput(combined);
        }
        
        // Process final transcript
        if (finalTranscript) {
          const text = finalTranscript.trim();
          
          // Check for voice commands if enabled
          if (voiceCmdOn) {
            const command = parseVoiceCommand(text);
            if (command) {
              execCommand(command);
              setInput("");
              setInterimTranscript("");
              setPendingTranscript("");
              return;
            }
          }
          
          // Accumulate transcript
          setPendingTranscript(prev => {
            const newText = prev ? prev + " " + text : text;
            setInput(newText);
            return newText;
          });
          setInterimTranscript("");
          
          // Update last speech time for VAD
          lastSpeechTimeRef.current = Date.now();
          
          // If VAD is not available, use fallback timer
          if (!audioContextRef.current || !analyserRef.current) {
            // Clear any existing silence timer
            if (silenceTimer) {
              clearTimeout(silenceTimer);
              setSilenceTimer(null);
            }
            
            // Start fallback silence timer (1.5 seconds)
            const timer = setTimeout(() => {
              const currentText = pendingTranscript;
              if (currentText && listening) {
                handleVADTrigger();
              }
            }, 1500);
            
            setSilenceTimer(timer);
          }
          // VAD will handle auto-send if available
        }
      } catch (error) {
        console.error("Speech recognition error:", error);
        setRecognitionError("Röstigenkänning misslyckades. Försöker igen...");
        setTimeout(() => setRecognitionError(""), 3000);
      }
    };
    rec.onerror = (ev: any) => {
      // Permission denied / network errors
      console.error("Speech recognition error:", ev.error);
      
      // For network errors or no-speech, try fallback STT
      if (ev.error === 'network' || ev.error === 'no-speech') {
        setRecordingState('sending');
        // MediaRecorder will handle fallback in onstop event
        if (mediaRecorder && mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
        }
      } else {
        let errorMessage = "Röstigenkänning fel";
        switch(ev.error) {
          case 'audio-capture':
            errorMessage = "Ingen mikrofon hittades.";
            break;
          case 'not-allowed':
            errorMessage = "Mikrofonåtkomst nekad. Kontrollera inställningar.";
            break;
          default:
            errorMessage = "Röstigenkänning fel: " + ev.error;
            break;
        }
        
        setRecognitionError(errorMessage);
        setTimeout(() => setRecognitionError(""), 5000);
        setRecordingState('idle');
      }
      
      if (listening) {
        stopListening();
      }
    };
    
    rec.onnomatch = () => {
      console.log('No speech match, trying fallback STT');
      setRecordingState('sending');
      // MediaRecorder will handle fallback in onstop event
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
      }
    };
    rec.onend = () => {
      // Restart if still in listening mode (for continuous recognition)
      if (listening && micOn) {
        try {
          rec.start();
        } catch (e) {
          console.log("Restarting recognition...");
          setListening(false);
          setListeningStartTime(null);
          setElapsedTime(0);
          setInterimTranscript("");
        }
      } else {
        setListening(false);
        setListeningStartTime(null);
        setElapsedTime(0);
        setInterimTranscript("");
      }
    };
    recRef.current = rec as AnySR;

    return () => {
      // Clean up silence timer
      if (silenceTimer) {
        clearTimeout(silenceTimer);
        setSilenceTimer(null);
      }
      // Clean up VAD
      cleanupVAD();
      try { (rec as AnySR).onresult = null; (rec as AnySR).onend = null; (rec as AnySR).onerror = null; (rec as AnySR).stop?.(); } catch {}
      recRef.current = null;
    };
  }, [micOn, SRCtor, voiceCmdOn]);

  // Timer effect for elapsed time during listening
  useEffect(() => {
    if (!listening || !listeningStartTime) return;
    
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - listeningStartTime) / 1000);
      setElapsedTime(elapsed);
    }, 1000);
    
    return () => clearInterval(interval);
  }, [listening, listeningStartTime]);

  useEffect(() => {
    // Auto-scroll to bottom
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    const message = input.trim();
    if (!message) return;

    // Check entitlement and quota
    const hasAccess = await checkEntitlement();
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
    await updateDailyUsage();
    setDailyChats(prev => prev + 1);

    // If offline, queue the message
    if (!isOnline) {
      const newQueue = [...offlineQueue, message];
      setOfflineQueue(newQueue);
      localStorage.setItem('mira-offline-queue', JSON.stringify(newQueue));
      
      // Add a placeholder response
      const offlineResponse: Msg = {
        role: "assistant",
        content: "📡 Meddelandet sparas och skickas när anslutningen återställs."
      };
      setMessages(prev => [...prev, offlineResponse]);
    } else {
      sendMessageMutation.mutate(message);
    }
  };

  const stopListening = () => {
    if (!listening || !recRef.current) return;
    
    setRecordingState('idle');
    
    // Clear safety timeout
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current);
      recordingTimeoutRef.current = null;
    }
    
    // Stop MediaRecorder
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
    }
    
    // Stop VAD monitoring
    if (vadTimerRef.current) {
      clearInterval(vadTimerRef.current);
      vadTimerRef.current = null;
    }
    
    // Clear silence timer if active (fallback)
    if (silenceTimer) {
      clearTimeout(silenceTimer);
      setSilenceTimer(null);
    }
    
    try { recRef.current.stop(); }
    catch {}
    setListening(false);
    setListeningStartTime(null);
    setElapsedTime(0);
    setInterimTranscript("");
    setPendingTranscript("");
    setVadActive(false);
    
    // Clean up VAD resources when stopping
    cleanupVAD();
  };

  // Fallback STT using /api/stt endpoint
  const fallbackSTT = async (audioBlob: Blob): Promise<string | null> => {
    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'audio.webm');
      
      const response = await fetch('/api/stt', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error(`STT API failed: ${response.status}`);
      }
      
      const result = await response.json();
      return result.text || null;
    } catch (error) {
      console.error('❌ Fallback STT error:', error);
      return null;
    }
  };

  const startListening = async () => {
    if (!micOn || !sttSupported || !recRef.current || listening) return;
    
    setRecordingState('listening');
    
    // Initialize VAD if not already active
    if (!audioContextRef.current) {
      const vadInitialized = await initializeVAD();
      if (!vadInitialized) {
        console.warn("VAD initialization failed, falling back to timer-based detection");
      }
    }
    
    // Start MediaRecorder for fallback STT
    if (micStreamRef.current) {
      try {
        const recorder = new MediaRecorder(micStreamRef.current, {
          mimeType: 'audio/webm;codecs=opus'
        });
        
        const chunks: Blob[] = [];
        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            chunks.push(event.data);
          }
        };
        
        recorder.onstop = async () => {
          if (chunks.length > 0) {
            const audioBlob = new Blob(chunks, { type: 'audio/webm;codecs=opus' });
            setRecordedChunks([]);
            
            // If Speech Recognition failed, use fallback STT
            if (recordingState === 'sending') {
              const transcription = await fallbackSTT(audioBlob);
              if (transcription && transcription.trim()) {
                const userMessage = {
                  role: "user" as const,
                  content: transcription.trim()
                };
                setMessages(prev => [...prev, userMessage]);
                setInput(transcription.trim());
                // Send the message
                setTimeout(() => {
                  handleSendMessage();
                  setInput("");
                }, 100);
              } else {
                // Show calm ADHD-friendly error message
                const errorMessage = {
                  role: "assistant" as const,
                  content: "Jag hörde dig inte, vill du prova igen?"
                };
                setMessages(prev => [...prev, errorMessage]);
                // Auto play the error message
                if (ttsOn) {
                  await playMiraVoice("Jag hörde dig inte, vill du prova igen?");
                }
              }
              setRecordingState('idle');
            }
          }
        };
        
        setMediaRecorder(recorder);
        setRecordedChunks([]);
        recorder.start(100); // Collect data every 100ms
      } catch (error) {
        console.error('MediaRecorder setup failed:', error);
      }
    }
    
    // Safety cutoff - auto-stop after 10 seconds
    recordingTimeoutRef.current = setTimeout(() => {
      if (listening) {
        console.log('🛑 Auto-stopping recording after 10s safety cutoff');
        stopListening();
      }
    }, MAX_RECORDING_TIME);
    
    setListening(true);
    setListeningStartTime(Date.now());
    setElapsedTime(0);
    setRecognitionError("");  // Clear any previous errors
    setPendingTranscript("");
    setInterimTranscript("");
    lastSpeechTimeRef.current = 0;
    
    try { 
      recRef.current.start();
      
      // Start VAD monitoring if available
      if (audioContextRef.current && analyserRef.current) {
        startVADMonitoring();
      }
    } catch (error) { 
      console.error("Failed to start speech recognition:", error);
      setListening(false);
      setListeningStartTime(null);
      setElapsedTime(0);
      setRecognitionError("Kunde inte starta röstigenkänning. Kontrollera mikrofontillstånd.");
      // Auto-clear error after 3 seconds
      setTimeout(() => setRecognitionError(""), 3000);
      cleanupVAD();
    }
  };

  // Command-only recognition for push-to-talk
  const startCommandListening = () => {
    if (!voiceCmdOn || !sttSupported || !SRCtor || commandListening) return;
    
    try {
      const cmdRec = new SRCtor();
      cmdRecRef.current = cmdRec;
      cmdRec.lang = "sv-SE";
      cmdRec.continuous = false;
      cmdRec.interimResults = false;
      
      cmdRec.onstart = () => setCommandListening(true);
      cmdRec.onend = () => {
        setCommandListening(false);
        cmdRecRef.current = null;
      };
      
      cmdRec.onresult = (e: any) => {
        try {
          const transcript = e.results?.[0]?.[0]?.transcript || "";
          if (transcript) {
            const command = parseVoiceCommand(transcript);
            if (command) {
              execCommand(command);
            }
          }
        } finally {
          setCommandListening(false);
          cmdRecRef.current = null;
        }
      };
      
      cmdRec.onerror = () => {
        setCommandListening(false);
        cmdRecRef.current = null;
      };
      
      // 5 second timeout
      setTimeout(() => {
        if (cmdRecRef.current) {
          try { cmdRecRef.current.stop(); } catch {}
        }
      }, 5000);
      
      cmdRec.start();
    } catch (e) {
      console.warn('Command recognition error:', e);
      setCommandListening(false);
    }
  };

  const stopCommandListening = () => {
    if (cmdRecRef.current) {
      try { cmdRecRef.current.stop(); } catch {}
    }
    setCommandListening(false);
    cmdRecRef.current = null;
  };

  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString('sv-SE', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Show loading spinner if preferences not loaded yet
  if (!prefsLoaded) {
    return (
      <section className="glass-card rounded-2xl p-6" data-testid="section-chat">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          <span className="ml-3 text-white">Laddar chat...</span>
        </div>
      </section>
    );
  }

  return (
    <>
      {/* Chat History Modal */}
      {showHistory && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowHistory(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-900">📜 Chatthistorik</h3>
              <button
                onClick={() => setShowHistory(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
                aria-label="Stäng historik"
              >
                ×
              </button>
            </div>
            <div className="space-y-3">
              {messages.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Ingen historik än</p>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className={`p-3 rounded-lg ${msg.role === 'user' ? 'bg-fokus-blue/10' : 'bg-fokus-purple/10'}`}>
                    <div className="text-xs text-gray-600 mb-1">
                      {msg.role === 'user' ? '👤 Du' : '🤖 Mira'}
                    </div>
                    <div className="text-sm text-gray-800">{msg.content}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      
      <section className="glass-card rounded-2xl p-6" data-testid="section-chat">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold flex items-center">
            <svg className="w-6 h-6 text-fokus-blue mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            Chatta med Mira
            {!isOnline && (
              <span className="ml-2 px-2 py-1 text-xs bg-yellow-500/20 text-yellow-300 rounded-full animate-pulse">
                ⚠️ Offline
              </span>
            )}
            {isSyncing && (
              <span className="ml-2 px-2 py-1 text-xs bg-blue-500/20 text-blue-300 rounded-full">
                🔄 Synkroniserar...
              </span>
            )}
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
                <p className="text-sm text-gray-800">Hej! Jag är Mira, din personliga coach. Hur mår du idag? 🌟</p>
                <div className="text-xs text-gray-600 mt-1">{formatTime(new Date())}</div>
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
                <p className="text-sm text-gray-800">
                  {message.content}
                </p>
                <div className="text-xs text-gray-600 mt-1">
                  <span>{new Date().toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}</span>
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
        {!ttsSupported && <div className="text-xs opacity-70 px-3">🔊 Uppläsning stöds inte i denna webbläsare.</div>}

        {/* Status line for listening timer or command status */}
        {(listening && (
          <div className="mb-3 text-center text-sm text-gray-600">
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center justify-center gap-2">
                {recordingState === 'listening' && (
                  <span className="flex items-center gap-2">
                    <span style={{ color: '#E53935', fontSize: '16px' }}>🎤</span>
                    <span style={{ fontSize: '16px' }}>Lyssnar…</span>
                    {vadActive && (
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        <span className="text-xs text-green-600">Tal upptäckt</span>
                      </span>
                    )}
                  </span>
                )}
                {recordingState === 'sending' && (
                  <span className="flex items-center gap-2">
                    <span style={{ color: '#1E88E5', fontSize: '16px' }}>🎤</span>
                    <span style={{ fontSize: '16px' }}>Skickar…</span>
                  </span>
                )}
                <span>{String(Math.floor(elapsedTime / 60)).padStart(2, '0')}:{String(elapsedTime % 60).padStart(2, '0')}</span>
              </div>
              
              {/* Waveform Visualization */}
              <div className="flex items-center gap-1 h-8" aria-label="Ljudnivå visualisering">
                {[...Array(7)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1.5 bg-gradient-to-t from-fokus-blue to-fokus-purple rounded-full transition-all duration-100"
                    style={{
                      height: vadActive ? `${Math.min(8 + (audioLevel * 0.3) + (Math.sin(Date.now() / 200 + i) * 4), 32)}px` : '8px',
                      opacity: vadActive ? 0.8 + (audioLevel * 0.002) : 0.3
                    }}
                  />
                ))}
              </div>
            </div>
            {interimTranscript && (
              <div className="mt-1 text-xs text-gray-500 italic">
                "{interimTranscript}"...
              </div>
            )}
          </div>
        )) || (commandListening && (
          <div className="mb-3 text-center text-sm text-blue-600">
            Väntar på kommando…
          </div>
        )) || (commandStatus && (
          <div className="mb-3 text-center text-sm text-green-600" aria-live="polite">
            {commandStatus}
          </div>
        )) || (recognitionError && (
          <div className="mb-3 text-center text-sm text-red-600" aria-live="polite">
            ⚠️ {recognitionError}
          </div>
        ))}

        {/* Conversational Voice Mode Toggle & Status */}
        <div className="mb-4 text-center">
          <button
            type="button"
            onClick={() => setConvoOn(v => !v)}
            aria-pressed={convoOn}
            aria-label="Röstläge (samtal)"
            title="Röstläge (samtal)"
            className={`px-3 py-1.5 rounded-full border ${convoOn ? "bg-white/20" : "bg-white/10"} border-white/25 text-sm`}
            data-testid="button-convo-mode"
          >
            🗣️ Röstläge
          </button>
        </div>

        {/* Status line */}
        <div className="px-3 pt-1 text-[12px] opacity-75 text-center mb-4" aria-live="polite">
          {ttsOn ? "🔊 Uppläsning på" : "🔇 Uppläsning av"} · {micOn ? "🎤 Mikrofon på" : "🎤 Mikrofon av"} · {convoOn
            ? (convoWindow ? `🗣️ Röstläge: Lyssnar i ${String(convoLeft).padStart(2,"0")} s…` : "🗣️ Röstläge: aktivt")
            : "🗣️ Röstläge: av"}
          {offlineQueue.length > 0 && (
            <span className="ml-2 text-yellow-500">
              · {offlineQueue.length} meddelanden väntar
            </span>
          )}
        </div>

        {/* TTS Toggle and Settings */}
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (ttsEnabled && !localStorage.getItem('mira-tts-off-shown')) {
                setShowTtsOffMessage(true);
                localStorage.setItem('mira-tts-off-shown', 'true');
              }
              setTtsEnabled(!ttsEnabled);
            }}
            className="flex items-center gap-1 px-2 py-1 rounded text-xs text-gray-600 hover:text-gray-800 transition-all"
            data-testid="tts-toggle"
          >
            {ttsEnabled ? '📢' : '🔇'} {ttsEnabled ? 'Röst på' : 'Röst av'}
          </button>
          
          <div className="flex items-center gap-2">
            {/* Stop TTS Button - only show when speaking */}
            {isSpeaking && (
              <button
                type="button"
                onClick={stopTTS}
                className="flex items-center gap-1 px-2 py-1 rounded text-xs text-red-600 hover:text-red-800 hover:bg-red-50 transition-all"
                data-testid="stop-tts-button"
              >
                ⏹️ Stop
              </button>
            )}
            
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-1 px-2 py-1 rounded text-xs text-gray-500 hover:text-gray-700 transition-all"
              data-testid="settings-button"
            >
              ⚙️ Inställningar
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mb-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Byt röst</h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => changePreferredVoice('sv-SE-Neural2-C')}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-all ${
                  preferredVoice === 'sv-SE-Neural2-C'
                    ? 'bg-blue-100 text-blue-800 border border-blue-300'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
                data-testid="voice-option-female"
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
                data-testid="voice-option-male"
              >
                👨 Manlig
              </button>
            </div>
          </div>
        )}
        
        {/* TTS Off First Time Message */}
        {showTtsOffMessage && (
          <div className="mb-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              Jag läser inte upp svaret, men du ser det alltid i text här i chatten.
            </p>
            <button
              onClick={() => setShowTtsOffMessage(false)}
              className="mt-2 text-xs text-blue-600 hover:text-blue-800 underline"
            >
              OK, förstått
            </button>
          </div>
        )}
        
        {/* Chat Input */}
        <div className="relative group mira-composer" data-testid="chat-input-container">
          <form onSubmit={(e) => { e.preventDefault(); if ((input || "").trim()) handleSendMessage(); }}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !(e as any).isComposing) {
                  e.preventDefault();
                  if ((input || "").trim()) handleSendMessage();
                }
              }}
              placeholder="Skriv ditt meddelande här..."
              className="flex-1 glass-card rounded-lg px-4 py-3 pr-20 text-gray-800 placeholder-gray-500 border-0 focus:ring-2 focus:ring-fokus-yellow bg-white/90 w-full resize-none min-h-[3rem] max-h-32"
              rows={1}
              data-testid="input-message"
            />
            {/* Icons inside the input on the right */}
            <div className="mira-composer-actions absolute right-2 top-1/2 -translate-y-1/2 flex gap-2 items-center z-30">
              {/* 🎤 Diktera + tooltip */}
              <div className="mira-tip relative">
                <button
                  type="button"
                  onClick={handleMicClick}
                  disabled={!micOn || !sttSupported}
                  aria-label={listening ? "Stoppa lyssning" : "Diktera (mikrofon)"}
                  title="Diktera"
                  data-testid="composer-mic"
                  className={`w-9 h-9 rounded-full border text-base ${
                    (!micOn || !sttSupported) 
                      ? "opacity-60 cursor-not-allowed" 
                      : "cursor-pointer"
                  } bg-white/10 border-white/25`}
                >{recordingState === 'listening' ? '🔴' : recordingState === 'sending' ? '🔵' : '🎤'}</button>
                <span className="mira-tooltip">Diktera</span>
              </div>

              {/* ⌚ Smartwatch + tooltip "Koppla smartwatch" */}
              <div className="mira-tip relative">
                <button
                  type="button"
                  onClick={connectSmartwatch}
                  disabled={connectingSmartwatch}
                  aria-label={smartwatchConnected ? "Smartwatch ansluten" : "Koppla smartwatch"}
                  title={smartwatchConnected ? "Smartwatch ansluten" : "Koppla smartwatch"}
                  data-testid="composer-smartwatch"
                  className={`w-9 h-9 rounded-full border text-base ${
                    connectingSmartwatch ? "opacity-60 cursor-not-allowed animate-pulse" :
                    smartwatchConnected ? "bg-green-500/20 border-green-500/50" : "bg-white/10 border-white/25"
                  } cursor-pointer`}
                >{connectingSmartwatch ? "⏳" : smartwatchConnected ? "✅" : "⌚"}</button>
                <span className="mira-tooltip">{
                  connectingSmartwatch ? "Ansluter..." :
                  smartwatchConnected ? "Smartwatch ansluten" : "Koppla smartwatch"
                }</span>
              </div>

              {/* 📶 Röstläge + tooltip "Använd röstläge" */}
              <div className="mira-tip relative">
                <button
                  type="button"
                  onClick={toggleVoiceCmd}
                  aria-pressed={!!voiceCmdOn}
                  aria-label="Använd röstläge"
                  title="Använd röstläge"
                  data-testid="composer-voicemode"
                  className={`w-9 h-9 rounded-full border text-base ${voiceCmdOn ? "bg-white/20" : "bg-white/10"} border-white/25 cursor-pointer`}
                >📶</button>
                <span className="mira-tooltip">Använd röstläge</span>
              </div>
            </div>
            {/* Hidden submit button for form accessibility */}
            <button type="submit" style={{display:'none'}} aria-hidden="true" tabIndex={-1}>Skicka</button>
          </form>
        </div>
        
        {/* GDPR Privacy Notice */}
        <div className="mt-3 px-3 py-2">
          <p className="text-sm text-gray-500 text-center leading-relaxed">
            🔒 Din röst sparas aldrig. All bearbetning sker i realtid med Google TTS/STT. Vi följer GDPR. <span className="text-gray-600 underline cursor-pointer hover:text-gray-800">Integritetspolicy</span>
          </p>
        </div>
      </section>

      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} />}
    </>
  );
}