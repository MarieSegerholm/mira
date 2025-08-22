import Layout from "@/components/Layout";

export default function Privacy() {
  return (
    <Layout>
      <main className="container mx-auto px-4 py-8">
        <div className="glass-card rounded-2xl p-8 max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Integritetspolicy</h1>
          
          <div className="space-y-6 text-gray-200">
            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Insamling av personuppgifter</h2>
              <p>
                Vi samlar in endast nödvändiga personuppgifter för att tillhandahålla våra tjänster. 
                Detta inkluderar information som du frivilligt delar med oss genom användning av Mira.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Användning av uppgifter</h2>
              <p>
                Dina personuppgifter används för att:
              </p>
              <ul className="list-disc pl-6 mt-2 space-y-1">
                <li>Tillhandahålla personlig coaching och stöd</li>
                <li>Förbättra våra tjänster och användarupplevelse</li>
                <li>Kommunicera med dig om tjänstrelaterade frågor</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Delning av uppgifter</h2>
              <p>
                Vi delar aldrig dina personuppgifter med tredje part utan ditt uttryckliga samtycke, 
                förutom när det krävs enligt lag.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Säkerhet</h2>
              <p>
                Vi vidtar omfattande säkerhetsåtgärder för att skydda dina personuppgifter mot 
                obehörig åtkomst, förändring eller förstörelse.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Dina rättigheter</h2>
              <p>
                Du har rätt att begära tillgång till, rättelse eller radering av dina personuppgifter. 
                Kontakta oss för att utöva dessa rättigheter.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-4 text-white">Kontakt</h2>
              <p>
                För frågor om denna integritetspolicy, kontakta oss på: privacy@fokusnu.se
              </p>
            </section>
          </div>
        </div>
      </main>
    </Layout>
  );
}
