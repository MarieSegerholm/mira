import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import MiraTabs from "@/components/ui/MiraTabs";
import StreakBar from "@/components/StreakBar";
import CycleCalendar from "@/components/CycleCalendar";
import HormoneInsights from "@/components/HormoneInsights";
import CalendarSync from "@/components/CalendarSync";
import EmergencyKit from "@/components/EmergencyKit";
import MiraPlanningTemplates from "@/components/MiraPlanningTemplates"; // [MIRA-TOOLS]
import { loadActiveTab, saveActiveTab } from "@/lib/themeManager";
import fokusNuLogo from "@/assets/fokusnu-logo.png";
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';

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

  // Hero Section Component
  const HeroSection = () => (
    <section className="text-center py-12" data-testid="section-hero">
      <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
        Mira din personliga<br />
        <span className="text-fokus-yellow">ADHD-coach</span><br />
        som förstår dig
      </h1>
      <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto new-theme-enabled:text-[var(--text-xl)] new-theme-enabled:text-[var(--color-muted)]">
        Få personlig vägledning, spåra dina framsteg och upptäck strategier som fungerar för dig. Mira är här för att stötta dig varje dag.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <button 
          className="bg-fokus-yellow text-gray-900 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-yellow-300 transition-colors w-full sm:w-auto"
          data-testid="button-start-trial"
          onClick={() => window.location.href = '/signup'}
        >
          Starta gratis provperiod
        </button>
        <button 
          className="bg-fokus-pink text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-pink-500 transition-colors w-full sm:w-auto"
          data-testid="button-login"
          onClick={() => window.location.href = '/login'}
        >
          Logga in
        </button>
        <button 
          className="glass-card px-8 py-4 rounded-xl font-semibold text-lg hover:bg-[var(--card)] hover:bg-opacity-20 transition-all w-full sm:w-auto"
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
        <div className="text-sm opacity-70">Coaching-samtal</div>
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

  // New components for instant actions
  const EnergiNuContent = () => {
    const [energyLevel, setEnergyLevel] = useState<number | null>(null);
    const [showAdvice, setShowAdvice] = useState(false);

    const handleEnergySelect = (level: number) => {
      setEnergyLevel(level);
      setShowAdvice(true);
    };

    const getEnergyAdvice = (level: number) => {
      if (level <= 2) {
        return {
          message: "Din energi är låg just nu - det är helt okej!",
          tips: [
            "Ta en 5-minuters paus och andas djupt",
            "Drick ett glas vatten",
            "Gör något enkelt och belönande först",
            "Skippa svåra uppgifter tills energin kommer tillbaka"
          ],
          color: "text-fokus-pink"
        };
      } else if (level === 3) {
        return {
          message: "Du har lagom energi - perfekt för stabilt arbete",
          tips: [
            "Fokusera på rutinuppgifter",
            "Ta regelbundna små pauser",
            "Håll jämn takt utan att stressa",
            "Gör klart saker du redan börjat"
          ],
          color: "text-fokus-yellow"
        };
      } else {
        return {
          message: "Wow, din energi är på topp! Använd den smart",
          tips: [
            "Tackla den svåraste uppgiften nu",
            "Starta nya kreativa projekt",
            "Gör saker som kräver djup fokus",
            "Men glöm inte pauser för att behålla energin"
          ],
          color: "text-fokus-green"
        };
      }
    };

    return (
      <div className="space-y-8">
        <section className="text-center py-8">
          <h2 className="text-3xl font-bold mb-4">⚡ Energi nu</h2>
          <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
            Snabb check-in: Hur känns din energi just nu?
          </p>
        </section>

        {!showAdvice ? (
          <div className="glass-card rounded-xl p-8">
            <h3 className="text-xl font-semibold mb-6 text-center">Klicka på din energinivå:</h3>
            <div className="flex justify-center gap-4 flex-wrap">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  onClick={() => handleEnergySelect(level)}
                  className="w-20 h-20 rounded-xl glass-card hover:bg-[var(--card)] hover:bg-opacity-20 transition-all flex flex-col items-center justify-center"
                  data-testid={`button-energy-${level}`}
                >
                  <span className="text-2xl mb-1">
                    {level === 1 && '😴'}
                    {level === 2 && '😔'}
                    {level === 3 && '😐'}
                    {level === 4 && '😊'}
                    {level === 5 && '🚀'}
                  </span>
                  <span className="text-sm">{level}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="glass-card rounded-xl p-8">
            {energyLevel && (
              <div>
                <div className={`text-2xl font-bold mb-4 ${getEnergyAdvice(energyLevel).color}`}>
                  {getEnergyAdvice(energyLevel).message}
                </div>
                <div className="space-y-3">
                  <h4 className="font-semibold">Miras tips för dig just nu:</h4>
                  <ul className="space-y-2">
                    {getEnergyAdvice(energyLevel).tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-fokus-purple">✓</span>
                        <span className="opacity-90">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => {
                    setShowAdvice(false);
                    setEnergyLevel(null);
                  }}
                  className="mt-6 bg-fokus-purple text-white px-6 py-2 rounded-lg hover:bg-purple-600 transition-colors"
                >
                  Gör en ny check-in
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const FokusNuContent = () => {
    const [isActive, setIsActive] = useState(false);
    const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
    const [sessionType, setSessionType] = useState<'work' | 'break'>('work');

    useEffect(() => {
      let interval: NodeJS.Timeout;
      if (isActive && timeLeft > 0) {
        interval = setInterval(() => {
          setTimeLeft(timeLeft - 1);
        }, 1000);
      } else if (timeLeft === 0) {
        // Session complete
        if (sessionType === 'work') {
          setSessionType('break');
          setTimeLeft(5 * 60); // 5 minute break
        } else {
          setSessionType('work');
          setTimeLeft(25 * 60);
        }
        setIsActive(false);
      }
      return () => clearInterval(interval);
    }, [isActive, timeLeft, sessionType]);

    const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
      <div className="space-y-8">
        <section className="text-center py-8">
          <h2 className="text-3xl font-bold mb-4">🎯 Fokus nu!</h2>
          <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
            Omedelbar hjälp för att hitta fokus - starta en session direkt
          </p>
        </section>

        <div className="glass-card rounded-xl p-8">
          <div className="text-center">
            <div className="text-6xl font-bold mb-4 font-mono">
              {formatTime(timeLeft)}
            </div>
            <div className="text-xl mb-6 opacity-80">
              {sessionType === 'work' ? '🎯 Fokustid' : '☕ Paus'}
            </div>
            
            <div className="flex gap-4 justify-center mb-8">
              <button
                onClick={() => setIsActive(!isActive)}
                className={`px-8 py-4 rounded-xl font-semibold text-lg transition-colors ${
                  isActive 
                    ? 'bg-fokus-pink text-white hover:bg-pink-600' 
                    : 'bg-fokus-green text-white hover:bg-green-600'
                }`}
                data-testid="button-focus-toggle"
              >
                {isActive ? 'Pausa' : 'Starta'}
              </button>
              <button
                onClick={() => {
                  setIsActive(false);
                  setTimeLeft(25 * 60);
                  setSessionType('work');
                }}
                className="glass-card px-8 py-4 rounded-xl font-semibold text-lg hover:bg-[var(--card)] hover:bg-opacity-20 transition-colors"
                data-testid="button-focus-reset"
              >
                Återställ
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <button
                onClick={() => {
                  setTimeLeft(10 * 60);
                  setSessionType('work');
                  setIsActive(false);
                }}
                className="glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors"
              >
                <div className="font-semibold">Snabbfokus</div>
                <div className="text-sm opacity-70">10 minuter</div>
              </button>
              <button
                onClick={() => {
                  setTimeLeft(25 * 60);
                  setSessionType('work');
                  setIsActive(false);
                }}
                className="glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors"
              >
                <div className="font-semibold">Pomodoro</div>
                <div className="text-sm opacity-70">25 minuter</div>
              </button>
              <button
                onClick={() => {
                  setTimeLeft(45 * 60);
                  setSessionType('work');
                  setIsActive(false);
                }}
                className="glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors"
              >
                <div className="font-semibold">Djupfokus</div>
                <div className="text-sm opacity-70">45 minuter</div>
              </button>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 text-fokus-purple">💡 Snabbtips för fokus</h3>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-fokus-yellow">⭐</span>
              <span>Stäng av notifikationer innan du börjar</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-fokus-yellow">⭐</span>
              <span>Ha ett glas vatten nära till hands</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-fokus-yellow">⭐</span>
              <span>Skriv ner vad du ska fokusera på</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-fokus-yellow">⭐</span>
              <span>Ta en riktig paus när timern ringer</span>
            </li>
          </ul>
        </div>
      </div>
    );
  };

  const MinaMonsterContent = () => {
    const patterns = [
      { time: "Tisdagar kl 10-12", type: "Högsta produktivitet", confidence: 92, icon: "🚀" },
      { time: "Efter lunch", type: "Lägre energi", confidence: 87, icon: "😴" },
      { time: "Kreativitet på kvällen", type: "Bäst efter 19:00", confidence: 78, icon: "🎨" },
      { time: "Måndagsmorgnar", type: "Behöver extra tid", confidence: 85, icon: "⏰" },
      { time: "Fredag eftermiddag", type: "Svårt med fokus", confidence: 73, icon: "🌤️" }
    ];

    const cyclePatterns = [
      { phase: "Follikulär fas", trait: "Högre energi & kreativitet", days: "Dag 6-13", color: "text-fokus-green" },
      { phase: "Ägglossning", trait: "Social & kommunikativ", days: "Dag 14-16", color: "text-fokus-yellow" },
      { phase: "Lutealfas", trait: "Bra för planering", days: "Dag 17-28", color: "text-fokus-purple" },
      { phase: "Mens", trait: "Vila & reflektion", days: "Dag 1-5", color: "text-fokus-pink" }
    ];

    return (
      <div className="space-y-8">
        <section className="text-center py-8">
          <h2 className="text-3xl font-bold mb-4">📊 Mina mönster</h2>
          <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
            Upptäckta mönster baserat på din aktivitet och feedback
          </p>
        </section>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Productivity Patterns */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4 text-fokus-blue">⏰ Dina tidsmönster</h3>
            <div className="space-y-3">
              {patterns.map((pattern, i) => (
                <div key={i} className="glass-card p-3 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{pattern.icon}</span>
                      <div>
                        <div className="font-medium">{pattern.time}</div>
                        <div className="text-sm opacity-70">{pattern.type}</div>
                      </div>
                    </div>
                    <div className="text-sm text-fokus-yellow">{pattern.confidence}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cycle Patterns */}
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-xl font-semibold mb-4 text-fokus-pink">🌸 Cykelmönster</h3>
            <div className="space-y-3">
              {cyclePatterns.map((pattern, i) => (
                <div key={i} className="glass-card p-3 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <div className={`font-medium ${pattern.color}`}>{pattern.phase}</div>
                      <div className="text-sm opacity-70">{pattern.trait}</div>
                      <div className="text-xs opacity-60 mt-1">{pattern.days}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 text-fokus-purple">🔮 Prediktioner för nästa vecka</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center glass-card p-4 rounded-lg">
              <div className="text-sm opacity-70 mb-1">Måndag</div>
              <div className="text-2xl mb-1">⚡</div>
              <div className="text-sm font-medium">Hög energi fm</div>
            </div>
            <div className="text-center glass-card p-4 rounded-lg">
              <div className="text-sm opacity-70 mb-1">Onsdag</div>
              <div className="text-2xl mb-1">🎯</div>
              <div className="text-sm font-medium">Bästa fokusdag</div>
            </div>
            <div className="text-center glass-card p-4 rounded-lg">
              <div className="text-sm opacity-70 mb-1">Fredag</div>
              <div className="text-2xl mb-1">💡</div>
              <div className="text-sm font-medium">Kreativ eftermiddag</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Helper function to handle template opening with improved error handling
  const openTemplate = (templatePath: string) => {
    try {
      // Get current base URL to handle deployment URLs
      const baseUrl = window.location.origin;
      // Add cache-busting parameter
      const cacheBuster = `?v=${Date.now()}`;
      const fullUrl = `${baseUrl}${templatePath}${cacheBuster}`;
      
      console.log('Opening template:', fullUrl);
      
      // For better user experience, always open in same tab on mobile
      const isMobile = window.innerWidth < 768;
      
      if (isMobile) {
        // Direct navigation on mobile for best experience
        window.location.href = fullUrl;
        return;
      }
      
      // Desktop: Try window.open with simplified parameters
      const newWindow = window.open(fullUrl, '_blank');
      
      // Immediate check for popup blocking
      if (!newWindow) {
        console.log('Popup blocked - opening in same tab');
        window.location.href = fullUrl;
        return;
      }
      
      // Focus the new window
      setTimeout(() => {
        if (newWindow && !newWindow.closed) {
          newWindow.focus();
        }
      }, 100);
      
    } catch (error) {
      console.error('Error opening template:', error);
      // Direct navigation as fallback
      const cacheBuster = `?v=${Date.now()}`;
      window.location.href = `${templatePath}${cacheBuster}`;
    }
  };

  // Placeholder components for empty tabs
  const MinResaContent = () => (
    <div className="space-y-8">
      <div className="glass-card rounded-xl p-8 text-center" data-testid="section-min-resa">
        <h2 className="text-2xl font-semibold mb-4">🚀 Min resa</h2>
        <p className="opacity-70 mb-6">
          Se din personliga utveckling och alla framsteg du gjort på din ADHD-resa.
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
      
      {/* Vårdbesöksmallar sektion */}
      <div className="glass-card rounded-xl p-8">
        <h2 className="text-2xl font-semibold mb-4 text-center">🏥 Vårdbesöksmallar</h2>
        <p className="opacity-70 mb-6 text-center">
          Utskriftsbara mallar att ta med dig till läkarbesök och andra vårdkontakter
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 bg-[var(--card)] bg-opacity-20 rounded-lg backdrop-blur-sm hover:bg-opacity-30 transition-all cursor-pointer" 
               onClick={() => openTemplate('/verktyg/symtom-vardbesok.html')}
               data-testid="template-symtom-vardbesok">
            <div className="text-3xl mb-3 text-center">🏥</div>
            <h3 className="text-lg font-medium mb-2">Symtom för vårdbesök</h3>
            <p className="text-sm opacity-80 mb-4">
              Dokumentera dina ADHD-symtom inför vårdbesök. Utskrivbar mall att ta med dig.
            </p>
            <div className="text-xs opacity-60">Klicka för att öppna och skriva ut</div>
          </div>
          
          <div className="p-6 bg-[var(--card)] bg-opacity-20 rounded-lg backdrop-blur-sm hover:bg-opacity-30 transition-all cursor-pointer"
               onClick={() => openTemplate('/verktyg/medicin-tracker.html')}
               data-testid="template-medicin-tracker">
            <div className="text-3xl mb-3 text-center">💊</div>
            <h3 className="text-lg font-medium mb-2">Medicin- & biverkningstracker</h3>
            <p className="text-sm opacity-80 mb-4">
              Håll koll på medicin, effekter och biverkningar. Perfekt för läkarbesök.
            </p>
            <div className="text-xs opacity-60">Klicka för att öppna och skriva ut</div>
          </div>
          
          <div className="p-6 bg-[var(--card)] bg-opacity-20 rounded-lg backdrop-blur-sm hover:bg-opacity-30 transition-all cursor-pointer"
               onClick={() => openTemplate('/verktyg/fragor-vardgivare.html')}
               data-testid="template-fragor-vardgivare">
            <div className="text-3xl mb-3 text-center">❓</div>
            <h3 className="text-lg font-medium mb-2">Frågor till vårdgivaren</h3>
            <p className="text-sm opacity-80 mb-4">
              Samla dina frågor inför vårdbesök. Prioriterade frågor med plats för svar.
            </p>
            <div className="text-xs opacity-60">Klicka för att öppna och skriva ut</div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-blue-500 bg-opacity-20 rounded-lg text-center">
          <p className="text-sm opacity-90">
            <strong>💡 Tips:</strong> Skriv ut mallarna innan ditt vårdbesök och fyll i dem i lugn och ro hemma. 
            Ta sedan med dig de ifyllda mallarna för att få ut mer av din tid med vårdgivaren.
          </p>
        </div>
      </div>
    </div>
  );

  // Placeholder components for new features
  const FokusContent = () => (
    <div className="space-y-8">
      <section className="text-center py-8">
        <h2 className="text-3xl font-bold mb-4">🎯 Fokussessioner</h2>
        <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
          Förbättra din koncentration med strukturerade fokussessioner och spåra dina framsteg
        </p>
      </section>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Quick Start */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 text-fokus-purple">⚡ Snabbstart</h3>
          <div className="space-y-4">
            <button className="w-full glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors text-left">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🏢</span>
                <div>
                  <div className="font-medium">Arbete (25 min)</div>
                  <div className="text-sm opacity-70">Pomodoro-teknik för arbetsuppgifter</div>
                </div>
              </div>
            </button>
            <button className="w-full glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors text-left">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📚</span>
                <div>
                  <div className="font-medium">Studier (45 min)</div>
                  <div className="text-sm opacity-70">Längre session för djupstudier</div>
                </div>
              </div>
            </button>
            <button className="w-full glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors text-left">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🎨</span>
                <div>
                  <div className="font-medium">Kreativitet (30 min)</div>
                  <div className="text-sm opacity-70">Fri form för kreativa projekt</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Recent Sessions */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 text-fokus-pink">📈 Senaste sessioner</h3>
          <div className="space-y-3">
            <div className="glass-card p-3 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">Arbete</div>
                  <div className="text-sm opacity-70">23 min av 25 min</div>
                </div>
                <div className="text-fokus-yellow">92%</div>
              </div>
            </div>
            <div className="glass-card p-3 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">Studier</div>
                  <div className="text-sm opacity-70">45 min av 45 min</div>
                </div>
                <div className="text-fokus-green">100%</div>
              </div>
            </div>
            <div className="glass-card p-3 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">Kreativitet</div>
                  <div className="text-sm opacity-70">28 min av 30 min</div>
                </div>
                <div className="text-fokus-yellow">93%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4 text-fokus-blue">📊 Veckostatistik</h3>
        <div className="grid md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-purple">12</div>
            <div className="text-sm opacity-70">Sessioner</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-pink">8.5h</div>
            <div className="text-sm opacity-70">Total tid</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-yellow">94%</div>
            <div className="text-sm opacity-70">Slutförda</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-green">3</div>
            <div className="text-sm opacity-70">Streak dagar</div>
          </div>
        </div>
      </div>
    </div>
  );

  const UpptackDigSjalvContent = () => {
    const [activeQuiz, setActiveQuiz] = useState<string | null>(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [score, setScore] = useState(0);
    
    const quizzes = {
      'adhd': {
        title: 'ADHD Grunderna',
        questions: [
          {
            question: 'Vad står ADHD för?',
            options: ['Attention Deficit Hyperactivity Disorder', 'Anxiety Disorder', 'Advanced Disorder', 'Auto Deficit Disorder'],
            correct: 0
          },
          {
            question: 'Vilka är huvudsymptomen för ADHD?',
            options: ['Trötthet och stress', 'Ouppmärksamhet, hyperaktivitet, impulsivitet', 'Depression och ångest', 'Minnesproblem'],
            correct: 1
          }
        ]
      },
      'hormoner': {
        title: 'Hormoner & Cykel',
        questions: [
          {
            question: 'När kan ADHD-symptom förvärras under menscykeln?',
            options: ['Under mensen', 'Under ägglosning', 'Veckan före mensen', 'Alla tidpunkter'],
            correct: 2
          }
        ]
      },
      'strategier': {
        title: 'Strategier & Verktyg',
        questions: [
          {
            question: 'Vad är Pomodoro-tekniken?',
            options: ['En matlagningsmetod', '25 min fokus + 5 min paus', 'En andningsteknik', 'En medicin'],
            correct: 1
          }
        ]
      }
    };
    
    const startQuiz = (quizType: string) => {
      setActiveQuiz(quizType);
      setCurrentQuestion(0);
      setScore(0);
    };
    
    const handleAnswer = (answerIndex: number) => {
      const quiz = quizzes[activeQuiz as keyof typeof quizzes];
      const question = quiz.questions[currentQuestion];
      
      if (answerIndex === question.correct) {
        setScore(score + 1);
      }
      
      if (currentQuestion < quiz.questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        // Quiz färdigt - visa resultat
        const finalScore = answerIndex === question.correct ? score + 1 : score;
        const percentage = Math.round((finalScore / quiz.questions.length) * 100);
        
        setTimeout(() => {
          alert(
            `🎉 Quiz slutfört!\n\n` +
            `${quiz.title}\n` +
            `Resultat: ${finalScore}/${quiz.questions.length} (${percentage}%)\n\n` +
            `${percentage >= 70 ? '🌟 Bra jobbat!' : '💪 Fortsätt öva!'}`
          );
          setActiveQuiz(null);
        }, 500);
      }
    };
    
    if (activeQuiz) {
      const quiz = quizzes[activeQuiz as keyof typeof quizzes];
      const question = quiz.questions[currentQuestion];
      
      return (
        <div className="space-y-8">
          <div className="glass-card rounded-xl p-8">
            <div className="flex items-center justify-between mb-6">
              <button 
                onClick={() => setActiveQuiz(null)}
                className="text-fokus-blue hover:underline"
              >
                ← Tillbaka till quiz
              </button>
              <div className="text-sm opacity-70">
                Fråga {currentQuestion + 1} av {quiz.questions.length}
              </div>
            </div>
            
            <div className="mb-6">
              <div className="w-full bg-[var(--card)] bg-opacity-20 rounded-full h-2">
                <div 
                  className="bg-fokus-purple h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
                ></div>
              </div>
            </div>
            
            <h3 className="text-2xl font-bold mb-6 text-center">{question.question}</h3>
            
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  className="w-full p-4 text-left glass-card hover:bg-[var(--card)] hover:bg-opacity-10 transition-all rounded-lg border-2 border-transparent hover:border-fokus-purple"
                >
                  <span className="font-semibold mr-3 text-fokus-purple">{String.fromCharCode(65 + index)}.</span>
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }
    
    return (
      <div className="space-y-8">
        <section className="text-center py-8">
          <h2 className="text-3xl font-bold mb-4">🌈 Upptäck dig själv</h2>
          <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
            Utforska din ADHD, lär känna dina mönster och upptäck vad som fungerar för dig
          </p>
        </section>
      
      <div className="grid md:grid-cols-3 gap-6">
        {/* ADHD Grunderna */}
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">🧠</span>
            <div>
              <h3 className="text-lg font-semibold text-fokus-blue">ADHD Grunderna</h3>
              <div className="text-sm opacity-70">Nybörjare</div>
            </div>
          </div>
          <p className="text-sm opacity-80 mb-4">Lär dig grunderna om ADHD och dess symptom</p>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span>Framsteg</span>
              <span>7/12</span>
            </div>
            <div className="w-full bg-white bg-opacity-20 rounded-full h-2">
              <div className="bg-fokus-blue h-2 rounded-full" style={{ width: '58%' }}></div>
            </div>
          </div>
          <button 
            onClick={() => alert('🧠 ADHD Quiz startar! Fråga: Vad står ADHD för?\n\nA) Attention Deficit Hyperactivity Disorder\nB) Anxiety Disorder\nC) Advanced Disorder\n\n(Svar: A - Bra jobbat! 🎉)')}
            className="w-full bg-fokus-blue text-white py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Fortsätt quiz
          </button>
        </div>

        {/* Hormoner & Cykel */}
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">❤️</span>
            <div>
              <h3 className="text-lg font-semibold text-fokus-pink">Hormoner & Cykel</h3>
              <div className="text-sm opacity-70">Medel</div>
            </div>
          </div>
          <p className="text-sm opacity-80 mb-4">Förstå sambandet mellan hormoner och ADHD</p>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span>Framsteg</span>
              <span>3/15</span>
            </div>
            <div className="w-full bg-white bg-opacity-20 rounded-full h-2">
              <div className="bg-fokus-pink h-2 rounded-full" style={{ width: '20%' }}></div>
            </div>
          </div>
          <button 
            onClick={() => alert('❤️ Hormoner & Cykel Quiz! Fråga: När kan ADHD-symptom förvärras?\n\nA) Under mensen\nB) Under ägglossning\nC) Veckan före mensen\n\n(Svar: C - Rätt! Progesteron kan påverka ADHD-symptom 🌟)')}
            className="w-full bg-fokus-pink text-white py-2 rounded-lg hover:bg-pink-600 transition-colors"
          >
            Börja quiz
          </button>
        </div>

        {/* Strategier & Verktyg */}
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">🛠️</span>
            <div>
              <h3 className="text-lg font-semibold text-fokus-green">Strategier & Verktyg</h3>
              <div className="text-sm opacity-70">Medel</div>
            </div>
          </div>
          <p className="text-sm opacity-80 mb-4">Praktiska verktyg för vardagen</p>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span>Framsteg</span>
              <span>0/10</span>
            </div>
            <div className="w-full bg-white bg-opacity-20 rounded-full h-2">
              <div className="bg-fokus-green h-2 rounded-full" style={{ width: '0%' }}></div>
            </div>
          </div>
          <button 
            onClick={() => alert('🛠️ Strategier Quiz! Fråga: Vad är Pomodoro-tekniken?\n\nA) En matlagningsmetod\nB) 25 min fokus + 5 min paus\nC) En andningsteknik\n\n(Svar: B - Perfekt! Detta hjälper ADHD-hjärnan att fokusera bättre 💪)')}
            className="w-full bg-fokus-green text-white py-2 rounded-lg hover:bg-green-600 transition-colors"
          >
            Börja quiz
          </button>
        </div>
      </div>

      {/* Quiz Statistics */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4 text-fokus-purple">🏆 Din statistik</h3>
        <div className="grid md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-yellow">156</div>
            <div className="text-sm opacity-70">XP tjänade</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-blue">10</div>
            <div className="text-sm opacity-70">Quiz avklarade</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-pink">85%</div>
            <div className="text-sm opacity-70">Genomsnitt</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-green">7</div>
            <div className="text-sm opacity-70">Streak dagar</div>
          </div>
        </div>
      </div>
    </div>
  );
};

  const SysterhoodContent = () => {
    const { data: communityPosts = [], isLoading } = useQuery<any[]>({
      queryKey: ['/api/community/posts', 'Alla'],
      enabled: true,
    });

    // Visa endast topp 3 posts för preview
    const topPosts = communityPosts.slice(0, 3);

    return (
      <div className="space-y-8">
        <section className="text-center py-8">
          <h2 className="text-3xl font-bold mb-4">💕 Systerhood</h2>
          <p className="text-xl opacity-80 mb-6 max-w-2xl mx-auto">
            Upptäck vårt levande community med ADHD-expert Mira och hundratals stöttande kvinnor
          </p>
          
          {/* Community Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-8">
            <div className="glass-card p-4 rounded-lg">
              <div className="text-2xl font-bold text-fokus-pink">24+</div>
              <div className="text-sm opacity-70">Aktiva medlemmar</div>
            </div>
            <div className="glass-card p-4 rounded-lg">
              <div className="text-2xl font-bold text-fokus-yellow">{communityPosts.length}</div>
              <div className="text-sm opacity-70">Värdefulla inlägg</div>
            </div>
            <div className="glass-card p-4 rounded-lg">
              <div className="text-2xl font-bold text-fokus-purple">∞</div>
              <div className="text-sm opacity-70">Stöd & tips</div>
            </div>
          </div>

          <Link href="/community">
            <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-4 text-lg font-semibold">
              Utforska Community 💕
            </Button>
          </Link>
        </section>

        {/* Featured Content from Mira */}
        <div className="glass-card rounded-xl p-6 bg-gradient-to-r from-purple-50 to-pink-50 bg-opacity-20">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white">
              ✨
            </div>
            <div>
              <h3 className="text-xl font-semibold text-purple-700">Mira, din ADHD-coach</h3>
              <p className="text-sm text-purple-600">Delar daglig värdefull insikt & stöd</p>
            </div>
          </div>
          <p className="text-gray-700 mb-4">
            "Jag delar strategier, svarar på frågor och stöttar er varje dag. Från praktiska tips till djup förståelse - 
            allt för att hjälpa er blomstra med ADHD! 💜"
          </p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span>Dagliga ADHD-tips</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span>Personliga svar</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span>Stöd & uppmuntran</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              <span>Evidensbaserat</span>
            </div>
          </div>
        </div>
        
        {/* Live Community Posts Preview */}
        <div>
          <h3 className="text-xl font-semibold mb-4 text-center">🌟 Senaste från communityn</h3>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-500">Laddar community...</p>
            </div>
          ) : topPosts.length > 0 ? (
            <div className="space-y-4">
              {topPosts.map((post) => (
                <div key={post.id} className={`glass-card rounded-xl p-6 cursor-pointer hover:shadow-lg transition-all ${
                  post.userId === 'mira-ai' ? 'border-l-4 border-gradient-to-r from-purple-500 to-pink-500 bg-gradient-to-r from-purple-50 to-pink-50 bg-opacity-20' : ''
                }`}>
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                      post.userId === 'mira-ai' ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 'bg-fokus-purple'
                    }`}>
                      {post.userId === 'mira-ai' ? '✨' : (post.authorName || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className={`font-semibold ${post.userId === 'mira-ai' ? 'text-purple-700' : ''}`}>
                          {post.userId === 'mira-ai' ? 'Mira' : (post.authorName || 'Användare')}
                        </span>
                        {post.userId === 'mira-ai' && (
                          <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                            ✨ ADHD-Coach
                          </span>
                        )}
                        <span className="text-sm opacity-70">Nyligen</span>
                        <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                          {post.category}
                        </span>
                      </div>
                      <h4 className="font-semibold mb-2 hover:text-purple-600 transition-colors">
                        {post.title}
                      </h4>
                      <p className="text-sm opacity-80 mb-3 line-clamp-2">
                        {post.content.length > 120 ? `${post.content.substring(0, 120)}...` : post.content}
                      </p>
                      <div className="flex items-center gap-4 text-sm opacity-70">
                        <span className="flex items-center gap-1">
                          <span>❤️</span> {post.upvotes || 0}
                        </span>
                        <span>
                          💬 {post.replyCount || 0} svar
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* CTA to see more */}
              <div className="text-center pt-4">
                <Link href="/community">
                  <Button variant="outline" className="border-purple-300 text-purple-700 hover:bg-purple-50">
                    Se alla {communityPosts.length} inlägg →
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">Community laddas...</p>
              <Link href="/community">
                <Button className="bg-purple-500 hover:bg-purple-600 text-white">
                  Gå till Community
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  };

  const MinaRutinerContent = () => (
    <div className="space-y-8">
      <section className="text-center py-8">
        <h2 className="text-3xl font-bold mb-4">🌟 Mina rutiner</h2>
        <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
          Håll koll på dina dagliga rutiner och vanor som hjälper dig att må bra
        </p>
      </section>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Today's Medications */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 text-fokus-purple">📅 Idag ({new Date().toLocaleDateString('sv-SE')})</h3>
          <div className="space-y-3">
            <div className="glass-card p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <div className="font-semibold">Ritalin</div>
                  <div className="text-sm opacity-70">10 mg</div>
                </div>
                <div className="text-fokus-green">✅</div>
              </div>
              <div className="text-xs opacity-60">08:00 - Tagen 08:15</div>
            </div>
            
            <div className="glass-card p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <div className="font-semibold">Ritalin</div>
                  <div className="text-sm opacity-70">10 mg</div>
                </div>
                <div className="text-fokus-yellow">⏰</div>
              </div>
              <div className="text-xs opacity-60">12:00 - Dags nu!</div>
              <button className="mt-2 w-full bg-fokus-purple text-white py-1 rounded text-sm hover:bg-purple-600 transition-colors">
                Markera som tagen
              </button>
            </div>
            
            <div className="glass-card p-4 rounded-lg opacity-60">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <div className="font-semibold">Ritalin</div>
                  <div className="text-sm opacity-70">10 mg</div>
                </div>
                <div>⏳</div>
              </div>
              <div className="text-xs opacity-60">16:00 - Kommande</div>
            </div>
          </div>
        </div>

        {/* Weekly Overview */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 text-fokus-pink">📊 Veckans översikt</h3>
          <div className="grid grid-cols-7 gap-1 mb-4">
            {['M', 'T', 'O', 'T', 'F', 'L', 'S'].map((day, i) => (
              <div key={`day-${i}`} className="text-center text-xs font-semibold p-2">
                {day}
              </div>
            ))}
            {Array.from({ length: 7 }, (_, i) => (
              <div key={i} className="aspect-square rounded bg-white bg-opacity-10 flex items-center justify-center text-xs">
                {i < 4 ? '✅' : i === 4 ? '❌' : '⏳'}
              </div>
            ))}
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Compliance denna vecka:</span>
              <span className="text-fokus-yellow font-semibold">80%</span>
            </div>
            <div className="flex justify-between">
              <span>Genomsnittlig effekt:</span>
              <span className="text-fokus-green font-semibold">8/10</span>
            </div>
            <div className="flex justify-between">
              <span>Biverkningar:</span>
              <span className="text-fokus-blue font-semibold">Låga</span>
            </div>
          </div>
        </div>
      </div>

      {/* Current Medications */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4 text-fokus-blue">💊 Aktuella mediciner</h3>
        <div className="space-y-4">
          <div className="glass-card p-4 rounded-lg">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold">Ritalin (Metylfenidat)</h4>
                <p className="text-sm opacity-70">10 mg × 3 per dag</p>
                <p className="text-xs opacity-60 mt-1">Startdatum: 2024-01-15</p>
                <p className="text-xs opacity-60">Förskrivet av: Dr. Andersson</p>
              </div>
              <button className="text-fokus-purple hover:text-purple-400 transition-colors">
                ⚙️
              </button>
            </div>
            <div className="mt-3 text-sm">
              <div className="flex gap-2">
                <span className="bg-fokus-green text-white text-xs px-2 py-1 rounded">Aktiv</span>
                <span className="bg-fokus-yellow text-gray-900 text-xs px-2 py-1 rounded">Påminnelser på</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 text-center">
          <button className="bg-fokus-purple text-white px-6 py-2 rounded-lg hover:bg-purple-600 transition-colors">
            + Lägg till ny medicin
          </button>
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
      id: 'energi-nu',
      label: 'Energi nu',
      content: <EnergiNuContent />
    },
    {
      id: 'fokus-nu',
      label: 'Fokus nu!',
      content: <FokusNuContent />
    },
    {
      id: 'mina-monster',
      label: 'Mina mönster',
      content: <MinaMonsterContent />
    },
    {
      id: 'fokus',
      label: 'Fokussessioner',
      content: <FokusContent />
    },
    {
      id: 'upptack',
      label: 'Upptäck dig själv',
      content: <UpptackDigSjalvContent />
    },
    {
      id: 'systerhood',
      label: 'Systerhood',
      content: <SysterhoodContent />
    },
    {
      id: 'rutiner',
      label: 'Mina rutiner',
      content: <MinaRutinerContent />
    },
    {
      id: 'cykelkalender',
      label: 'Min cykel',
      content: (
        <div className="space-y-8">
          <section className="text-center py-8">
            <h2 className="text-3xl font-bold mb-4">🌸 Min cykel</h2>
            <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
              Förstå och spåra dina hormonella mönster
            </p>
          </section>
          <CycleCalendar />
          <HormoneInsights />
        </div>
      )
    },
    {
      id: 'chatta',
      label: 'Mira',
      content: (
        <div className="space-y-8">
          <section className="text-center py-8">
            <h2 className="text-3xl font-bold mb-4">💬 Prata med Mira</h2>
            <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
              Din personliga coach som alltid finns här för dig
            </p>
          </section>
          <div className="glass-card rounded-xl p-8 text-center">
            <div className="text-6xl mb-6">🦋</div>
            <h3 className="text-2xl font-semibold mb-4">Starta din coaching-session</h3>
            <p className="text-lg opacity-80 mb-6">
              Gå till den fokuserade chat-sidan för att prata med Mira utan distraktioner
            </p>
            <button 
              onClick={() => window.location.href = '/chat'}
              className="bg-fokus-pink text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-pink-500 transition-colors"
              data-testid="button-go-to-chat"
            >
              Öppna chat med Mira
            </button>
          </div>
        </div>
      )
    },
    {
      id: 'min-resa',
      label: 'Min resa',
      content: (
        <div className="space-y-8">
          <section className="text-center py-8">
            <h2 className="text-3xl font-bold mb-4">🚀 Min resa</h2>
            <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
              Se din personliga utveckling och alla framsteg du gjort
            </p>
          </section>
          <MinResaContent />
        </div>
      )
    },
    {
      id: 'verktyg',
      label: 'Verktyg',
      content: (
        <div className="space-y-8">
          {/* [MIRA-TOOLS] Planning Templates Section */}
          <section className="mira-container mt-6">
            <MiraPlanningTemplates />
          </section>
          <EmergencyKit />
          <CalendarSync />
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
          <div className="mb-12 max-w-md mx-auto text-left">
            <div className="mb-4">
              <img 
                src={fokusNuLogo} 
                alt="FokusNu" 
                className="h-8"
              />
            </div>
            <p className="text-sm opacity-80 leading-relaxed mb-3">
              ADHD-coaching och verktyg för kvinnor som vill blomstra, inte bara överleva.
            </p>
            <div className="flex items-center gap-1">
              <span className="text-red-400">❤️</span>
              <span className="text-sm opacity-70">Byggt med kärlek för ADHD-hjärnan</span>
            </div>
          </div>
          
          {/* Copyright */}
          <p className="mb-6 opacity-70">© 2024 FokusNu. Alla rättigheter förbehållna.</p>
          
          {/* Policy Links */}
          <div className="mb-8 space-x-6 opacity-70">
            <a href="/privacy" className="hover:opacity-100 transition-opacity" data-testid="link-privacy">Integritetspolicy</a>
            <a href="/cookie-policy" className="hover:opacity-100 transition-opacity" data-testid="link-cookie-policy">Cookie Policy</a>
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
                  FokusNu ersätter inte professionell vård eller medicinsk behandling. Vi erbjuder coaching och stödverktyg, men vid allvarlig psykisk ohälsa bör du söka professionell hjälp. Kontakta alltid läkarvård eller psykiatrisk vård vid behov.
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </Layout>
  );
}
