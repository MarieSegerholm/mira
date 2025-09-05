import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import QuizQuestionComponent from '@/components/QuizQuestion';
import QuizResults from '@/components/QuizResults';
import QuizLoader from '@/components/QuizLoader';
import { QuizQuestion, QuizResult, loadQuizQuestions, saveQuizResults } from '@/lib/quizUtils';

export default function QuizPage() {
  const { toast } = useToast();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [quizStartTime, setQuizStartTime] = useState<Date>(new Date());
  const [questionStartTime, setQuestionStartTime] = useState<Date>(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [showCelebration, setShowCelebration] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [answerFeedback, setAnswerFeedback] = useState<string | null>(null);

  // Load quiz questions from external data
  const loadQuestions = async () => {
    try {
      const questions = await loadQuizQuestions();
      setQuestions(questions);
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load quiz questions:', error);
      toast({
        title: "Fel vid laddning",
        description: "Kunde inte ladda quiz-frågorna. Försök igen senare.",
        variant: "destructive"
      });
      
      // Use fallback questions
      const fallbackQuestions: QuizQuestion[] = [
        {
          id: '1',
          question: 'Vad kännetecknar ADHD primärt?',
          options: [
            'Enbart hyperaktivitet',
            'Uppmärksamhetsproblem, hyperaktivitet och impulsivitet',
            'Endast inlärningssvårigheter',
            'Social fobi'
          ],
          correctAnswer: 1,
          explanation: 'ADHD kännetecknas av tre huvudsymptom: uppmärksamhetsproblem, hyperaktivitet och impulsivitet. Alla tre behöver inte alltid vara närvarande.',
          category: 'grundkunskap'
        },
        {
          id: '2',
          question: 'Vad står ADHD för?',
          options: [
            'Attention Deficit Hyperactivity Disorder',
            'Attention Disorder and Hyperactivity',
            'Active Disorder of Hyperactivity',
            'Attention Development and Hyperactivity Disorder'
          ],
          correctAnswer: 0,
          explanation: 'ADHD står för Attention Deficit Hyperactivity Disorder, vilket på svenska betyder uppmärksamhetsstörning med hyperaktivitet.',
          category: 'grundkunskap'
        },
        {
          id: '3',
          question: 'ADHD är främst en störning i:',
          options: [
            'Muskelkoordination',
            'Syn och hörsel',
            'Hjärnans exekutiva funktioner',
            'Matsmältning'
          ],
          correctAnswer: 2,
          explanation: 'ADHD påverkar främst hjärnans exekutiva funktioner som planering, impulskontroll, uppmärksamhet och arbetsminne.',
          category: 'grundkunskap'
        }
      ];
      
      setQuestions(fallbackQuestions);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const currentQuestion = questions[currentQuestionIndex];

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return;

    const timeSpent = new Date().getTime() - questionStartTime.getTime();
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    const result: QuizResult = {
      questionId: currentQuestion.id,
      selectedAnswer,
      correct: isCorrect,
      timeSpent
    };

    const newResults = [...quizResults, result];
    setQuizResults(newResults);

    // Update correct count and show feedback
    if (isCorrect) {
      setCorrectCount(prev => prev + 1);
      setShowCelebration(true);
      setAnswerFeedback('🎉 Rätt svar! Bra jobbat!');
      
      // Show different celebration messages based on progress
      const correctMessages = [
        '🌟 Fantastiskt! Du är grym!',
        '🔥 Helt rätt! Fortsätt så!',
        '⭐ Perfekt! Du har koll!',
        '💪 Bra gjort! Du lär dig så bra!',
        '🎯 Bulls eye! Riktigt bra!'
      ];
      const randomMessage = correctMessages[Math.floor(Math.random() * correctMessages.length)];
      
      toast({
        title: randomMessage,
        description: currentQuestion.explanation,
        variant: "default"
      });
      
      setTimeout(() => setShowCelebration(false), 2000);
    } else {
      setAnswerFeedback('💡 Inte helt rätt, men bra försök!');
      toast({
        title: "Inte rätt den här gången",
        description: `Rätt svar: ${currentQuestion.options[currentQuestion.correctAnswer]}`,
        variant: "default"
      });
    }

    // Clear feedback after delay and continue
    setTimeout(() => {
      setAnswerFeedback(null);
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer(null);
        setQuestionStartTime(new Date());
      } else {
        setShowResult(true);
        handleSaveResults(newResults);
      }
    }, 1500);
  };

  const handleSaveResults = async (results: QuizResult[]) => {
    await saveQuizResults(results, questions, quizStartTime);
  };

  const handleRetakeQuiz = () => {
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setQuizResults([]);
    setShowResult(false);
    setQuizStartTime(new Date());
    setQuestionStartTime(new Date());
    setIsLoading(true);
    setShowCelebration(false);
    setCorrectCount(0);
    setAnswerFeedback(null);
    loadQuestions();
  };

  if (isLoading) {
    return <QuizLoader />;
  }

  if (showResult) {
    const score = quizResults.filter(r => r.correct).length;
    return (
      <QuizResults 
        score={score}
        totalQuestions={questions.length}
        results={quizResults}
        onRetake={handleRetakeQuiz}
      />
    );
  }

  if (!currentQuestion) {
    return <QuizLoader />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-2 sm:p-4 relative overflow-hidden">
      
      {/* Celebration overlay */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
          <div className="text-8xl animate-bounce">🎉</div>
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 via-green-400/20 to-blue-400/20 animate-pulse"></div>
          <div className="absolute top-1/4 left-1/4 text-4xl animate-spin">⭐</div>
          <div className="absolute bottom-1/4 right-1/4 text-4xl animate-bounce delay-300">🌟</div>
        </div>
      )}

      <QuizQuestionComponent
        question={currentQuestion}
        questionIndex={currentQuestionIndex}
        totalQuestions={questions.length}
        selectedAnswer={selectedAnswer}
        onAnswerSelect={handleAnswerSelect}
        onNext={handleNextQuestion}
        answerFeedback={answerFeedback}
      />
    </div>
  );
}