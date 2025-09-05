import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Brain, CheckCircle, AlertCircle, Sparkles, Trophy, Star, Zap } from 'lucide-react';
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
  const [showCelebration, setShowCelebration] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [answerFeedback, setAnswerFeedback] = useState<string | null>(null);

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
        {
          id: '2',
          question: 'Vilken ålder måste symtom ha funnits före för att få en ADHD-diagnos?',
          options: [
            '7 år',
            '12 år',
            '16 år',
            '18 år'
          ],
          correctAnswer: 1,
          explanation: 'Enligt DSM-5 måste flera symtom ha funnits före 12 års ålder för att uppfylla kriterierna för ADHD-diagnos.',
          category: 'diagnos'
        },
        {
          id: '3',
          question: 'Vilken av dessa är INTE en erkänd ADHD-undertyp?',
          options: [
            'Uppmärksamhetsbrist (ADHD-I)',
            'Hyperaktivitet/Impulsivitet (ADHD-H)',
            'Kombinerad typ (ADHD-C)',
            'Emotionell dysreglering (ADHD-E)'
          ],
          correctAnswer: 3,
          explanation: 'ADHD-E (emotionell dysreglering) är inte en officiell undertyp. De tre erkända typerna är ADHD-I, ADHD-H och ADHD-C.',
          category: 'diagnos'
        },
        {
          id: '4',
          question: 'Vilken behandlingsmetod har starkast vetenskapligt stöd för ADHD?',
          options: [
            'Enbart samtalsterapi',
            'Specialkost utan socker',
            'Kombination av medicinering och beteendeterapi',
            'Mindfulness-meditation'
          ],
          correctAnswer: 2,
          explanation: 'Kombinerad behandling med medicinering och beteendeterapi/psykosocial intervention har starkast evidens för ADHD.',
          category: 'behandling'
        },
        {
          id: '5',
          question: 'Hur vanligt är ADHD hos barn?',
          options: [
            'Cirka 1-2%',
            'Cirka 5-8%',
            'Cirka 15-20%',
            'Cirka 25-30%'
          ],
          correctAnswer: 1,
          explanation: 'ADHD förekommer hos cirka 5-8% av alla barn enligt internationella studier. Det är en av de vanligaste neuropsykiatriska diagnoserna.',
          category: 'epidemiologi'
        },
        {
          id: '6',
          question: 'Vad är "hyperfokus" inom ADHD?',
          options: [
            'En myt - personer med ADHD kan aldrig fokusera',
            'Förmågan att bli extremt fokuserad på intressanta uppgifter',
            'En typ av medicinering',
            'Ett symtom som endast finns hos vuxna'
          ],
          correctAnswer: 1,
          explanation: 'Hyperfokus är när personer med ADHD blir så absorberade av något intressant att de glömmer tid och omgivning. Det är paradoxalt men verkligt.',
          category: 'symtom'
        },
        {
          id: '7',
          question: 'Vilken neurotransmittor är primärt påverkad vid ADHD?',
          options: [
            'Serotonin',
            'Dopamin och noradrenalin',
            'GABA',
            'Acetylkolin'
          ],
          correctAnswer: 1,
          explanation: 'ADHD är främst kopplat till obalans i dopamin- och noradrenalinsystemen i hjärnan, särskilt i prefrontala cortex.',
          category: 'neurobiologi'
        },
        {
          id: '8',
          question: 'Vad kan förvärra ADHD-symtom?',
          options: [
            'Regelbunden sömn',
            'Strukturerad miljö',
            'Sömnbrist och stress',
            'Fysisk aktivitet'
          ],
          correctAnswer: 2,
          explanation: 'Sömnbrist, höga stressnivåer, ostrukturerade miljöer och dåliga rutiner kan alla förvärra ADHD-symtom betydligt.',
          category: 'påverkande faktorer'
        },
        {
          id: '9',
          question: 'ADHD är vanligare hos:',
          options: [
            'Flickor än pojkar',
            'Pojkar än flickor',
            'Lika vanligt hos båda könen',
            'Endast hos pojkar'
          ],
          correctAnswer: 1,
          explanation: 'ADHD diagnostiseras oftare hos pojkar (3:1 ratio), men det kan bero på att flickor ofta har inåtvända symtom som upptäcks senare.',
          category: 'könskillnader'
        },
        {
          id: '10',
          question: 'Vilken är en vanlig positiv egenskap hos personer med ADHD?',
          options: [
            'Alltid punktliga',
            'Kreativitet och innovativ problemlösning',
            'Perfekt tidsuppfattning',
            'Aldrig glömska'
          ],
          correctAnswer: 1,
          explanation: 'Personer med ADHD har ofta stark kreativitet, "out-of-the-box" tänkande, energi och förmåga att se nya lösningar på problem.',
          category: 'styrkor'
        }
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
        saveQuizResults(newResults);
      }
    }, 1500);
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
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-2 sm:p-4">
        <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0 mx-2 sm:mx-0">
          <CardContent className="p-6 sm:p-8 text-center">
            <div className="w-12 h-12 border-4 border-blå-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-blå-600 dark:text-blå-400 font-medium text-lg">Laddar quiz...</p>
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
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-2 sm:p-4">
        <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0 mx-2 sm:mx-0">
          <CardHeader className="text-center space-y-4 p-4 sm:p-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-rosa-500 to-lila-500 rounded-full flex items-center justify-center mb-4 shadow-lg animate-pulse">
                <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">
              🎉 Quiz Slutfört!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 p-4 sm:p-6">
            <div className="text-center bg-gradient-to-r from-green-100 to-emerald-100 rounded-xl p-4 border border-green-200">
              <div className={`text-4xl sm:text-5xl font-bold ${scoreColor} mb-3`}>
                {score} / {total}
              </div>
              <p className="text-gray-700 dark:text-gray-400 text-lg sm:text-xl font-semibold">
                Du fick {Math.round((score / total) * 100)}% rätt!
              </p>
              {score === total && (
                <div className="mt-2 flex items-center justify-center gap-2">
                  <Trophy className="w-6 h-6 text-yellow-500" />
                  <span className="text-yellow-600 font-bold">Perfekt resultat!</span>
                  <Trophy className="w-6 h-6 text-yellow-500" />
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg sm:text-xl text-gray-800 dark:text-gray-200 text-center mb-6">
                📝 Dina svar:
              </h3>
              <div className="max-h-64 sm:max-h-80 overflow-y-auto space-y-3">
                {quizResults.map((result, index) => {
                  const question = questions.find(q => q.id === result.questionId);
                  return (
                    <div key={result.questionId} className="p-3 sm:p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border-l-4 border-l-gray-300">
                      <div className="flex items-start gap-3">
                        {result.correct ? 
                          <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-green-500 mt-0.5 flex-shrink-0" /> :
                          <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-500 mt-0.5 flex-shrink-0" />
                        }
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-800 dark:text-gray-200 mb-2 text-sm sm:text-base leading-tight">
                            {index + 1}. {question?.question}
                          </p>
                          <p className={`text-xs sm:text-sm ${result.correct ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                            Ditt svar: {question?.options[result.selectedAnswer]}
                          </p>
                          {!result.correct && (
                            <p className="text-xs sm:text-sm text-green-700 dark:text-green-400 mt-1">
                              Rätt svar: {question?.options[question.correctAnswer]}
                            </p>
                          )}
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                            {question?.explanation}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-6">
              <Button asChild className="flex-1 bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 min-h-[48px] sm:min-h-[44px] font-semibold">
                <Link href="/dashboard">🏠 Tillbaka till Dashboard</Link>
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
                  setCorrectCount(0);
                  setAnswerFeedback(null);
                }}
                className="border-2 border-purple-300 hover:bg-purple-50 dark:border-gray-600 dark:hover:bg-gray-700 min-h-[48px] sm:min-h-[44px] font-semibold text-purple-600 hover:text-purple-700"
              >
                🔄 Ta om quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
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

      <Card className="w-full max-w-2xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-xl border-0 relative overflow-hidden transform transition-all duration-300 mx-2 sm:mx-0">
        
        {/* Progress confetti effect */}
        {showCelebration && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            <div className="absolute top-4 left-4 text-2xl animate-bounce">✨</div>
            <div className="absolute top-4 right-4 text-2xl animate-bounce delay-100">🎉</div>
            <div className="absolute bottom-4 left-4 text-2xl animate-bounce delay-200">🔥</div>
            <div className="absolute bottom-4 right-4 text-2xl animate-bounce delay-300">⚡</div>
          </div>
        )}

        <CardHeader className="space-y-4 p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <Button 
              variant="ghost" 
              size="sm" 
              asChild
              className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transform transition-all duration-200 hover:scale-105 min-h-[44px] px-3"
            >
              <Link href="/dashboard">
                <ArrowLeft className="w-4 h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Tillbaka</span>
                <span className="sm:hidden">←</span>
              </Link>
            </Button>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center animate-pulse">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent hidden sm:inline">
                ADHD Quiz
              </span>
            </div>
          </div>
          
          {/* Score display */}
          {correctCount > 0 && (
            <div className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg p-3 sm:p-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="font-bold text-green-700 text-base sm:text-sm">{correctCount} rätt av {currentQuestionIndex + 1}</span>
              <Sparkles className="w-5 h-5 text-yellow-500" />
            </div>
          )}
          
          <div className="space-y-3">
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Fråga {currentQuestionIndex + 1} av {questions.length}</span>
              <span className="font-semibold text-purple-600">{Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="relative">
              <Progress 
                value={((currentQuestionIndex + 1) / questions.length) * 100} 
                className="h-3 bg-gray-200"
              />
              {/* Progress celebration stars */}
              {((currentQuestionIndex + 1) / questions.length) * 100 >= 50 && (
                <Star className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1 w-4 h-4 text-yellow-500" />
              )}
              {((currentQuestionIndex + 1) / questions.length) * 100 >= 100 && (
                <Trophy className="absolute top-0 right-0 transform translate-x-1 -translate-y-1 w-4 h-4 text-yellow-500" />
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 p-4 sm:p-6">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200 mb-6 leading-relaxed">
              {currentQuestion?.question}
            </h2>
            
            {/* Answer feedback */}
            {answerFeedback && (
              <div className="mb-4 p-3 bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg border border-blue-200 animate-pulse">
                <p className="text-center font-semibold text-blue-700 text-sm sm:text-base">{answerFeedback}</p>
              </div>
            )}
            
            <div className="space-y-3 sm:space-y-4">
              {currentQuestion?.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={answerFeedback !== null}
                  className={`w-full p-4 sm:p-5 text-left rounded-xl border-2 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] min-h-[56px] sm:min-h-[60px] ${
                    selectedAnswer === index
                      ? 'border-rosa-500 bg-gradient-to-r from-rosa-50 to-pink-50 dark:bg-rosa-900/20 shadow-lg'
                      : 'border-gray-200 hover:border-purple-300 dark:border-gray-600 dark:hover:border-gray-500 hover:bg-purple-50/50 hover:shadow-md'
                  } ${answerFeedback ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300 flex-shrink-0 ${
                      selectedAnswer === index
                        ? 'border-rosa-500 bg-gradient-to-r from-rosa-500 to-pink-500 shadow-md transform scale-110'
                        : 'border-gray-300 dark:border-gray-600 group-hover:border-purple-400'
                    }`}>
                      {selectedAnswer === index && (
                        <div className="w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full animate-pulse" />
                      )}
                    </div>
                    <span className="text-gray-800 dark:text-gray-200 font-medium text-base sm:text-lg leading-relaxed">{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center sm:justify-end pt-4">
            <Button
              onClick={handleNextQuestion}
              disabled={selectedAnswer === null || answerFeedback !== null}
              className={`w-full sm:w-auto px-8 py-4 sm:py-3 font-bold text-white shadow-lg transform transition-all duration-200 hover:scale-105 active:scale-95 rounded-full min-h-[56px] sm:min-h-[48px] text-lg sm:text-base ${
                selectedAnswer !== null && answerFeedback === null
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 animate-pulse'
                  : 'bg-gradient-to-r from-gray-400 to-gray-500'
              } disabled:opacity-50 disabled:cursor-not-allowed border-0`}
            >
              {currentQuestionIndex < questions.length - 1 ? (
                <>
                  <span className="sm:hidden">Nästa</span>
                  <span className="hidden sm:inline">Nästa fråga</span>
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              ) : (
                <>
                  <Trophy className="w-5 h-5 mr-2" />
                  <span className="sm:hidden">Slutför</span>
                  <span className="hidden sm:inline">Slutför quiz</span>
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}