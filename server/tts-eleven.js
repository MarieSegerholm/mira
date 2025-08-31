import fetch from "node-fetch";
export async function elevenTTS(text, {
  voiceId=process.env.ELEVENLABS_VOICE_ID,
  modelId="eleven_multilingual_v2",
  style=0.4, stability=0.5, similarityBoost=0.85
} = {}) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method:"POST",
    headers:{ "xi-api-key":process.env.ELEVENLABS_API_KEY, "Content-Type":"application/json", "Accept":"audio/mpeg" },
    body: JSON.stringify({ text, model_id:modelId, voice_settings:{ style, stability, similarity_boost: similarityBoost } })
  });
  if (!r.ok) throw new Error(`EL ${r.status} ${await r.text()}`);
  return Buffer.from(await r.arrayBuffer());
}