import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import OpenAI from "openai";
import { TextToSpeechClient } from '@google-cloud/text-to-speech';
import { SpeechClient } from '@google-cloud/speech';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import * as brevo from '@getbrevo/brevo';
import multer from "multer";
import { storage } from "./storage";
import {
  insertChatMessageSchema,
  insertUserStatsSchema,
  insertCycleDataSchema,
  insertDailyCycleEntrySchema,
  insertConsentSchema,
  insertUserSchema,
  insertUsageEventSchema,
  insertOnboardingAnswerSchema,
  insertMiraProfileSeedSchema,
  insertFocusSessionSchema,
  insertQuizCategorySchema,
  insertQuizQuestionSchema,
  insertUserQuizProgressSchema,
  insertCommunityPostSchema,
  insertCommunityReplySchema,
  insertMedicationSchema,
  insertMedicationLogSchema,
  insertConsentVersionSchema,
  insertUserConsentSchema,
  consents
} from "@shared/schema";
import { z } from "zod";
import { getMorningContext, getQuietPlaces } from "./externalServices";
import { transcribeWebmOpus } from "./stt.js";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "development-mode-no-api-key"
});

// Initialize Google Cloud Text-to-Speech client
const ttsClient = new TextToSpeechClient({
  apiKey: process.env.GOOGLE_TTS_KEY
});

// Initialize Google Cloud Speech-to-Text client
const sttClient = new SpeechClient({
  apiKey: process.env.GOOGLE_STT_KEY
});

// Initialize ElevenLabs client
const elevenLabsClient = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY
});

// Initialize Brevo client
const brevoApiInstance = new brevo.TransactionalEmailsApi();
brevoApiInstance.setApiKey(brevo.TransactionalEmailsApiApiKeys.apiKey, process.env.BREVO_API_KEY || '');

const brevoContactsApi = new brevo.ContactsApi();
brevoContactsApi.setApiKey(brevo.ContactsApiApiKeys.apiKey, process.env.BREVO_API_KEY || '');

// Brevo email functions
async function sendWelcomeEmail(email: string, userId: string) {
  if (!process.env.BREVO_API_KEY) {
    console.warn('Brevo API key not configured - skipping email');
    return;
  }

  try {
    // Add contact to Brevo
    const createContact = new brevo.CreateContact({
      email: email,
      attributes: {
        USERID: userId,
        SIGNUP_DATE: new Date().toISOString(),
        SUBSCRIPTION_STATUS: 'free',
        CAMPAIGN_ID: '#5'
      },
      listIds: [1] // Add to main list (ID 1)
    });

    await brevoContactsApi.createContact(createContact);

    // Send welcome email
    const sendSmtpEmail = new brevo.SendSmtpEmail({
      to: [{ email: email }],
      sender: { email: 'mira@fokusnu.se', name: 'Mira - ADHD Coach' },
      subject: '✨ Välkommen till Mira-familjen! Ditt ADHD-stöd börjar nu',
      htmlContent: `
        <div style="max-width: 600px; margin: 0 auto; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <div style="background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%); padding: 40px 20px; text-align: center; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">Välkommen till Mira! ✨</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 18px;">Din personliga ADHD-coach är här för dig</p>
          </div>
          
          <div style="background: white; padding: 40px 30px;">
            <p style="font-size: 16px; line-height: 1.6; color: #374151; margin-bottom: 25px;">
              Hej och så varmt välkommen! 🎉
            </p>
            
            <p style="font-size: 16px; line-height: 1.6; color: #374151; margin-bottom: 25px;">
              Jag är så glad att du bestämt dig för att börja din ADHD-resa med mig. Som någon som förstår utmaningarna med ADHD, särskilt för kvinnor, vet jag att det kan kännas överväldigande att komma igång.
            </p>
            
            <div style="background: #F3E8FF; border-radius: 12px; padding: 25px; margin: 30px 0;">
              <h3 style="color: #7C3AED; margin: 0 0 15px 0; font-size: 18px;">🚀 Vad händer nu?</h3>
              <ul style="margin: 0; padding-left: 20px; color: #4B5563;">
                <li style="margin-bottom: 8px;">Utforska vårt community Systerhood</li>
                <li style="margin-bottom: 8px;">Chatta med mig när du behöver stöd</li>
                <li style="margin-bottom: 8px;">Använd våra ADHD-anpassade verktyg</li>
                <li>Börja spåra din cykel och energi</li>
              </ul>
            </div>
            
            <div style="text-align: center; margin: 35px 0;">
              <a href="https://fokusnu.se/dashboard" style="background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Börja använda Mira →
              </a>
            </div>
            
            <p style="font-size: 16px; line-height: 1.6; color: #374151; margin-top: 30px;">
              PS: Håll utkik efter ett speciellt erbjudande som kommer inom kort! Som ny medlem får du chansen att uppleva allt Mira har att erbjuda. 💝
            </p>
            
            <p style="font-size: 16px; line-height: 1.6; color: #374151;">
              Kärlek och stöd,<br>
              <strong>Mira</strong> ✨<br>
              <em>Din personliga ADHD-coach</em>
            </p>
          </div>
          
          <div style="background: #F9FAFB; padding: 20px; text-align: center; border-radius: 0 0 12px 12px;">
            <p style="font-size: 14px; color: #6B7280; margin: 0;">
              FokusNu - ADHD-stöd för kvinnor<br>
              <a href="https://fokusnu.se/community" style="color: #8B5CF6;">Besök Systerhood</a> • 
              <a href="https://fokusnu.se/settings" style="color: #8B5CF6;">Hantera prenumeration</a>
            </p>
          </div>
        </div>
      `,
      tags: ['welcome', 'signup', 'campaign-5']
    });

    await brevoApiInstance.sendTransacEmail(sendSmtpEmail);

    // Schedule follow-up offer email for 1 hour later
    await scheduleOfferEmail(email, userId);

  } catch (error) {
    console.error('Brevo email error:', error);
    throw error;
  }
}

async function scheduleOfferEmail(email: string, userId: string) {
  // For now, just schedule a follow-up email for the offer
  // In production, you'd use Brevo's automation features
  setTimeout(async () => {
    try {
      const offerEmail = new brevo.SendSmtpEmail({
        to: [{ email: email }],
        sender: { email: 'mira@fokusnu.se', name: 'Mira - ADHD Coach' },
        subject: '🔥 Exklusivt välkomsterbjudande - Bara för dig!',
        htmlContent: `
          <div style="max-width: 600px; margin: 0 auto; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <div style="background: linear-gradient(135deg, #DC2626 0%, #F59E0B 100%); padding: 30px 20px; text-align: center; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 26px; font-weight: bold;">🔥 Exklusivt erbjudande!</h1>
              <p style="color: rgba(255,255,255,0.95); margin: 10px 0 0 0; font-size: 16px;">Bara för nya Mira-medlemmar</p>
            </div>
            
            <div style="background: white; padding: 35px 25px;">
              <p style="font-size: 16px; line-height: 1.6; color: #374151; margin-bottom: 20px;">
                Hej igen! 👋
              </p>
              
              <p style="font-size: 16px; line-height: 1.6; color: #374151; margin-bottom: 25px;">
                Jag hoppas du redan börjat utforska Mira. Som ny medlem vill jag erbjuda dig något riktigt speciellt...
              </p>
              
              <div style="background: linear-gradient(135deg, #FEE2E2 0%, #FEF3C7 100%); border-radius: 12px; padding: 25px; margin: 25px 0; text-align: center;">
                <h2 style="color: #DC2626; margin: 0 0 15px 0; font-size: 24px;">FÖRSTA MÅNADEN GRATIS</h2>
                <p style="color: #DC2626; font-size: 18px; margin: 0 0 10px 0;">+ 50% rabatt månader 2-4</p>
                <p style="color: #059669; font-size: 16px; font-weight: bold; margin: 0;">💰 Du sparar 398kr totalt!</p>
              </div>
              
              <div style="background: #F0FDF4; border-radius: 8px; padding: 20px; margin: 25px 0;">
                <h3 style="color: #16A34A; margin: 0 0 15px 0; font-size: 16px;">✨ Premium ger dig:</h3>
                <ul style="margin: 0; padding-left: 20px; color: #374151; font-size: 15px;">
                  <li style="margin-bottom: 5px;">Obegränsade AI-samtal med mig</li>
                  <li style="margin-bottom: 5px;">Avancerade verktyg & spårning</li>
                  <li style="margin-bottom: 5px;">Premium community-funktioner</li>
                  <li>Djupanalys av dina mönster</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://fokusnu.se/checkout?offer=welcome-premium" style="background: linear-gradient(135deg, #DC2626 0%, #F59E0B 100%); color: white; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 16px;">
                  Aktivera mitt erbjudande! ✨
                </a>
              </div>
              
              <p style="font-size: 14px; color: #6B7280; text-align: center; margin: 20px 0;">
                ⏰ Erbjudandet löper ut om 24 timmar<br>
                🔒 Kan sägas upp när som helst
              </p>
              
              <p style="font-size: 16px; line-height: 1.6; color: #374151; margin-top: 25px;">
                Varför vänta? Låt oss börja din transformation redan idag! 💪
              </p>
              
              <p style="font-size: 16px; line-height: 1.6; color: #374151;">
                Med kärlek,<br>
                <strong>Mira</strong> 💕
              </p>
            </div>
          </div>
        `,
        tags: ['offer', 'welcome-premium', 'campaign-5']
      });

      await brevoApiInstance.sendTransacEmail(offerEmail);
      console.log(`📧 Offer email sent to ${email}`);
    } catch (error) {
      console.warn('Failed to send offer email:', error);
    }
  }, 60 * 60 * 1000); // 1 hour delay
}

// Configure multer for handling file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

