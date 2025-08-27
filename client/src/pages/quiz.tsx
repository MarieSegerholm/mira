import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Brain, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase, isSupabaseDemo } from '@/lib/supabase';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: string;
}

interface QuizResult {
  questionId: string;
  selectedAnswer: number;
  correct: boolean;
  timeSpent: number;
}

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

  // Load quiz questions from Supabase or demo data
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        // In demo mode, use sample questions directly
        if (isSupabaseDemo) {
          console.log('📡 Demo mode: Using sample quiz questions');
          const sampleQuestions: QuizQuestion[] = [
            {
              id: 'q1',
              question: 'Vilken teknik kan hjälpa med ADHD-fokus?',
              options: ['Pomodoro-teknik', 'Multitasking', 'Långa arbetspass', 'Ingen paus'],
              correctAnswer: 0,
              explanation: 'Pomodoro-tekniken med korta fokusblock och pauser är särskilt effektiv för ADHD.',
              category: 'fokus'
            },
            {
              id: 'q2', 
              question: 'Vad påverkar ADHD-symtom hos kvinnor?',
              options: ['Väder', 'Hormoncykeln', 'Årstid', 'Kost'],
              correctAnswer: 1,
              explanation: 'Hormoncykeln påverkar kraftigt ADHD-symtom, särskilt under menstruation och PMS.',
              category: 'hormon'
            },
            {
              id: 'q3',
              question: 'Bästa sättet att hantera ADHD-stress?',
              options: ['Ignorera det', 'Andningsövningar', 'Mer kaffe', 'Jobba hårdare'],
              correctAnswer: 1,
              explanation: 'Andningsövningar aktiverar parasympatiska nervsystemet och lugnar ADHD-hjärnan.',
              category: 'stress'
            }
          ];
          setQuestions(sampleQuestions);
          setIsLoading(false);
          return;
        }

        console.log('📡 Loading quiz questions from Supabase');
        const { data, error } = await supabase
          .from('quiz_questions')
          .select('*')
          .eq('active', true)
          .limit(10);

        if (error) {
          console.error('📡 Supabase error loading quiz questions:', error);
          // Fallback to sample questions if DB error
          const sampleQuestions: QuizQuestion[] = [
            {
              id: 'q1',
              question: 'Vilken teknik kan hjälpa med ADHD-fokus?',
              options: ['Pomodoro-teknik', 'Multitasking', 'Långa arbetspass', 'Ingen paus'],
              correctAnswer: 0,
              explanation: 'Pomodoro-tekniken med korta fokusblock och pauser är särskilt effektiv för ADHD.',
              category: 'fokus'
            },
            {
              id: 'q2', 
              question: 'Vad påverkar ADHD-symtom hos kvinnor?',
              options: ['Väder', 'Hormoncykeln', 'Årstid', 'Kost'],
              correctAnswer: 1,
              explanation: 'Hormoncykeln påverkar kraftigt ADHD-symtom, särskilt under menstruation och PMS.',
              category: 'hormon'
            },
            {
              id: 'q3',
              question: 'Bästa sättet att hantera ADHD-stress?',
              options: ['Ignorera det', 'Andningsövningar', 'Mer kaffe', 'Jobba hårdare'],
              correctAnswer: 1,
              explanation: 'Andningsövningar aktiverar parasympatiska nervsystemet och lugnar ADHD-hjärnan.',
              category: 'stress'
            }
          ];
          setQuestions(sampleQuestions);
        } else {
          console.log('📡 Loaded quiz questions:', data.length);
          const formattedQuestions = data.map(q => ({
            id: q.id,
            question: q.question_text,
            options: q.answer_options,
            correctAnswer: q.correct_answer_index,
            explanation: q.explanation,
            category: q.category
          }));
          setQuestions(formattedQuestions);
        }
      } catch (error) {
        console.error('📡 Failed to load quiz questions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadQuestions();
    setQuizStartTime(new Date());
    setQuestionStartTime(new Date());
  }, []);

  const currentQuestion = questions[currentQuestionIndex];
  const progress = questions.length > 0 ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0;

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = async () => {
    if (selectedAnswer === null) return;

    const timeSpent = Date.now() - questionStartTime.getTime();
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

    const result: QuizResult = {
      questionId: currentQuestion.id,
      selectedAnswer,
      correct: isCorrect,
      timeSpent
    };

    const newResults = [...quizResults, result];
    setQuizResults(newResults);

    if (currentQuestionIndex < questions.length - 1) {
      // Next question
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setQuestionStartTime(new Date());
    } else {
      // Quiz completed
      await saveQuizResults(newResults);
      setShowResult(true);
    }
  };

  const saveQuizResults = async (results: QuizResult[]) => {
    try {
      const score = results.filter(r => r.correct).length;
      const totalTime = Date.now() - quizStartTime.getTime();

      // In demo mode, just save to localStorage
      if (isSupabaseDemo) {
        console.log('📡 Demo mode: Saving quiz results to localStorage:', {
          score,
          totalQuestions: results.length,
          totalTime
        });
        const quizResult = {
          date: new Date().toISOString(),
          score,
          totalQuestions: results.length,
          totalTime,
          results
        };
        localStorage.setItem('quiz-results', JSON.stringify(quizResult));
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('📡 No authenticated user, cannot save quiz results');
        return;
      }

      console.log('📡 Saving quiz results to Supabase:', {
        userId: user.id,
        score,
        totalQuestions: results.length,
        totalTime
      });

      const { error } = await supabase
        .from('quiz_results')
        .insert({
          user_id: user.id,
          quiz_type: 'adhd_knowledge',
          score: score,
          total_questions: results.length,
          time_spent: totalTime,
          answers: results,
          completed_at: new Date().toISOString()
        });

      if (error) {
        console.error('📡 Supabase error saving quiz results:', error);
      } else {
        console.log('✅ Quiz results saved successfully');
        
        // Log to history
        await supabase
          .from('history')
          .insert({
            user_id: user.id,
            action_type: 'quiz_completed',
            action_data: {
              score,
              totalQuestions: results.length,
              timeSpent: totalTime
            },
            created_at: new Date().toISOString()
          });
        console.log('✅ Quiz completion logged to history');
      }
    } catch (error) {
      console.error('📡 Failed to save quiz results:', error);
    }
  };

  const getScoreMessage = () => {
    const score = quizResults.filter(r => r.correct).length;
    const percentage = (score / questions.length) * 100;
    
    if (percentage >= 80) return "Fantastiskt! Du har utmärkt kunskap om ADHD! 🌟";
    if (percentage >= 60) return "Bra jobbat! Du har solid förståelse för ADHD. 👍";
    if (percentage >= 40) return "Okej resultat. Det finns mer att lära om ADHD. 📚";
    return "Fortsätt lära dig! ADHD-kunskap är en resa. 💪";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blå-50 via-lila-50 to-rosa-50 flex items-center justify-center new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:p-[var(--spacing)]">
        <div className="text-center space-y-4 new-theme-enabled:text-center new-theme-enabled:space-y-[var(--spacing)]">
          <div className="w-8 h-8 border-4 border-blå-500 border-t-transparent rounded-full animate-spin mx-auto new-theme-enabled:w-[32px] new-theme-enabled:h-[32px] new-theme-enabled:border-4 new-theme-enabled:border-[var(--color-accent)] new-theme-enabled:border-t-transparent new-theme-enabled:rounded-full new-theme-enabled:animate-spin new-theme-enabled:mx-auto"></div>
          <p className="text-blå-600 font-medium new-theme-enabled:text-[var(--text-base)] new-theme-enabled:text-[var(--color-accent)] new-theme-enabled:font-[var(--font-medium)]">Laddar quiz...</p>
        </div>
      </div>
    );
  }

  if (showResult) {
    const score = quizResults.filter(r => r.correct).length;
    const percentage = Math.round((score / questions.length) * 100);

    return (
      <div className="min-h-screen bg-gradient-to-br from-blå-50 via-lila-50 to-rosa-50 new-theme-enabled:bg-[var(--color-bg)]">
        <div className="container mx-auto px-4 py-6 max-w-4xl new-theme-enabled:max-w-[600px] new-theme-enabled:px-[var(--spacing)] new-theme-enabled:py-[var(--spacing)]">
          
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <Link href="/dashboard">
              <Button 
                variant="outline" 
                size="sm"
                className="bg-white/80 border-blå-200 hover:bg-blå-50 new-theme-enabled:min-h-[var(--touch-target)] new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:text-[var(--text-base)] new-theme-enabled:border new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-30 new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:px-[calc(var(--spacing)/2)] new-theme-enabled:py-[calc(var(--spacing)/3)] new-theme-enabled:transition-[var(--transition-fast)] new-theme-enabled:hover:bg-[var(--color-muted)] new-theme-enabled:hover:bg-opacity-10"
                data-testid="button-back-dashboard"
              >
                <ArrowLeft className="w-4 h-4 mr-2 new-theme-enabled:w-[16px] new-theme-enabled:h-[16px] new-theme-enabled:mr-[calc(var(--spacing)/4)]" />
                Tillbaka
              </Button>
            </Link>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blå-600 to-lila-600 bg-clip-text text-transparent new-theme-enabled:text-[var(--text-2xl)] new-theme-enabled:font-[var(--font-bold)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:bg-none">
              Quiz Resultat
            </h1>
          </div>

          {/* Results */}
          <Card className="bg-white/95 backdrop-blur-sm shadow-xl border border-blå-200 new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:backdrop-blur-none new-theme-enabled:shadow-[var(--shadow-card)] new-theme-enabled:border new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-20 new-theme-enabled:rounded-[var(--radius)]">
            <CardHeader className="text-center pb-4">
              <div className="w-20 h-20 bg-gradient-to-r from-blå-500 to-lila-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                {percentage}%
              </div>
              <CardTitle className="text-2xl text-gray-800 new-theme-enabled:text-[var(--text-2xl)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:font-[var(--font-bold)]">Quiz Slutfört!</CardTitle>
              <p className="text-gray-600 new-theme-enabled:text-[var(--text-base)] new-theme-enabled:text-[var(--color-muted)]">{getScoreMessage()}</p>
            </CardHeader>
            
            <CardContent className="space-y-6">
              
              {/* Score Summary */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-gradient-to-r from-blå-50 to-lila-50 rounded-lg border border-blå-200 new-theme-enabled:p-[calc(var(--spacing)/2)] new-theme-enabled:bg-[var(--color-accent)] new-theme-enabled:bg-opacity-10 new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:border new-theme-enabled:border-[var(--color-accent)] new-theme-enabled:border-opacity-20">
                  <div className="text-2xl font-bold text-blå-600 new-theme-enabled:text-[var(--text-2xl)] new-theme-enabled:font-[var(--font-bold)] new-theme-enabled:text-[var(--color-accent)]">{score}</div>
                  <div className="text-sm text-gray-600 new-theme-enabled:text-[var(--text-sm)] new-theme-enabled:text-[var(--color-muted)]">Rätta svar</div>
                </div>
                <div className="p-4 bg-gradient-to-r from-lila-50 to-rosa-50 rounded-lg border border-lila-200">
                  <div className="text-2xl font-bold text-lila-600">{questions.length}</div>
                  <div className="text-sm text-gray-600">Totalt frågor</div>
                </div>
                <div className="p-4 bg-gradient-to-r from-rosa-50 to-blå-50 rounded-lg border border-rosa-200">
                  <div className="text-2xl font-bold text-rosa-600">
                    {Math.round((Date.now() - quizStartTime.getTime()) / 1000)}s
                  </div>
                  <div className="text-sm text-gray-600">Total tid</div>
                </div>
              </div>

              {/* Question Review */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 new-theme-enabled:text-[var(--text-lg)] new-theme-enabled:font-[var(--font-semibold)] new-theme-enabled:text-[var(--color-fg)]">Genomgång av frågor:</h3>
                {questions.map((question, index) => {
                  const result = quizResults[index];
                  return (
                    <div key={question.id} className="p-4 border rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${
                          result.correct ? 'bg-green-500' : 'bg-red-500'
                        }`}>
                          {result.correct ? (
                            <CheckCircle className="w-4 h-4 text-white" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-800 mb-2">
                            Fråga {index + 1}: {question.question}
                          </h4>
                          <p className="text-sm text-gray-600 mb-2">
                            <strong>Ditt svar:</strong> {question.options[result.selectedAnswer]}
                          </p>
                          {!result.correct && (
                            <p className="text-sm text-gray-600 mb-2">
                              <strong>Rätt svar:</strong> {question.options[question.correctAnswer]}
                            </p>
                          )}
                          <p className="text-sm text-gray-700">
                            <strong>Förklaring:</strong> {question.explanation}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  asChild
                  className="flex-1 bg-gradient-to-r from-blå-500 to-lila-500 hover:from-blå-600 hover:to-lila-600 text-white new-theme-enabled:flex-1 new-theme-enabled:min-h-[var(--touch-target)] new-theme-enabled:bg-[var(--color-accent)] new-theme-enabled:text-[var(--color-bg)] new-theme-enabled:text-[var(--text-base)] new-theme-enabled:font-[var(--font-medium)] new-theme-enabled:px-[var(--spacing)] new-theme-enabled:py-[calc(var(--spacing)/2)] new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:shadow-[var(--shadow-button)] new-theme-enabled:transition-[var(--transition-fast)] new-theme-enabled:hover:bg-[var(--color-accent-hover)]"
                  data-testid="button-retake-quiz"
                >
                  <Link href="/quiz">
                    Ta quiz igen
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="flex-1 border-blå-200 text-blå-600 hover:bg-blå-50 new-theme-enabled:flex-1 new-theme-enabled:min-h-[var(--touch-target)] new-theme-enabled:bg-transparent new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:text-[var(--text-base)] new-theme-enabled:border new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-30 new-theme-enabled:px-[var(--spacing)] new-theme-enabled:py-[calc(var(--spacing)/2)] new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:transition-[var(--transition-fast)] new-theme-enabled:hover:bg-[var(--color-muted)] new-theme-enabled:hover:bg-opacity-10"
                  data-testid="button-back-dashboard"
                >
                  <Link href="/dashboard">
                    Tillbaka till dashboard
                  </Link>
                </Button>
              </div>

            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blå-50 via-lila-50 to-rosa-50 accent-quiz new-theme-enabled:bg-[var(--color-bg)]">
      <div className="container mx-auto px-4 py-6 max-w-4xl new-theme-enabled:max-w-[600px] new-theme-enabled:px-[var(--spacing)] new-theme-enabled:py-[var(--spacing)]">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="bg-white/80 border-2 hover:bg-white/95 new-theme-enabled:min-h-[var(--touch-target)] new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:text-[var(--text-base)] new-theme-enabled:border new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-30 new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:px-[calc(var(--spacing)/2)] new-theme-enabled:py-[calc(var(--spacing)/3)] new-theme-enabled:transition-[var(--transition-fast)] new-theme-enabled:hover:bg-[var(--color-muted)] new-theme-enabled:hover:bg-opacity-10"
              style={{ borderColor: '#F59E0B' }}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2 new-theme-enabled:w-[16px] new-theme-enabled:h-[16px] new-theme-enabled:mr-[calc(var(--spacing)/4)]" />
              Tillbaka
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 icon-bg rounded-lg flex items-center justify-center text-white">
              <Brain className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold accent-text new-theme-enabled:text-[var(--text-2xl)] new-theme-enabled:font-[var(--font-bold)] new-theme-enabled:text-[var(--color-fg)]">
              ADHD Quiz
            </h1>
          </div>
        </div>

        {/* Quiz Card */}
        <Card className="bg-white/95 backdrop-blur-sm shadow-xl border border-blå-200 new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:backdrop-blur-none new-theme-enabled:shadow-[var(--shadow-card)] new-theme-enabled:border new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-20 new-theme-enabled:rounded-[var(--radius)]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blå-500 to-lila-500 rounded-xl flex items-center justify-center text-white shadow-md">
                  <Brain className="w-6 h-6" />
                </div>
                <div>
                  <CardTitle className="text-xl text-gray-800 new-theme-enabled:text-[var(--text-xl)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:font-[var(--font-semibold)]">ADHD Kunskapstest</CardTitle>
                  <p className="text-gray-600 new-theme-enabled:text-[var(--text-base)] new-theme-enabled:text-[var(--color-muted)]">Fråga {currentQuestionIndex + 1} av {questions.length}</p>
                </div>
              </div>
            </div>
            <Progress value={progress} className="h-2 mt-4" />
          </CardHeader>
          
          <CardContent className="space-y-6">
            
            {/* Question */}
            <div className="p-6 bg-gradient-to-r from-blå-50 to-lila-50 rounded-xl border border-blå-200 new-theme-enabled:p-[var(--spacing)] new-theme-enabled:bg-[var(--color-muted)] new-theme-enabled:bg-opacity-5 new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:border new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-20">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 new-theme-enabled:text-[var(--text-lg)] new-theme-enabled:font-[var(--font-semibold)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:mb-[var(--spacing)]">
                {currentQuestion?.question}
              </h2>
              
              {/* Answer Options */}
              <div className="space-y-3">
                {currentQuestion?.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    className={`w-full p-4 text-left rounded-lg border transition-all new-theme-enabled:w-full new-theme-enabled:min-h-[var(--touch-target)] new-theme-enabled:p-[calc(var(--spacing)/2)] new-theme-enabled:text-left new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:border new-theme-enabled:transition-[var(--transition-fast)] ${
                      selectedAnswer === index
                        ? 'bg-blå-500 text-white border-blå-600 shadow-md new-theme-enabled:bg-[var(--color-accent)] new-theme-enabled:text-[var(--color-bg)] new-theme-enabled:border-[var(--color-accent)] new-theme-enabled:shadow-[var(--shadow-button)]'
                        : 'bg-white hover:bg-blå-50 border-gray-200 hover:border-blå-300 new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-30 new-theme-enabled:hover:bg-[var(--color-muted)] new-theme-enabled:hover:bg-opacity-10 new-theme-enabled:hover:border-[var(--color-accent)]'
                    }`}
                    data-testid={`answer-option-${index}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        selectedAnswer === index
                          ? 'border-white bg-white'
                          : 'border-gray-300'
                      }`}>
                        {selectedAnswer === index && (
                          <div className="w-3 h-3 bg-blå-500 rounded-full"></div>
                        )}
                      </div>
                      <span className="font-medium">{option}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Next Button */}
            <div className="flex justify-end">
              <Button
                onClick={handleNextQuestion}
                disabled={selectedAnswer === null}
                className="bg-gradient-to-r from-blå-500 to-lila-500 hover:from-blå-600 hover:to-lila-600 text-white px-8 new-theme-enabled:min-h-[var(--touch-target)] new-theme-enabled:bg-[var(--color-accent)] new-theme-enabled:text-[var(--color-bg)] new-theme-enabled:text-[var(--text-base)] new-theme-enabled:font-[var(--font-medium)] new-theme-enabled:px-[var(--spacing)] new-theme-enabled:py-[calc(var(--spacing)/2)] new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:shadow-[var(--shadow-button)] new-theme-enabled:transition-[var(--transition-fast)] new-theme-enabled:hover:bg-[var(--color-accent-hover)] new-theme-enabled:disabled:opacity-50 new-theme-enabled:disabled:pointer-events-none"
                data-testid="button-next-question"
              >
                {currentQuestionIndex < questions.length - 1 ? 'Nästa fråga' : 'Slutför quiz'}
              </Button>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}