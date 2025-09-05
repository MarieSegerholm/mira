import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import MiraTabs from "@/components/ui/MiraTabs";
import StreakBar from "@/components/StreakBar";
import CycleCalendar from "@/components/CycleCalendar";
import HormoneInsights from "@/components/HormoneInsights";
import CalendarSync from "@/components/CalendarSync";
import EmergencyKit from "@/components/EmergencyKit";
import MiraPlanningTemplates from "@/components/MiraPlanningTemplates";
import { loadActiveTab, saveActiveTab } from "@/lib/themeManager";
import fokusNuLogo from "@/assets/fokusnu-logo.png";
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

// Import all extracted components
import HeroSection from "@/components/home/HeroSection";
import QuickStats from "@/components/home/QuickStats";
import EnergiNuContent from "@/components/home/EnergiNuContent";
import FokusNuContent from "@/components/home/FokusNuContent";
import MinaMonsterContent from "@/components/home/MinaMonsterContent";
import MinResaContent from "@/components/home/MinResaContent";
import FokusContent from "@/components/home/FokusContent";
import UpptackDigSjalvContent from "@/components/home/UpptackDigSjalvContent";
import SysterhoodContent from "@/components/home/SysterhoodContent";

export default function Home() {
  const [activeTab, setActiveTab] = useState('idag');
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (user) {
      // Use wouter navigation to avoid flash
      setLocation('/dashboard');
      return;
    }
    
    const savedTab = loadActiveTab();
    setActiveTab(savedTab);
  }, [user, setLocation]);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    saveActiveTab(tabId);
  };

  // Don't render anything while redirecting
  if (user) {
    return null;
  }

  // Tab content renderer
  const renderTabContent = () => {
    switch(activeTab) {
      case 'idag':
        return (
          <div className="space-y-8">
            <HeroSection />
            <QuickStats />
            <StreakBar />
          </div>
        );
      case 'energi-nu':
        return <EnergiNuContent />;
      case 'fokus-nu':
        return <FokusNuContent />;
      case 'mina-monster':
        return <MinaMonsterContent />;
      case 'min-resa':
        return <MinResaContent />;
      case 'cykel':
        return (
          <div className="space-y-8">
            <section className="text-center py-8">
              <h2 className="text-3xl font-bold mb-4">🌸 Menskalender</h2>
              <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
                Spåra din menscykel och förstå hur den påverkar dina ADHD-symtom
              </p>
            </section>
            <CycleCalendar />
            <HormoneInsights />
            <CalendarSync />
          </div>
        );
      case 'fokus':
        return <FokusContent />;
      case 'upptack-dig-sjalv':
        return <UpptackDigSjalvContent />;
      case 'emergency-kit':
        return <EmergencyKit />;
      case 'planning-templates':
        return <MiraPlanningTemplates />;
      case 'sisterhood':
        return <SysterhoodContent />;
      default:
        return (
          <div className="space-y-8">
            <HeroSection />
            <QuickStats />
            <StreakBar />
          </div>
        );
    }
  };

  const miraTabs = [
    {
      id: 'idag',
      label: '🏠 Idag',
      icon: '🏠',
      content: <div>Idag content</div>
    },
    {
      id: 'energi-nu',
      label: '⚡ Energi nu',
      icon: '⚡',
      content: <div>Energi content</div>
    },
    {
      id: 'fokus-nu',
      label: '🎯 Fokus nu',
      icon: '🎯',
      content: <div>Fokus content</div>
    },
    {
      id: 'mina-monster',
      label: '📊 Mina mönster',
      icon: '📊',
      content: <div>Monster content</div>
    },
    {
      id: 'min-resa',
      label: '🚀 Min resa',
      icon: '🚀',
      content: <div>Resa content</div>
    },
    {
      id: 'cykel',
      label: '🌸 Cykel',
      icon: '🌸',
      content: <div>Cykel content</div>
    },
    {
      id: 'fokus',
      label: '🎯 Fokus',
      icon: '🎯',
      content: <div>Fokus content</div>
    },
    {
      id: 'upptack-dig-sjalv',
      label: '🌈 Upptäck dig själv',
      icon: '🌈',
      content: <div>Upptäck content</div>
    },
    {
      id: 'emergency-kit',
      label: '🆘 Emergency Kit',
      icon: '🆘'
    },
    {
      id: 'planning-templates',
      label: '📋 Planering',
      icon: '📋'
    },
    {
      id: 'sisterhood',
      label: '💕 Systerhood',
      icon: '💕'
    }
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-4 space-y-8" data-testid="page-home">
        {/* Header */}
        <header className="text-center py-8" data-testid="header-main">
          <div className="flex items-center justify-center gap-4 mb-6">
            <img 
              src={fokusNuLogo}
              alt="FokusNu Logo"
              className="h-12 w-auto"
              data-testid="img-fokusnu-logo"
            />
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-fokus-pink via-fokus-purple to-fokus-blue bg-clip-text text-transparent">
                Mira
              </h1>
              <p className="text-sm opacity-60 new-theme-enabled:text-[var(--text-sm)] new-theme-enabled:text-[var(--color-muted-foreground)]">
                Powered by FokusNu
              </p>
            </div>
          </div>
        </header>

        {/* Navigation Tabs */}
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm -mx-4 px-4 py-4">
          <MiraTabs 
            tabs={miraTabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            data-testid="tabs-main-navigation"
          />
        </div>

        {/* Tab Content */}
        <main data-testid="main-content">
          {renderTabContent()}
        </main>

        {/* Footer */}
        <footer className="text-center py-8 border-t border-white/10" data-testid="footer-main">
          <div className="flex justify-center gap-6 mb-4 text-sm">
            <Link href="/privacy">
              <Button variant="link" className="text-gray-600 hover:text-gray-800" data-testid="link-privacy">
                Integritet
              </Button>
            </Link>
            <Link href="/terms">
              <Button variant="link" className="text-gray-600 hover:text-gray-800" data-testid="link-terms">
                Villkor
              </Button>
            </Link>
            <a
              href="https://fokusnu.se"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-600 hover:text-gray-800 transition-colors"
              data-testid="link-fokusnu"
            >
              Om FokusNu
            </a>
          </div>
          <p className="text-xs opacity-50 new-theme-enabled:text-[var(--text-xs)] new-theme-enabled:text-[var(--color-muted-foreground)]">
            © 2024 FokusNu. Utvecklad med kärlek för ADHD-community.
          </p>
        </footer>
      </div>
    </Layout>
  );
}