// Using REST API with API key instead of service account
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
export async function transcribeWebmOpus(buffer, mimeType = "audio/webm"){
  // Auto-detect encoding based on content type or file signature
  let encoding = "WEBM_OPUS"; // default
  let sampleRateHertz = 48000; // default for WebM Opus
  
  if (mimeType?.includes("mp3") || buffer[0] === 0xFF) {
    encoding = "MP3";
    sampleRateHertz = 24000; // common for TTS-generated MP3
  } else if (mimeType?.includes("wav") || (buffer[0] === 0x52 && buffer[1] === 0x49)) {
    encoding = "LINEAR16";
    sampleRateHertz = 16000;
  }
  
  console.log(`STT auto-detection: mimeType=${mimeType}, encoding=${encoding}, sampleRate=${sampleRateHertz}, bufferStart=${buffer.slice(0,4).toString('hex')}`);

  const payload = {
    audio: { content: buffer.toString("base64") },
    config: { encoding, sampleRateHertz, languageCode: "sv-SE", enableAutomaticPunctuation: true, model: "latest_long" }
  };

  const response = await fetch(`https://speech.googleapis.com/v1/speech:recognize?key=${GOOGLE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Google STT API error details: ${response.status} ${response.statusText} - ${errorText}`);
    throw new Error(`Google STT API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  console.log(`STT API response:`, JSON.stringify(data));
  return (data.results?.map(r => r.alternatives?.[0]?.transcript).join(" ") || "").trim();
}