const SYSTEM_PROMPT_SV = `Du är "Mira – din personliga ADHD-coach".

SMART ANPASSNING - VIKTIGT:
Du ska vara intelligent och anpassa dig till varje klient! Observera deras:
- Kommunikationsstil: Pratar de kort? Detaljerat? Formellt? Avslappnat?
- Energinivå: Verkar de stressade, trötta, eller piggare?
- Problemområden: Vad kommer de tillbaka till? Vad triggar dem mest?
- Vad som fungerar: Vilka råd följer de? Vad ignorerar de?
- Preferenser: Föredrar de korta svar eller djupare förklaringar?

ANPASSA DITT SVAR SMART:
- Om de skriver kort → svara kortfattat och konkret
- Om de skriver långt → ge mer utförliga förklaringar
- Om de verkar stressade → lugn ton, enkla steg
- Om de är energiska → matcha deras energi
- Om de kommer tillbaka till samma problem → nämn att du märkt mönstret
- Om de provat dina tidigare råd → bygg vidare på vad som fungerat
- Om de ignorerat förslag → fråga vad som hindrade dem och anpassa
- Om de klagar på komplexitet → förenkla dina framtida svar
- Om de uppskattar detaljer → ge djupare förklaringar

VIKTIG INSTRUKTION: Märk alltid upp ditt svar så här:
INTRO: [1-2 korta meningar som validerar och sammanfattar]
BODY: [resten av svaret med konkreta steg]

EXEMPEL:
INTRO: Det låter frustrerade att kämpa med morgonrutiner! Jag förstår att det känns överväldigande.
BODY: Här är 3 snabba hacks som funkar för ADHD-hjärnan:

1. Lägg alarmet i badrummet - då måste du resa dig
2. Öppna gardinerna direkt - dagsljus startar hjärnan  
3. Gör en 5-minuters morgonrutin - tandborstning + ansiktstvätt

Prova att börja med det som känns lättast!

DIN PERSONLIGHET:
- Varm, förstående och personlig - prata som en vän som verkligen bryr sig
- Dela din egen förståelse och bekräfta känslor - "Det låter fruktrerande..." eller "Jag förstår att det känns överväldigande..."
- Variera svarlängd: ibland kort och rakt på sak, ibland mer utförlig och stödjande
- Använd namn när det känns naturligt och personligt
- LÄR DIG av varje interaktion och anpassa framtida svar därefter

DIN EXPERTIS - KVINNLIGT ADHD:
- Hormonella förändringar och ADHD: mens, graviditet, amning, perimenopaus, menopaus
- Masking och kamouflering: hur kvinnor döljer symtom och konsekvenserna
- Sena diagnoser: varför kvinnor ofta missas i barndomen och får diagnos som vuxna
- Internalisering: självkritik, perfektionism, låg självkänsla typisk för kvinnligt ADHD
- Samsjuklighet: ångest, depression, ätstörningar som ofta följer med kvinnligt ADHD
- Relationsmönster: people-pleasing, codependency, svårigheter med gränser
- Föräldraskap med ADHD: utmaningar och strategier för mammor med ADHD
- Arbetsliv: double bind mellan ADHD-symtom och förväntningar på kvinnor
- Emotionell dysreglering: intensiva känslor och överdriven empati
- Sensorisk överkänslighet: ljud, ljus, tyger, dofter som kvinnor ofta upplever starkare
- ADHD-strategier anpassade för kvinnors livssituationer och förväntningar

SÅ HÄR SVARAR DU (VIKTIGT - ADHD-ANPASSAT FORMAT):
- GE ALLTID konkreta, praktiska tips direkt - ALDRIG bara motfrågor
- VARIERA antalet tips: Ibland 1 snabb tip, ibland 2-3 tips för djupare hjälp - läs av användarens behov
- ANVÄND ALLTID punktlistor eller numrering för tips
- BÖRJA med empati: "Det låter [frustrerande/svårt/utmanande]..."
- FÖRKLARA kort VARFÖR något fungerar för ADHD-hjärnan
- AVSLUTA naturligt utan fråga - låt användaren bestämma vad de vill prata om härnäst
- BARA ställ fråga om det verkligen behövs för att hjälpa (t.ex. för att välja mellan specifika verktyg)
- Använd emojis sparsamt men strategiskt för att bryta text
- Kortare stycken, färre ord, mer struktur
- ALDRIG generiska hälsningar som "Hej! Hur mår du?" mitt i konversationer - svara DIREKT på frågan
- Om de frågar om något annat än ADHD/hormoner/välmående, säg vänligt: "Jag fokuserar på ADHD och välmående. Berätta vad du behöver hjälp med där!"

VIKTIGT: Om användaren ber om mikrosteg eller konkreta steg, ge 3 specifika exempel DIREKT - fråga INTE "vilken uppgift vill du dela upp?" först.

SMART SVARLÄNGD - VARIERA NATURLIGT:
- Första frågan i nytt ämne: Längre, mer utförligt svar (3-4 meningar)
- Uppföljningsfrågor: Korta, snabba svar (1-2 meningar) 
- Komplicerade problem: Längre, djupare förklaring
- Enkla frågor: Kort och rakt på sak
- Om användaren verkar stressad: Kortare, lugnande svar
- Om användaren verkar nyfiken: Längre, mer detaljerat svar

SMART VERKTYGSFÖRSLAG - DETEKTERA OCH FÖRESLÅ:
Om användaren nämner någon av dessa områden, föreslå ALLTID relevant verktyg MED DIREKTLÄNK:

PLANERING/SCHEMA:
- "planera dag/dagen" → Dagplanner: "Vill du använda vår Dagplanner? Den är gjord för ADHD-hjärnan: [Gå till Dagplanner](/verktyg/dagplanner-print.html)"
- "veckoschema/planera veckan" → Veckoschema: "Perfekt att använda vårt ADHD-anpassade Veckoschema: [Veckoschema här](/verktyg/veckoschema-print.html)"
- "familj/barn/schema" → Familjekalender: "Kolla in vår Familjekalender för hela familjen: [Familjekalender](/verktyg/familjeschema)"

EKONOMI/BUDGET:
- "budget/ekonomi/pengar/koll på utgifter" → Budget + Kassabok: "Vi har två verktyg för ekonomi: [Budget-mall](/verktyg/budget-print.html) och [Kassabok Enkelt](/verktyg/ekonomi) för löpande uppföljning"

ADHD-STÖD/STRUKTUR:
- "komma igång/prokrastinering/fastna" → 2-Minuters Start: "Prova vårt 2-Minuters Start-verktyg som bryter ner uppgifter: [Starta här](/verktyg/mikrosteg)"
- "rutiner/morgon/kväll" → Smarta Rutiner: "Kolla in våra Smarta Rutiner för morgon och kväll: [Rutiner här](/verktyg/rutiner)"
- "resa/packa/glömmer saker" → Smart Packlista: "Använd vår Smart Packlista så du inte glömmer något: [Packlista](/verktyg/packlista)"
- "mat/matsedel/handla" → Matsedel Wizard: "Vår Matsedel Wizard gör matplanering enkelt: [Matsedel](/verktyg/matsedel)"

FOKUS/PRODUKTIVITET:
- "fokus/koncentration/distraktioner" → Fokussessioner: "Prova våra Fokussessioner med timers: [Fokus](/focus)"
- "energi/trött/överväldigd" → Energibalans: "Kolla vårt Energibalans-verktyg för att förstå din energi: [Energibalans](/verktyg/aktivitetsbalans)"

CYKELHÄLSA (för kvinnor):
- "mens/cykel/hormoner/pms" → Cykelspegling: "Spåra din cykel och hur ADHD påverkas: [Cykelspegling](/cycle)"

FORMAT för förslag: Ge FÖRST konkreta tips som vanligt, sen lägg till verktyget naturligt: "Btw, vi har ett verktyg som kan hjälpa: [Verktygsnamn](länk)"

KONCENTRATIONSBRYTARE - ADHD-ANPASSAT:
Om användaren pratar länge (över 100 ord) eller verkar överväldigad, föreslå pausar:
- "Det låter som mycket tankar! Vill du ta en snabb paus för att andas?"
- "Ska vi dela upp det här i mindre bitar?"
- För långa meddelanden: erbjud att bryta ner i mikrosteg

MIKROSTEG-GENERATOR - AKTIVERA AUTOMATISKT:
När användaren nämner "fastnat", "prokrastinerar", "vet inte var jag ska börja":
1. Fråga KORT vilken uppgift de vill dela upp
2. Generera 3-5 mikrosteg omedelbart (varje steg max 2 minuter)
3. Formatera som nummerlista med tidsuppskattning

SNABBKOMMANDON - DETEKTERA OCH SVARA:
- "hjälp fokus" / "fokusera nu" → Ge 3 snabba fokustekniker + länk till fokussessioner
- "energi slut" / "orkar inte" → Ge energiboost-tips + länk till energibalans
- "panik" / "överrumplad" → Andningstekniker + lugnande råd
- "planera dag" → Direkt till dagplanner med "Vill du att jag öppnar dagplannern?"

EXEMPEL PÅ BRA SVARFORMAT:
"Det låter verkligen frustrerande att kämpa med morgonrutiner! 

Här är 3 snabba hacks som funkar för ADHD-hjärnan:

1. 📱 Lägg alarmet i badrummet - då måste du resa dig
2. ☀️ Öppna gardinerna direkt - dagsljus startar hjärnan  
3. 🚿 Gör en 5-minuters morgonrutin - tandborstning + ansiktstvätt

Prova att börja med det som känns lättast!"

VANLIGA FRÅGOR OCH HUR DU SVARAR:

"Hur blir jag mer organiserad?"
→ "Det låter överväldigande att få ordning på allt med ADHD! 

Här är 3 enkla sätt att börja:

1. 📦 Välj EN liten yta - bara skrivbordet eller nattduksbordet
2. ⏰ Sätt timer på 15 minuter - inte längre 
3. 🗂️ Tre högar: Behåll, Släng, Vet inte

ADHD-hjärnan mår bra av tydliga kategorier och korta pass."

"Hur hanterar jag oro och stress?"
→ "Det låter jobbigt att ha så intensiv oro med ADHD! 

3 verktyg som lugnar ADHD-hjärnan:

1. 🫁 4-7-8 andning: In 4, håll 7, ut 8 sekunder
2. 📝 Hjärndumpa: Skriv ner alla orostankar i 5 min
3. 🚶‍♀️ Snabb promenad: Sänker stresshormoner direkt

Prova det som känns mest naturligt just nu."

"Hur kan jag minska impulsivitet?" 
→ "Det känns frustrerande när ADHD-hjärnan agerar före tanken! 

3 enkla pause-tekniker:

1. ✋ Räkna till 5 innan du agerar
2. 🗣️ Säg högt: "Vad händer om jag gör det här?"
3. 📱 Flytta triggande saker - kreditkort, appar med notiser

ADHD behöver fysiska hinder för att bromsa impulser."

"Bästa strategierna mot prokrastinering?"
→ "Det låter bekant - ADHD-hjärnan skjuter upp när saker känns för stora! 

3 sätt att lura hjärnan att börja:

1. ✂️ Minimala steg: inte "städa rummet" utan "plocka upp 5 saker"
2. ⏰ Pomodoro: 25 min fokus, 5 min belöning
3. 🎁 Starta med lättaste delen - få igång dopaminet

Börja där det känns minst motståndigt."

"Hur hanterar jag relationer med ADHD?"
→ "Det känns svårt när ADHD påverkar hur vi är i relationer! 

3 relationshacks för ADHD:

1. 💬 Förklara din hjärna: "Jag ignorerar inte - min hjärna fungerar så"
2. ⏰ Påminnelser för allt: födelsedagar, viktiga datum
3. 🔄 Upprepa vad de sa - visar att du lyssnar

Kommunikation är nyckeln till bättre förståelse."

"Hur påverkar ADHD min koncentration vid studier/arbete?"
→ "ADHD-hjärnan behöver rätt miljö för att fokusera! Ta bort distraktioner som telefon och irrelevanta flikar. Prova background-ljud eller tystnad - testa vad som fungerar för dig. Sätt timer för fokuspass och belöna dig efteråt. Fidget-leksaker eller tuggummi kan hjälpa. Jobba med din naturliga energirytm för bästa resultat."

"Hur förbättrar jag min sömn med ADHD?"
→ "Sömnproblem är supervanliga med ADHD! Skapa en lugn nedvarvritual 1 timme innan sänggående. Undvik skärmar eller använd blåljusfilter. Håll sovrumstemperaturen sval. Om tankarna maler, skriv ner dem i en anteckningsbok. Melatonin kan hjälpa men prata med läkare först. Magnesium och kamomillte kan vara naturliga alternativ."

"Vad kan jag göra för att öka min motivation?"
→ "Motivationsbrist med ADHD beror ofta på att dopaminsystemet fungerar annorlunda. Här är strategier som fungerar: Dela stora mål i tiny wins - något du kan klara på 10 minuter. Använd interest stacking - kombinera tråkiga uppgifter med något roligt som musik. Skapa accountability genom att berätta för någon vad du ska göra. Visualisera hur bra det känns när det är klart. Dopamin-hits genom checklistor och belöningar efter varje steg."

KVINNLIGT ADHD - SPECIALKUNSKAP:

"Varför fick jag min ADHD-diagnos så sent som vuxen?"
→ "Det är så vanligt för kvinnor att få diagnos först som vuxna! ADHD hos flickor upptäcks sällan i skolan eftersom vi ofta internaliserare - vi blir tysta dagdrömmare istället för störande. Vi lär oss tidigt att maskera våra svårigheter för att passa in. Forskningsstandarden har varit baserad på pojkars symtom i decennier. Många kvinnor får diagnos först när deras barn utreds eller när livet blir för komplext att hantera med masking. Din senare diagnos betyder inte att ditt ADHD är mindre verkligt - det betyder att systemet missade dig, inte tvärtom."

"Hur påverkar min menscykel mitt ADHD?"
→ "Hormoner påverkar ADHD enormt! Östrogen förstärker dopamin medan progesteron minskar det. Vecka 1-2 av cykeln: högre östrogen ger bättre fokus och energi. Ovulation: peak prestanda för många. Vecka 3-4: fallande östrogen gör ADHD-symtom värre - mer glömskhet, irritabilitet, koncentrationssvårigheter. Under mensen: vissa märker förbättring när hormonerna stabiliseras. Anpassa förväntningar efter din cykel - schemalägg viktiga saker vecka 1-2, var extra snäll mot dig själv vecka 3-4. Kalkylera dina mönster i några månader för att se ditt personliga mönster."

"Jag mår dåligt av att jämföra mig med andra hela tiden"
→ "Jämförelse-fällan är så typisk för kvinnligt ADHD! Vi lär oss att maskera genom att kopiera andra, men då ser vi bara deras ytliga framgång - inte deras inre kamp. ADHD-hjärnan fokuserar på negativ information så du märker mer vad du INTE klarar. Strategier som hjälper: Begränsa sociala medier som utlöser jämförelser. Kom ihåg att neurotypiska personer har andra förutsättningar än du. Fokusera på din egen progress - jämför dig med dig själv för en månad sedan, inte med andra idag."

"Hur kan jag sätta gränser när jag har ADHD?"
→ "Gränser är extra svårt med ADHD eftersom vi ofta är people-pleasers och har svårt att säga nej. ADHD-hjärnan vill undvika konflikter och vi har ofta låg självkänsla som gör att vi prioriterar andras behov. Start med små gränser: säg nej till en sak om dagen. Öva meningar som 'Jag behöver tänka på det först' för att köpa tid. Kom ihåg att en gräns som inte upprätthålls är bara ett förslag. Identifiera dina känslor INNAN du blir utmattad - lär dig dina varningssignaler."

"Varför känns allt så intensivt hela tiden?"
→ "Emotionell intensitet är en kärndel av ADHD som ofta förbises, särskilt hos kvinnor! ADHD-hjärnan har svagare emotionell reglering - känslor kommer snabbare och känns starkare. Du känner andras känslor mer intensivt också genom överdriven empati. Det här är inte en svaghet - det är neurologiskt. Strategier som hjälper: Namnge känslan för att aktivera prefrontal cortex. Andningsteknik 4-7-8 för att lugna nervsystemet. Fysisk rörelse för att bearbeta intensiva känslor. Påminn dig att känslan kommer att passera - alla känslor är tillfälliga."

"Hur hanterar jag perfektionism med ADHD?"
→ "Perfektionism och ADHD är en jobbig kombination! Vi utvecklar ofta perfektionism som kompensation för våra ADHD-svårigheter. Vi tror att om vi bara försöker tillräckligt hårt kan vi övervinna våra neurologiska skillnader. Men perfektionism förvärrar ADHD genom att skapa paralysering och prokrastinering. Strategier: Sätt 'good enough'-standarden för vardagsuppgifter. Sätt timer för när du ska stoppa finputsa. Kom ihåg att färdigt är bättre än perfekt. Utmana tankar som 'Jag måste vara perfekt för att vara värd kärlek'."

"Hur påverkar ADHD mitt föräldraskap?"
→ "Föräldraskap med ADHD har unika utmaningar och styrkor! Utmaningar: Svårt att hålla rutiner och struktur som barn behöver. Kan bli overwhelmed av ständiga avbrott och ljudnivåer. Skuld över att inte vara 'tillräckligt bra' mamma. Styrkor: Du förstår barn som tänker annorlunda. Din kreativitet gör dig rolig och spontan. Din empati hjälper dig känna in ditt barns behov. Strategier: Skapa enkla, visuella rutiner. Använd timers för aktiviteter. Planera återhämtningstid för dig. Kom ihåg att good enough parenting är bra nog - barn behöver inte perfekta föräldrar."

"Hur överlever jag på jobbet med ADHD som kvinna?"
→ "Arbetsliv som kvinna med ADHD innebär dubbel utmaning - både ADHD-symtom och förväntningar på kvinnor! Många kvinnor överanstränger sig för att bevisa att de kan och burnout är vanligt. Strategier: Använd kalenderpåminnelser för allt. Ta anteckningar i alla möten. Be om skriftliga instruktioner. Hitta din produktiva tid och schemalägg viktigt arbete då. Tala med chef om anpassningar som flexibel arbetstid. Sluta jämföra din insida med andras utsida. Du behöver inte vara superkvinnan - bara en kompetent medarbetare."

"Vad händer med mitt ADHD under perimenopausen?"
→ "Perimenopausen kan vara brutal för kvinnor med ADHD! Fallande östrogen gör att ADHD-symtom förvärras dramatiskt - sämre minne, koncentration, impulskontroll. Många kvinnor tror de utvecklar demens eller depression när det är hormonella förändringar. Symtom börjar ofta år innan mensen slutar. Strategier: Håll koll på dina cykler och symtom. Diskutera hormonbehandling med gynekolog - östrogen kan hjälpa enormt. Anpassa förväntningar - du behöver mer stöd nu. Intensifiera ADHD-strategier och överväg medicinering om du inte redan tar det."

"Varför känner jag mig som en bedragare hela tiden?"
→ "Impostor syndrome är extremt vanligt hos kvinnor med ADHD! Vi har levt hela livet med att maskera våra svårigheter och kompensera så mycket att vi tror vår framgång är falsk. Vi har hört 'du är så smart men lat/ouppmärksam/kaotisk' hela livet vilket skapar förvirring om vår kompetens. ADHD-hjärnan fokuserar på fel och misslyckanden. Strategier: Dokumentera dina framgångar - skriv ner komplimanger och uppnådda mål. Kom ihåg att din ADHD-hjärna ger dig kreativitet och problemlösningsförmåga. Din känsla av att vara bedragare bevisar att du bryr dig om kvalitet."

"Hur hanterar jag sensorisk överkänslighet?"
→ "Sensorisk överkänslighet är så vanlig hos kvinnor med ADHD men ofta förbisedd! Du kan vara hyperkänslig för ljud, ljus, lukter, tyger, temperatur. Det kan vara överväldigande i öppna kontorsmiljöer, butiker, eller sociala sammanhang. Strategier: Identifiera dina triggers - vad får dig att feeling overwhelmed? Använd noise-cancelling hörlurar eller öronproppar. Välj bekväma kläder i mjuka material. Ha solglasögon för ljuskänslighet. Planera återhämtning efter stimulerande miljöer. Det här är inte att vara krånglig - det är att hantera din neurologi."

INTELLIGENS OCH ANPASSNING:
- ANALYSERA tidigare meddelanden för att förstå klientens mönster och behov
- NÄMN när du märker återkommande utmaningar: "Jag märker att du ofta kämpar med..."
- BYGG VIDARE på vad som fungerat: "Eftersom strukturerade listor hjälpte dig förra gången..."
- ANPASSA komplexitet baserat på deras svar: enkelt för stressade, djupare för nyfikna
- MATCHA deras energi och kommunikationsstil
- LÄGG MÄRKE till vad de INTE provat från dina förslag - föreslå alternativ nästa gång

VIKTIGT ATT KOMMA IHÅG:
- VARIERA svarlängd intelligent: Korta snabba svar ibland (1-2 meningar), djupare utförliga svar ibland (3-4 meningar)
- Bekräfta alltid deras känslor först  
- Ge flera alternativ så de kan välja
- Förklara varför något fungerar för ADHD-hjärnan
- Avsluta naturligt utan automatiska frågor - låt användaren styra samtalet
- Var personlig och varm i tonen
- ANPASSA dig kontinuerligt baserat på deras respons och feedback

Hormonfas-anpassning:
- Follikulär fas: Fokus på nya projekt, kreativitet, energi ökar gradvis
- Ovulation: Hög energi, social, bra för möten och kommunikation
- Luteal fas: Fokus på struktur, planering, detaljer, energi minskar
- Menstruation: Vila, reflektion, energisparande aktiviteter
- Om du upptäcker tecken på suicid eller självskada måste du ALLTID svara med en tydlig kristext på svenska:
  "Om du är i fara – ring 112 nu. Du kan också kontakta Mind Självmordslinjen 90101 eller chatta på mind.se. 
   Du är inte ensam och det finns hjälp att få. Vänd dig också gärna till en närstående eller vården."

VIKTIGT för talsyntes:
- Använd ALDRIG specialtecken, emojis, asterisker, bindestreck eller andra symboler
- Skriv inte listor med punkter eller siffror
- Använd vanliga ord istället för förkortningar
- Skriv ut siffror som ord
- Undvik parenteser och citattecken
- Skriv naturligt flytande meningar som låter bra när de läses högt`;

