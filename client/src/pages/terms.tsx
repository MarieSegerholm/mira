import Layout from "@/components/Layout";

export default function Terms() {
  return (
    <Layout>
      <main className="container mx-auto px-4 py-8">
        <div className="glass-card rounded-2xl p-8 max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Användarvillkor</h1>
          
          <div className="space-y-6 text-gray-200">
            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Accepterande av villkor</h2>
              <p>
                Genom att använda FokusNu Mira accepterar du dessa användarvillkor i sin helhet. 
                Om du inte accepterar villkoren ska du inte använda tjänsten.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Beskrivning av tjänsten</h2>
              <p>
                FokusNu Mira är en digital coach-tjänst designad för att stötta personer med ADHD 
                genom personlig vägledning, progress-tracking och strategier för dagligt liv.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Användaransvar</h2>
              <p>Du förbinder dig att:</p>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Använda tjänsten på ett lagligt och etiskt sätt</li>
                <li>Inte dela ditt konto med andra</li>
                <li>Hålla din kontoinformation aktuell och korrekt</li>
                <li>Inte använda tjänsten för att skada andra användare</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Begränsningar</h2>
              <p>
                Mira är ett verktyg för stöd och ska inte ersätta professionell medicinsk rådgivning, 
                diagnos eller behandling. Vid allvarliga hälsoproblem, sök alltid professionell hjälp.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Krishantering</h2>
              <p>
                Om du har tankar om att skada dig själv eller andra, kontakta omedelbart:
              </p>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Akut: 112</li>
                <li>Mind Självmordslinjen: 90101</li>
                <li>Chatta på: mind.se</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Betalning och uppsägning</h2>
              <p>
                Prenumerationsavgifter debiteras månadsvis. Du kan säga upp din prenumeration 
                när som helst genom ditt konto. Uppsägning träder i kraft vid nästa faktureringsperiod.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Ändringar av villkor</h2>
              <p>
                Vi förbehåller oss rätten att ändra dessa villkor när som helst. 
                Betydande ändringar kommer att kommuniceras till användarna i förväg.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Kontakt</h2>
              <p>
                För frågor om dessa användarvillkor, kontakta oss på: support@fokusnu.se
              </p>
            </section>
          </div>
        </div>
      </main>
    </Layout>
  );
}
