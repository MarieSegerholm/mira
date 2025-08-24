import Layout from "@/components/Layout";
import { COMPANY } from "@/config/company";

export default function CookiePolicy() {
  return (
    <Layout>
      <main className="container mx-auto px-4 py-8">
        <div className="glass-card rounded-2xl p-8 max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Cookie Policy</h1>
          <p className="text-sm text-gray-300 mb-8">
            Senast uppdaterad: {new Date().toLocaleDateString('sv-SE')} | GDPR-kompatibel cookie-hantering
          </p>
          
          <div className="space-y-8 text-gray-200">
            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Vad är cookies?</h2>
              <p>
                Cookies är små textfiler som lagras på din enhet när du besöker en webbsida. 
                De hjälper oss att komma ihåg dina preferenser och förbättra din upplevelse av Mira.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Hur vi använder cookies</h2>
              <p className="mb-4">
                Vi använder cookies för att tillhandahålla och förbättra våra tjänster enligt 
                ePrivacy-direktivet och GDPR. Vi frågar alltid om ditt samtycke innan vi sätter 
                icke-nödvändiga cookies.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Typer av cookies vi använder</h2>
              
              <div className="space-y-6">
                <div className="bg-success/10 border border-success/20 p-4 rounded-lg">
                  <h3 className="text-lg font-medium mb-3 text-white">🔒 Strikt nödvändiga cookies</h3>
                  <p className="mb-3">
                    Dessa cookies är avgörande för att webbplatsen ska fungera och kan inte stängas av. 
                    <strong>Kräver inte samtycke enligt lag.</strong>
                  </p>
                  
                  <div className="bg-panel/30 p-4 rounded mt-4">
                    <h4 className="font-medium text-white mb-2">Exempel på nödvändiga cookies:</h4>
                    <div className="space-y-2 text-sm">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">mira_session</span>
                        <span>Session-hantering</span>
                        <span>Session/30 dagar</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">auth_token</span>
                        <span>Autentisering</span>
                        <span>7 dagar</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">csrf_token</span>
                        <span>Säkerhet</span>
                        <span>Session</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">consent_preferences</span>
                        <span>Cookie-inställningar</span>
                        <span>1 år</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-info/10 border border-info/20 p-4 rounded-lg">
                  <h3 className="text-lg font-medium mb-3 text-white">⚙️ Funktionella cookies</h3>
                  <p className="mb-3">
                    Dessa cookies möjliggör förbättrad funktionalitet och personalisering.
                    <strong>Kräver samtycke.</strong>
                  </p>
                  
                  <div className="bg-panel/30 p-4 rounded mt-4">
                    <h4 className="font-medium text-white mb-2">Exempel på funktionella cookies:</h4>
                    <div className="space-y-2 text-sm">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">theme_preference</span>
                        <span>Tema-inställningar</span>
                        <span>1 år</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">language_setting</span>
                        <span>Språkval</span>
                        <span>1 år</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">coach_preferences</span>
                        <span>AI-coach inställningar</span>
                        <span>6 månader</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-warning/10 border border-warning/20 p-4 rounded-lg">
                  <h3 className="text-lg font-medium mb-3 text-white">📊 Prestanda & Analytics cookies</h3>
                  <p className="mb-3">
                    Dessa cookies hjälper oss förstå hur du använder webbplatsen så vi kan förbättra den.
                    <strong>Kräver samtycke.</strong>
                  </p>
                  
                  <div className="bg-panel/30 p-4 rounded mt-4">
                    <h4 className="font-medium text-white mb-2">Analytics cookies:</h4>
                    <div className="space-y-2 text-sm">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">_analytics_session</span>
                        <span>Användningsstatistik</span>
                        <span>13 månader</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">page_performance</span>
                        <span>Sidladdning</span>
                        <span>30 dagar</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">feature_usage</span>
                        <span>Funktionsanvändning</span>
                        <span>3 månader</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-accent/10 border border-accent/20 p-4 rounded-lg">
                  <h3 className="text-lg font-medium mb-3 text-white">🎯 Marknadsföring cookies</h3>
                  <p className="mb-3">
                    Dessa cookies används för att visa relevanta annonser och mäta kampanjeffektivitet.
                    <strong>Kräver samtycke.</strong>
                  </p>
                  
                  <div className="bg-panel/30 p-4 rounded mt-4">
                    <h4 className="font-medium text-white mb-2">Marknadsföring cookies:</h4>
                    <div className="space-y-2 text-sm">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">marketing_id</span>
                        <span>Personaliserade annonser</span>
                        <span>13 månader</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">campaign_tracking</span>
                        <span>Kampanjmätning</span>
                        <span>90 dagar</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <span className="font-medium">conversion_pixel</span>
                        <span>Konverteringsanalys</span>
                        <span>30 dagar</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Tredjepartscookies</h2>
              <div className="space-y-4">
                <div className="bg-warning/10 p-4 rounded-lg">
                  <h3 className="font-medium text-white mb-2">⚠️ OpenAI Coaching-tjänster</h3>
                  <p className="mb-2">
                    När du använder vår personliga coach kan OpenAI sätta cookies för att förbättra tjänsten.
                  </p>
                  <ul className="list-disc pl-6 space-y-1 text-sm">
                    <li>Sessionhantering för coaching-samtal</li>
                    <li>Prestandaoptimering</li>
                    <li>Säkerhetsövervakning</li>
                  </ul>
                  <p className="mt-2 text-sm">
                    <a href="https://openai.com/privacy" className="text-accent hover:underline" target="_blank" rel="noopener">
                      Läs OpenAI:s integritetspolicy
                    </a>
                  </p>
                </div>

                <div className="bg-info/10 p-4 rounded-lg">
                  <h3 className="font-medium text-white mb-2">💳 Betalningsleverantörer</h3>
                  <p className="mb-2">
                    För säkra betalningar använder vi tredjepartstjänster som kan sätta egna cookies.
                  </p>
                  <ul className="list-disc pl-6 space-y-1 text-sm">
                    <li>Fraud detection och säkerhet</li>
                    <li>Betalningsprocessering</li>
                    <li>PCI DSS-efterlevnad</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Hantera dina cookie-inställningar</h2>
              
              <div className="space-y-6">
                <div className="bg-accent/10 p-6 rounded-lg">
                  <h3 className="font-medium text-white mb-4">🎛️ Cookie-inställningar</h3>
                  <p className="mb-4">
                    Du kan när som helst ändra dina cookie-preferenser:
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-accent/80 transition-colors">
                      Öppna Cookie-inställningar
                    </button>
                    <button className="bg-panel border border-gray-600 text-white px-4 py-2 rounded-lg hover:bg-panel/80 transition-colors">
                      Avvisa alla icke-nödvändiga
                    </button>
                  </div>
                </div>

                <div className="bg-panel/50 p-4 rounded-lg">
                  <h3 className="font-medium text-white mb-3">Webbläsarinställningar</h3>
                  <p className="mb-3">
                    Du kan också hantera cookies direkt i din webbläsare:
                  </p>
                  <ul className="list-disc pl-6 space-y-1">
                    <li><strong>Chrome:</strong> Inställningar → Sekretess och säkerhet → Cookies</li>
                    <li><strong>Firefox:</strong> Inställningar → Sekretess & säkerhet → Cookies</li>
                    <li><strong>Safari:</strong> Inställningar → Sekretess → Cookies</li>
                    <li><strong>Edge:</strong> Inställningar → Cookies och webbplatsbehörigheter</li>
                  </ul>
                  
                  <div className="mt-4 p-3 bg-warning/10 rounded border border-warning/20">
                    <p className="text-sm">
                      ⚠️ <strong>Observera:</strong> Om du blockerar nödvändiga cookies kan vissa 
                      funktioner på webbplatsen sluta fungera korrekt.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Cookie-livslängd och borttagning</h2>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-panel/30 p-4 rounded">
                    <h4 className="font-medium text-white mb-2">Session cookies</h4>
                    <p className="text-sm">Raderas när du stänger webbläsaren</p>
                  </div>
                  <div className="bg-panel/30 p-4 rounded">
                    <h4 className="font-medium text-white mb-2">Persistenta cookies</h4>
                    <p className="text-sm">Förblir tills de upphör eller raderas manuellt</p>
                  </div>
                </div>

                <div className="bg-info/10 p-4 rounded-lg">
                  <h3 className="font-medium text-white mb-2">Automatisk rensning</h3>
                  <p>
                    Vi raderar automatiskt cookies enligt följande schema:
                  </p>
                  <ul className="list-disc pl-6 mt-2 space-y-1">
                    <li>Funktionella cookies: Efter 1 år av inaktivitet</li>
                    <li>Analytics cookies: Efter 13 månader</li>
                    <li>Marknadsföring cookies: Efter 13 månader</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Dina rättigheter</h2>
              <div className="space-y-4">
                <div className="bg-accent/10 p-4 rounded-lg">
                  <h3 className="font-medium text-white mb-2">GDPR-rättigheter gällande cookies:</h3>
                  <ul className="list-disc pl-6 space-y-1">
                    <li><strong>Rätt till information:</strong> Om vilka cookies vi använder</li>
                    <li><strong>Rätt till samtycke:</strong> Ge eller dra tillbaka samtycke</li>
                    <li><strong>Rätt till radering:</strong> Begära borttagning av cookie-data</li>
                    <li><strong>Rätt till portabilitet:</strong> Få ut dina cookie-preferenser</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Personuppgiftsansvarig</h2>
              <div className="bg-accent/10 p-4 rounded-lg mb-6">
                <p><strong>{COMPANY.legalText} är personuppgiftsansvarig för behandling av dina personuppgifter i tjänsten FokusNu.se.</strong></p>
              </div>
              
              <h2 className="text-xl font-semibold mb-4 text-white">Kontaktinformation</h2>
              <div className="bg-panel/50 p-4 rounded-lg">
                <p className="mb-2">För frågor om vår cookie-användning:</p>
                <div className="space-y-1">
                  <p><strong>E-post:</strong> privacy@fokusnu.se</p>
                  <p><strong>Ämne:</strong> "Cookie Policy - [din fråga]"</p>
                  <p><strong>Dataskyddsombud:</strong> dpo@fokusnu.se</p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Ändringar av denna policy</h2>
              <p>
                Vi kan uppdatera denna cookie policy. Väsentliga ändringar kommer att 
                meddelas via e-post eller genom en framträdande notis på webbplatsen.
              </p>
              <p className="mt-2 text-sm text-gray-400">
                Senaste ändring gjordes: {new Date().toLocaleDateString('sv-SE')}
              </p>
            </section>

            <div className="mt-8 pt-6 border-t border-gray-600">
              <p className="text-center text-sm text-gray-400">
                Denna cookie policy följer EU:s ePrivacy-direktiv och GDPR-förordningen
              </p>
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}