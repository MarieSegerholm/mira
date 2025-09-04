import "dotenv/config";
import express from "express"; import cors from "cors"; import helmet from "helmet";
import rateLimit from "express-rate-limit"; import multer from "multer";
import { POLICY, resolveTtsMode } from "./policy.js";
import { elevenTTS } from "./tts-eleven.js"; import { gcloudTTS } from "./tts-google.js";
import { transcribeWebmOpus } from "./stt.js";
import { makeKey, has, read, write } from "./cache.js";
const app = express();
app.use(helmet());
app.use(cors({ origin:(o,cb)=> {
  // Allow same-origin requests (no origin header)
  if (!o) return cb(null,true);
  // If no allowed origins are configured, deny cross-origin requests for security
  if (POLICY.cors.length === 0) return cb(new Error("CORS: No origins configured"));
  // Allow if origin is in the allowed list
  return POLICY.cors.includes(o) ? cb(null,true) : cb(new Error("CORS"));
}}));
app.use(express.json({ limit:"2mb" }));
const ttsLimiter = rateLimit({ windowMs:60_000, max:POLICY.limits.ttsPerIpPerMin });
const sttLimiter = rateLimit({ windowMs:60_000, max:POLICY.limits.sttPerIpPerMin });
const upload = multer({ limits:{ fileSize:POLICY.stt.maxUploadBytes }});

app.get("/health", (_req,res)=>res.json({ ok:true }));

// Hjälp: kapa intro längd (≈14 tecken/sek vid rate 0.95)
function clipForSeconds(txt, sec){ const max=Math.max(30, Math.floor(sec*14));
  if (txt.length<=max) return txt; const cut=txt.slice(0,max);
  const stop=Math.max(cut.lastIndexOf(". "),cut.lastIndexOf("! "),cut.lastIndexOf("? "));
  return (stop>0? cut.slice(0,stop+1): cut+"…").trim();
}
// Bestäm intro-tak: trial vs paid via header (enkelt tills ni kopplar DB)
function introBudgetSec(headers){
  const trial = headers["x-mira-trial"]==="1"; const d = Number(headers["x-mira-trial-day"]||"1");
  if (trial && d<=2) return POLICY.trial.introSecD1_2;
  if (trial && d<=7) return POLICY.trial.introSecD3_7;
  return POLICY.paid.introSec;
}

// TTS
app.post("/api/tts", ttsLimiter, async (req,res)=>{
  try{
    let { text, context } = req.body || {};
    if (!text || !context) return res.status(400).json({ error:"missing_text_or_context" });

    // Klipp intro enligt plan, aldrig för system/widget
    if (context==="chat_intro"){
      text = clipForSeconds(text, introBudgetSec(req.headers));
    }
    const mode = resolveTtsMode(context);
    const key  = makeKey({ t:text, m:mode, c:context, v:process.env.ELEVENLABS_VOICE_ID });
    if (has(key)) { res.set("Content-Type","audio/mpeg"); return res.send(read(key)); }

    let audio;
    try{
      audio = mode==="premium" ? await elevenTTS(text) : await gcloudTTS(text, POLICY.tts.cheap);
    } catch(e){
      if (mode==="premium"){ audio = await gcloudTTS(text, POLICY.tts.cheap); } else throw e;
    }
    write(key, audio);
    res.set("Content-Type","audio/mpeg"); res.send(audio);
  } catch(e){ res.status(500).json({ error:"tts_failed" }); }
});

// STT
app.post("/api/stt", sttLimiter, upload.single("audio"), async (req,res)=>{
  try{
    if (!req.file?.buffer) return res.status(400).json({ error:"no_audio" });
    const text = await transcribeWebmOpus(req.file.buffer);
    res.json({ text });
  } catch(e){ res.status(500).json({ error:"stt_failed" }); }
});

const PORT = process.env.PORT || 5000;

// Proper startup error handling wrapper
try {
  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Mira voice on ${PORT}`);
  });

  // Graceful shutdown handling
  process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    server.close(() => {
      console.log('Process terminated');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    server.close(() => {
      console.log('Process terminated');
      process.exit(0);
    });
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    server.close(() => {
      process.exit(1);
    });
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    server.close(() => {
      process.exit(1);
    });
  });

} catch (error) {
  console.error('Failed to start server:', error);
  process.exit(1);
}