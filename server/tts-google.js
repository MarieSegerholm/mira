import tts from "@google-cloud/text-to-speech";
const client = new tts.TextToSpeechClient({
  credentials:{ client_email:process.env.GOOGLE_CLIENT_EMAIL, private_key:process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g,"\n") },
  projectId: process.env.GOOGLE_PROJECT_ID
});
export async function gcloudTTS(text, cfg){
  const [resp] = await client.synthesizeSpeech({
    input: { text },
    voice: { languageCode: cfg?.languageCode || "sv-SE", name: cfg?.voiceName || "sv-SE-Wavenet-A" },
    audioConfig: { audioEncoding:"MP3", speakingRate: cfg?.speakingRate ?? 0.95, pitch: cfg?.pitch ?? 1.03 }
  });
  return Buffer.from(resp.audioContent, "base64");
}