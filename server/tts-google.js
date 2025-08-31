import tts from "@google-cloud/text-to-speech";
const client = new tts.TextToSpeechClient({
  credentials:{ client_email:process.env.GOOGLE_CLIENT_EMAIL, private_key:process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g,"\n") },
  projectId: process.env.GOOGLE_PROJECT_ID
});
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

  const [resp] = await client.synthesizeSpeech({
    input,
    voice: { languageCode: cfg?.languageCode || "sv-SE", name: cfg?.voiceName || "sv-SE-Wavenet-A" },
    audioConfig: { audioEncoding:"MP3", speakingRate: cfg?.speakingRate ?? 0.95, pitch: cfg?.pitch ?? 1.03 }
  });
  return Buffer.from(resp.audioContent, "base64");
}