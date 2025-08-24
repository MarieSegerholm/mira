# Mira - ADHD Coaching Platform

Ett svenskt ADHD-coachningssystem med React + Express + Supabase.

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

## Funktioner

- **Användarregistrering/inloggning** via Supabase Auth
- **ADHD Quiz** med personlig coaching-feedback  
- **Dashboard** med användarinfo
- **Svensk språkstöd** - ingen "AI"-terminologi, bara "Personlig Coach"

## Arkitektur

- **Frontend**: React + TypeScript + Vite
- **Backend**: Express + Node.js
- **Databas**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth