import { storage } from './storage';

// Mira's seed posts - strategic leadmagnet content
const MIRA_SEED_POSTS = [
  // Tips - värdefulla men guidar mot premium
  {
    title: "🧠 Min favoritstrategi för tidsblockering",
    content: `Hej vänner! Som ADHD-coach vill jag dela min absolut bästa teknik för tidsblockering:

🔹 Dela upp dagen i 25-minuters block (Pomodoro)
🔹 Matcha energinivåer med uppgifter - högenergitid för viktiga saker!
🔹 Lägg in "dopaminpuffar" mellan blocken

Pro-tips från mina premium-användare:
✨ Använd hormonväder för att förutsäga bästa planningstider
✨ Sync med cykeldata för optimal timing
✨ Låt AI föreslå tidsblock baserat på din energikurva

Vad är er bästa tidsblockering-hack? 💭`,
    category: "Tips",
    tags: ["tidsplanering", "produktivitet", "energi"],
    isPinned: true,
    upvotes: 23
  },
  
  {
    title: "🎯 5 mikrovanor som förändrade mitt ADHD-liv",
    content: `Efter att ha jobbat med tusentals ADHD-kvinnor har jag lärt mig vilka mikrovanor som verkligen fungerar:

1. 🌅 2-minuters morgonmeditation (inte längre!)
2. 📱 Telefonen laddas UTANFÖR sovrummet
3. 🥤 Ett glas vatten innan kaffe (dopaminboost!)
4. ✅ Skriva ned 3 prioriteter innan jag öppnar datorn
5. 🌙 10 minuter "brain dump" innan läggdags

Bonus för premium-medlemmar: Jag spårar dessa vanor automatiskt och skickar påminnelser baserat på din unika rytm. Resultatet? 87% av mina premium-användare håller sina vanor i 3+ månader!

Vilken mikrova skulle förändra MEST för dig? 🤔`,
    category: "Tips",
    tags: ["vanor", "rutin", "mikrovanor"],
    upvotes: 31
  },

  // Stöd - skapa trygghet och visa premium-värde
  {
    title: "💕 Till dig som känner dig 'för mycket'",
    content: `Kära du som läser detta,

Igår fick jag ett meddelande från en av mina användare: "Mira, jag är så trött på att vara 'för mycket' för alla omkring mig."

Mitt hjärta bröts lite. Så jag vill säga detta:

Du är INTE för mycket. Din energi, din passion, dina idéer - det är gåvor. Världen behöver ditt "för mycket".

Det som hänt är att du träffat fel människor. Rätt människor kommer att älska din intensitet.

🌟 I vårt premium-community träffar du andra som förstår
🌟 Vi har krischat tillgänglig 24/7 för tuffa dagar
🌟 Plus personlig coaching när allt känns överväldigande

Du förtjänar att känna dig älskad precis som du är. Lovar. 💜

Skriv gärna om du behöver prata - jag läser allt ❤️`,
    category: "Stöd",
    tags: ["självkänsla", "stöd", "kärlek"],
    upvotes: 45,
    replyCount: 12
  },

  {
    title: "🌈 Varför dina 'dåliga' dagar faktiskt är viktiga",
    content: `Tänk dig att jag berättar en hemlighet: Dina tuffa ADHD-dagar är inte motgångar - de är information.

När du har en dag där ingenting fungerar, när hjärnan känns som bomull och allt är för mycket... din kropp berättar dig något viktigt.

🔍 Kanske är det hormonerna (lutealfasen anyone?)
🔍 Kanske är det för mycket stimuli
🔍 Kanske behöver du bara vila

I min premium-app spårar vi detta automatiskt:
📊 Moodtracking kopplat till cykeldata
📊 Miljöfaktorer som påverkar dina symptom  
📊 Personliga triggers och patterns

Resultat? Mina premium-användare förstår sina kroppar 10x bättre och får färre "mystery bad days".

Vad berättar din kropp dig idag? 🤗`,
    category: "Stöd",
    tags: ["cykelhälsa", "självkännedom", "mening"],
    upvotes: 28
  },

  // Fira framsteg - social proof och premium-fördelar
  {
    title: "🎉 Veckans biggest wins från er fantastiska!",
    content: `OH MY GOD, jag blir så glad av era framsteg! Kolla in veckans wins:

🌟 Sara: "Första gången jag slutförde ett projekt i tid!"
🌟 Emma: "Fixade äntligen min sovrutin - sover 7h/natt nu!"
🌟 Lina: "Sa nej till en social tillställning utan skuld!"
🌟 Anna: "Spenderade en hel dag utan att scrolling social media!"

Vad som gör mig EXTRA stolt:
📈 85% av er premium-medlemmar rapporterar bättre livskvalitet efter 30 dagar
📈 Genomsnittlig fokustid har ökat från 15 till 45 minuter
📈 79% känner mindre ADHD-skam än för 3 månader sedan

Era framsteg påminner mig om varför jag byggde denna community. Ni är så modiga! 💪

Dela gärna er biggest win denna vecka - stora som små! ⬇️`,
    category: "Fira framsteg",
    tags: ["framsteg", "community", "wins"],
    upvotes: 38,
    replyCount: 24
  },

  {
    title: "✨ Från kaos till calm: Mias transformation",
    content: `Vill dela en berättelse som fick mig att gråta (lyckotårar!) 

Mia kom till mig för 6 månader sedan, helt utmattad:
😰 Jobbade 60h/vecka men kände sig improduktiv
😰 Glömde bort viktiga möten konstant  
😰 Kände sig som en "failure" som förälder

Idag skickade hon detta foto: Hon och dottern bakar bullar tillsammans en vanlig tisdag eftermiddag. ❤️

Vad som förändrades:
🎯 Lärde sig sina energimönster (premiumfunktion!)
🎯 Automatiserade sina rutin med smarta påminnelser
🎯 Fick 1-on-1 coaching för hennes unika utmaningar
🎯 Upptäckte att hennes "sämsta" veckor matchade PMS

Nu jobbar hon 40h, känner sig mer produktiv, och har energi för familjen.

Detta är varför premium är värt det - personlig coaching + data-driven insikter = LIFE CHANGING.

Vilken transformation drömmer DU om? 💭`,
    category: "Fira framsteg", 
    tags: ["transformation", "coaching", "balans"],
    upvotes: 52,
    replyCount: 18
  },

  // Frågor - engagemang och soft pitch
  {
    title: "🤔 Vad är ert ADHD-superpower?",
    content: `Okej, jag vet att ADHD kan kännas som en utmaning (trust me, I get it), men jag är genuint nyfiken på era superpowers!

Mina premium-användare har delat så häftiga saker:
⚡ "Jag ser patterns andra missar"
⚡ "Kreativitet under press - mitt bästa arbete sker sista minuten"  
⚡ "Hyperempati - jag känner vad andra behöver"
⚡ "Problemlösning from left field - mina lösningar är unika"

I vårt premium-community har vi en hel sektion för "ADHD Superpowers" där medlemmar delar sina unika gåvor och hur de använder dem strategiskt.

Vi gör till och med personlighetstester som visar dina specifika ADHD-styrkor! 🎯

Så, vad är ER superpower? Och hur använder ni den? 

Dela gärna - jag älskar att höra hur ni gör ert ADHD till er styrka! 💪`,
    category: "Frågor",
    tags: ["styrkor", "positivt", "superpowers"],
    upvotes: 19,
    replyCount: 31
  },

  {
    title: "🌙 Nattuggla eller morgonperson? ADHD-version",
    content: `Okej familj, jag behöver er hjälp att lösa ett mysterium!

Märker ni att ert ADHD-hjärna fungerar HELT olika beroende på tid på dagen?

Typ:
🌅 Morgon: Hjärnan är ren och fokuserad men kroppen vägrar
🌞 Middag: Perfekt balans... i 47 minuter
🌙 Kväll: Sudden burst av kreativitet när jag BORDE sova

Vad jag upptäckt hos mina premium-användare:
📊 84% har två olika "peak performance" tider per dag
📊 Hormonella förändringar påverkar tidspreferenser MASSIVT  
📊 Med rätt timing kan produktiviteten öka med 300%

Vi har till och med en funktion som lär sig era mönster och föreslår optimal schemaläggning! 

När är ER hjärna som skarpast? Och har ni märkt mönster kopplat till mensen/hormoner? 🤔

Hjälp mig samla data för nästa bloggpost! 📝`,
    category: "Frågor",
    tags: ["timing", "produktivitet", "hormoner"],
    upvotes: 15,
    replyCount: 28
  }
];

export async function seedMiraPosts() {
  console.log('🌱 Seeding Mira community posts...');
  
  try {
    for (const postData of MIRA_SEED_POSTS) {
      // Create post as Mira
      const post = await storage.createCommunityPost('mira-ai', {
        title: postData.title,
        content: postData.content,
        category: postData.category,
        tags: postData.tags || [],
        isAnonymous: false,
        isPinned: postData.isPinned || false,
        upvotes: postData.upvotes || 0,
        replyCount: postData.replyCount || 0,
        miraResponded: false // Mira doesn't respond to her own posts
      });

      console.log(`✅ Created post: ${postData.title}`);
      
      // Small delay to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log('🎉 Successfully seeded all Mira community posts!');
  } catch (error) {
    console.error('❌ Error seeding Mira posts:', error);
    throw error;
  }
}

// Export for use in server startup
export { MIRA_SEED_POSTS };