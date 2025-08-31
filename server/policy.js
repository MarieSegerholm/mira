export const POLICY = {
  cors: (process.env.ALLOWED_ORIGINS || "").split(",").map(s=>s.trim()).filter(Boolean),
  tts: {
    premiumVoiceId: process.env.ELEVENLABS_VOICE_ID || "4Ct5uMEndw4cJ7q0Jx0l",
    cheap: { languageCode: "sv-SE", voiceName: "sv-SE-Wavenet-A", speakingRate: 0.95, pitch: 1.03 },
    maxChars: 1200
  },
  trial: { introSecD1_2: 8, introSecD3_7: 6 },
  paid:  { introSec: 5 },
  stt: { maxUploadBytes: 5*1024*1024 },
  limits: { ttsPerIpPerMin: 12, sttPerIpPerMin: 6 }
};
export function resolveTtsMode(context){
  if (context==="system" || context==="widget") return "cheap";
  return "premium";
}