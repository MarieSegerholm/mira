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
    <div className={`min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 p-4 new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:p-[var(--spacing)] ${className}`}>
      <div className="max-w-2xl mx-auto new-theme-enabled:max-w-[600px]">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-gray-700 dark:text-gray-800 mb-2 new-theme-enabled:text-[var(--text-sm)] new-theme-enabled:text-[var(--color-muted)] new-theme-enabled:mb-[calc(var(--spacing)/3)]">
            <span className="font-medium new-theme-enabled:font-[var(--font-medium)]">{title} ({currentStep}/{totalSteps})</span>
            <span className="new-theme-enabled:text-[var(--color-muted)]">
              ~{timeRemaining}s kvar
            </span>
          </div>
          <div className="h-3 bg-white/50 dark:bg-white/40 rounded-full overflow-hidden shadow-inner new-theme-enabled:h-[8px] new-theme-enabled:bg-[var(--color-muted)] new-theme-enabled:bg-opacity-20 new-theme-enabled:rounded-[var(--radius)] new-theme-enabled:overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-rosa-400 to-lila-400 rounded-full transition-all duration-700 ease-out new-theme-enabled:bg-[var(--color-accent)] new-theme-enabled:transition-[var(--transition-base)] new-theme-enabled:rounded-[var(--radius)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          {currentStep > 0 && (
            <div className="mt-2 text-xs text-green-600 dark:text-green-400 flex items-center gap-1 new-theme-enabled:mt-[calc(var(--spacing)/3)] new-theme-enabled:text-[var(--text-xs)] new-theme-enabled:text-[var(--color-success)] new-theme-enabled:gap-[calc(var(--spacing)/4)]">
              <span className="inline-block w-3 h-3 rounded-full bg-green-500 new-theme-enabled:w-[12px] new-theme-enabled:h-[12px] new-theme-enabled:bg-[var(--color-success)] new-theme-enabled:rounded-full"></span>
              Steg {currentStep-1} klart ✓
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="bg-white/95 dark:bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-white/20 dark:border-gray-300/30 text-gray-900 dark:text-gray-900 new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:backdrop-blur-none new-theme-enabled:rounded-[var(--radius)] new-theme-enabled:p-[var(--spacing)] new-theme-enabled:shadow-[var(--shadow-card)] new-theme-enabled:border new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-20 new-theme-enabled:text-[var(--color-fg)]">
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
              className="flex items-center gap-2 text-gray-700 dark:text-gray-800 hover:text-gray-900 dark:hover:text-gray-900 new-theme-enabled:min-h-[var(--touch-target)] new-theme-enabled:text-[var(--text-base)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-30 new-theme-enabled:bg-transparent new-theme-enabled:hover:bg-[var(--color-muted)] new-theme-enabled:hover:bg-opacity-10 new-theme-enabled:gap-[calc(var(--spacing)/4)] new-theme-enabled:px-[var(--spacing)] new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:transition-[var(--transition-fast)]"
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4 new-theme-enabled:w-[16px] new-theme-enabled:h-[16px]" />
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
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 new-theme-enabled:min-h-[var(--touch-target)] new-theme-enabled:text-[var(--text-base)] new-theme-enabled:text-[var(--color-muted)] new-theme-enabled:bg-transparent new-theme-enabled:hover:bg-[var(--color-muted)] new-theme-enabled:hover:bg-opacity-10 new-theme-enabled:hover:text-[var(--color-fg)] new-theme-enabled:px-[var(--spacing)] new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:transition-[var(--transition-fast)]"
                data-testid="button-skip"
              >
                Hoppa över
              </Button>
            )}
            
            {onNext && (
              <Button
                onClick={onNext}
                disabled={isNextDisabled}
                className="flex items-center gap-2 bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white px-8 py-3 text-lg font-medium rounded-xl shadow-lg transition-all duration-200 new-theme-enabled:min-h-[var(--touch-target)] new-theme-enabled:bg-[var(--color-accent)] new-theme-enabled:text-[var(--text-base)] new-theme-enabled:text-[var(--color-bg)] new-theme-enabled:font-[var(--font-medium)] new-theme-enabled:px-[var(--spacing)] new-theme-enabled:py-[calc(var(--spacing)/2)] new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:shadow-[var(--shadow-button)] new-theme-enabled:transition-[var(--transition-fast)] new-theme-enabled:hover:bg-[var(--color-accent-hover)] new-theme-enabled:disabled:opacity-50 new-theme-enabled:disabled:pointer-events-none new-theme-enabled:gap-[calc(var(--spacing)/4)]"
                data-testid="button-next"
              >
                {nextLabel}
                <ArrowRight className="w-5 h-5 new-theme-enabled:w-[20px] new-theme-enabled:h-[20px]" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}