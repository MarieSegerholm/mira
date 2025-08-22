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

  // Initialize state with priority: URL/widget props → Memory.getPrefs() → defaults
  const [micOn, setMicOn] = useState<boolean>(() => {
    const prefs = Memory.getPrefs();
    return mic !== undefined ? mic : (prefs.mic ?? true);
  });
  const [ttsOn, setTtsOn] = useState<boolean>(() => {
    const prefs = Memory.getPrefs();
    return tts !== undefined ? tts : (prefs.tts ?? true);
  });
  const [voiceCmdOn, setVoiceCmdOn] = useState<boolean>(() => {
    const prefs = Memory.getPrefs();
    return prefs.voiceCmd ?? false;
  });
  const [commandListening, setCommandListening] = useState(false);
  const [lastAssistantMessage, setLastAssistantMessage] = useState<string>("");
  const [commandStatus, setCommandStatus] = useState<string>("");

  const recRef = useRef<any>(null);
  const cmdRecRef = useRef<any>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Feature detection
  type AnySR = any;
  const ttsSupported = typeof window !== "undefined" && "speechSynthesis" in window;
  const sttSupported = typeof window !== "undefined" &&
    (((window as AnySR).webkitSpeechRecognition) || ((window as AnySR).SpeechRecognition));

  const SRCtor: any = sttSupported && (((window as AnySR).webkitSpeechRecognition) || ((window as AnySR).SpeechRecognition));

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

  const replay = () => {
    if (lastAssistantMessage) {
      speak(lastAssistantMessage);
    }
  };

  // Swedish voice command parser
  const parseVoiceCommand = (text: string): string | null => {
    const normalized = text.toLowerCase().trim();
    
    // Mic controls
    if (/(mikrofon.*på|börja lyssna|(^|\s)lyssna($|\s))/.test(normalized)) return "mic_on";
    if (/(mikrofon.*av|sluta lyssna|(^|\s)stoppa($|\s))/.test(normalized)) return "mic_off";
    
    // TTS controls
    if (/(läs upp igen|läs igen)/.test(normalized)) return "tts_replay";
    if (/(läs upp\b|läs det|läs svaret)/.test(normalized)) return "tts_speak";
    if (/(läs upp.*av|tysta|stoppa uppläsning)/.test(normalized)) return "tts_off";
    if (/(läs upp.*på)/.test(normalized)) return "tts_on";
    
    // Chat actions
    if (/^skicka\b/.test(normalized)) return "send";
    if (/^rensa\b/.test(normalized)) return "clear";
    
    return null;
  };

  // Execute voice command
  const execCommand = (action: string) => {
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
        if (ttsSupported) window.speechSynthesis.cancel();
        statusMsg = "🔊 Uppläsning av";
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
          handleSendMessage();
          statusMsg = "✉️ Skickat";
        }
        break;
      case "clear":
        setInput("");
        statusMsg = "🗑️ Rensat";
        break;
      case "stop_all":
        if (listening) stopListening();
        if (ttsSupported) window.speechSynthesis.cancel();
        statusMsg = "⏹️ Stoppad";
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
    Memory.setPrefs({ lastCmdAt: Date.now() });
  };

  // Toggle functions for mic/tts/voiceCmd with persistence and postMessage
  const toggleMic = () => {
    const newMicState = !micOn;
    // Stop listening immediately when turning mic off
    if (!newMicState && listening) {
      stopListening();
    }
    setMicOn(newMicState);
    const newPrefs = { mic: newMicState, tts: ttsOn, voiceCmd: voiceCmdOn };
    Memory.setPrefs(newPrefs);
    // Post to parent window
    window.parent?.postMessage({ 
      type: "mira:prefs", 
      payload: newPrefs 
    }, "*");
  };

  const toggleTts = () => {
    const newTtsState = !ttsOn;
    // Cancel speaking immediately when turning TTS off
    if (!newTtsState && ttsSupported) {
      window.speechSynthesis.cancel();
    }
    setTtsOn(newTtsState);
    const newPrefs = { mic: micOn, tts: newTtsState, voiceCmd: voiceCmdOn };
    Memory.setPrefs(newPrefs);
    // Post to parent window
    window.parent?.postMessage({ 
      type: "mira:prefs", 
      payload: newPrefs 
    }, "*");
  };

  const toggleVoiceCmd = () => {
    const newVoiceCmdState = !voiceCmdOn;
    setVoiceCmdOn(newVoiceCmdState);
    const newPrefs = { mic: micOn, tts: ttsOn, voiceCmd: newVoiceCmdState };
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
      setLastAssistantMessage(data.response);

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
      payload: { mic: micOn, tts: ttsOn, voiceCmd: voiceCmdOn } 
    }, "*");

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
  }, []);

  useEffect(() => {
    // (Re)create recognizer when mic toggles on
    if (!micOn || !SRCtor) { recRef.current = null; return; }
    const rec = new SRCtor();
    rec.lang = "sv-SE";
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      try {
        const transcript = e.results?.[0]?.[0]?.transcript || "";
        if (transcript) {
          // Check for voice commands if enabled
          if (voiceCmdOn) {
            const command = parseVoiceCommand(transcript);
            if (command) {
              execCommand(command);
              return; // Don't insert as text
            }
          }
          // Normal dictation
          setInput(transcript);
        }
      } finally {
        setListening(false);
        setListeningStartTime(null);
        setElapsedTime(0);
      }
    };
    rec.onerror = (ev: any) => {
      // Permission denied / network errors
      setListening(false);
      setListeningStartTime(null);
      setElapsedTime(0);
    };
    rec.onend = () => {
      setListening(false);
      setListeningStartTime(null);
      setElapsedTime(0);
    };
    recRef.current = rec as AnySR;

    return () => {
      try { (rec as AnySR).onresult = null; (rec as AnySR).onend = null; (rec as AnySR).onerror = null; (rec as AnySR).stop?.(); } catch {}
      recRef.current = null;
    };
  }, [micOn, SRCtor]);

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

  const stopListening = () => {
    if (!listening || !recRef.current) return;
    try { recRef.current.stop(); }
    catch {}
    setListening(false);
    setListeningStartTime(null);
    setElapsedTime(0);
  };

  const startListening = () => {
    if (!micOn || !sttSupported || !recRef.current || listening) return;
    setListening(true);
    setListeningStartTime(Date.now());
    setElapsedTime(0);
    try { recRef.current.start(); }
    catch { 
      setListening(false);
      setListeningStartTime(null);
      setElapsedTime(0);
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
                      className="ml-2 text-xs opacity-70 focus:outline-none focus:ring-2 focus:ring-fokus-yellow rounded"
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
        {!ttsSupported && <div className="text-xs opacity-70 px-3">🔊 Uppläsning stöds inte i denna webbläsare.</div>}

        {/* Status line for listening timer or command status */}
        {(listening && (
          <div className="mb-3 text-center text-sm text-gray-600">
            Lyssnar … {String(Math.floor(elapsedTime / 60)).padStart(2, '0')}:{String(elapsedTime % 60).padStart(2, '0')}
          </div>
        )) || (commandListening && (
          <div className="mb-3 text-center text-sm text-blue-600">
            Väntar på kommando…
          </div>
        )) || (commandStatus && (
          <div className="mb-3 text-center text-sm text-green-600" aria-live="polite">
            {commandStatus}
          </div>
        ))}

        {/* Controls - Three pill buttons above input */}
        <div className="mb-4 flex flex-wrap gap-2 justify-center">
          <button
            onClick={listening ? stopListening : toggleMic}
            disabled={!sttSupported}
            className={`px-4 py-2 rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-fokus-yellow ${
              !sttSupported ? 'bg-gray-400 text-gray-600 cursor-not-allowed' :
              listening ? 'bg-red-600 text-white' :
              micOn 
                ? 'bg-fokus-blue text-white' 
                : 'bg-gray-600 text-gray-300'
            }`}
            aria-label={listening ? "Stoppa röstinspelning" : "Slå på/av mikrofon"}
            aria-pressed={micOn}
            title={!sttSupported ? "Röstinspelning stöds ej" : listening ? "Stoppa (ESC)" : "Tala (Alt+M)"}
            data-testid="button-toggle-mic"
          >
            🎤 {listening ? 'Stoppa' : 'Prata'}
          </button>
          
          <button
            onClick={toggleTts}
            disabled={!ttsSupported}
            className={`px-4 py-2 rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-fokus-yellow ${
              !ttsSupported ? 'bg-gray-400 text-gray-600 cursor-not-allowed' :
              ttsOn 
                ? 'bg-fokus-purple text-white' 
                : 'bg-gray-600 text-gray-300'
            }`}
            aria-label="Slå på/av uppläsning"
            aria-pressed={ttsOn}
            title={ttsSupported ? "Läs upp (Alt+L)" : "Uppläsning stöds ej"}
            data-testid="button-toggle-tts"
          >
            🔊 Läs upp
          </button>
          
          <button
            onClick={toggleVoiceCmd}
            disabled={!sttSupported}
            className={`px-4 py-2 rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-fokus-yellow ${
              !sttSupported ? 'bg-gray-400 text-gray-600 cursor-not-allowed' :
              voiceCmdOn 
                ? 'bg-green-600 text-white' 
                : 'bg-gray-600 text-gray-300'
            }`}
            aria-label="Slå på/av röstkommandon"
            aria-pressed={voiceCmdOn}
            title={sttSupported ? "Röstkommandon (växla)" : "Röstkommandon stöds ej"}
            data-testid="button-toggle-voice-cmd"
          >
            🎙️ Röstkommandon
          </button>
        </div>

        {/* Push-to-talk command button for mobile */}
        {voiceCmdOn && sttSupported && (
          <div className="mb-4 flex justify-center">
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                startCommandListening();
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                stopCommandListening();
              }}
              onPointerLeave={() => stopCommandListening()}
              onTouchStart={(e) => {
                e.preventDefault();
                startCommandListening();
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                stopCommandListening();
              }}
              disabled={commandListening}
              className={`px-6 py-3 rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-fokus-yellow ${
                commandListening 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-700 text-white'
              }`}
              aria-label="Håll för kommando"
              title="Håll för att ge röstkommando"
              data-testid="button-hold-for-command"
            >
              {commandListening ? '🎙️ Lyssnar...' : '🎙️ Håll för kommando'}
            </button>
          </div>
        )}

        {/* Chat Input */}
        <div className="flex space-x-2" data-testid="chat-input-container">
          {micOn && (
            <button
              onClick={startListening}
              disabled={!micOn}
              className={`glass-card p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-fokus-yellow ${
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
            className="bg-fokus-yellow text-gray-900 px-6 py-3 rounded-lg font-semibold disabled:opacity-50"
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
