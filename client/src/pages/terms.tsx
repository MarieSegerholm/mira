import Layout from "@/components/Layout";
import { COMPANY } from "@/config/company";

export default function Terms() {
  return (
    <Layout>
      <main className="container mx-auto px-4 py-8">
        <div className="glass-card rounded-2xl p-8 max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Användarvillkor</h1>
          <p className="text-sm text-gray-300 mb-8">
            Senast uppdaterad: {new Date().toLocaleDateString('sv-SE')} | GDPR-kompatibla villkor
          </p>
          
          <div className="space-y-8 text-gray-200">
            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">1. Accepterande av villkor</h2>
              <p className="mb-4">
                Dessa villkor gäller för användning av FokusNu.se, som tillhandahålls av {COMPANY.name}, Org.nr {COMPANY.orgnr}, med säte på {COMPANY.address}, {COMPANY.zip} {COMPANY.city}, Sverige.
              </p>
              <p>
                Genom att använda FokusNu Mira accepterar du dessa användarvillkor i sin helhet. 
                Om du inte accepterar villkoren ska du inte använda tjänsten. Dessa villkor 
                kompletterar vår <a href="/privacy" className="text-accent hover:underline">Integritetspolicy</a> 
                och <a href="/cookie-policy" className="text-accent hover:underline">Cookie Policy</a>.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">2. Beskrivning av tjänsten</h2>
              <p className="mb-4">
                FokusNu Mira är en digital coach-tjänst designad för att stötta personer med ADHD 
                genom personlig vägledning, progress-tracking och strategier för dagligt liv.
              </p>
              
              <div className="bg-accent/10 p-4 rounded-lg">
                <h3 className="font-medium text-white mb-2">Tjänsten inkluderar:</h3>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Personlig coaching och stöd på svenska</li>
                  <li>Fokussessioner och tidshantering</li>
                  <li>Menstruationscykel och hälsospårning</li>
                  <li>Medicinpåminnelser och spårning</li>
                  <li>Kunskapstest och utbildningsmaterial</li>
                  <li>Community-forum för stöd från andra användare</li>
                  <li>Nödlägeskit med grounding-övningar</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">3. Digital coaching och automatiserad bearbetning</h2>
              <div className="bg-info/10 border border-info/20 p-4 rounded-lg">
                <h3 className="font-medium text-white mb-3">🤖 Transparens om digital teknologi</h3>
                <p className="mb-3">
                  Vår digitala coach använder avancerad teknik för att tillhandahålla personliga råd och stöd:
                </p>
                
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-white">Hur teknologin fungerar:</h4>
                    <ul className="list-disc pl-6 mt-1 space-y-1">
                      <li>Analyserar dina meddelanden för att ge relevanta svar</li>
                      <li>Använder förtränade modeller som specialiserats på ADHD-stöd</li>
                      <li>Identifierar automatiskt potentiella krissituationer</li>
                      <li>Anpassar råd baserat på din historik och preferenser</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-white">Begränsningar av teknologin:</h4>
                    <ul className="list-disc pl-6 mt-1 space-y-1">
                      <li>Kan inte ersätta professionell medicinsk rådgivning</li>
                      <li>Kan ge felaktiga eller ofullständiga svar</li>
                      <li>Saknar mänsklig förståelse och empati</li>
                      <li>Kan missförstå kontext eller nyanser</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-white">Dina rättigheter gällande automatiserade beslut:</h4>
                    <ul className="list-disc pl-6 mt-1 space-y-1">
                      <li>Begära mänsklig granskning av råd</li>
                      <li>Uttrycka din ståndpunkt om automatiserade beslut</li>
                      <li>Bestrida eller korrigera tolkningar</li>
                      <li>Stänga av automatisk krisdetektering</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">4. Databehandling och dina rättigheter</h2>
              <div className="space-y-4">
                <div className="bg-warning/10 border border-warning/20 p-4 rounded-lg">
                  <h3 className="font-medium text-white mb-2">⚠️ Dataöverföring till USA</h3>
                  <p>
                    Genom att använda digital coaching samtycker du till att dina chattmeddelanden 
                    bearbetas av OpenAI i USA enligt säkra överföringsmekanismer.
                  </p>
                </div>

                <div className="bg-accent/10 p-4 rounded-lg">
                  <h3 className="font-medium text-white mb-3">📋 Dataportabilitet - få ut dina data</h3>
                  <p className="mb-3">Du har rätt att få ut alla dina data i strukturerat format:</p>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium text-white">Process för dataportabilitet:</h4>
                    <ol className="list-decimal pl-6 space-y-1">
                      <li>Skicka e-post till <strong>privacy@fokusnu.se</strong></li>
                      <li>Ange ämnesrad: <strong>"GDPR Dataportabilitet - [ditt användarnamn]"</strong></li>
                      <li>Vi bekräftar din identitet inom 3 arbetsdagar</li>
                      <li>Du får dina data inom 30 dagar i JSON eller CSV-format</li>
                    </ol>
                  </div>

                  <div className="mt-3 p-3 bg-panel/30 rounded">
                    <h4 className="font-medium text-white text-sm">Data som inkluderas:</h4>
                    <ul className="text-sm list-disc pl-6 mt-1 space-y-1">
                      <li>Kontoinformation och profil</li>
                      <li>Chatthistorik med personlig coach</li>
                      <li>Fokussessioner och tidsdata</li>
                      <li>Hälso- och cykeldata</li>
                      <li>Medicinspårning</li>
                      <li>Quiz-resultat och framsteg</li>
                      <li>Community-inlägg (anonymiserade)</li>
                      <li>Inställningar och preferenser</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">5. Användaransvar</h2>
              <p className="mb-3">Du förbinder dig att:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Använda tjänsten på ett lagligt och etiskt sätt</li>
                <li>Inte dela ditt konto med andra</li>
                <li>Hålla din kontoinformation aktuell och korrekt</li>
                <li>Inte använda tjänsten för att skada andra användare</li>
                <li>Respektera andra användares integritet i community-funktioner</li>
                <li>Inte försöka komma åt andra användares data</li>
                <li>Rapportera säkerhetsproblem eller tekniska fel</li>
              </ul>

              <div className="mt-4 bg-danger/10 border border-danger/20 p-4 rounded-lg">
                <h3 className="font-medium text-white mb-2">🚫 Förbjudna aktiviteter</h3>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Missbruka eller manipulera AI-systemet</li>
                  <li>Dela känsliga personuppgifter i community</li>
                  <li>Sprida medicinska råd utan kvalifikationer</li>
                  <li>Använda tjänsten för kommersiella ändamål utan tillstånd</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">6. Begränsningar och ansvarsskyldighet</h2>
              <div className="space-y-4">
                <div className="bg-warning/10 p-4 rounded-lg border border-warning/20">
                  <h3 className="font-medium text-white mb-2">⚕️ Medicinsk ansvarsfriskrivning</h3>
                  <p>
                    Mira är ett verktyg för stöd och ska <strong>ALDRIG</strong> ersätta professionell 
                    medicinsk rådgivning, diagnos eller behandling. Vi ansvarar inte för medicinska 
                    beslut baserade på coaching-råd eller community-diskussioner.
                  </p>
                </div>

                <div className="bg-info/10 p-4 rounded-lg">
                  <h3 className="font-medium text-white mb-2">🔧 Tekniska begränsningar</h3>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Tjänsten kan vara tillfälligt otillgänglig</li>
                    <li>AI-svar kan vara felaktiga eller ofullständiga</li>
                    <li>Data kan förloras vid tekniska fel</li>
                    <li>Tredjepartstjänster kan påverka funktionalitet</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">7. Krishantering och säkerhet</h2>
              <div className="bg-danger/10 border-2 border-danger/30 p-6 rounded-lg">
                <h3 className="font-medium text-white mb-3">🚨 Akut hjälp - Ring omedelbart</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-white">Akut livsfara:</h4>
                    <p className="text-lg font-bold text-white">📞 112</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-white">Självmordstankar:</h4>
                    <p className="text-lg font-bold text-white">📞 90101</p>
                    <p className="text-sm">Mind Självmordslinjen</p>
                  </div>
                </div>
                <div className="mt-4">
                  <h4 className="font-medium text-white">Online-stöd:</h4>
                  <p>🌐 <a href="https://mind.se" className="text-accent hover:underline">mind.se</a> - Chatt och e-poststöd</p>
                </div>

                <div className="mt-6 p-4 bg-panel/50 rounded">
                  <h4 className="font-medium text-white mb-2">AI Krisdetektering</h4>
                  <p className="text-sm">
                    Vår AI övervakar automatiskt för tecken på kris och kan visa säkerhetsresurser. 
                    Detta är ett stödsystem, inte en ersättning för professionell hjälp.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">8. Betalning och uppsägning</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-white mb-2">Prenumerationer</h3>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Månadsvis fakturering för premium-funktioner</li>
                    <li>Automatisk förnyelse tills uppsägning</li>
                    <li>Refundering enligt svensk konsumentlagstiftning</li>
                  </ul>
                </div>

                <div className="bg-accent/10 p-4 rounded-lg">
                  <h3 className="font-medium text-white mb-2">Uppsägning och dataradering</h3>
                  <ol className="list-decimal pl-6 space-y-1">
                    <li>Säg upp prenumeration i kontoinställningar</li>
                    <li>Åtkomst upphör vid nästa faktureringsperiod</li>
                    <li>Data behålls enligt lagringsperioder i integritetspolicy</li>
                    <li>Begär fullständig dataradering via privacy@fokusnu.se</li>
                  </ol>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">9. Samtycke och cookie-hantering</h2>
              <div className="space-y-3">
                <p>
                  Genom att använda tjänsten samtycker du till vår användning av cookies och 
                  databehandling enligt vår <a href="/cookie-policy" className="text-accent hover:underline">Cookie Policy</a>.
                </p>

                <div className="bg-panel/30 p-4 rounded">
                  <h4 className="font-medium text-white mb-2">Hantera samtycke</h4>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Ändra cookie-inställningar när som helst</li>
                    <li>Återkalla samtycke för digital coaching</li>
                    <li>Justera marknadsföring och analytics-preferenser</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">10. Immateriella rättigheter</h2>
              <div className="space-y-3">
                <p>
                  Alla immateriella rättigheter till tjänsten, inklusive design, kod, AI-modeller 
                  och innehåll, tillhör FokusNu AB eller våra licensgivare.
                </p>

                <div className="bg-info/10 p-4 rounded-lg">
                  <h4 className="font-medium text-white mb-2">Ditt innehåll</h4>
                  <p>
                    Du behåller äganderätten till ditt innehåll men ger oss licens att använda 
                    det för att tillhandahålla tjänsten. Vi använder aldrig ditt innehåll för 
                    kommersiella ändamål utan ditt samtycke.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">11. Ändringar av villkor</h2>
              <div className="bg-warning/10 p-4 rounded-lg">
                <p className="mb-3">
                  Vi förbehåller oss rätten att ändra dessa villkor. Betydande ändringar 
                  kommer att kommuniceras:
                </p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Via e-post minst 30 dagar i förväg</li>
                  <li>Genom framträdande notis i tjänsten</li>
                  <li>Uppdaterat datum visas överst på sidan</li>
                </ul>
                <p className="mt-3 text-sm">
                  Fortsatt användning efter ändringar innebär acceptans av nya villkor.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">12. Tillämplig lag och tvister</h2>
              <div className="space-y-3">
                <p>
                  Dessa villkor styrs av svensk lag. Tvister ska i första hand lösas genom 
                  förhandling. Som konsument har du rätt att vända dig till Allmänna 
                  reklamationsnämnden (ARN).
                </p>

                <div className="bg-panel/30 p-4 rounded">
                  <h4 className="font-medium text-white mb-2">GDPR-klagomål</h4>
                  <p className="text-sm">
                    För dataskyddsklagomål kan du kontakta Integritetsskyddsmyndigheten (IMY) 
                    på imy@imy.se eller 08-657 61 00.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">13. Kontaktinformation</h2>
              <div className="bg-accent/10 p-6 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-white mb-2">Allmänna frågor</h4>
                    <p>📧 support@fokusnu.se</p>
                    <p>📞 [Telefonnummer]</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-white mb-2">Juridiska frågor</h4>
                    <p>📧 legal@fokusnu.se</p>
                    <p>📧 privacy@fokusnu.se (GDPR)</p>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-accent/20">
                  <p className="text-sm">
                    <strong>{COMPANY.name}</strong><br/>
                    Org.nr: {COMPANY.orgnr}<br/>
                    {COMPANY.address}<br/>
                    {COMPANY.zip} {COMPANY.city}
                  </p>
                </div>
              </div>
            </section>

            <div className="mt-8 pt-6 border-t border-gray-600">
              <p className="text-center text-sm text-gray-400">
                Dessa villkor efterlever svensk lag, EU:s GDPR och ePrivacy-direktivet
              </p>
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
}
