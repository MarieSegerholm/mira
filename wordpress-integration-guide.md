# 🚀 Mira WordPress Integration Guide
## För Kommersiell Användning & Mobiloptimering

### ⚡ Snabb Implementation (5 minuter)

**Steg 1: Få permanent URL**
1. Klicka på **Deploy**-knappen som just visades
2. Kopiera den permanenta URL:en som skapas
3. Ersätt `[DIN-DEPLOYMENT-URL]` i koden nedan

**Steg 2: Lägg till i WordPress**
- **Metod A:** `Appearance → Theme Editor → functions.php`
- **Metod B:** `Plugins → Add New → Custom HTML/JS`
- **Metod C:** Elementor/Gutenberg Custom HTML block

```html
<!-- PRODUKTIONSKLAR KOD -->
<link rel="stylesheet" href="https://[DIN-DEPLOYMENT-URL]/embed.css">
<script src="https://[DIN-DEPLOYMENT-URL]/embed.js" 
        data-theme="calm" 
        data-greeting="Upptäck hur Mira kan hjälpa dig!"
        data-commercial="true">
</script>

<script>
// Analytics integration
window.miraCommercialConfig = {
  trackConversions: true,
  leadCapture: true
};
</script>
```

### 📱 Mobiloptimering (Redan Inkluderad)

✅ **Automatisk fullskärm på mobil**  
✅ **Touch-optimerad interface**  
✅ **Swipe-gester för navigation**  
✅ **Förhindrar bakgrundsskrollning**  
✅ **Responsiv design för alla skärmstorlekar**

### 💰 Försäljningsoptimering

**Lead Capture:**
- Samlar användardata för remarketing
- Integrerar med Google Analytics & Facebook Pixel  
- Spårar conversions automatiskt

**Call-to-Action Optimering:**
- "Upptäck hur Mira kan hjälpa dig!" som greeting
- Pulsation för att fånga uppmärksamhet
- Strategisk placering (bottom-right)

### 🔧 Avancerade Inställningar

**Anpassa utseende:**
```javascript
window.miraConfig = {
  theme: 'calm',                    // Lugn eller energisk
  position: 'bottom-right',         // Placering
  greeting: 'Din personliga text', // Första meddelande
  showBranding: false              // Dölj "Powered by Mira"
};
```

**E-commerce Integration:**
```javascript
// Skicka produkt-kontext till Mira
if (typeof miraWidget !== 'undefined') {
  miraWidget.setContext({
    page: 'product',
    productName: 'ADHD Kurs',
    userIntent: 'köpintresse'
  });
}
```

### 🚦 Kvalitetskontroll

**Desktop Test:**
- Widget öppnas i litet fönster (350x500px)
- Hover-effekter fungerar
- Stängs med X-knappen

**Mobil Test:**
- Widget täcker hela skärmen
- Svep fungerar för navigation
- Ingen background-scroll när öppen

**Performance:**
- Laddtid < 2 sekunder
- Ingen konflikt med WordPress-teman
- Fungerar med alla browsers

### 📊 Analytics & Spårning

**Automatiska Events:**
- `mira_widget_opened` - Widget öppnad
- `mira_message_sent` - Meddelande skickat  
- `mira_lead_captured` - Lead genererat
- `mira_trial_started` - Provperiod startad

**Google Analytics Setup:**
```javascript
// Lägg till i Google Tag Manager
gtag('event', 'mira_widget_interaction', {
  'event_category': 'engagement',
  'event_label': 'chat_widget',
  'value': 1
});
```