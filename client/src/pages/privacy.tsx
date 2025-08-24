import Layout from "@/components/Layout";
import { COMPANY } from "@/config/company";

export default function Privacy() {
  return (
    <Layout>
      <main className="container mx-auto px-4 py-8">
        <div className="glass-card rounded-2xl p-8 max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Integritetspolicy</h1>
          <p className="text-sm text-gray-300 mb-8">
            Senast uppdaterad: {new Date().toLocaleDateString('sv-SE')} | Gäller enligt EU:s dataskyddsförordning (GDPR)
          </p>
          
          <div className="space-y-8 text-gray-200">
            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">1. Personuppgiftsansvarig</h2>
              <div className="bg-accent/10 p-4 rounded-lg">
                <p><strong>{COMPANY.legalText} är personuppgiftsansvarig för behandling av dina personuppgifter i tjänsten FokusNu.se.</strong></p>
                <p>E-post: privacy@fokusnu.se</p>
                <p>Dataskyddsombud: dpo@fokusnu.se</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">2. Insamling och behandling av personuppgifter</h2>
              
              <h3 className="text-lg font-medium mb-3 text-white">Vilka uppgifter samlar vi in?</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-white mb-2">Kontouppgifter:</h4>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>E-postadress, användarnamn</li>
                    <li>Profil information (namn, profilbild)</li>
                    <li>Inloggningshistorik och säkerhetsinformation</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-white mb-2">Tjänstedata:</h4>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Chattkonversationer med personlig coach</li>
                    <li>Fokussessioner och tidshanteringsdata</li>
                    <li>Menstruationscykel och hälsoanteckningar</li>
                    <li>Medicinspårning och påminnelser</li>
                    <li>Quiz-resultat och kunskapsframsteg</li>
                    <li>Community-inlägg och interaktioner</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-white mb-2">Teknisk data:</h4>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>IP-adress, enhetstyp, webbläsare</li>
                    <li>Användningsmönster och preferenser</li>
                    <li>Cookies och lokal lagring</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">3. Rättslig grund för behandling (Art. 6 GDPR)</h2>
              <div className="space-y-3">
                <div className="bg-panel/50 p-4 rounded">
                  <p><strong>Samtycke (Art. 6.1.a):</strong> Digital coaching, marknadsföring, cookies</p>
                </div>
                <div className="bg-panel/50 p-4 rounded">
                  <p><strong>Avtalsuppfyllelse (Art. 6.1.b):</strong> Kontohantering, grundläggande tjänster</p>
                </div>
                <div className="bg-panel/50 p-4 rounded">
                  <p><strong>Berättigat intresse (Art. 6.1.f):</strong> Tjänsteförbättring, säkerhet, support</p>
                </div>
                <div className="bg-panel/50 p-4 rounded">
                  <p><strong>Rättslig förpliktelse (Art. 6.1.c):</strong> Redovisning, myndighetskrav</p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">4. Dataöverföringar utanför EU</h2>
              <div className="bg-warning/10 border border-warning/20 p-4 rounded-lg">
                <p className="font-medium mb-2">⚠️ Viktigt meddelande om digital behandling</p>
                <p>
                  Vår digitala coach använder externa tjänster som bearbetar data i USA. 
                  Överföringen sker enligt:
                </p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>EU-kommissionens adekvacybeslut för USA (DPF)</li>
                  <li>Standardavtalsklausuler (SCC)</li>
                  <li>Tekniska och organisatoriska säkerhetsåtgärder</li>
                </ul>
                <p className="mt-2 text-sm">
                  Du har rätt att invända mot denna behandling.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">5. Lagringstider</h2>
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-panel/30 p-4 rounded">
                    <h4 className="font-medium text-white">Kontodata</h4>
                    <p>Så länge kontot är aktivt + 3 år</p>
                  </div>
                  <div className="bg-panel/30 p-4 rounded">
                    <h4 className="font-medium text-white">Chatthistorik</h4>
                    <p>2 år eller tills radering begärs</p>
                  </div>
                  <div className="bg-panel/30 p-4 rounded">
                    <h4 className="font-medium text-white">Hälsodata</h4>
                    <p>Lagras tills radering begärs</p>
                  </div>
                  <div className="bg-panel/30 p-4 rounded">
                    <h4 className="font-medium text-white">Teknisk data</h4>
                    <p>13 månader (cookies/analytics)</p>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">6. Dina rättigheter enligt GDPR</h2>
              <div className="space-y-4">
                <div className="bg-accent/10 p-4 rounded-lg">
                  <h4 className="font-medium text-white mb-2">📋 Rätt till information och tillgång (Art. 15)</h4>
                  <p>Begär kopia av alla dina personuppgifter</p>
                </div>

                <div className="bg-accent/10 p-4 rounded-lg">
                  <h4 className="font-medium text-white mb-2">✏️ Rätt till rättelse (Art. 16)</h4>
                  <p>Korrigera felaktiga eller ofullständiga uppgifter</p>
                </div>

                <div className="bg-accent/10 p-4 rounded-lg">
                  <h4 className="font-medium text-white mb-2">🗑️ Rätt till radering (Art. 17)</h4>
                  <p>Begär att vi raderar dina personuppgifter</p>
                </div>

                <div className="bg-accent/10 p-4 rounded-lg">
                  <h4 className="font-medium text-white mb-2">⏸️ Rätt till begränsning (Art. 18)</h4>
                  <p>Begränsa behandling av dina uppgifter</p>
                </div>

                <div className="bg-accent/10 p-4 rounded-lg">
                  <h4 className="font-medium text-white mb-2">📤 Rätt till dataportabilitet (Art. 20)</h4>
                  <p>Få dina data i strukturerat, maskinläsbart format</p>
                </div>

                <div className="bg-accent/10 p-4 rounded-lg">
                  <h4 className="font-medium text-white mb-2">🚫 Rätt att invända (Art. 21)</h4>
                  <p>Invända mot behandling baserad på berättigat intresse</p>
                </div>

                <div className="bg-accent/10 p-4 rounded-lg">
                  <h4 className="font-medium text-white mb-2">🔄 Rätt att återkalla samtycke</h4>
                  <p>Återkalla ditt samtycke när som helst</p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">7. Automatiserat beslutsfattande och AI</h2>
              <div className="bg-info/10 border border-info/20 p-4 rounded-lg">
                <p>
                  Vår AI-coach använder automatiserad behandling för att ge personliga råd och identifiera 
                  potentiella krissituationer. Du har rätt att:
                </p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>Begära mänsklig granskning av AI-beslut</li>
                  <li>Uttrycka din ståndpunkt</li>
                  <li>Bestrida automatiserade beslut</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">8. Dataskydd och säkerhet</h2>
              <div className="space-y-3">
                <p>Vi implementerar lämpliga tekniska och organisatoriska åtgärder:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>End-to-end kryptering för känslig data</li>
                  <li>Regelbundna säkerhetsgranskningar</li>
                  <li>Begränsad åtkomst enligt "need-to-know" princip</li>
                  <li>Säker datalagring hos certifierade leverantörer</li>
                  <li>Rutiner för incidenthantering</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">9. Delning med tredje part</h2>
              <div className="space-y-3">
                <h4 className="font-medium text-white">Vi delar data endast med:</h4>
                <ul className="list-disc pl-6 space-y-1">
                  <li><strong>OpenAI:</strong> För AI-coaching (med ditt samtycke)</li>
                  <li><strong>Betalningsleverantörer:</strong> För transaktioner</li>
                  <li><strong>Tekniska leverantörer:</strong> För drift och support</li>
                  <li><strong>Myndigheter:</strong> Vid rättslig förpliktelse</li>
                </ul>
                <p className="mt-3 text-sm">
                  Alla leverantörer är bundna av databehandlingsavtal enligt GDPR.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">10. Cookies och spårning</h2>
              <p>
                Vi använder cookies för att förbättra din upplevelse. 
                <a href="/cookie-policy" className="text-accent hover:underline ml-1">
                  Läs vår fullständiga Cookie Policy
                </a>
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">11. Utöva dina rättigheter</h2>
              <div className="bg-panel/50 p-6 rounded-lg">
                <p className="mb-4">För att utöva dina GDPR-rättigheter:</p>
                <div className="space-y-2">
                  <p><strong>E-post:</strong> privacy@fokusnu.se</p>
                  <p><strong>Ämnesrad:</strong> "GDPR-begäran - [typ av begäran]"</p>
                  <p><strong>Inkludera:</strong> Ditt användarnamn och en klar beskrivning</p>
                </div>
                <p className="mt-4 text-sm">
                  Vi svarar inom 30 dagar. Vid komplexa begäranden kan detta förlängas med 60 dagar.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">12. Klagomål till tillsynsmyndighet</h2>
              <div className="bg-warning/10 p-4 rounded-lg">
                <p>Du har rätt att lämna klagomål till:</p>
                <p className="mt-2">
                  <strong>Integritetsskyddsmyndigheten (IMY)</strong><br/>
                  Box 8114, 104 20 Stockholm<br/>
                  Telefon: 08-657 61 00<br/>
                  E-post: imy@imy.se
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">13. Ändringar av policyn</h2>
              <p>
                Vi kan uppdatera denna policy. Väsentliga ändringar meddelas via e-post 
                eller framträdande notis i tjänsten minst 30 dagar i förväg.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">14. Kontakt</h2>
              <div className="bg-accent/10 p-4 rounded-lg">
                <p><strong>Allmänna frågor:</strong> support@fokusnu.se</p>
                <p><strong>Integritetsfrågor:</strong> privacy@fokusnu.se</p>
                <p><strong>Dataskyddsombud:</strong> dpo@fokusnu.se</p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </Layout>
  );
}
