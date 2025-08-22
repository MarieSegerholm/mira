import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import MiraTabs from "@/components/ui/MiraTabs";
import StreakBar from "@/components/StreakBar";
import CycleCalendar from "@/components/CycleCalendar";
import HormoneInsights from "@/components/HormoneInsights";
import CalendarSync from "@/components/CalendarSync";
import MiraChat from "@/components/MiraChat";
import EmergencyKit from "@/components/EmergencyKit";
import { loadActiveTab, saveActiveTab } from "@/lib/themeManager";

export default function Home() {
  const [activeTab, setActiveTab] = useState('idag');

  useEffect(() => {
    const savedTab = loadActiveTab();
    setActiveTab(savedTab);
  }, []);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    saveActiveTab(tabId);
  };

  // Hero Section Component
  const HeroSection = () => (
    <section className="text-center py-12" data-testid="section-hero">
      <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
        Din personliga<br />
        <span className="text-fokus-yellow">ADHD-coach</span><br />
        som förstår dig
      </h1>
      <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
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
  );

  // Quick Stats Component
  const QuickStats = () => (
    <section className="grid md:grid-cols-3 gap-4" data-testid="section-stats">
      <div className="glass-card rounded-xl p-6 text-center" data-testid="card-total-chats">
        <div className="text-3xl font-bold text-fokus-pink" data-testid="text-total-chats">127</div>
        <div className="text-sm opacity-70">Samtal med Mira</div>
      </div>
      <div className="glass-card rounded-xl p-6 text-center" data-testid="card-streak-record">
        <div className="text-3xl font-bold text-fokus-purple" data-testid="text-streak-record">23</div>
        <div className="text-sm opacity-70">Dagar streak rekord</div>
      </div>
      <div className="glass-card rounded-xl p-6 text-center" data-testid="card-current-level">
        <div className="text-3xl font-bold text-fokus-yellow" data-testid="text-current-level">Level 3</div>
        <div className="text-sm opacity-70">Din nuvarande nivå</div>
      </div>
    </section>
  );

  // Placeholder components for empty tabs
  const HistorikContent = () => (
    <div className="glass-card rounded-xl p-8 text-center" data-testid="section-historik">
      <h2 className="text-2xl font-semibold mb-4">📊 Historik</h2>
      <p className="opacity-70 mb-6">
        Här kommer du kunna se dina tidigare loggar, trender och framsteg över tid.
      </p>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card p-6 rounded-xl">
          <h3 className="font-semibold mb-2 text-fokus-purple">Humörhistorik</h3>
          <p className="text-sm opacity-70">Kommande funktion</p>
        </div>
        <div className="glass-card p-6 rounded-xl">
          <h3 className="font-semibold mb-2 text-fokus-pink">Symtomtrender</h3>
          <p className="text-sm opacity-70">Kommande funktion</p>
        </div>
      </div>
    </div>
  );

  const tabs = [
    {
      id: 'idag',
      label: 'Idag',
      content: (
        <div className="space-y-8">
          <HeroSection />
          <StreakBar />
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold mb-4">⚡ Snabbövningar</h3>
              <EmergencyKit />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-4">📈 Dagens kort</h3>
              <QuickStats />
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'verktyg',
      label: 'Verktyg',
      content: (
        <div className="space-y-8">
          <section className="text-center py-8">
            <h2 className="text-3xl font-bold mb-4">🛠️ Verktyg</h2>
            <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
              Dina ADHD-verktyg och exportfunktioner
            </p>
          </section>
          <EmergencyKit />
          <CalendarSync />
        </div>
      )
    },
    {
      id: 'cykelkalender',
      label: 'Miras Cykelkalender',
      content: (
        <div className="space-y-8">
          <section className="text-center py-8">
            <h2 className="text-3xl font-bold mb-4">📅 Miras Cykelkalender</h2>
            <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
              Spåra din cykel och förstå dina hormonella mönster
            </p>
          </section>
          <CycleCalendar />
          <HormoneInsights />
        </div>
      )
    },
    {
      id: 'chatta',
      label: 'Chatta',
      content: (
        <div className="space-y-8">
          <section className="text-center py-8">
            <h2 className="text-3xl font-bold mb-4">💬 Chatta med Mira</h2>
            <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
              Din personliga ADHD-coach är redo att hjälpa
            </p>
          </section>
          <MiraChat />
        </div>
      )
    },
    {
      id: 'historik',
      label: 'Historik',
      content: (
        <div className="space-y-8">
          <section className="text-center py-8">
            <h2 className="text-3xl font-bold mb-4">📊 Historik</h2>
            <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
              Se dina framsteg och utveckling över tid
            </p>
          </section>
          <HistorikContent />
        </div>
      )
    }
  ];

  return (
    <Layout>
      <main className="container mx-auto px-4 py-8">
        <MiraTabs
          tabs={tabs}
          defaultTab={activeTab}
          onTabChange={handleTabChange}
          className="mb-8"
        />
      </main>

      {/* Footer with Policy Links */}
      <footer className="mt-16 py-12 text-center text-sm border-t border-white border-opacity-20">
        <div className="container mx-auto px-4">
          {/* FokusNu Section */}
          <div className="mb-12 max-w-md mx-auto">
            <div className="flex items-center justify-center gap-3 mb-4">
              <img 
                src="/attached_assets/FockusNu symbol_1755902377746.png" 
                alt="FokusNu butterfly symbol" 
                className="w-10 h-10"
              />
              <h3 className="text-fokus-blue text-2xl font-semibold">FokusNu</h3>
            </div>
            <p className="text-sm opacity-80 leading-relaxed">
              ADHD-coaching och verktyg för kvinnor som vill blomstra, inte bara överleva.
            </p>
            <div className="flex items-center justify-center gap-1 mt-3">
              <span className="text-red-400">❤️</span>
              <span className="text-sm opacity-70">Byggt med kärlek för ADHD-hjärnan</span>
            </div>
          </div>
          
          {/* Copyright */}
          <p className="mb-6 opacity-70">© 2024 FokusNu. Alla rättigheter förbehållna.</p>
          
          {/* Policy Links */}
          <div className="mb-8 space-x-6 opacity-70">
            <a href="/privacy" className="hover:opacity-100 transition-opacity" data-testid="link-privacy">Integritetspolicy</a>
            <a href="/terms" className="hover:opacity-100 transition-opacity" data-testid="link-terms">Användarvillkor</a>
            <a href="#" className="hover:opacity-100 transition-opacity" data-testid="link-contact">Kontakt</a>
          </div>
          
          {/* Important Disclaimer */}
          <div className="glass-card p-4 rounded-xl max-w-3xl mx-auto text-left">
            <div className="flex items-start gap-3">
              <span className="text-yellow-400 text-lg flex-shrink-0" role="img" aria-label="Varning">⚠️</span>
              <div>
                <p className="font-semibold text-yellow-400 mb-2">Viktigt:</p>
                <p className="text-sm opacity-80 leading-relaxed">
                  FokusNu ersätter inte professionell vård eller medicinsk behandling. Vi erbjuder coaching och stödverktyg, men vid allvarlig psykisk ohälsa bör du söka professionell hjälp. Kontakta alltid läkarvård eller psykiatrisk vård befinnan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </Layout>
  );
}
