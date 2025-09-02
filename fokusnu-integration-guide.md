# 🧠 Mira Integration med fokusnu.se - Komplett Guide

## 🚀 Steg 1: Deployment på Replit

1. **Klicka på Deploy-knappen** som just visats i chatten
2. **Välj "Autoscale Deployment"** för professionell hosting
3. **Konfigurera domän:**
   - Primär URL: `mira.fokusnu.se` (rekommenderas)  
   - Alternativt: `fokusnu.se/mira`

## 🌐 Steg 2: DNS-konfiguration hos din hosting

### För subdomän (mira.fokusnu.se):
```
Typ: CNAME  
Namn: mira
Värde: [Din Replit deployment URL]
```

### För undermapp (fokusnu.se/mira):
Konfigurera reverse proxy i din webbserver.

## 📦 Steg 3: WordPress Plugin Installation

### A) Ladda upp plugin
1. Ladda ner `mira-wordpress-plugin-v2.php`
2. Gå till WordPress Admin → Plugins → Add New → Upload Plugin
3. Ladda upp och aktivera pluginen

### B) Konfigurera plugin
1. Gå till **Settings → Mira Widget Pro**
2. **Mira API URL:** `https://mira.fokusnu.se` 
3. **Stripe Public Key:** `pk_live_...` (från Stripe dashboard)
4. **Visa-läge:** Overlay (rekommenderat för första implementering)
5. **Primärfärg:** `#ec4899` (FokusNu rosa)
6. **Knapptext:** `Chatta med Mira - ADHD-stöd`

## 💳 Steg 4: Stripe Production Setup

### A) Skapa produkter i Stripe
1. Gå till [Stripe Dashboard → Products](https://dashboard.stripe.com/products)
2. Skapa tre produkter:

**Basic Plan (99 kr/mån):**
```
Namn: Mira Basic - ADHD-stöd
Pris: 99 SEK/månad
Beskrivning: Obegränsade chatsamtal + grundverktyg
```

**Premium Plan (199 kr/mån):**
```
Namn: Mira Premium - Personlig ADHD-coach  
Pris: 199 SEK/månad
Beskrivning: Avancerade verktyg + personlig coach
```

**Pro Plan (399 kr/mån):**
```
Namn: Mira Pro - Komplett ADHD-support
Pris: 399 SEK/månad  
Beskrivning: Alla funktioner + röststyrning + integrationer
```

### B) Uppdatera environment variables
I Replit Secrets, lägg till:
```
STRIPE_PRICE_ID_BASIC=price_xxxxx
STRIPE_PRICE_ID_PREMIUM=price_xxxxx  
STRIPE_PRICE_ID_PRO=price_xxxxx
DOMAIN_URL=https://mira.fokusnu.se
```

## 🎨 Steg 5: Integration på fokusnu.se

### A) Lägg till Mira på din startsida
I din WordPress-editor, lägg till:

```html
<!-- Hero sektion med Mira -->
<section class="hero-mira">
    <h2>🧠 Träffa Mira - Din personliga ADHD-coach</h2>
    <p>Professionellt stöd för svenska kvinnor med ADHD</p>
    [mira_widget mode="overlay" button_text="Starta gratis samtal"]
</section>
```

### B) Skapa prenumerationssida
Skapa ny sida: `/prenumeration` med innehållet:
```
[mira_pricing]
```

### C) Lägg till i menyn
- **Meny-item:** "ADHD-Coach"  
- **Link:** `#` (triggar widget popup)
- **Meny-item:** "Prenumeration"
- **Link:** `/prenumeration`

## 📱 Steg 6: Mobil & Responsiv Design

Plugin-konfiguration för bästa användarupplevelse:

### Desktop:
- **Mode:** Overlay
- **Position:** Höger nederkant
- **Storlek:** Medium

### Mobil:  
- **Mode:** Fullscreen on mobile
- **Touch-friendly:** Stora knappar aktiverade
- **Swipe gestures:** Aktiverade

## 🔒 Steg 7: Säkerhet & Prestanda

### A) SSL-certifikat
- Replit hanterar SSL automatiskt
- Kontrollera att `https://mira.fokusnu.se` fungerar

### B) CORS-konfiguration  
- Lägg till `fokusnu.se` i tillåtna domäner
- Konfigurera i Replit environment

### C) Rate limiting
- Aktivera för att skydda mot missbruk
- 100 requests/minut per användare

## 📊 Steg 8: Analytics & Spårning

### A) Google Analytics integration
Lägg till i WordPress:
```javascript
// Spåra Mira-interaktioner
gtag('event', 'mira_chat_started', {
    'event_category': 'ADHD Support',
    'event_label': 'Chat Widget'
});
```

### B) Conversion tracking
- Spåra registreringar från fokusnu.se → Mira
- Prenumerationskonverteringar
- Chat-användning per besökare

## 🧪 Steg 9: Testning

### A) Funktionaltest
- [ ] Widget öppnas korrekt från fokusnu.se
- [ ] Chat-funktionalitet fungerar  
- [ ] Prenumerationsflöde komplett
- [ ] Betalningar går igenom (testläge först)

### B) Användartest
- [ ] Loading-tider acceptabla
- [ ] Mobil-upplevelse smidig
- [ ] Svensk språkstöd fungerar
- [ ] Integreringen känns naturlig

## 🚀 Steg 10: Go Live!

### Launch checklist:
- [ ] Replit deployment aktiv på mira.fokusnu.se
- [ ] WordPress plugin konfigurerad  
- [ ] Stripe live-keys uppdaterade
- [ ] DNS-records propagerade
- [ ] SSL-certifikat fungerar
- [ ] Allt testat och klart

### Marknadsföring på fokusnu.se:
- **Header-banner:** "Nyhet! Personlig ADHD-coach nu tillgänglig"
- **Popup efter 30 sek:** Introduktion till Mira
- **Blog-post:** "Vi introducerar Mira - AI-driven ADHD-support"
- **Newsletter:** Berätta för befintliga prenumeranter

## 🎯 Framtida Integrationer

### WordPress Advanced:
- **User sync:** Automatisk överföring av WordPress-användare
- **Content integration:** Blogginlägg i Mira-chatten  
- **Forum integration:** bbPress/BuddyPress koppling

### Marketing automation:
- **Email sequences:** Onboarding-serier för nya användare
- **Retargeting:** Re-engagera inaktiva användare
- **A/B testing:** Optimera konverteringar

---

🎉 **Grattis!** Nu har du en professionell ADHD-coaching plattform integrerad med fokusnu.se!

**Support:** För teknisk support, kontakta [din email] eller skapa issue i Replit-projektet.