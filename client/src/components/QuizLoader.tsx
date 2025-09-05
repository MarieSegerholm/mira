import { Card, CardContent } from '@/components/ui/card';

export default function QuizLoader() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-2 sm:p-4">
      <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0 mx-2 sm:mx-0">
        <CardContent className="p-6 sm:p-8 text-center">
          <div className="w-12 h-12 border-4 border-blå-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-blå-600 dark:text-blå-400 font-medium text-lg mb-2">
            Laddar quiz...
          </p>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Förbereder 5 slumpmässiga frågor om ADHD för dig
          </p>
        </CardContent>
      </Card>
    </div>
  );
}