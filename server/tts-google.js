// Using REST API with API key instead of service account
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
export async function gcloudTTS(text, cfg){
  // SSML escape function
  const escapeForSSML = (str) => {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  };

  // Auto-wrap with SSML if not already SSML
  let input;
  if (text.includes('<speak')) {
    // Already SSML, use as-is
    input = { ssml: text };
  } else {
    // Wrap with SSML prosody tags
    const escapedText = escapeForSSML(text);
    const ssml = `<speak><prosody rate="0.95" pitch="+2%">${escapedText}</prosody></speak>`;
    input = { ssml };
  }

  const payload = {
    input,
    voice: { languageCode: cfg?.languageCode || "sv-SE", name: cfg?.voiceName || "sv-SE-Wavenet-A" },
    audioConfig: { audioEncoding:"MP3", speakingRate: cfg?.speakingRate ?? 0.95, pitch: cfg?.pitch ?? 1.03 }
  };

  const response = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${GOOGLE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Google TTS API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return Buffer.from(data.audioContent, "base64");
}