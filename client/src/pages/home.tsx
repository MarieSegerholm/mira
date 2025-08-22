import Layout from "@/components/Layout";
import StreakBar from "@/components/StreakBar";
import CycleCalendar from "@/components/CycleCalendar";
import HormoneInsights from "@/components/HormoneInsights";
import CalendarSync from "@/components/CalendarSync";
import MiraChat from "@/components/MiraChat";
import EmergencyKit from "@/components/EmergencyKit";

export default function Home() {
  return (
    <Layout>
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Hero Section */}
        <section className="text-center py-12" data-testid="section-hero">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Din personliga<br />
            <span className="text-fokus-yellow">ADHD-coach</span><br />
            som förstår dig
          </h1>
          <p className="text-xl text-gray-200 mb-8 max-w-2xl mx-auto">
            Få personlig vägledning, spåra dina framsteg och upptäck strategier som fungerar för dig. Mira är här för att stötta dig varje dag.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button 
              className="bg-fokus-yellow text-gray-900 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-yellow-300 transition-colors w-full sm:w-auto"
              data-testid="button-start-trial"
            >
              Starta gratis provperiod
            </button>
            <button 
              className="glass-card px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white hover:bg-opacity-20 transition-all w-full sm:w-auto"
              data-testid="button-how-it-works"
            >
              Se hur det fungerar
            </button>
          </div>
        </section>

        <StreakBar />
        <CycleCalendar />
        <HormoneInsights />
        <CalendarSync />
        <MiraChat />
        <EmergencyKit />

        {/* Quick Stats */}
        <section className="grid md:grid-cols-3 gap-4" data-testid="section-stats">
          <div className="glass-card rounded-xl p-6 text-center" data-testid="card-total-chats">
            <div className="text-3xl font-bold text-fokus-pink" data-testid="text-total-chats">127</div>
            <div className="text-sm text-gray-300">Samtal med Mira</div>
          </div>
          <div className="glass-card rounded-xl p-6 text-center" data-testid="card-streak-record">
            <div className="text-3xl font-bold text-fokus-purple" data-testid="text-streak-record">23</div>
            <div className="text-sm text-gray-300">Dagar streak rekord</div>
          </div>
          <div className="glass-card rounded-xl p-6 text-center" data-testid="card-current-level">
            <div className="text-3xl font-bold text-fokus-yellow" data-testid="text-current-level">Level 3</div>
            <div className="text-sm text-gray-300">Din nuvarande nivå</div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-16 py-12 text-center text-gray-300 text-sm">
        <div className="container mx-auto px-4">
          <p className="mb-4">© 2024 FokusNu. Mira – din coach för ett bättre liv med ADHD.</p>
          <div className="space-x-6">
            <a href="/privacy" className="hover:text-white transition-colors" data-testid="link-privacy">Integritetspolicy</a>
            <a href="/terms" className="hover:text-white transition-colors" data-testid="link-terms">Användarvillkor</a>
            <a href="#" className="hover:text-white transition-colors" data-testid="link-contact">Kontakt</a>
          </div>
        </div>
      </footer>
    </Layout>
  );
}
