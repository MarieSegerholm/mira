import type { Express } from "express";
import { createServer, type Server } from "http";
import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "sk-fake-key-for-development"
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Chat API endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: "Message is required" });
      }

      // Crisis detection - check for suicide/self-harm intent
      const crisisPatterns = [
        /självmord/i,
        /skada.*mig/i,
        /döda.*mig/i,
        /ta.*livet/i,
        /inte.*orka.*mer/i,
        /hopplös/i,
        /meningslös/i,
        /vill.*inte.*leva/i
      ];

      const containsCrisisContent = crisisPatterns.some(pattern => pattern.test(message));
      
      if (containsCrisisContent) {
        return res.json({
          response: "Jag bryr mig om dig. Om du är i fara – ring 112 nu. Du kan också kontakta Mind Självmordslinjen 90101 eller chatta på mind.se. Du är inte ensam, och det finns hjälp att få."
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
                content: "Du är Mira, en empatisk och stödjande ADHD-coach som pratar svenska. Du hjälper personer med ADHD att hantera sin vardag genom att ge praktiska råd, strategier och emotionellt stöd. Håll dina svar korta och vänliga. Nämn aldrig att du är AI - du är Mira, deras personliga coach. Fokusera på lösningar och positiva strategier."
              },
              {
                role: "user", 
                content: message
              }
            ],
            max_tokens: 150,
            temperature: 0.7
          });

          const response = completion.choices[0].message.content || "Jag förstår dig. Berätta mer om hur du känner dig.";
          return res.json({ response });
        } catch (openaiError) {
          console.error("OpenAI API error:", openaiError);
          // Fall back to default responses
        }
      }

      // Fallback responses when OpenAI is not available
      const fallbackResponses = [
        "Jag förstår att det kan kännas utmanande. Berätta mer om vad som händer just nu.",
        "Det låter som en typisk ADHD-situation! Låt oss hitta strategier som fungerar för dig.",
        "Jag är här för att stötta dig. Vad känns som den största utmaningen just nu?",
        "Tack för att du delar med dig. Hur kan vi bryta ner detta i mindre, mer hanterbara steg?",
        "Det är helt normalt att känna så med ADHD. Vill du prova en grounding-övning tillsammans?",
        "Jag hör dig. Vilken del av din dag känns mest överkomlig att börja med?"
      ];

      // Simple keyword-based responses
      const lowerMessage = message.toLowerCase();
      let response = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];

      if (lowerMessage.includes('stress') || lowerMessage.includes('överrumplad')) {
        response = "Det låter som att du känner dig överrumplad. Låt oss andas tillsammans först. Kan du ta tre djupa andetag med mig?";
      } else if (lowerMessage.includes('fokus') || lowerMessage.includes('koncentration')) {
        response = "Fokussvårigheter är så vanliga med ADHD. Har du provat att dela upp uppgiften i mindre delar eller använda en timer?";
      } else if (lowerMessage.includes('motivat') || lowerMessage.includes('orka')) {
        response = "Motivationssvårigheter är en riktig ADHD-utmaning. Vad är den minsta möjliga första steget du kan ta?";
      } else if (lowerMessage.includes('sova') || lowerMessage.includes('trött')) {
        response = "Sömn påverkar ADHD så mycket! Har du en kvällsrutin som hjälper dig att varva ner?";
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
