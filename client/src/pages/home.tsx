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
import fokusNuLogo from "@/assets/fokusnu-logo.png";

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
        Mira din personliga<br />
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
            <button className="w-full glass-card p-4 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors text-left">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🏢</span>
                <div>
                  <div className="font-medium">Arbete (25 min)</div>
                  <div className="text-sm opacity-70">Pomodoro-teknik för arbetsuppgifter</div>
                </div>
              </div>
            </button>
            <button className="w-full glass-card p-4 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors text-left">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📚</span>
                <div>
                  <div className="font-medium">Studier (45 min)</div>
                  <div className="text-sm opacity-70">Längre session för djupstudier</div>
                </div>
              </div>
            </button>
            <button className="w-full glass-card p-4 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors text-left">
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

  const QuizContent = () => {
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
              <div className="w-full bg-white bg-opacity-20 rounded-full h-2">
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
                  className="w-full p-4 text-left glass-card hover:bg-white hover:bg-opacity-10 transition-all rounded-lg border-2 border-transparent hover:border-fokus-purple"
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
          <h2 className="text-3xl font-bold mb-4">🧠 Kunskapsquiz</h2>
          <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
            Lär dig mer om ADHD, hormoner och strategier genom interaktiva quiz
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

  const CommunityContent = () => (
    <div className="space-y-8">
      <section className="text-center py-8">
        <h2 className="text-3xl font-bold mb-4">👥 Community</h2>
        <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
          Dela erfarenheter, hitta stöd och lär av andra med ADHD
        </p>
      </section>
      
      {/* Post Categories */}
      <div className="flex flex-wrap gap-3 justify-center">
        {['Alla', 'Tips', 'Stöd', 'Fira framsteg', 'Frågor'].map((category) => (
          <button
            key={category}
            className={`px-4 py-2 rounded-full transition-colors ${
              category === 'Alla' 
                ? 'bg-fokus-purple text-white' 
                : 'glass-card hover:bg-white hover:bg-opacity-20'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Sample Posts */}
      <div className="space-y-4">
        {/* Post 1 */}
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-fokus-purple rounded-full flex items-center justify-center text-white font-semibold">
              A
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold">Anna</span>
                <span className="text-sm opacity-70">2 timmar sedan</span>
                <span className="bg-fokus-green text-white text-xs px-2 py-1 rounded-full">Tips</span>
              </div>
              <h4 className="font-semibold mb-2">Min morgonrutin som räddat min produktivitet ✨</h4>
              <p className="text-sm opacity-80 mb-3">
                Hej alla! Jag har kämpat med morgnar i åratal, men efter mycket experimenterande har jag hittat en rutin som faktiskt fungerar...
              </p>
              <div className="flex items-center gap-4 text-sm opacity-70">
                <button className="flex items-center gap-1 hover:text-fokus-pink transition-colors">
                  <span>❤️</span> 23
                </button>
                <button className="hover:text-fokus-blue transition-colors">
                  💬 12 svar
                </button>
                <button className="hover:text-fokus-yellow transition-colors">
                  📤 Dela
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Post 2 */}
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-fokus-pink rounded-full flex items-center justify-center text-white font-semibold">
              M
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold">Maria</span>
                <span className="text-sm opacity-70">5 timmar sedan</span>
                <span className="bg-fokus-yellow text-gray-900 text-xs px-2 py-1 rounded-full">Fira framsteg</span>
              </div>
              <h4 className="font-semibold mb-2">Första veckan med medicin - så tacksam! 🎉</h4>
              <p className="text-sm opacity-80 mb-3">
                Jag är så rörd av alla era stöttande meddelanden häromdagen. Idag är det exakt en vecka sedan jag började med medicin och...
              </p>
              <div className="flex items-center gap-4 text-sm opacity-70">
                <button className="flex items-center gap-1 hover:text-fokus-pink transition-colors">
                  <span>❤️</span> 47
                </button>
                <button className="hover:text-fokus-blue transition-colors">
                  💬 28 svar
                </button>
                <button className="hover:text-fokus-yellow transition-colors">
                  📤 Dela
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Post 3 */}
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-fokus-blue rounded-full flex items-center justify-center text-white font-semibold">
              S
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold">Sofia</span>
                <span className="text-sm opacity-70">1 dag sedan</span>
                <span className="bg-fokus-purple text-white text-xs px-2 py-1 rounded-full">Frågor</span>
              </div>
              <h4 className="font-semibold mb-2">Hur hanterar ni PMS + ADHD-symptom? 😩</h4>
              <p className="text-sm opacity-80 mb-3">
                Jag märker att mina ADHD-symptom blir så mycket värre veckan innan mensen. Känner någon igen sig? Har ni några strategier som hjälper?
              </p>
              <div className="flex items-center gap-4 text-sm opacity-70">
                <button className="flex items-center gap-1 hover:text-fokus-pink transition-colors">
                  <span>❤️</span> 15
                </button>
                <button className="hover:text-fokus-blue transition-colors">
                  💬 34 svar
                </button>
                <button className="hover:text-fokus-yellow transition-colors">
                  📤 Dela
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* New Post Button */}
      <div className="text-center">
        <button className="bg-fokus-purple text-white px-8 py-3 rounded-xl font-semibold hover:bg-purple-600 transition-colors">
          + Skapa nytt inlägg
        </button>
      </div>
    </div>
  );

  const MedicinContent = () => (
    <div className="space-y-8">
      <section className="text-center py-8">
        <h2 className="text-3xl font-bold mb-4">💊 Medicinspårning</h2>
        <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
          Håll koll på dina mediciner, spåra effekter och sätt påminnelser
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
      id: 'fokus',
      label: 'Fokussessioner',
      content: <FokusContent />
    },
    {
      id: 'quiz',
      label: 'Kunskapsquiz',
      content: <QuizContent />
    },
    {
      id: 'community',
      label: 'Community',
      content: <CommunityContent />
    },
    {
      id: 'medicin',
      label: 'Medicinspårning',
      content: <MedicinContent />
    },
    {
      id: 'cykelkalender',
      label: 'Cykelkalender',
      content: (
        <div className="space-y-8">
          <section className="text-center py-8">
            <h2 className="text-3xl font-bold mb-4">📅 Cykelkalender</h2>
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