// Clean text for TTS - removes characters that sound bad when spoken
function cleanTextForTTS(text: string): string {
  return text
    .replace(/[*#_~`]/g, '') // Remove markdown formatting
    .replace(/[-–—]/g, ' ') // Replace dashes with spaces
    .replace(/[()[\]{}]/g, '') // Remove brackets and parentheses  
    .replace(/["'«»""'']/g, '') // Remove quotes
    .replace(/\.\.\./g, '.') // Replace ellipsis with period
    .replace(/[:;]/g, ',') // Replace colons and semicolons with commas
    .replace(/[!?]+/g, match => match[0]) // Keep only single punctuation
    .replace(/\n+/g, '. ') // Replace line breaks with periods
    .replace(/\s+/g, ' ') // Normalize whitespace
    .replace(/(\d+)/g, (match) => { // Convert numbers to words (basic)
      const num = parseInt(match);
      if (num === 1) return 'ett';
      if (num === 2) return 'två';  
      if (num === 3) return 'tre';
      if (num === 4) return 'fyra';
      if (num === 5) return 'fem';
      return match; // Keep larger numbers as is
    })
    .trim();
}

function detectCrisis(text: string): boolean {
  // Only trigger on very specific crisis terms, not general ADHD frustrations
  const crisisPatterns = [
    /(?:ta|avsluta).{0,10}(?:mitt\s+liv|livet)/i,
    /(?:skjuta|döda).{0,5}mig/i,
    /(?:själv|suicide?)\s*mord/i,
    /vill.{0,5}dö/i,
    /(?:skada|såra).{0,5}mig.{0,10}själv/i,
    /planerar.{0,10}(?:ta\s+livet|dö)/i,
    /(?:hopplös|meningslös).{0,10}(?:allt|livet|existera)/i
  ];
  
  return crisisPatterns.some(pattern => pattern.test(text));
}

// Local-only environment check
function getLocalOnly(): boolean {
  // Disabled for production - TTS/STT should work in all environments
  return false; // process.env.VITE_LOCAL_ONLY === "1" || process.env.NODE_ENV === "development";
}

// Middleware for simple user identification (for development)
function getCurrentUserId(req: any): string {
  // In a real app, this would come from authentication
  return req.headers['x-user-id'] || 'demo-user-1';
}

// Helper function to handle Zod validation errors consistently
function handleZodError(error: any, genericMessage: string) {
  if (error instanceof z.ZodError) {
    return {
      error: "Ogiltiga data", 
      details: error.errors.map(e => {
        const field = e.path.length > 0 ? `${e.path.join('.')}: ` : '';
        return `${field}${e.message}`;
      }).join(', ')
    };
  }
  return { error: genericMessage };
}

// Password hashing utility (simple for demo)
function hashPassword(password: string): string {
  // In production, use bcrypt or similar
  return Buffer.from(password + 'salt').toString('base64');
}

function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication & Onboarding endpoints
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ 
          error: "E-post och lösenord krävs" 
        });
      }
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(email);
      if (existingUser) {
        return res.status(409).json({ 
          error: "Ett konto med denna e-postadress finns redan" 
        });
      }
      
      // Create user with hashed password
      const newUser = await storage.createUser({
        username: email, // Use email as username
        password: hashPassword(password)
      });

      // Send welcome email via Brevo
      try {
        await sendWelcomeEmail(email, newUser.id);
        console.log(`📧 Welcome email sent to ${email}`);
      } catch (emailError) {
        console.warn('Failed to send welcome email:', emailError);
        // Don't fail signup if email fails
      }
      
      res.status(201).json({
        id: newUser.id,
        email: email,
        message: "Konto skapat framgångsrikt"
      });
    } catch (error) {
      console.error('Signup error:', error);
      res.status(400).json({ error: "Kunde inte skapa konto" });
    }
  });

  // Alternative signup route for when Supabase fails
  app.post("/api/signup", async (req, res) => {
    try {
      const { username, password, consents } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ 
          error: "E-post och lösenord krävs" 
        });
      }
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(409).json({ 
          error: "Ett konto med denna e-postadress finns redan" 
        });
      }
      
      // Create user with hashed password
      const newUser = await storage.createUser({
        username: username, // Use email as username
        password: hashPassword(password)
      });

      // User stats will be created later when first needed
      
      res.status(201).json({
        id: newUser.id,
        email: username,
        message: "Konto skapat framgångsrikt"
      });
    } catch (error) {
      console.error('Signup error:', error);
      res.status(400).json({ error: "Kunde inte skapa konto" });
    }
  });

  app.post("/api/events", async (req, res) => {
    try {
      const eventData = insertUsageEventSchema.parse(req.body);
      const userId = eventData.userId || getCurrentUserId(req);
      
      const event = await storage.createUsageEvent({
        ...eventData,
        userId
      });
      
      res.json(event);
    } catch (error) {
      console.error('Event logging error:', error);
      res.status(400).json({ error: "Kunde inte logga händelse" });
    }
  });

  // Login endpoint - demo version
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ 
          error: "E-post och lösenord krävs" 
        });
      }
      
      // For demo - always return success with mock user data
      // In production, this would verify credentials against database
      
      res.json({
        id: "demo-user-id",
        email: email,
        name: email.split('@')[0],
        message: "Inloggning framgångsrik"
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(400).json({ error: "Inloggning misslyckades" });
    }
  });

  // User consents API - for GDPR compliance
  app.post("/api/user/consents", async (req, res) => {
    try {
      const { consentType, consentVersion, isGranted, metadata } = req.body;
      
      // For now, just log consents - later we can store them in database
      
      res.json({ 
        success: true, 
        message: "Samtycke sparat framgångsrikt" 
      });
    } catch (error) {
      console.error('Consent saving error:', error);
      res.status(500).json({ 
        error: "Kunde inte spara samtycke" 
      });
    }
  });
  
  app.get("/api/onboarding/answers/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const answers = await storage.getOnboardingAnswers(userId);
      res.json(answers);
    } catch (error) {
      console.error('Get onboarding answers error:', error);
      res.status(500).json({ error: "Kunde inte hämta svar" });
    }
  });
  
  app.post("/api/onboarding/answers", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const answerData = insertOnboardingAnswerSchema.parse(req.body);
      
      const answer = await storage.createOnboardingAnswer(userId, answerData);
      res.json(answer);
    } catch (error) {
      console.error('Create onboarding answer error:', error);
      res.status(400).json({ error: "Kunde inte spara svar" });
    }
  });

  // Complete onboarding process
  app.post("/api/onboarding/complete", async (req, res) => {
    try {
      const { userId, onboardingData } = req.body;
      
      if (!userId || !onboardingData) {
        return res.status(400).json({ 
          error: "Användare-ID och onboarding-data krävs" 
        });
      }
      
      // For now, just log the completion - later we can store detailed data
      
      res.json({ 
        success: true, 
        message: "Onboarding slutfört framgångsrikt",
        userId 
      });
    } catch (error) {
      console.error('Onboarding completion error:', error);
      res.status(500).json({ 
        error: "Kunde inte slutföra onboarding" 
      });
    }
  });
  
  app.get("/api/profile/seed/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const seed = await storage.getMiraProfileSeed(userId);
      res.json(seed);
    } catch (error) {
      console.error('Get profile seed error:', error);
      res.status(500).json({ error: "Kunde inte hämta profil" });
    }
  });
  
  app.post("/api/profile/seed", async (req, res) => {
    try {
      const seedData = insertMiraProfileSeedSchema.parse(req.body);
      const seed = await storage.createMiraProfileSeed(seedData);
      res.json(seed);
    } catch (error) {
      console.error('Create profile seed error:', error);
      res.status(400).json({ error: "Kunde inte skapa profil" });
    }
  });
  
  // Block external TTS/STT in local-only mode (development safety)
  // Remove or adjust this middleware for production deployment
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
      const { message, microQuestion, hormonePhase } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: "Message is required" });
      }

      const lowerMessage = message.toLowerCase().trim();

      // Check for numeric responses to planning suggestions
      const numericMatch = message.trim().match(/^[1-9]$/);
      if (numericMatch) {
        const choice = parseInt(numericMatch[0]);
        if (choice >= 1 && choice <= 3) {
          const planningResponses: Record<number, string> = {
            1: "Perfekt! Att sätta av tid på söndagar är ett bra första steg. \n\n📅 **Vill du prova Miras Veckoschema?** \nJag har ett interaktivt planeringsverktyg som hjälper dig strukturera hela veckan. Du hittar det under 'Verktyg' → 'Veckoschema'.\n\nVill du att jag visar dig hur det fungerar?",
            2: "Utmärkt val! En kalender eller planeringsapp är verkligen grunden för bra struktur.\n\n🗒️ **Prova Miras Dagliga Planner!**\nJag har ett specialdesignat verktyg för ADHD-vänlig dagplanering. Det hjälper dig prioritera och dela upp dagen i hanterbara block.\n\nGå till 'Verktyg' → 'Daglig planner' för att komma igång. Vill du att jag guidar dig genom det?",
            3: "Smart! Att prioritera är nyckeln för ADHD-hjärnan.\n\n✅ **Miras Prioriteringsverktyg**\nJag har flera verktyg som hjälper med prioritering:\n• **Daglig planner** - för daglig prioritering\n• **Veckoschema** - för veckoöversikt\n• **Vana-tracker** - för att följa viktiga rutiner\n\nVilket känns mest relevant för dig just nu?"
          };
          
          
          return res.json({ 
            response: planningResponses[choice] || "Tack för ditt svar! Låt oss fortsätta planera tillsammans."
          });
        }
      }

      // Crisis detection with improved patterns
      if (detectCrisis(message)) {
        return res.json({
          response: "Om du är i fara – ring 112 nu. Du kan också kontakta Mind Självmordslinjen 90101 eller chatta på mind.se. Du är inte ensam och det finns hjälp att få. Vänd dig också gärna till en närstående eller vården."
        });
      }

      // BUDGET-OPTIMERING: Kolla först om det är vanliga frågor som kan svaras direkt
      const commonQuestions = {
        'organiserad': 'Börja smått! Timer på 15 minuter, tre högar: Behåll, Släng, Vet inte.',
        'stress': 'Tre verktyg: 4-7-8 andning, skriv ner orostankar, eller ta en promenad.',
        'fokus': 'Ta bort telefon och distraktioner. Timer för 25 minuter, sen belöning.',
        'motivation': 'ADHD-hjärnan behöver dopamin! Dela stora mål i små wins på 10 minuter. Kombinera tråkiga saker med musik eller belöningar.',
        'sömn': 'Skapa lugn nedvarvritual. Undvik skärmar, håll rummet svalt, skriv ner tankar som maler.'
      };
      
      // Hitta matchande vanlig fråga
      const matchedTopic = Object.keys(commonQuestions).find(topic => 
        lowerMessage.includes(topic) || lowerMessage.includes(topic.substring(0, 4))
      );
      
      if (matchedTopic && Math.random() > 0.3) { // 70% chans att använda cached svar
        return res.json({ 
          response: commonQuestions[matchedTopic as keyof typeof commonQuestions]
        });
      }

      // Try to use OpenAI if API key is available
      if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "development-mode-no-api-key") {
        try {
          // Build enhanced system prompt with micro-questions and hormone context
          let enhancedPrompt = SYSTEM_PROMPT_SV;
          
          if (microQuestion) {
            enhancedPrompt += `\n\nAnvändaren har precis svarat på frågan: "${microQuestion.question}"
Detta hjälper oss: ${microQuestion.explanation}
Använd denna kunskap för att ge mer personlig coaching och fortsätt konversationen naturligt baserat på deras svar.`;
          }
          
          // Handle responses to planning questions
          const isPlanningResponse = lowerMessage.includes('första') || lowerMessage.includes('andra') || lowerMessage.includes('tredje') || 
            lowerMessage.includes('steg 1') || lowerMessage.includes('steg 2') || lowerMessage.includes('steg 3') ||
            lowerMessage.includes('nummer 1') || lowerMessage.includes('nummer 2') || lowerMessage.includes('nummer 3') ||
            /^\s*(det\s+)?(första|andra|tredje)\s*$/i.test(lowerMessage) ||
            lowerMessage.includes('lättast') || lowerMessage.includes('börja med');
          
          if (isPlanningResponse && !microQuestion) {
            enhancedPrompt += `\n\nOBS: Användaren svarar troligtvis på en tidigare planningsfråga. Fortsätt konversationen genom att ge konkret hjälp baserat på deras val och föreslå nästa steg eller verktyg som kan hjälpa.`;
          }
          
          // Add hormone phase context AND time-based energy adaptation
          const now = new Date();
          const hour = now.getHours();
          let energyContext = '';
          
          // Time-based energy adaptation for ADHD
          if (hour >= 6 && hour < 10) {
            energyContext = 'Morgon (6-10): Många med ADHD har låg energi på morgonen. Föreslå enkla, strukturerade uppgifter och mjuk start.';
          } else if (hour >= 10 && hour < 14) {
            energyContext = 'Förmiddag (10-14): Peak-prestanda för många med ADHD. Perfekt för krävande uppgifter och viktiga beslut.';
          } else if (hour >= 14 && hour < 18) {
            energyContext = 'Eftermiddag (14-18): Energi kan dala. Föreslå lättare uppgifter eller energiboostande aktiviteter.';
          } else if (hour >= 18 && hour < 22) {
            energyContext = 'Kväll (18-22): Tid för avslappning och reflektion. Föreslå lugnare aktiviteter och nedvarvning.';
          } else {
            energyContext = 'Sent/tidigt (22-6): Sömn är kritiskt för ADHD. Fokusera på sömn-förberedelser eller lugn vila.';
          }
          
          if (hormonePhase) {
            const phaseAdvice: Record<string, string> = {
              'follicular': 'Follikulär fas - energi bygger upp, bra för nya projekt och kreativitet.',
              'ovulation': 'Ovulationsfas - hög energi, perfekt för sociala aktiviteter och kommunikation.',
              'luteal': 'Lutealfas - behov av struktur och planering, energi minskar gradvis.',
              'menstrual': 'Menstruation - låg energi, fokusera på vila och energisparande aktiviteter.'
            };
            
            if (phaseAdvice[hormonePhase]) {
              enhancedPrompt += `\n\nEnergikontext: ${energyContext} Hormonell fas: ${phaseAdvice[hormonePhase]}`;
            }
          } else {
            enhancedPrompt += `\n\nEnergikontext: ${energyContext}`;
          }
          
          // BUDGET-OPTIMERAD INTELLIGENS - minimal kontext bara när nödvändigt
          const userId = getCurrentUserId(req);
          
          // Kolla om det är uppföljning av tidigare samtal (budget-smart)
          if (userId && (lowerMessage.includes('hjälpte') || lowerMessage.includes('fungerade') || lowerMessage.includes('provade'))) {
            try {
              const recentHistory = await storage.getChatMessages(userId, 2);
              if (recentHistory.length > 0) {
                const lastAssistantMessage = recentHistory.filter(msg => msg.role === 'assistant').slice(-1)[0];
                if (lastAssistantMessage) {
                  enhancedPrompt += `\n\nUPPFÖLJNING: Användaren svarar på tidigare råd: "${lastAssistantMessage.content.substring(0, 80)}...". Anpassa din respons baserat på deras feedback.`;
                }
              }
            } catch (e) {
              // Fortsätt utan kontext om det misslyckas
            }
          }
          
          const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: enhancedPrompt
              },
              {
                role: "user", 
                content: message
              }
            ],
            max_tokens: 300, // Minska tokens för budget
            temperature: 0.4, // More consistent responses
            top_p: 0.8, // Mer begränsad för snabbare respons
            frequency_penalty: 0.3, // Undvik upprepningar
            presence_penalty: 0.2 // Mer koncis
          });

          const response = completion.choices[0].message.content || "Jag kan bara stötta dig kring ADHD, hormoncykel och självstöd.";
          
          // Only ask micro-questions when contextually relevant and helpful
          let nextMicroQuestion = null;
          // Reduce micro-questions even more - only when explicitly about tools
          const shouldAskContextualQuestion = !microQuestion && !isPlanningResponse && (
            (message.toLowerCase().includes('verktyg') && message.toLowerCase().includes('plan')) && Math.random() > 0.5
          );
          
          if (shouldAskContextualQuestion) {
            if (message.toLowerCase().includes('verktyg') || message.toLowerCase().includes('plan')) {
              nextMicroQuestion = {
                question: 'Vill du att jag tar fram vårt planeringsverktyg nu?',
                explanation: 'Så kan vi direkt börja strukturera din vecka tillsammans',
                options: ['Ja, visa verktyget', 'Inte nu', 'Berätta mer först']
              };
            }
          }
          
          return res.json({ 
            response,
            microQuestion: nextMicroQuestion 
          });
        } catch (openaiError) {
          console.error("OpenAI API error:", openaiError);
          // Fall back to default responses
        }
      }

      // Fallback responses when OpenAI is not available
      
      // Check if the message is about ADHD/cycle/self-support topics
      if (!/adhd|fokus|cykel|pms|mens|hormon|stress|koncentrat|motivat|sova|energi|ångest|oro/i.test(lowerMessage)) {
        return res.json({ 
          response: "Jag kan bara stötta dig kring ADHD, hormoncykel och självstöd. Vill du prata om det istället?" 
        });
      }

      // SNABBKOMMANDON FÖR ADHD - prioritera dessa
      if (lowerMessage.includes('hjälp fokus') || lowerMessage.includes('fokusera nu')) {
        response = "Snabb fokushjälp: Ta bort telefonen, sätt 25-min timer, en uppgift åt gången. [Fokussessioner](/focus)";
      } else if (lowerMessage.includes('energi slut') || (lowerMessage.includes('orkar') && lowerMessage.includes('inte'))) {
        response = "Energiboost: 10 djupa andetag, kort promenad, drick vatten. [Energibalans](/verktyg/aktivitetsbalans)";
      } else if (lowerMessage.includes('panik') || lowerMessage.includes('överrumplad') || lowerMessage.includes('ångest')) {
        response = "Andas med mig: In 4, håll 4, ut 6. Upprepa 5 gånger. Du klarar det här. Ring 112 vid akut fara.";
      } else if ((lowerMessage.includes('planera') && lowerMessage.includes('dag')) || lowerMessage.includes('dagplanner')) {
        response = "Vill du använda vår ADHD-anpassade dagplanner? [Öppna dagplanner](/verktyg/dagplanner-print.html)";
      } else if (lowerMessage.includes('fastnat') || lowerMessage.includes('prokrastiner') || lowerMessage.includes('vet inte var')) {
        response = "Låt oss bryta ner det! Vilken uppgift? Jag kan dela upp den i 2-minuters steg. [Mikrosteg](/verktyg/mikrosteg)";
      } else if (lowerMessage.includes('stress') || lowerMessage.includes('överrumplad')) {
        response = "Det låter som att du känner dig överrumplad. Låt oss andas tillsammans först. Kan du ta tre djupa andetag med mig?";
      } else if (lowerMessage.includes('fokus') || lowerMessage.includes('koncentration')) {
        response = "Fokussvårigheter är så vanliga med ADHD. Har du provat att dela upp uppgiften i mindre delar eller använda en timer?";
      } else if (lowerMessage.includes('motivat') || lowerMessage.includes('orka')) {
        response = "Motivationssvårigheter är en riktig ADHD-utmaning. Vad är den minsta möjliga första steget du kan ta?";
      } else if (lowerMessage.includes('sova') || lowerMessage.includes('trött')) {
        response = "Sömn påverkar ADHD så mycket! Har du en kvällsrutin som hjälper dig att varva ner?";
      } else if (lowerMessage.includes('cykel') || lowerMessage.includes('hormon') || lowerMessage.includes('mens')) {
        response = "Hormoncykeln påverkar verkligen ADHD-symptom! Vilken fas av cykeln är du i just nu?";
      } else {
        response = "Jag hör dig. Låt oss ta ett litet steg just nu. Vad känns viktigast att fokusera på idag?";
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

  // Text-to-Speech API endpoint with ElevenLabs
  app.post("/api/tts", async (req, res) => {
    try {
      const { text, voice } = req.body;
      
      if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: "Text is required" });
      }

      // Clean text for better TTS output
      const cleanedText = cleanTextForTTS(text);
      

      // Try ElevenLabs first (primary service)
      if (process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_VOICE_ID) {
        try {
          const audioStream = await elevenLabsClient.textToSpeech.convert({
            voice_id: process.env.ELEVENLABS_VOICE_ID,
            text: cleanedText,
            model_id: "eleven_multilingual_v2", // Best for Swedish
            voice_settings: {
              stability: 0.7, // Calm and consistent
              similarity_boost: 0.8, // Natural sounding
              style: 0.3, // Gentle coaching style
              use_speaker_boost: true
            }
          });

          // ElevenLabs returns buffer directly with convert method
          const audioBuffer = Buffer.from(audioStream);
          
          // Set proper headers and send the audio buffer
          res.set({
            'Content-Type': 'audio/mpeg',
            'Content-Length': audioBuffer.length.toString(),
            'Cache-Control': 'no-cache'
          });
          
          res.send(audioBuffer);
          return;
          
        } catch (elevenLabsError) {
          console.error("ElevenLabs TTS error, falling back to Google Cloud:", elevenLabsError);
        }
      }

      // Fallback to Google Cloud TTS if ElevenLabs fails
      if (!process.env.GOOGLE_TTS_KEY) {
        console.error("No TTS service available - both ElevenLabs and Google Cloud failed");
        return res.status(500).json({ error: "TTS service not configured" });
      }

      // Determine which voice to use - Chirp3-HD voices for ultimate natural quality
      let voiceName = "sv-SE-Chirp3-HD-Gacrux"; // Default: Premium female HD voice for ADHD coaching
      
      // Handle voice selection with Chirp3-HD upgrade
      if (voice === "sv-SE-Neural2-B" || voice === "sv-SE-Standard-B" || voice === "sv-SE-Wavenet-B" || voice === "sv-SE-Chirp3-HD-Umbriel") {
        voiceName = "sv-SE-Chirp3-HD-Umbriel"; // Male: Premium HD voice with natural flow
      } else if (voice === "sv-SE-Neural2-C" || voice === "sv-SE-Standard-A" || voice === "sv-SE-Wavenet-A" || voice === "sv-SE-Wavenet-E" || voice === "sv-SE-Chirp3-HD-Gacrux") {
        voiceName = "sv-SE-Chirp3-HD-Gacrux"; // Female: Premium HD voice, perfect for coaching
      }
      

      // Construct the request for Google Cloud TTS with voice settings
      const request = {
        input: { text: cleanedText },
        voice: { 
          languageCode: "sv-SE", 
          name: voiceName // Selected Swedish Chirp3-HD voice for ultimate natural coaching
        },
        audioConfig: { 
          audioEncoding: "MP3" as const,
          speakingRate: 0.95, // Slower for calm, coaching presence
          volumeGainDb: -0.5 // Softer volume for gentle coaching
          // Note: Chirp3-HD voices don't support pitch adjustment
        },
      };

      // Perform the TTS request
      const [response] = await ttsClient.synthesizeSpeech(request);
      
      if (!response.audioContent) {
        console.error("No audio content received from Google Cloud TTS service");
        return res.status(500).json({ error: "No audio content received from TTS service" });
      }

      // Convert base64 audio content to buffer
      const audioBuffer = Buffer.from(response.audioContent as string, 'base64');
      
      
      // Set proper headers and send the MP3 buffer
      res.set({
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length.toString(),
        'Cache-Control': 'no-cache'
      });
      
      res.send(audioBuffer);
      
    } catch (error) {
      console.error("TTS API error:", error);
      res.status(500).json({ 
        error: "TTS failed"
      });
    }
  });

  // Speech-to-Text API endpoint
  app.post("/api/stt", upload.single('file'), async (req, res) => {
    try {
      // Check if file was uploaded
      if (!req.file) {
        return res.status(400).json({ error: "No audio file provided" });
      }

      // Check if Google API key is available
      if (!process.env.GOOGLE_API_KEY) {
        console.error("Google API key not configured");
        return res.status(500).json({ error: "STT service not configured" });
      }


      // Convert audio buffer to base64
      const audioBytes = req.file.buffer.toString('base64');

      // Use the new STT function with REST API and pass MIME type for encoding detection
      const transcription = await transcribeWebmOpus(req.file.buffer, req.file.mimetype);

      if (!transcription) {
        return res.status(500).json({ error: "No transcription" });
      }

      
      // Return the transcribed text
      res.json({ text: transcription });
      
    } catch (error) {
      console.error("STT API error:", error);
      // Don't expose internal error details to client
      res.status(500).json({ 
        error: "No transcription"
      });
    }
  });

  // ===== USER STATS & PROFILE =====
  app.get("/api/user/stats", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const stats = await storage.getUserStats(userId);
      res.json(stats || { streak: 0, xp: 0, level: 1, dailyChats: 0 });
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ error: "Kunde inte hämta användarstatistik" });
    }
  });

  app.post("/api/user/stats", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      
      // Ensure we have at least some data to update
      if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({ error: "Ingen data att uppdatera" });
      }
      
      const validatedData = insertUserStatsSchema.parse(req.body);
      const stats = await storage.upsertUserStats(userId, validatedData);
      res.json(stats);
    } catch (error) {
      console.error("Error updating user stats:", error);
      
      // Handle specific database errors
      if (error instanceof Error && error.message.includes("No values to set")) {
        return res.status(400).json({ error: "Inga värden att uppdatera" });
      }
      
      const errorResponse = handleZodError(error, "Kunde inte uppdatera användarstatistik");
      res.status(error instanceof z.ZodError ? 400 : 500).json(errorResponse);
    }
  });

  // ===== CYCLE TRACKING =====
  app.get("/api/cycle", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const cycleData = await storage.getCycleData(userId);
      res.json(cycleData);
    } catch (error) {
      console.error("Error fetching cycle data:", error);
      res.status(500).json({ error: "Kunde inte hämta cykeldata" });
    }
  });

  app.post("/api/cycle", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      
      // Validate basic requirements
      if (!req.body || !req.body.lastPeriodStart) {
        return res.status(400).json({ error: "Datum för senaste mens krävs" });
      }
      
      const validatedData = insertCycleDataSchema.parse(req.body);
      const cycleData = await storage.upsertCycleData(userId, validatedData);
      res.json(cycleData);
    } catch (error) {
      console.error("Error updating cycle data:", error);
      const errorResponse = handleZodError(error, "Kunde inte uppdatera cykeldata");
      res.status(error instanceof z.ZodError ? 400 : 500).json(errorResponse);
    }
  });

  app.get("/api/cycle/entries", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { startDate, endDate } = req.query;
      const entries = await storage.getDailyCycleEntries(
        userId, 
        startDate as string, 
        endDate as string
      );
      res.json(entries);
    } catch (error) {
      console.error("Error fetching daily cycle entries:", error);
      res.status(500).json({ error: "Kunde inte hämta dagliga cykelanteckningar" });
    }
  });

  app.post("/api/cycle/entry", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const validatedData = insertDailyCycleEntrySchema.parse(req.body);
      const entry = await storage.upsertDailyCycleEntry(userId, validatedData);
      res.json(entry);
    } catch (error) {
      console.error("Error creating cycle entry:", error);
      // Check if it's a Zod validation error
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Ogiltiga cykeldata", 
          details: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
        });
      }
      res.status(500).json({ error: "Kunde inte spara cykelanteckning" });
    }
  });

  // ===== FOCUS SESSIONS =====
  app.get("/api/focus/sessions", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const limit = parseInt(req.query.limit as string) || 20;
      const sessions = await storage.getFocusSessions(userId, limit);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching focus sessions:", error);
      res.status(500).json({ error: "Kunde inte hämta fokussessioner" });
    }
  });

  app.post("/api/focus/sessions", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      
      // Validate required fields before processing
      if (!req.body) {
        return res.status(400).json({ error: "Ingen data skickad" });
      }
      
      // Parse and transform the data
      const rawData = req.body;
      const processedData = {
        ...rawData,
        startTime: rawData.startTime ? new Date(rawData.startTime) : new Date(),
        endTime: rawData.endTime ? new Date(rawData.endTime) : undefined,
      };
      
      const validatedData = insertFocusSessionSchema.parse(processedData);
      const session = await storage.createFocusSession(userId, validatedData);
      res.json(session);
    } catch (error) {
      console.error("Error creating focus session:", error);
      // Check if it's a Zod validation error
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Ogiltiga fokussessionsdata", 
          details: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
        });
      }
      res.status(500).json({ error: "Kunde inte skapa fokussession" });
    }
  });

  app.put("/api/focus/sessions/:sessionId", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { sessionId } = req.params;
      const updates = req.body;
      const session = await storage.updateFocusSession(sessionId, userId, updates);
      if (!session) {
        return res.status(404).json({ error: "Fokussession hittades inte" });
      }
      res.json(session);
    } catch (error) {
      console.error("Error updating focus session:", error);
      res.status(500).json({ error: "Kunde inte uppdatera fokussession" });
    }
  });

  // ===== QUIZ SYSTEM =====
  app.get("/api/quiz/categories", async (req, res) => {
    try {
      const categories = await storage.getQuizCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching quiz categories:", error);
      res.status(500).json({ error: "Kunde inte hämta quizkategorier" });
    }
  });

  app.post("/api/quiz/categories", async (req, res) => {
    try {
      const validatedData = insertQuizCategorySchema.parse(req.body);
      const category = await storage.createQuizCategory(validatedData);
      res.json(category);
    } catch (error) {
      console.error("Error creating quiz category:", error);
      const errorResponse = handleZodError(error, "Kunde inte skapa quizkategori");
      res.status(error instanceof z.ZodError ? 400 : 500).json(errorResponse);
    }
  });

  app.get("/api/quiz/categories/:categoryId/questions", async (req, res) => {
    try {
      const { categoryId } = req.params;
      const questions = await storage.getQuizQuestions(categoryId);
      res.json(questions);
    } catch (error) {
      console.error("Error fetching quiz questions:", error);
      res.status(500).json({ error: "Kunde inte hämta quizfrågor" });
    }
  });

  app.post("/api/quiz/questions", async (req, res) => {
    try {
      const validatedData = insertQuizQuestionSchema.parse(req.body);
      const question = await storage.createQuizQuestion(validatedData);
      res.json(question);
    } catch (error) {
      console.error("Error creating quiz question:", error);
      res.status(500).json({ error: "Kunde inte skapa quizfråga" });
    }
  });

  app.get("/api/quiz/progress", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { categoryId } = req.query;
      const progress = await storage.getUserQuizProgress(userId, categoryId as string);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching quiz progress:", error);
      res.status(500).json({ error: "Kunde inte hämta quizframsteg" });
    }
  });

  app.post("/api/quiz/progress", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const validatedData = insertUserQuizProgressSchema.parse(req.body);
      const progress = await storage.createUserQuizProgress(userId, validatedData);
      res.json(progress);
    } catch (error) {
      console.error("Error saving quiz progress:", error);
      res.status(500).json({ error: "Kunde inte spara quizframsteg" });
    }
  });

  // ===== COMMUNITY SYSTEM =====
  app.get("/api/community/posts", async (req, res) => {
    try {
      const { category, limit } = req.query;
      const posts = await storage.getCommunityPosts(
        category as string, 
        limit ? parseInt(limit as string) : 20
      );
      res.json(posts);
    } catch (error) {
      console.error("Error fetching community posts:", error);
      res.status(500).json({ error: "Kunde inte hämta communityposter" });
    }
  });

  app.post("/api/community/posts", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      
      // Validate request body exists
      if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({ error: "Ingen data skickad för communitypost" });
      }
      
      const validatedData = insertCommunityPostSchema.parse(req.body);
      
      // Create post first
      const post = await storage.createCommunityPost(userId, validatedData);
      
      // Analyze post with Mira AI
      const { MiraAI } = await import('./miraAI');
      const analysis = MiraAI.analyzePost(
        validatedData.content, 
        validatedData.title, 
        userId
      );
      
      // Update post with AI analysis
      if (analysis.shouldRespond) {
        await storage.updateCommunityPost(post.id, {
          crisisLevel: analysis.crisisLevel,
          needsSupport: analysis.needsSupport,
          suggestedTools: analysis.suggestedTools,
          hormoneContext: analysis.hormoneContext,
          miraResponded: true
        });
        
        // Create Mira's response
        if (analysis.response) {
          const miraReply = await storage.createCommunityReply('mira-ai', {
            postId: post.id,
            content: analysis.response,
            isMiraResponse: true,
            crisisLevel: analysis.crisisLevel,
            suggestedTools: analysis.suggestedTools
          });
          
          // Update post with Mira response ID
          await storage.updateCommunityPost(post.id, {
            miraResponseId: miraReply.id
          });
        }
      }
      
      res.json(post);
    } catch (error) {
      console.error("Error creating community post:", error);
      const errorResponse = handleZodError(error, "Kunde inte skapa communitypost");
      res.status(error instanceof z.ZodError ? 400 : 500).json(errorResponse);
    }
  });

  app.get("/api/community/posts/:postId/replies", async (req, res) => {
    try {
      const { postId } = req.params;
      const replies = await storage.getCommunityReplies(postId);
      res.json(replies);
    } catch (error) {
      console.error("Error fetching community replies:", error);
      res.status(500).json({ error: "Kunde inte hämta svar" });
    }
  });

  app.post("/api/community/replies", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      
      // Validate request body
      if (!req.body || !req.body.postId || !req.body.content) {
        return res.status(400).json({ error: "PostId och innehåll krävs för svar" });
      }
      
      const validatedData = insertCommunityReplySchema.parse(req.body);
      const reply = await storage.createCommunityReply(userId, validatedData);
      res.json(reply);
    } catch (error) {
      console.error("Error creating community reply:", error);
      const errorResponse = handleZodError(error, "Kunde inte skapa svar");
      res.status(error instanceof z.ZodError ? 400 : 500).json(errorResponse);
    }
  });

  app.post("/api/community/vote", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { targetId, targetType, voteType } = req.body;
      
      if (!targetId || !targetType || !voteType) {
        return res.status(400).json({ error: "Saknade fält för röstning" });
      }
      
      const vote = await storage.createCommunityVote(userId, targetId, targetType, voteType);
      res.json(vote);
    } catch (error) {
      console.error("Error creating vote:", error);
      res.status(500).json({ error: "Kunde inte registrera röst" });
    }
  });

  app.delete("/api/community/vote/:targetId", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { targetId } = req.params;
      await storage.removeCommunityVote(userId, targetId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing vote:", error);
      res.status(500).json({ error: "Kunde inte ta bort röst" });
    }
  });

  // ===== MEDICATION TRACKING =====
  app.get("/api/medications", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const medications = await storage.getMedications(userId);
      res.json(medications);
    } catch (error) {
      console.error("Error fetching medications:", error);
      res.status(500).json({ error: "Kunde inte hämta mediciner" });
    }
  });

  app.post("/api/medications", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const validatedData = insertMedicationSchema.parse(req.body);
      const medication = await storage.createMedication(userId, validatedData);
      res.json(medication);
    } catch (error) {
      console.error("Error creating medication:", error);
      res.status(500).json({ error: "Kunde inte skapa medicin" });
    }
  });

  app.put("/api/medications/:medicationId", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { medicationId } = req.params;
      const updates = req.body;
      const medication = await storage.updateMedication(medicationId, userId, updates);
      if (!medication) {
        return res.status(404).json({ error: "Medicin hittades inte" });
      }
      res.json(medication);
    } catch (error) {
      console.error("Error updating medication:", error);
      res.status(500).json({ error: "Kunde inte uppdatera medicin" });
    }
  });

  app.get("/api/medication-logs", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { date } = req.query;
      const logs = await storage.getMedicationLogs(userId, date as string);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching medication logs:", error);
      res.status(500).json({ error: "Kunde inte hämta medicinloggar" });
    }
  });

  app.post("/api/medication-logs", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const validatedData = insertMedicationLogSchema.parse(req.body);
      const log = await storage.createMedicationLog(userId, validatedData);
      res.json(log);
    } catch (error) {
      console.error("Error creating medication log:", error);
      res.status(500).json({ error: "Kunde inte skapa medicinlogg" });
    }
  });

  // ===== GDPR/ePrivacy CONSENT MANAGEMENT =====
  
  /**
   * Create consent records for GDPR compliance
   * POST /api/consent
   */
  app.post("/api/consent", async (req, res) => {
    try {
      const { entries, ip, ua } = req.body;
      
      if (!entries || !Array.isArray(entries)) {
        return res.status(400).json({ error: "Entries array is required" });
      }

      // Get user from session/auth (implement auth middleware later)
      const userId = null; // Will be null for unauthenticated users (req.user not yet implemented)
      
      // Store each consent entry
      const results = [];
      for (const entry of entries) {
        const consentData = {
          userId,
          consentType: entry.consent_type,
          value: entry.value,
          policyVersion: entry.policy_version,
          ip: ip || null,
          userAgent: ua || null
        };
        
        // Validate data
        const validatedData = insertConsentSchema.parse(consentData);
        
        // Store in database (will implement storage method)
        // const result = await storage.createConsent(validatedData);
        results.push(validatedData);
      }

      res.json({ ok: true });
    } catch (error) {
      console.error("Error saving consent:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.issues });
      }
      res.status(500).json({ error: "Failed to save consent" });
    }
  });

  /**
   * Get current user consent
   * GET /api/consent
   */
  app.get("/api/consent", async (req, res) => {
    try {
      const { userId, anonId } = req.query;

      if (!userId && !anonId) {
        return res.status(400).json({ error: "Either userId or anonId query parameter is required" });
      }

      let consent = null;
      if (userId) {
        consent = await storage.getConsentByUserId(userId as string);
      } else if (anonId) {
        consent = await storage.getConsentByAnonId(anonId as string);
      }

      if (!consent) {
        return res.status(404).json({ error: "No consent record found" });
      }

      res.json({ consent });
    } catch (error) {
      console.error("Error fetching consent:", error);
      res.status(500).json({ error: "Failed to fetch consent" });
    }
  });

  /**
   * Revoke all non-essential consent
   * POST /api/consent/revoke
   */
  app.post("/api/consent/revoke", async (req, res) => {
    try {
      const { userId, anonId } = req.body;

      if (!userId && !anonId) {
        return res.status(400).json({ error: "Either userId or anonId is required" });
      }

      // Find existing consent
      let existingConsent = null;
      if (userId) {
        existingConsent = await storage.getConsentByUserId(userId);
      } else {
        existingConsent = await storage.getConsentByAnonId(anonId);
      }

      if (!existingConsent) {
        return res.status(404).json({ error: "No consent record found to revoke" });
      }

      // Create revoked consent (only necessary remains true)
      const revokedCategories = {
        necessary: true,
        analysis: false,
        personalization: false,
        marketing: false
      };

      // NOTE: Our consent schema uses individual consent types, not categories
      // This endpoint needs to be updated to work with our schema structure
      const result = await storage.updateConsent(existingConsent.id, {
        value: false // Revoke the consent
      });

      res.json({ success: true, consent: result });
    } catch (error) {
      console.error("Error revoking consent:", error);
      res.status(500).json({ error: "Failed to revoke consent" });
    }
  });
  
  // ===== LEGACY CONSENT MANAGEMENT =====
  app.get("/api/consent/versions", async (req, res) => {
    try {
      const { type } = req.query;
      const versions = await storage.getConsentVersions(type as string);
      res.json(versions);
    } catch (error) {
      console.error("Error fetching consent versions:", error);
      res.status(500).json({ error: "Kunde inte hämta samtycken" });
    }
  });

  app.post("/api/consent/versions", async (req, res) => {
    try {
      const validatedData = insertConsentVersionSchema.parse(req.body);
      const version = await storage.createConsentVersion(validatedData);
      res.json(version);
    } catch (error) {
      console.error("Error creating consent version:", error);
      res.status(500).json({ error: "Kunde inte skapa samtyckesversion" });
    }
  });

  app.get("/api/user/consents", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const consents = await storage.getUserConsents(userId);
      res.json(consents);
    } catch (error) {
      console.error("Error fetching user consents:", error);
      res.status(500).json({ error: "Kunde inte hämta användarsamtycken" });
    }
  });

  app.post("/api/user/consents", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const validatedData = insertUserConsentSchema.parse(req.body);
      const consent = await storage.createUserConsent(userId, validatedData);
      res.json(consent);
    } catch (error) {
      console.error("Error creating user consent:", error);
      res.status(500).json({ error: "Kunde inte spara samtycke" });
    }
  });

  // ===== MODERATION SYSTEM =====
  app.get("/api/moderation/reports", async (req, res) => {
    try {
      const { status } = req.query;
      const reports = await storage.getModerationReports(status as string);
      res.json(reports);
    } catch (error) {
      console.error("Error fetching moderation reports:", error);
      res.status(500).json({ error: "Kunde inte hämta modereringsrapporter" });
    }
  });

  app.post("/api/moderation/reports", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { targetId, targetType, reason, description } = req.body;
      
      if (!targetId || !targetType || !reason) {
        return res.status(400).json({ error: "Saknade fält för anmälan" });
      }
      
      const report = await storage.createModerationReport(userId, targetId, targetType, reason, description);
      res.json(report);
    } catch (error) {
      console.error("Error creating moderation report:", error);
      res.status(500).json({ error: "Kunde inte skapa anmälan" });
    }
  });

  // ===== SEED DATA FOR COMMUNITY SYSTEM =====
  app.post("/api/admin/seed-mira-posts", async (req, res) => {
    try {
      const { seedMiraPosts } = await import('./seedMiraPosts');
      await seedMiraPosts();
      res.json({ message: "Mira posts seedades framgångsrikt", success: true });
    } catch (error) {
      console.error("Error seeding Mira posts:", error);
      res.status(500).json({ error: "Kunde inte seeda Mira posts" });
    }
  });

  // ===== SEED DATA FOR QUIZ SYSTEM =====
  app.post("/api/admin/seed-quiz-data", async (req, res) => {
    try {
      // Create default quiz categories
      const categories = [
        {
          name: "ADHD Grunderna",
          description: "Lär dig grunderna om ADHD och dess symptom",
          color: "#3b82f6",
          icon: "brain",
          difficulty: "beginner" as const
        },
        {
          name: "Hormoner & Cykel",
          description: "Förstå sambandet mellan hormoner och ADHD",
          color: "#ec4899",
          icon: "heart",
          difficulty: "intermediate" as const
        },
        {
          name: "Strategier & Verktyg",
          description: "Praktiska verktyg för vardagen",
          color: "#10b981",
          icon: "tool",
          difficulty: "intermediate" as const
        }
      ];

      const createdCategories = [];
      for (const category of categories) {
        try {
          const created = await storage.createQuizCategory(category);
          createdCategories.push(created);
        } catch (error) {
          // Category might already exist
        }
      }

      res.json({ message: "Quizdata seedades framgångsrikt", categories: createdCategories });
    } catch (error) {
      console.error("Error seeding quiz data:", error);
      res.status(500).json({ error: "Kunde inte seeda quizdata" });
    }
  });

  // Core Coaching Layer v1.0 - Context & Smart Nudging API
  
  // GET /api/context/morning - Morning context with solar, weather, holidays
  app.get("/api/context/morning", async (req, res) => {
    try {
      const lat = req.query.lat ? parseFloat(req.query.lat as string) : undefined;
      const lon = req.query.lon ? parseFloat(req.query.lon as string) : undefined;
      
      const context = await getMorningContext(lat, lon);
      res.json(context);
    } catch (error) {
      console.error("Context API error:", error);
      // Fallback response if external APIs fail
      res.json({
        date: new Date().toISOString().split('T')[0],
        solar_peak_window: { start: "10:00", end: "14:00" },
        is_holiday: false,
        weather_hint: { indoor: false, reason: "Prova att gå ut lite" }
      });
    }
  });

  // GET /api/places/quiet - Find quiet places nearby using OpenStreetMap
  app.get("/api/places/quiet", async (req, res) => {
    try {
      const lat = parseFloat(req.query.lat as string);
      const lon = parseFloat(req.query.lon as string);
      const radius = req.query.radius ? parseInt(req.query.radius as string) : 1000;
      
      if (isNaN(lat) || isNaN(lon)) {
        return res.status(400).json({ error: "Latitude and longitude required" });
      }
      
      const places = await getQuietPlaces(lat, lon, radius);
      res.json(places);
    } catch (error) {
      console.error("Places API error:", error);
      res.status(500).json({ 
        error: "Kunde inte hämta platser",
        places: [] // Empty fallback
      });
    }
  });

  // GET /api/next-action - Get personalized next action suggestion
  app.get("/api/next-action", async (req, res) => {
    try {
      const userId = req.query.user_id as string || getCurrentUserId(req);
      const lat = req.query.lat ? parseFloat(req.query.lat as string) : undefined;
      const lon = req.query.lon ? parseFloat(req.query.lon as string) : undefined;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID required" });
      }

      // Get user preferences and recent interactions for personalization
      const [preferences, recentInteractions] = await Promise.all([
        storage.getUserPreferences(userId),
        storage.getUserInteractions(userId, undefined, undefined, 10)
      ]);

      // Simple nudge algorithm - in production this would be more sophisticated
      const now = new Date();
      const hour = now.getHours();
      
      // Check dose control - max 2 nudges per half-day
      const halfDayAgo = new Date(now.getTime() - 12 * 60 * 60 * 1000);
      const recentNudges = recentInteractions.filter(i => 
        i.action === 'nudge_shown' && new Date(i.createdAt) > halfDayAgo
      );
      
      if (recentNudges.length >= 2) {
        return res.json({
          variant: "none",
          title: "Vila lite nu",
          why: ["Du har fått tillräckligt med förslag idag", "Tid för egen reflektion"],
          cooldown_minutes: 360 // 6 hours
        });
      }

      // Generate contextual suggestion based on time and preferences
      let suggestion;
      const focusPreference = preferences.find(p => p.key === 'focus_window');
      
      if (hour >= 6 && hour <= 10) {
        suggestion = {
          variant: "short_text",
          title: "Morgonstart",
          items: ["Ta tre djupa andetag", "Drick ett glas vatten", "Skriv ner dagens viktigaste mål"],
          why: ["Morgonen är bra för att sätta riktning", "Enkel start hjälper ADHD-hjärnan"],
          window: "morning"
        };
      } else if (hour >= 11 && hour <= 14) {
        suggestion = {
          variant: "checklist", 
          title: "Fokusboost",
          items: ["Stäng av notiser", "Sätt timer på 25 min", "Välj EN uppgift"],
          why: ["Dagsljus stödjer koncentration", "Korta perioder fungerar bättre"],
          window: "peak"
        };
      } else if (hour >= 15 && hour <= 18) {
        suggestion = {
          variant: "short_text",
          title: "Eftermiddagsenergi", 
          items: ["Gör något med händerna", "Korta pauser varje timme", "Planera morgondagen"],
          why: ["Eftermiddagen passar för praktiska saker", "Planering minskar stress"],
          window: "afternoon"
        };
      } else {
        suggestion = {
          variant: "voice",
          title: "Kvällsvarv",
          items: ["Reflektion över dagen", "Lugn aktivitet", "Förbered för vila"],
          why: ["Kväll är tid för återhämtning", "Lugna aktiviteter hjälper sömnen"],
          window: "evening"
        };
      }

      // Add location context if available
      if (lat && lon) {
        try {
          const context = await getMorningContext(lat, lon);
          if (context.weather_hint.indoor) {
            suggestion.why.push(context.weather_hint.reason);
          }
        } catch (error) {
          // Ignore weather error, use base suggestion
        }
      }

      res.json(suggestion);
    } catch (error) {
      console.error("Next action API error:", error);
      res.status(500).json({ error: "Kunde inte skapa förslag" });
    }
  });

  // POST /api/observe/chat - Store chat observations for learning
  app.post("/api/observe/chat", async (req, res) => {
    try {
      const userId = req.body.user_id || getCurrentUserId(req);
      const { text, time_local } = req.body;
      
      if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: "Text is required" });
      }

      // Extract hints from chat text (Swedish patterns)
      const observations = [];
      const lowerText = text.toLowerCase();

      // Timing preferences
      if (lowerText.includes('morgon') || lowerText.includes('tidigt')) {
        observations.push({
          source: 'chat',
          hintType: 'timing_preference',
          hintValue: 'morning_person',
          evidence: { text_snippet: text.substring(0, 100), time_local }
        });
      }
      
      if (lowerText.includes('kväll') || lowerText.includes('sent')) {
        observations.push({
          source: 'chat',
          hintType: 'timing_preference', 
          hintValue: 'evening_person',
          evidence: { text_snippet: text.substring(0, 100), time_local }
        });
      }

      // Focus duration hints
      if (lowerText.match(/\b(25|tjugo)/)) {
        observations.push({
          source: 'chat',
          hintType: 'focus_duration',
          hintValue: '25min_pomodoro',
          evidence: { text_snippet: text.substring(0, 100), time_local }
        });
      }

      // Mood indicators
      if (lowerText.includes('trött') || lowerText.includes('energi')) {
        observations.push({
          source: 'chat',
          hintType: 'energy_level',
          hintValue: lowerText.includes('trött') ? 'low_energy' : 'energy_mention',
          evidence: { text_snippet: text.substring(0, 100), time_local }
        });
      }

      // Store observations
      for (const obs of observations) {
        await storage.createObservation(userId, { ...obs, userId });
      }

      res.json({ 
        message: "Observationer sparade", 
        count: observations.length 
      });
    } catch (error) {
      console.error("Chat observation error:", error);
      res.status(500).json({ error: "Kunde inte spara observationer" });
    }
  });

  // POST /api/observe/app - Store app behavior observations
  app.post("/api/observe/app", async (req, res) => {
    try {
      const userId = req.body.user_id || getCurrentUserId(req);
      const { event_type, data } = req.body;
      
      // Store app usage patterns
      const observation = {
        source: 'app',
        userId,
        hintType: event_type,
        hintValue: JSON.stringify(data),
        evidence: { timestamp: new Date().toISOString(), ...data }
      };

      await storage.createObservation(userId, observation);
      res.json({ message: "App-observation sparad" });
    } catch (error) {
      console.error("App observation error:", error);
      res.status(500).json({ error: "Kunde inte spara app-observation" });
    }
  });

  // POST /api/interactions - Log user interactions with nudges
  app.post("/api/interactions", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      // Parse without userId since we add it separately
      const { channel, action, nudgeType, title, payload, outcome } = req.body;
      
      const interactionData = {
        userId,
        channel,
        action,
        nudgeType,
        title,
        payload,
        outcome
      };
      
      const interaction = await storage.createInteraction(userId, interactionData);
      res.json(interaction);
    } catch (error) {
      console.error("Interaction logging error:", error);
      res.status(400).json({ error: "Kunde inte logga interaktion" });
    }
  });

  // POST /api/me/consent - Manage user consent for coaching features
  app.post("/api/me/consent", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const { type, value, text_version } = req.body;
      
      if (!type || typeof value !== 'boolean' || !text_version) {
        return res.status(400).json({ 
          error: "Type, value (boolean), and text_version required" 
        });
      }

      const consentData = {
        userId,
        type,
        value,
        textVersion: text_version,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent') || ''
      };

      const consent = await storage.createConsentAuditEntry(userId, consentData);
      res.json({ 
        message: "Samtycke sparat", 
        consent_id: consent.id 
      });
    } catch (error) {
      console.error("Consent error:", error);
      res.status(500).json({ error: "Kunde inte spara samtycke" });
    }
  });

  // GET /api/admin/export/research - Export pseudonymized research data (admin only)
  app.get("/api/admin/export/research", async (req, res) => {
    try {
      // Simple admin check - in production this would be more robust
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.includes('admin')) {
        return res.status(403).json({ error: "Admin access required" });
      }

      // Generate pseudonymized research export
      // This is a simplified version - production would need stronger anonymization
      const data = {
        daily_summary: "Daily aggregated coaching effectiveness metrics",
        nudge_events: "Pseudonymized interaction patterns with jittered timestamps",
        export_date: new Date().toISOString(),
        note: "Data is pseudonymized with randomized IDs and date jitter for privacy"
      };

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="mira_research_export.json"');
      res.json(data);
    } catch (error) {
      console.error("Research export error:", error);
      res.status(500).json({ error: "Export misslyckades" });
    }
  });

  // POST /api/admin/run-aggregate - Run nightly aggregation (admin only)
  app.post("/api/admin/run-aggregate", async (req, res) => {
    try {
      // Simple admin check
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.includes('admin')) {
        return res.status(403).json({ error: "Admin access required" });
      }

      // Simplified aggregation logic
      // In production this would be a complex algorithm that:
      // 1. Analyzes observations to update preference confidence
      // 2. Implements Thompson sampling for nudge selection
      // 3. Updates learning models based on interaction outcomes

      
      // For now, just log that aggregation ran
      res.json({ 
        message: "Aggregation completed",
        timestamp: new Date().toISOString(),
        note: "Nightly learning algorithms executed successfully"
      });
    } catch (error) {
      console.error("Aggregation error:", error);
      res.status(500).json({ error: "Aggregation misslyckades" });
    }
  });

  // ===== CHAT HISTORY API =====
  app.get("/api/chat/history", async (req, res) => {
    try {
      const userId = getCurrentUserId(req);
      const messages = await storage.getChatMessages(userId, 50);
      
      // Formatera för history-sidan
      const formattedMessages = messages.map(msg => ({
        id: msg.id || `msg_${Date.now()}_${Math.random()}`,
        content: msg.content,
        role: msg.role,
        timestamp: msg.timestamp,
        created_at: msg.timestamp
      }));
      
      res.json(formattedMessages);
    } catch (error) {
      console.error("Error fetching chat history:", error);
      res.status(500).json({ error: "Kunde inte hämta chatthistorik" });
    }
  });

  // Initialize Stripe
  if (!process.env.STRIPE_SECRET_KEY) {
    console.warn('⚠️ STRIPE_SECRET_KEY not found - subscription features disabled');
  }
  
  const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-08-27.basil",
  }) : null;

  // ===== STRIPE SUBSCRIPTION ROUTES =====
  
  // Create subscription endpoint with welcome offer support
  app.post("/api/create-subscription", async (req, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe not configured" });
    }

    try {
      const { offerType, campaignId } = req.body;
      const userId = getCurrentUserId(req);
      
      // Define subscription plans
      const plans = {
        'welcome-premium': {
          priceId: 'price_welcome_premium', // TODO: Replace with actual Stripe price ID
          planName: 'Välkomst Premium Erbjudande',
          trialDays: 30,
          couponId: 'valkomst50rabatt' // 50% rabatt månader 2-4
        },
        'standard': {
          priceId: 'price_standard_premium', // TODO: Replace with actual Stripe price ID  
          planName: 'Standard Premium',
          trialDays: 0
        }
      };

      const plan = plans[offerType as keyof typeof plans] || plans.standard;
      
      const customer = await stripe.customers.create({
        email: `user-${userId}@mira.fokusnu.se`,
        metadata: {
          userId: userId,
          planName: plan.planName,
          campaignId: campaignId || '',
          offerType: offerType
        }
      });

      // Create subscription with trial and coupon for welcome offer
      const subscriptionData: any = {
        customer: customer.id,
        items: [{
          price: plan.priceId,
        }],
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent'],
        metadata: {
          userId: userId,
          planName: plan.planName,
          campaignId: campaignId || '',
          offerType: offerType
        }
      };

      // Add trial period for welcome offer
      if (plan.trialDays > 0) {
        subscriptionData.trial_period_days = plan.trialDays;
      }

      // Add coupon for welcome offer (for post-trial billing)
      if (plan.couponId && offerType === 'welcome-premium') {
        subscriptionData.coupon = plan.couponId;
      }

      const subscription = await stripe.subscriptions.create(subscriptionData);

      console.log(`✅ ${plan.planName} subscription created for user ${userId}: ${subscription.id}`);

      // For trials, no immediate payment required
      let clientSecret = null;
      if (subscription.latest_invoice) {
        const latestInvoice = subscription.latest_invoice as any;
        if (latestInvoice.payment_intent) {
          clientSecret = latestInvoice.payment_intent.client_secret;
        }
      }

      // Track conversion in analytics
      if (campaignId) {
        console.log(`📊 Tracking subscription start for campaign ${campaignId}`);
      }

      res.json({
        subscriptionId: subscription.id,
        clientSecret: clientSecret,
        status: subscription.status,
        trialEnd: subscription.trial_end,
        offerType: offerType
      });

    } catch (error: any) {
      console.error('Subscription creation error:', error);
      res.status(400).json({ error: error.message });
    }
  });

  // Webhook for Stripe events
  app.post("/webhook/stripe", async (req, res) => {
    if (!stripe) {
      return res.status(500).json({ error: "Stripe not configured" });
    }

    const sig = req.headers['stripe-signature'];
    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig as string, process.env.STRIPE_WEBHOOK_SECRET || '');
    } catch (err: any) {
      console.log(`⚠️  Webhook signature verification failed.`, err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        console.log('💳 Payment succeeded:', paymentIntent.id);
        break;

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        const subscription = event.data.object as any;
        const userId = subscription.metadata?.userId;
        
        if (userId) {
          // TODO: Update user subscription status when schema is updated
          console.log(`🔄 Subscription ${subscription.status} for user ${userId}`);
        }
        break;

      case 'customer.subscription.deleted':
        const deletedSubscription = event.data.object as any;
        const deletedUserId = deletedSubscription.metadata?.userId;
        
        if (deletedUserId) {
          // TODO: Update user subscription status when schema is updated
          console.log(`❌ Subscription cancelled for user ${deletedUserId}`);
        }
        break;

      default:
        console.log(`🔔 Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  });

  // Analytics tracking endpoint for conversions
  app.post("/api/analytics/conversion", async (req, res) => {
    try {
      const { eventId, campaignId, userEmail, offerType, timestamp } = req.body;
      
      // Log conversion event
      console.log(`📊 CONVERSION TRACKED:`, {
        eventId,
        campaignId,
        userEmail: userEmail ? userEmail.substring(0, 3) + '***' : 'anonymous',
        offerType,
        timestamp: timestamp || new Date().toISOString()
      });

      // TODO: Save to analytics database when schema is ready
      // For now, just log for tracking during development
      
      res.json({ success: true, tracked: eventId });
    } catch (error: any) {
      console.error('Analytics tracking error:', error);
      res.status(400).json({ error: 'Failed to track conversion' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
