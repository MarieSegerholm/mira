import speech from "@google-cloud/speech";
const client = new speech.SpeechClient({
  credentials:{ client_email:process.env.GOOGLE_CLIENT_EMAIL, private_key:process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g,"\n") },
  projectId: process.env.GOOGLE_PROJECT_ID
});
export async function transcribeWebmOpus(buffer){
  const [response] = await client.recognize({
    audio:{ content: buffer.toString("base64") },
    config:{ encoding:"WEBM_OPUS", languageCode:"sv-SE", enableAutomaticPunctuation:true, model:"latest_long" }
  });
  return (response.results?.map(r=>r.alternatives?.[0]?.transcript).join(" ") || "").trim();
}