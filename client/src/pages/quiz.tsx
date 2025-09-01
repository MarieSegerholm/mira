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

  // Load quiz questions from sample data (database not configured)
  useEffect(() => {
    const loadQuestions = () => {
      console.log('📚 Loading quiz questions from sample data');
      const allQuestions: QuizQuestion[] = [
        {
          id: '1',
          question: 'Vad kännetecknar ADHD primärt?',
          options: [
            'Enbart uppmärksamhetsproblem',
            'Uppmärksamhet, hyperaktivitet och impulsivitet',
            'Bara hyperaktivitet',
            'Sociala svårigheter'
          ],
          correctAnswer: 1,
          explanation: 'ADHD kännetecknas av tre huvudsymptom: uppmärksamhetsproblem, hyperaktivitet och impulsivitet.',
          category: 'grundläggande'
        },
        {
          id: '2',
          question: 'Vilken del av hjärnan påverkas mest av ADHD?',
          options: [
            'Lillhjärnan',
            'Prefrontala cortex',
            'Hippocampus',
            'Hjärnstammen'
          ],
          correctAnswer: 1,
          explanation: 'Prefrontala cortex ansvarar för exekutiva funktioner som påverkas vid ADHD.',
          category: 'neurovetenskap'
        },
        {
          id: '3',
          question: 'Vilket är det bästa sättet att organisera uppgifter med ADHD?',
          options: [
            'Gör allt på en gång',
            'Dela upp i små steg',
            'Vänta till sista minuten',
            'Bara använda minnet'
          ],
          correctAnswer: 1,
          explanation: 'Att dela upp stora uppgifter i små, hanterbara steg hjälper personer med ADHD att behålla fokus.',
          category: 'strategier'
        },
        {
          id: '4',
          question: 'Vad är "hyperfokus" vid ADHD?',
          options: [
            'När man inte kan fokusera alls',
            'Intensivt fokus på intressanta aktiviteter',
            'Normal koncentration',
            'Medicininducerat fokus'
          ],
          correctAnswer: 1,
          explanation: 'Hyperfokus innebär att personer med ADHD kan koncentrera sig extremt intensivt på aktiviteter de finner intressanta.',
          category: 'symptom'
        },
        {
          id: '5',
          question: 'Vilken är den vanligaste behandlingen för ADHD?',
          options: [
            'Endast terapi',
            'Endast medicin',
            'Kombination av medicin och beteendestöd',
            'Kostförändringar'
          ],
          correctAnswer: 2,
          explanation: 'Forskning visar att en kombination av medicin och beteendestöd ger bäst resultat för de flesta.',
          category: 'behandling'
        },
        {
          id: '6',
          question: 'Vad kallas exekutiva funktioner?',
          options: [
            'Fysiska rörelser',
            'Minnesförmåga',
            'Planering, organisering och impulskontroll',
            'Språkfärdigheter'
          ],
          correctAnswer: 2,
          explanation: 'Exekutiva funktioner inkluderar planering, organisering, tidshantering och impulskontroll - områden som ofta påverkas vid ADHD.',
          category: 'neurovetenskap'
        },
        {
          id: '7',
          question: 'Hur vanligt är ADHD?',
          options: [
            'Mycket sällsynt (mindre än 1%)',
            'Ovanligt (1-2%)',
            'Ganska vanligt (5-8%)',
            'Mycket vanligt (över 15%)'
          ],
          correctAnswer: 2,
          explanation: 'ADHD förekommer hos cirka 5-8% av barn och 3-5% av vuxna, vilket gör det relativt vanligt.',
          category: 'statistik'
        },
        {
          id: '8',
          question: 'Vilket påstående om ADHD och kön är mest korrekt?',
          options: [
            'Bara pojkar får ADHD',
            'Flickor diagnostiseras ofta senare',
            'Inga könsskillnader finns',
            'Kvinnor växer ur ADHD automatiskt'
          ],
          correctAnswer: 1,
          explanation: 'Flickor och kvinnor diagnostiseras ofta senare eftersom deras symptom kan vara mer inåtvända och mindre uppenbara.',
          category: 'kön'
        },
        {
          id: '9',
          question: 'Vad är den bästa strategin för att komma ihåg saker med ADHD?',
          options: [
            'Bara använda minnet',
            'Skriva listor och använda påminnelser',
            'Vänta tills det blir akut',
            'Be andra komma ihåg åt dig'
          ],
          correctAnswer: 1,
          explanation: 'Externa stödsystem som listor, kalender och påminnelser kompenserar för minnessvårigheter vid ADHD.',
          category: 'strategier'
        },
        {
          id: '10',
          question: 'Hur påverkas sömn av ADHD?',
          options: [
            'Inga sömnproblem',
            'Svårt att somna och vakna',
            'Bara för mycket sömn',
            'Sömnen är bättre än normalt'
          ],
          correctAnswer: 1,
          explanation: 'Många med ADHD har svårt att "stänga av" hjärnan på kvällen och vakna upp på morgonen.',
          category: 'livsstil'
        },
        {
          id: '11',
          question: 'Vad händer oftast med ADHD-symptom i vuxen ålder?',
          options: [
            'De försvinner helt',
            'De förändras men kvarstår ofta',
            'De blir mycket värre',
            'De påverkar bara barn'
          ],
          correctAnswer: 1,
          explanation: 'ADHD är livslångt, men symptomen kan förändras och strategier kan hjälpa att hantera dem bättre.',
          category: 'utveckling'
        },
        {
          id: '12',
          question: 'Vilken miljö är bäst för att studera med ADHD?',
          options: [
            'Mycket ljud och aktivitet',
            'Total tystnad',
            'Individuellt anpassad miljö',
            'Det spelar ingen roll'
          ],
          correctAnswer: 2,
          explanation: 'Olika personer med ADHD fungerar bäst i olika miljöer - vissa behöver tystnad, andra lite bakgrundsljud.',
          category: 'strategier'
        },
        {
          id: '13',
          question: 'Vad är "rejection sensitive dysphoria" (RSD)?',
          options: [
            'En typ av medicin',
            'Överdriven känsla för kritik och avvisande',
            'Ett fysiskt symptom',
            'En terapiform'
          ],
          correctAnswer: 1,
          explanation: 'RSD är vanligt vid ADHD och innebär intensiv känslomässig reaktion på upplevd kritik eller avvisning.',
          category: 'känslor'
        },
        {
          id: '14',
          question: 'Hur kan motion hjälpa vid ADHD?',
          options: [
            'Det hjälper inte alls',
            'Ökar dopamin och noradrenalin',
            'Bara för viktminskning',
            'Endast social nytta'
          ],
          correctAnswer: 1,
          explanation: 'Fysisk aktivitet ökar naturligt de kemikalier i hjärnan (dopamin, noradrenalin) som påverkas vid ADHD.',
          category: 'livsstil'
        },
        {
          id: '15',
          question: 'Vad är "masking" vid ADHD?',
          options: [
            'Att bära ansiktsmask',
            'Dölja sina symptom',
            'En medicinsk behandling',
            'Ett diagnostiskt test'
          ],
          correctAnswer: 1,
          explanation: 'Masking innebär att medvetet eller omedvetet dölja ADHD-symptom för att passa in socialt.',
          category: 'coping'
        }
      ];
      
      // Slumpa ut 5 frågor från alla tillgängliga frågor
      const shuffledQuestions = allQuestions.sort(() => Math.random() - 0.5);
      const selectedQuestions = shuffledQuestions.slice(0, 5);
      
      console.log(`📚 Valde ${selectedQuestions.length} frågor från ${allQuestions.length} tillgängliga`);
      setQuestions(selectedQuestions);
      setIsLoading(false);
    };

    loadQuestions();
  }, []);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return;

    const timeSpent = new Date().getTime() - questionStartTime.getTime();
    const correct = selectedAnswer === currentQuestion.correctAnswer;

    const result: QuizResult = {
      questionId: currentQuestion.id,
      selectedAnswer,
      correct,
      timeSpent
    };

    const newResults = [...quizResults, result];
    setQuizResults(newResults);

    if (isLastQuestion) {
      setShowResult(true);
      saveQuizResults(newResults);
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setQuestionStartTime(new Date());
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
          console.error('Failed to save quiz results to database:', error);
          // Save to localStorage as fallback
          localStorage.setItem('quiz-results', JSON.stringify({
            score,
            totalQuestions: questions.length,
            totalTime,
            results,
            completedAt: new Date().toISOString()
          }));
        }
      } else {
        // Save quiz results to localStorage as fallback
        console.log('📡 Saving quiz results to localStorage:', {
          score,
          totalQuestions: questions.length,
          totalTime
        });
        
        localStorage.setItem('quiz-results', JSON.stringify({
          score,
          totalQuestions: questions.length,
          totalTime,
          results,
          completedAt: new Date().toISOString()
        }));
      }
    } catch (error) {
      console.error('Error saving quiz results:', error);
      // Save to localStorage as fallback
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
              <div className="w-16 h-16 bg-gradient-to-r from-blå-500 to-lila-500 rounded-full flex items-center justify-center">
                <CheckCircle className="text-white w-8 h-8" />
              </div>
            </div>
            
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blå-600 to-lila-600 bg-clip-text text-transparent">
              Quiz Avslutat!
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <div className={`text-4xl font-bold ${scoreColor}`}>
                {score} / {total}
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                Du svarade rätt på <span className="font-semibold">{score}</span> av <span className="font-semibold">{total}</span> frågor
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                Dina Svar:
              </h3>
              
              {quizResults.map((result, index) => (
                <div key={result.questionId} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-start gap-3">
                    {result.correct ? (
                      <CheckCircle className="text-green-500 w-5 h-5 mt-0.5 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="text-red-500 w-5 h-5 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 dark:text-gray-200 mb-2">
                        Fråga {index + 1}: {questions[index]?.question}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        <span className="font-medium">Ditt svar:</span> {questions[index]?.options[result.selectedAnswer]}
                      </p>
                      {!result.correct && (
                        <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                          <span className="font-medium">Rätt svar:</span> {questions[index]?.options[questions[index].correctAnswer]}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {questions[index]?.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Link href="/dashboard">
                <Button variant="outline" className="flex-1">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Tillbaka till Dashboard
                </Button>
              </Link>
              
              <Button 
                onClick={() => window.location.reload()} 
                className="flex-1 bg-gradient-to-r from-blå-500 to-lila-500 hover:from-blå-600 hover:to-lila-600"
              >
                Ta Quiz Igen
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
          <CardContent className="p-8 text-center">
            <p className="text-red-600 dark:text-red-400 font-medium">Inga quiz-frågor tillgängliga.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Tillbaka
              </Button>
            </Link>
            
            <div className="flex items-center gap-2">
              <Brain className="text-blå-500 w-5 h-5" />
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                ADHD Quiz
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Fråga {currentQuestionIndex + 1} av {questions.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="w-full h-2" />
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 leading-relaxed">
              {currentQuestion.question}
            </h2>
            
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    selectedAnswer === index
                      ? 'border-blå-500 bg-blå-50 dark:bg-blå-900/20 text-blå-800 dark:text-blå-200'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800'
                  }`}
                  data-testid={`option-${index}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswer === index
                        ? 'border-blå-500 bg-blå-500'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}>
                      {selectedAnswer === index && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                    <span className="text-gray-800 dark:text-gray-200">{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleNextQuestion}
              disabled={selectedAnswer === null}
              className="bg-gradient-to-r from-blå-500 to-lila-500 hover:from-blå-600 hover:to-lila-600 disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="button-next"
            >
              {isLastQuestion ? 'Avsluta Quiz' : 'Nästa Fråga'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}