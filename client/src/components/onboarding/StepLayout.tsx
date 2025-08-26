import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface StepLayoutProps {
  children: ReactNode;
  title: string;
  currentStep: number;
  totalSteps: number;
  onNext?: () => void;
  onBack?: () => void;
  onSkip?: () => void;
  nextLabel?: string;
  isNextDisabled?: boolean;
  showSkip?: boolean;
  className?: string;
}

export function StepLayout({
  children,
  title,
  currentStep,
  totalSteps,
  onNext,
  onBack,
  onSkip,
  nextLabel = "Nästa",
  isNextDisabled = false,
  showSkip = false,
  className = ""
}: StepLayoutProps) {
  const progress = (currentStep / totalSteps) * 100;
  const timeRemaining = Math.max(0, (totalSteps - currentStep) * 30); // ~30s per step
  
  return (
    <div className={`min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 p-4 ${className}`}>
      <div className="max-w-2xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-gray-700 dark:text-gray-800 mb-2">
            <span className="font-medium">{title} ({currentStep}/{totalSteps})</span>
            <span>~{timeRemaining}s kvar</span>
          </div>
          <div className="h-3 bg-white/50 dark:bg-gray-800/50 rounded-full overflow-hidden shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-rosa-400 to-lila-400 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          {currentStep > 0 && (
            <div className="mt-2 text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-full bg-green-500"></span>
              Steg {currentStep-1} klart ✓
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="bg-white/95 dark:bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-white/20 dark:border-gray-300/30 text-gray-900 dark:text-gray-900">
          <div className="space-y-6">
            {children}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          {onBack ? (
            <Button
              variant="outline"
              onClick={onBack}
              className="flex items-center gap-2 text-gray-700 dark:text-gray-800 hover:text-gray-900 dark:hover:text-gray-900"
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4" />
              Tillbaka
            </Button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3">
            {showSkip && onSkip && (
              <Button
                variant="ghost"
                onClick={onSkip}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                data-testid="button-skip"
              >
                Hoppa över
              </Button>
            )}
            
            {onNext && (
              <Button
                onClick={onNext}
                disabled={isNextDisabled}
                className="flex items-center gap-2 bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white px-8 py-3 text-lg font-medium rounded-xl shadow-lg transition-all duration-200"
                data-testid="button-next"
              >
                {nextLabel}
                <ArrowRight className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}