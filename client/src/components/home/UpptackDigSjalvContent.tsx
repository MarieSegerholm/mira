import { useState } from 'react';

export default function UpptackDigSjalvContent() {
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
            onClick={() => startQuiz('adhd')}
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
            onClick={() => startQuiz('hormoner')}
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
            onClick={() => startQuiz('strategier')}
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
}