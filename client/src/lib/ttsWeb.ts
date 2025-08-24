// Local-only Web Speech TTS with Swedish voice selection and sentence chunking

export type SpeakOpts = {
  rate?: number;
  pitch?: number;
  pauseMs?: number;
  lang?: string;
};

let lastSpokenText = "";

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function getLocalOnly(): boolean {
  if (typeof window === "undefined") return true; // SSR-safe default
  // Always enable voice features in demo mode
  return true;
}

export async function chooseSvVoice(): Promise<SpeechSynthesisVoice | null> {
  if (!ttsSupported()) return null;
  
  return new Promise((resolve) => {
    const getVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      const svVoice = voices.find(v => v.lang?.startsWith("sv")) || null;
      resolve(svVoice);
    };
    
    if (window.speechSynthesis.getVoices().length > 0) {
      getVoices();
    } else {
      window.speechSynthesis.addEventListener('voiceschanged', getVoices, { once: true });
      // Fallback timeout
      setTimeout(() => resolve(null), 1000);
    }
  });
}

export function cancelSpeech(): void {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

function prepareSv(text: string): string[] {
  if (!text) return [];
  
  // Basic Swedish text improvements
  let cleaned = text
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/%/g, ' procent')
    // Transform dates YYYY-MM-DD → den DD <månad> YYYY
    .replace(/(\d{4})-(\d{1,2})-(\d{1,2})/g, (_, year, month, day) => {
      const months = ['januari', 'februari', 'mars', 'april', 'maj', 'juni',
                     'juli', 'augusti', 'september', 'oktober', 'november', 'december'];
      const monthName = months[parseInt(month) - 1] || month;
      return `den ${parseInt(day)} ${monthName} ${year}`;
    });
  
  // Split into chunks at sentence boundaries, max ~220 chars
  const sentences: string[] = [];
  const parts = cleaned.split(/([.!?;:])/);
  
  let current = "";
  for (let i = 0; i < parts.length; i += 2) {
    const sentence = parts[i] + (parts[i + 1] || "");
    if (current.length + sentence.length > 220 && current) {
      sentences.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }
  if (current.trim()) sentences.push(current.trim());
  
  return sentences.filter(s => s.length > 0);
}

export async function speakAndRemember(text: string, opts: SpeakOpts = {}): Promise<void> {
  if (!ttsSupported() || !text.trim()) return;
  
  lastSpokenText = text;
  cancelSpeech(); // Cancel any ongoing speech
  
  const {
    rate = 0.95,
    pitch = 1.03,
    pauseMs = 300,
    lang = "sv-SE"
  } = opts;
  
  const sentences = prepareSv(text);
  const voice = await chooseSvVoice();
  
  return new Promise((resolve, reject) => {
    let currentIndex = 0;
    
    const speakNext = () => {
      if (currentIndex >= sentences.length) {
        resolve();
        return;
      }
      
      const utterance = new SpeechSynthesisUtterance(sentences[currentIndex]);
      utterance.lang = lang;
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = 1;
      
      if (voice) utterance.voice = voice;
      
      utterance.onend = () => {
        currentIndex++;
        if (currentIndex < sentences.length) {
          // Pause between sentences
          setTimeout(speakNext, pauseMs);
        } else {
          resolve();
        }
      };
      
      utterance.onerror = (e) => {
        console.error("TTS error:", e);
        reject(new Error("TTS failed"));
      };
      
      window.speechSynthesis.speak(utterance);
    };
    
    speakNext();
  });
}

export async function replayLast(): Promise<void> {
  if (!lastSpokenText) return;
  return speakAndRemember(lastSpokenText, { rate: 0.95, pitch: 1.03, pauseMs: 300 });
}