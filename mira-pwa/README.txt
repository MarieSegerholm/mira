=== Mira PWA ===
Contributors: fokusnu
Tags: pwa, progressive web app, mira, adhd, mobile
Requires at least: 5.0
Tested up to: 6.4
Stable tag: 1.0.0
License: GPLv2 or later

PWA-stöd för Mira ADHD-plattform med manifest, service worker och premium-innehåll.

== Description ==

Mira PWA lägger till Progressive Web App-funktionalitet till din WordPress-webbplats för Mira ADHD-plattformen. Pluginet inkluderar:

* Web App Manifest för installationsbar app
* Service Worker med offline-stöd
* PWA-installationshintar för både standard browsers och iOS
* Premium-innehållsgating via shortcodes
* REST API för subscription sync med Replit backend
* Svensk prisformatering för e-commerce

== Installation ==

1. **Ladda upp plugin:**
   - Gå till WordPress Admin → Plugins → Lägg till ny → Ladda upp plugin
   - Välj mira-pwa.zip och klicka "Installera nu"
   - Klicka "Aktivera plugin"

2. **Konfigurera permalinks:**
   - Gå till Inställningar → Permalänkar
   - Klicka "Spara ändringar" (detta uppdaterar rewrite rules)

3. **Konfigurera webhook secret:**
   - Gå till Inställningar → Mira
   - Klistra in samma secret som MIRA_WEBHOOK_SHARED_SECRET från Replit
   - Klicka "Spara ändringar"

4. **Testa installation:**
   - Besök https://fokusnu.se/manifest.webmanifest
   - Besök https://fokusnu.se/sw.js
   - Kontrollera att båda laddas utan fel

== Features ==

**PWA-funktionalitet:**
* Installationsbar app på mobile och desktop
* Offline-stöd med fallback-sida
* Navigation preload för snabbare laddning
* iOS-specifika meta-taggar

**Premium-innehåll:**
* [mira_premium]innehåll[/mira_premium] shortcode
* Automatisk kontroll av användarens prenumerationsstatus
* Integration med Replit subscription API

**Prisformatering:**
* window.formatKrMax2() JavaScript-funktion
* Automatisk formatering av element med data-ore attribut
* Stöd för Divi Builder

== Usage Examples ==

**Prisformatering i Divi:**
```html
<span class="price" data-ore="19900">Loading...</span>
<script>
document.querySelectorAll('.price').forEach(n => 
    n.textContent = window.formatKrMax2(+n.dataset.ore || 0)
);
</script>
```

**Premium-innehåll:**
```
[mira_premium]
Detta innehåll är endast synligt för användare med aktiv prenumeration.
[/mira_premium]
```

**REST API Endpoints:**
* GET /wp-json/mira/v1/community/posts
* POST /wp-json/mira/v1/subscription/sync

== REST API ==

**Subscription Sync:**
```bash
curl -X POST https://fokusnu.se/wp-json/mira/v1/subscription/sync \
  -H "Content-Type: application/json" \
  -H "X-Mira-Secret: din-webhook-secret" \
  -d '{"email":"user@example.com","status":"active","plan":"plus","interval":"month"}'
```

== Frequently Asked Questions ==

**Varför ser jag inte PWA-installationsknappen?**
Kontrollera att HTTPS är aktiverat och att manifest.webmanifest laddas korrekt.

**Fungerar offline-läget?**
Ja, användare som besökt sidan tidigare kan navigera offline med begränsad funktionalitet.

**Hur fungerar premium-innehållet?**
Shortcode [mira_premium] kontrollerar om inloggad användare har mira_status 'active' eller 'trialing'.

== Changelog ==

= 1.0.0 =
* Initial release
* PWA manifest och service worker
* Premium-innehåll shortcodes
* REST API för subscription sync
* Svensk prisformatering
* iOS PWA-stöd

== Security ==

* All user input saniteras med WordPress-funktioner
* Webhook secret validering för API-endpoints
* ABSPATH-kontroll för direktåtkomst-skydd