import { Check } from 'lucide-react';

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  stepLabels?: string[];
  className?: string;
}

export function ProgressBar({ 
  currentStep, 
  totalSteps, 
  stepLabels = [],
  className = ""
}: ProgressBarProps) {
  const progress = (currentStep / totalSteps) * 100;
  
  return (
    <div className={`w-full ${className}`}>
      {/* Progress bar */}
      <div className="relative">
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-rosa-500 to-lila-500 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        {/* Step indicators */}
        <div className="flex justify-between mt-3">
          {Array.from({ length: totalSteps }, (_, i) => {
            const stepNumber = i + 1;
            const isCompleted = stepNumber < currentStep;
            const isCurrent = stepNumber === currentStep;
            const stepLabel = stepLabels[i] || `Steg ${stepNumber}`;
            
            return (
              <div key={i} className="flex flex-col items-center">
                <div 
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300
                    ${isCompleted 
                      ? "bg-green-500 text-white shadow-lg" 
                      : isCurrent 
                        ? "bg-gradient-to-r from-rosa-500 to-lila-500 text-white shadow-lg scale-110" 
                        : "bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-400"
                    }
                  `}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    stepNumber
                  )}
                </div>
                
                <span className={`
                  text-xs mt-2 text-center max-w-16 leading-tight
                  ${isCurrent 
                    ? "text-rosa-600 dark:text-rosa-400 font-medium" 
                    : isCompleted
                      ? "text-green-600 dark:text-green-400"
                      : "text-gray-500 dark:text-gray-400"
                  }
                `}>
                  {stepLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}