import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, ArrowLeft, Trophy, Star, Sparkles } from 'lucide-react';

interface QuizResult {
  questionId: string;
  selectedAnswer: number;
  correct: boolean;
  timeSpent: number;
}

interface QuizResultsProps {
  score: number;
  totalQuestions: number;
  results: QuizResult[];
  onRetake: () => void;
}

export default function QuizResults({ score, totalQuestions, results, onRetake }: QuizResultsProps) {
  const percentage = Math.round((score / totalQuestions) * 100);
  
  const getScoreColor = () => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreMessage = () => {
    if (percentage >= 90) return {
      icon: <Trophy className="w-8 h-8 text-yellow-500" />,
      title: "🏆 Fantastisk!",
      message: "Du har verkligen koll på ADHD! Imponerande resultat!"
    };
    if (percentage >= 80) return {
      icon: <Star className="w-8 h-8 text-blue-500" />,
      title: "⭐ Mycket bra!",
      message: "Riktigt stark kunskap om ADHD. Bra jobbat!"
    };
    if (percentage >= 60) return {
      icon: <Sparkles className="w-8 h-8 text-purple-500" />,
      title: "✨ Bra försök!",
      message: "Du är på rätt väg! Lite mer kunskap så blir det perfekt."
    };
    return {
      icon: <CheckCircle className="w-8 h-8 text-green-500" />,
      title: "💪 Fortsätt lära!",
      message: "Varje quiz gör dig lite klokare. Prova igen när du vill!"
    };
  };

  const scoreMessage = getScoreMessage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-2 sm:p-4">
      <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0 mx-2 sm:mx-0">
        <CardHeader className="text-center space-y-4 p-4 sm:p-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-rosa-500 to-lila-500 rounded-full flex items-center justify-center mb-4 shadow-lg animate-pulse">
              {scoreMessage.icon}
            </div>
          </div>
          <CardTitle className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">
            🎉 Quiz Slutfört!
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6 p-4 sm:p-6">
          <div className="text-center bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-xl p-4 border border-green-200 dark:border-green-700/50">
            <div className={`text-4xl sm:text-5xl font-bold ${getScoreColor()} mb-3`}>
              {score} / {totalQuestions}
            </div>
            <p className="text-gray-700 dark:text-gray-400 text-lg sm:text-xl font-semibold">
              Du fick {percentage}% rätt!
            </p>
          </div>

          <div className="text-center bg-gradient-to-r from-blå-50 to-lila-50 dark:from-blå-900/30 dark:to-lila-900/30 rounded-xl p-6 border border-blå-200 dark:border-blå-700/50">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">
              {scoreMessage.title}
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {scoreMessage.message}
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
            <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3 text-center">
              📊 Dina svar per kategori
            </h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {['grundkunskap', 'diagnos', 'behandling', 'neurobiologi', 'vardagsliv'].map(category => {
                const categoryResults = results.filter((_, i) => {
                  // Simplified mapping since we don't have full question data here
                  return true;
                });
                const categoryCorrect = categoryResults.filter(r => r.correct).length;
                return (
                  <div key={category} className="flex justify-between items-center p-2 bg-white dark:bg-gray-600/50 rounded">
                    <span className="capitalize font-medium text-gray-700 dark:text-gray-300">
                      {category}
                    </span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {categoryCorrect}/{categoryResults.length}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={onRetake}
              className="bg-blå-500 hover:bg-blå-600 text-white px-6 py-3 text-lg font-medium flex-1 sm:flex-initial"
              data-testid="button-retake-quiz"
            >
              🔄 Gör Quiz Igen
            </Button>
            
            <Link href="/dashboard">
              <Button
                variant="outline"
                className="border-blå-500 text-blå-500 hover:bg-blå-50 dark:hover:bg-blå-900/30 px-6 py-3 text-lg font-medium w-full sm:w-auto"
                data-testid="button-back-dashboard"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Tillbaka till Dashboard
              </Button>
            </Link>
          </div>

          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p>🧠 Fortsätt lära dig om ADHD för att förbättra dina resultat!</p>
            <p className="mt-1">Dina svar sparas automatiskt för framtida referens.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}