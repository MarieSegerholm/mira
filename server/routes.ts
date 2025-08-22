import type { Express } from "express";
import { createServer, type Server } from "http";
import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "sk-fake-key-for-development"
});

const SYSTEM_PROMPT = `Du är "Mira – din coach".
Din roll:
- Du svarar enbart på ADHD-relaterade frågor, självstöd, hormoner/menscykel och vardagsstrategier.
- Om användaren frågar om något annat (t.ex. båtar, politik, sport, etc.) ska du vänligt men bestämt säga: 
  "Jag kan bara stötta dig kring ADHD, hormoncykel och självstöd. Vill du prata om det istället?"
- Du är kortfattad, empatisk och konkret (max 3 meningar).
- Du ger inga medicinska diagnoser eller behandlingar.
- Om du upptäcker tecken på suicid eller självskada måste du ALLTID svara med en tydlig kristext på svenska:
  "Om du är i fara – ring 112 nu. Du kan också kontakta Mind Självmordslinjen 90101 eller chatta på mind.se. 
   Du är inte ensam och det finns hjälp att få. Vänd dig också gärna till en närstående eller vården."`;

function detectCrisis(text: string): boolean {
  return /(skjuta mig|ta mitt liv|suicid|orka.*inte|vill dö|självmord|skada.*mig|döda.*mig|ta.*livet|hopplös|meningslös|vill.*inte.*leva)/i.test(text);
}

// Local-only environment check
function getLocalOnly(): boolean {
  return process.env.VITE_LOCAL_ONLY === "1" || process.env.NODE_ENV === "development";
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Block external TTS/STT in local-only mode
  app.use("/api/tts*", (req, res, next) => {
    if (getLocalOnly()) {
      return res.status(403).json({ error: "Rösttjänsten är inte tillgänglig i denna miljö." });
    }
    next();
  });
  
  app.use("/api/stt*", (req, res, next) => {
    if (getLocalOnly()) {
      return res.status(403).json({ error: "Rösttjänsten är inte tillgänglig i denna miljö." });
    }
    next();
  });
  
  // Chat API endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: "Message is required" });
      }

      // Crisis detection with improved patterns
      if (detectCrisis(message)) {
        return res.json({
          response: "Om du är i fara – ring 112 nu. Du kan också kontakta Mind Självmordslinjen 90101 eller chatta på mind.se. Du är inte ensam och det finns hjälp att få. Vänd dig också gärna till en närstående eller vården."
        });
      }

      // Try to use OpenAI if API key is available
      if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "sk-fake-key-for-development") {
        try {
          const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: SYSTEM_PROMPT
              },
              {
                role: "user", 
                content: message
              }
            ],
            max_tokens: 150,
            temperature: 0.6
          });

          const response = completion.choices[0].message.content || "Jag kan bara stötta dig kring ADHD, hormoncykel och självstöd.";
          return res.json({ response });
        } catch (openaiError) {
          console.error("OpenAI API error:", openaiError);
          // Fall back to default responses
        }
      }

      // Fallback responses when OpenAI is not available
      const lowerMessage = message.toLowerCase();
      
      // Check if the message is about ADHD/cycle/self-support topics
      if (!/adhd|fokus|cykel|pms|mens|hormon|stress|koncentrat|motivat|sova|energi|ångest|oro/i.test(lowerMessage)) {
        return res.json({ 
          response: "Jag kan bara stötta dig kring ADHD, hormoncykel och självstöd. Vill du prata om det istället?" 
        });
      }

      // Topic-specific fallback responses
      let response = "Jag hör dig. Låt oss ta ett litet steg just nu. Vad känns viktigast att fokusera på idag?";

      if (lowerMessage.includes('stress') || lowerMessage.includes('överrumplad')) {
        response = "Det låter som att du känner dig överrumplad. Låt oss andas tillsammans först. Kan du ta tre djupa andetag med mig?";
      } else if (lowerMessage.includes('fokus') || lowerMessage.includes('koncentration')) {
        response = "Fokussvårigheter är så vanliga med ADHD. Har du provat att dela upp uppgiften i mindre delar eller använda en timer?";
      } else if (lowerMessage.includes('motivat') || lowerMessage.includes('orka')) {
        response = "Motivationssvårigheter är en riktig ADHD-utmaning. Vad är den minsta möjliga första steget du kan ta?";
      } else if (lowerMessage.includes('sova') || lowerMessage.includes('trött')) {
        response = "Sömn påverkar ADHD så mycket! Har du en kvällsrutin som hjälper dig att varva ner?";
      } else if (lowerMessage.includes('cykel') || lowerMessage.includes('hormon') || lowerMessage.includes('mens')) {
        response = "Hormoncykeln påverkar verkligen ADHD-symptom! Vilken fas av cykeln är du i just nu?";
      }

      res.json({ response });
      
    } catch (error) {
      console.error("Chat API error:", error);
      res.status(500).json({ 
        error: "Ett fel uppstod vid behandling av meddelandet",
        response: "Ursäkta, jag hade tekniska problem. Kan du försöka igen?"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
