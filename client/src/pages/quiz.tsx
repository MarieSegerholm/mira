import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Brain, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';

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

  // Load quiz questions from sample data
  useEffect(() => {
    const loadQuestions = () => {
      const allQuestions: QuizQuestion[] = [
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
        // More questions would be here...
      ];

      setQuestions(allQuestions);
      setIsLoading(false);
    };

    loadQuestions();
  }, []);

  const currentQuestion = questions[currentQuestionIndex];

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return;

    const timeSpent = new Date().getTime() - questionStartTime.getTime();
    const result: QuizResult = {
      questionId: currentQuestion.id,
      selectedAnswer,
      correct: selectedAnswer === currentQuestion.correctAnswer,
      timeSpent
    };

    const newResults = [...quizResults, result];
    setQuizResults(newResults);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setQuestionStartTime(new Date());
    } else {
      setShowResult(true);
      saveQuizResults(newResults);
    }
  };

  const saveQuizResults = async (results: QuizResult[]) => {
    const totalTime = new Date().getTime() - quizStartTime.getTime();
    const score = results.filter(r => r.correct).length;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { error } = await supabase
          .from('quiz_results')
          .insert([{
            user_id: user.id,
            score,
            total_questions: questions.length,
            total_time: totalTime,
            results: results
          }]);

        if (error) {
          localStorage.setItem('quiz-results', JSON.stringify({
            score,
            totalQuestions: questions.length,
            totalTime,
            results,
            completedAt: new Date().toISOString()
          }));
        }
      } else {
        localStorage.setItem('quiz-results', JSON.stringify({
          score,
          totalQuestions: questions.length,
          totalTime,
          results,
          completedAt: new Date().toISOString()
        }));
      }
    } catch (error) {
      localStorage.setItem('quiz-results', JSON.stringify({
        score,
        totalQuestions: questions.length,
        totalTime,
        results,
        completedAt: new Date().toISOString()
      }));
    }
  };

  const calculateScore = () => {
    return quizResults.filter(r => r.correct).length;
  };

  const getScoreColor = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
          <CardContent className="p-8 text-center">
            <div className="w-8 h-8 border-4 border-blå-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-blå-600 dark:text-blå-400 font-medium">Laddar quiz...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showResult) {
    const score = calculateScore();
    const total = questions.length;
    const scoreColor = getScoreColor(score, total);

    return (
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-gradient-to-br from-rosa-500 to-lila-500 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold text-gray-800 dark:text-gray-200">
              Quiz Slutfört!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className={`text-4xl font-bold ${scoreColor} mb-2`}>
                {score} / {total}
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                Du fick {Math.round((score / total) * 100)}% rätt
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-200">
                Dina svar:
              </h3>
              {quizResults.map((result, index) => {
                const question = questions.find(q => q.id === result.questionId);
                return (
                  <div key={result.questionId} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-start gap-3">
                      {result.correct ? 
                        <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" /> :
                        <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                      }
                      <div className="flex-1">
                        <p className="font-medium text-gray-800 dark:text-gray-200 mb-2">
                          {index + 1}. {question?.question}
                        </p>
                        <p className={`text-sm ${result.correct ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                          Ditt svar: {question?.options[result.selectedAnswer]}
                        </p>
                        {!result.correct && (
                          <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                            Rätt svar: {question?.options[question.correctAnswer]}
                          </p>
                        )}
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                          {question?.explanation}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3 pt-4">
              <Button asChild className="flex-1 bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600">
                <Link href="/dashboard">Tillbaka till Dashboard</Link>
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setCurrentQuestionIndex(0);
                  setSelectedAnswer(null);
                  setQuizResults([]);
                  setShowResult(false);
                  setQuizStartTime(new Date());
                  setQuestionStartTime(new Date());
                }}
                className="border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
              >
                Ta om quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <Button 
              variant="ghost" 
              size="sm" 
              asChild
              className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <Link href="/dashboard">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Tillbaka
              </Link>
            </Button>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Brain className="w-4 h-4" />
              ADHD Quiz
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Fråga {currentQuestionIndex + 1} av {questions.length}</span>
              <span>{Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}%</span>
            </div>
            <Progress 
              value={((currentQuestionIndex + 1) / questions.length) * 100} 
              className="h-2"
            />
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-6">
              {currentQuestion?.question}
            </h2>
            
            <div className="space-y-3">
              {currentQuestion?.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    selectedAnswer === index
                      ? 'border-rosa-500 bg-rosa-50 dark:bg-rosa-900/20'
                      : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswer === index
                        ? 'border-rosa-500 bg-rosa-500'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}>
                      {selectedAnswer === index && (
                        <div className="w-2 h-2 bg-white rounded-full" />
                      )}
                    </div>
                    <span className="text-gray-800 dark:text-gray-200">{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button
              onClick={handleNextQuestion}
              disabled={selectedAnswer === null}
              className="bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {currentQuestionIndex < questions.length - 1 ? (
                <>
                  Nästa fråga
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              ) : (
                'Slutför quiz'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}