# Mira - ADHD Coaching Platform V2

Ett svenskt ADHD-coachningssystem med React + Express + Supabase. V2 implementerar förbättrad användarupplevelse med AI-powered chat, interaktiva verktyg, och freemium-modell.

## Lokalt upplägg

För att köra projektet lokalt behöver du:

1. **Supabase-miljövariabler** från ditt Supabase Project Settings → API:
   ```
   VITE_SUPABASE_URL=https://din-projekt-url.supabase.co
   VITE_SUPABASE_ANON_KEY=sb-din-anon-key...
   ```

2. **Starta appen**:
   ```bash
   npm run dev
   ```

## Tester

### End-to-End tester
```bash
npx playwright install  # Första gången
npx playwright test     # Kör alla tester
npx playwright test --ui # Kör med UI
```

### Accessibility tester  
```bash
npx playwright test tests/a11y.smoke.spec.ts
```

## V2 Funktioner

### Konfiguration
- **V2_ENABLED**: Aktiveras automatiskt i V2-versionen
- **Development Metrics**: Tillgänglig på `/dev/metrics`
- **Crisis Triage**: Svenska resurser (112, 1177, Mind Självmordslinjen 90101)

### Metrics Dashboard
Utvecklingsmetriker finns på `/dev/metrics`:
- TTFA median (Time to First Action)
- Next-step rate (Primary CTA klick-rate)
- Suggestion acceptance rate
- Service health (SMHI, Overpass, OpenAI, Supabase)

### Consent & Analytics
- **Consent Mode v2**: Samtyckes-baserad script loading
- **Telemetry Sanitizer**: Filtrerar PII och fri text
- **GDPR-kompatibel**: Inga personuppgifter i metrics

### Data Export/Delete
- **Profil**: Användardata export/radering via profilsida
- **Supabase**: EU-server med RLS (Row Level Security)  
- **Lokal data**: Rensas via browser inställningar

## Arkitektur

### Frontend
- **React 18** + TypeScript + Vite
- **Wouter** för routing
- **TanStack Query** för server state
- **Tailwind CSS** + shadcn/ui komponenter

### Backend  
- **Express** + Node.js
- **Drizzle ORM** för type-safe databas
- **OpenAI GPT-4o-mini** för svensk ADHD-coaching

### Databas
- **Supabase** (PostgreSQL) för produktion
- **Session store** för användarsessioner
- **Metrics events** i localStorage för utveckling

### Externa Integrationer
- **SMHI**: Väderdata för Sverige (TTL 30-60min)
- **Overpass**: Kartdata (TTL 24h per 1×1km)
- **Google TTS/STT**: Röstinteraktion
- **Lovable**: Betalnings-checkout för premium

## V2 Specifikationer

### Freemium Model
- **Gratis**: 3 chattar/dag (reset vid lokal midnatt)
- **Crisis/Error**: Exkluderas från kvot
- **Premium**: Obegränsat med Lovable checkout

### Act-Before-Ask Pattern
- Val → Leverans + Primär CTA (ingen ny fråga)
- Exakt en `data-mira-cta="primary"` per leverans
- Valfri sekundär länk `data-mira-cta="secondary"`

### Suggestion Engine
- **10 min throttling** mellan förslag
- **7 dagars snooze** per verktyg vid avböjning
- **"Du nämnde..."** format för kontext

### ADHD-Optimering
- **Printable Templates**: A4-optimering med emojis
- **Mikrosteg**: Komplex → enkel uppdelning  
- **Crisis Detection**: Svenska hjälpresurser
- **Voice Interface**: TTS/STT med handsfree-läge