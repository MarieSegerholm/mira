/**
 * Voice utilities for TTS sidecart functionality
 */

interface SplitResult {
  intro: string;
  body: string;
}

let currentAudio: HTMLAudioElement | null = null;

/**
 * Split text into intro (1-2 sentences) and body (rest)
 */
export function splitForIntro(text: string): SplitResult {
  if (!text || text.trim().length === 0) {
    return { intro: "", body: "" };
  }

  const trimmed = text.trim();
  
  // Find sentence boundaries (. ! ?)
  const sentences: string[] = [];
  let current = "";
  
  for (let i = 0; i < trimmed.length; i++) {
    current += trimmed[i];
    
    // Check for sentence end
    if (['.', '!', '?'].includes(trimmed[i])) {
      // Look ahead to see if this is really the end
      const next = trimmed[i + 1];
      if (!next || next === ' ' || next === '\n') {
        sentences.push(current.trim());
        current = "";
      }
    }
  }
  
  // Add remaining text as last sentence if any
  if (current.trim()) {
    sentences.push(current.trim());
  }

  // Split: first 1-2 sentences as intro, rest as body
  if (sentences.length <= 2) {
    return { intro: trimmed, body: "" };
  }

  const intro = sentences.slice(0, 2).join(" ");
  const body = sentences.slice(2).join(" ");
  
  return { intro, body };
}

/**
 * Safely speak text via TTS API, ignoring errors completely
 */
export async function safeSpeak(text: string, context: string): Promise<void> {
  if (!text || text.trim().length === 0) return;

  try {
    // Stop any current audio
    stopCurrentAudio();

    // Get trial status for headers
    const entitlements = JSON.parse(localStorage.getItem('fokusnu_entitlements') || '{}');
    const isTrialUser = !entitlements.plan || entitlements.plan === 'free';
    
    // Calculate trial day (simplified - in real app would check registration date)
    const trialDay = isTrialUser ? "1" : "0";
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    
    if (isTrialUser) {
      headers['X-Mira-Trial'] = "1";
      headers['X-Mira-Trial-Day'] = trialDay;
    } else {
      headers['X-Mira-Trial'] = "0";
    }

    const response = await fetch('/api/tts', {
      method: 'POST',
      headers,
      body: JSON.stringify({ text, context })
    });

    if (!response.ok) {
      console.warn(`TTS failed: ${response.status}`);
      return; // Fail silently
    }

    const audioBuffer = await response.arrayBuffer();
    const audioBlob = new Blob([audioBuffer], { type: 'audio/mpeg' });
    const audioUrl = URL.createObjectURL(audioBlob);
    
    const audio = new Audio(audioUrl);
    currentAudio = audio;
    
    audio.onended = () => {
      URL.revokeObjectURL(audioUrl);
      if (currentAudio === audio) {
        currentAudio = null;
      }
    };
    
    audio.onerror = () => {
      URL.revokeObjectURL(audioUrl);
      if (currentAudio === audio) {
        currentAudio = null;
      }
      // Fail silently
    };

    await audio.play();
    
  } catch (error) {
    // Fail completely silently - no console logs, no user feedback
    return;
  }
}

/**
 * Stop any currently playing audio (barge-in)
 */
export function stopCurrentAudio(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

/**
 * Check if audio is currently playing
 */
export function isAudioPlaying(): boolean {
  return currentAudio !== null && !currentAudio.paused;
}