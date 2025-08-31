#!/usr/bin/env node

/**
 * Prewarm TTS cache with common premium intro phrases
 */

const introTexts = [
  "Hej! Vad behöver du hjälp med idag?",
  "Det låter som en utmaning. Låt oss ta det steg för steg.",
  "Jag förstår att det känns överväldigande. Vad är det första steget?",
  "Bra att du frågar! Här är mitt förslag:",
  "Det är helt normalt att känna så. Låt mig hjälpa dig.",
  "Fantastiskt att du tar tag i det! Så här kan vi börja:",
  "Jag hör att det är viktigt för dig. Låt oss fokusera på lösningar.",
  "Det låter som ADHD-hjärnan jobbar på högvarv. Andas först.",
  "Vilken bra reflektion! Här är några tankar:",
  "Jag känner igen det där. Många med ADHD upplever samma sak.",
  "Låt oss bryta ner det här i mindre bitar som känns hanterbart.",
  "Du gör redan så mycket rätt! Låt mig hjälpa dig vidare."
];

async function prewarmCache() {
  const serverUrl = process.env.NODE_ENV === 'production' 
    ? 'https://your-production-url.replit.app'
    : 'http://localhost:5000';

  console.log('🔥 Prewarming TTS cache with premium intros...');
  
  const promises = introTexts.map(async (text, index) => {
    try {
      const response = await fetch(`${serverUrl}/api/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Mira-Trial': '0' // Premium user for ElevenLabs
        },
        body: JSON.stringify({ 
          text, 
          context: 'chat_intro'
        })
      });

      if (response.ok) {
        console.log(`✅ Cached intro ${index + 1}/${introTexts.length}: "${text.slice(0, 30)}..."`);
      } else {
        console.log(`❌ Failed intro ${index + 1}: ${response.status}`);
      }
    } catch (error) {
      console.log(`❌ Error caching intro ${index + 1}: ${error.message}`);
    }
  });

  await Promise.all(promises);
  console.log('🎉 Prewarm complete!');
}

// Run immediately if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  prewarmCache().catch(console.error);
}

export { prewarmCache };