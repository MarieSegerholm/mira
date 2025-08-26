import { ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { WhyTooltip } from './WhyTooltip';

interface Choice {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
}

interface ChoiceGridProps {
  choices: Choice[];
  selectedChoices: string[];
  onSelectionChange: (selectedIds: string[]) => void;
  maxSelections?: number;
  minSelections?: number;
  showWhy?: boolean;
  whyText?: string;
  columns?: 1 | 2 | 3;
  allowCustom?: boolean;
  customPlaceholder?: string;
  onCustomChange?: (text: string) => void;
  customValue?: string;
}

export function ChoiceGrid({
  choices,
  selectedChoices,
  onSelectionChange,
  maxSelections = Infinity,
  minSelections = 0,
  showWhy = false,
  whyText = "",
  columns = 2,
  allowCustom = false,
  customPlaceholder = "Skriv ditt eget svar...",
  onCustomChange,
  customValue = ""
}: ChoiceGridProps) {
  const [isCustomActive, setIsCustomActive] = useState(false);

  const handleChoiceToggle = (choiceId: string) => {
    const isSelected = selectedChoices.includes(choiceId);
    let newSelection: string[];

    if (isSelected) {
      newSelection = selectedChoices.filter(id => id !== choiceId);
    } else {
      if (selectedChoices.length >= maxSelections) {
        // Remove oldest selection if at max
        newSelection = [choiceId, ...selectedChoices.slice(0, maxSelections - 1)];
      } else {
        newSelection = [...selectedChoices, choiceId];
      }
    }

    onSelectionChange(newSelection);
  };

  const handleCustomToggle = () => {
    setIsCustomActive(!isCustomActive);
    if (!isCustomActive && onCustomChange) {
      onCustomChange("");
    }
  };

  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
  };

  const canSelectMore = selectedChoices.length < maxSelections;

  return (
    <div className="space-y-6">
      {/* Header with Why tooltip */}
      {showWhy && whyText && (
        <div className="flex items-center justify-end">
          <WhyTooltip text={whyText} />
        </div>
      )}

      {/* Selection hint */}
      {maxSelections > 1 && (
        <div className="text-sm text-gray-700 dark:text-gray-800 text-center">
          {minSelections > 0 && selectedChoices.length < minSelections && (
            <span className="text-rosa-600 dark:text-rosa-400">
              Välj minst {minSelections} alternativ
            </span>
          )}
          {selectedChoices.length >= minSelections && (
            <span className="text-green-600 dark:text-green-400">
              {selectedChoices.length} av {maxSelections === Infinity ? "∞" : maxSelections} valda
            </span>
          )}
        </div>
      )}

      {/* Choices Grid */}
      <div className={`grid ${gridCols[columns]} gap-4`}>
        {choices.map((choice) => {
          const isSelected = selectedChoices.includes(choice.id);
          const canSelect = canSelectMore || isSelected;

          return (
            <Button
              key={choice.id}
              variant={isSelected ? "primary" : "outline"}
              className={`
                relative h-auto p-6 text-left transition-all duration-200 
                ${isSelected 
                  ? "bg-gradient-to-r from-rosa-500 to-lila-500 text-white shadow-lg scale-105" 
                  : "bg-white/95 dark:bg-white/90 hover:bg-rosa-50 dark:hover:bg-white/95 hover:scale-102 text-gray-900 dark:text-gray-900"
                }
                ${!canSelect ? "opacity-50 cursor-not-allowed" : ""}
                border-2 rounded-xl
              `}
              onClick={() => canSelect && handleChoiceToggle(choice.id)}
              disabled={!canSelect}
              data-testid={`choice-${choice.id}`}
            >
              <div className="flex items-start gap-3">
                {choice.icon && (
                  <div className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg ${
                    isSelected ? "bg-white/20" : "bg-rosa-100 dark:bg-rosa-900/30"
                  }`}>
                    {choice.icon}
                  </div>
                )}
                
                <div className="flex-1 space-y-1">
                  <div className="font-medium text-base">
                    {choice.label}
                  </div>
                  {choice.description && (
                    <div className={`text-sm ${
                      isSelected ? "text-white/80" : "text-gray-700 dark:text-gray-800"
                    }`}>
                      {choice.description}
                    </div>
                  )}
                </div>

                {isSelected && (
                  <Check className="flex-shrink-0 w-5 h-5 text-white" />
                )}
              </div>
            </Button>
          );
        })}

        {/* Custom Input Option */}
        {allowCustom && (
          <div className="space-y-3">
            <Button
              variant={isCustomActive ? "primary" : "outline"}
              className={`
                h-auto p-6 text-left transition-all duration-200 w-full
                ${isCustomActive 
                  ? "bg-gradient-to-r from-blå-500 to-gul-500 text-white shadow-lg" 
                  : "bg-white/95 dark:bg-white/90 hover:bg-blå-50 dark:hover:bg-white/95 text-gray-900 dark:text-gray-900"
                }
                border-2 rounded-xl
              `}
              onClick={handleCustomToggle}
              data-testid="choice-custom-toggle"
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 flex items-center justify-center rounded-lg ${
                  isCustomActive ? "bg-white/20" : "bg-blå-100 dark:bg-blå-900/30"
                }`}>
                  ✏️
                </div>
                <div className="font-medium">
                  Annat
                </div>
                {isCustomActive && (
                  <Check className="ml-auto w-5 h-5 text-white" />
                )}
              </div>
            </Button>

            {isCustomActive && (
              <textarea
                value={customValue}
                onChange={(e) => onCustomChange?.(e.target.value)}
                placeholder={customPlaceholder}
                className="w-full p-4 border-2 border-blå-200 dark:border-blå-300 rounded-xl bg-white/95 dark:bg-white/90 focus:border-blå-400 dark:focus:border-blå-500 focus:ring-0 resize-none text-base text-gray-900 dark:text-gray-900"
                rows={3}
                data-testid="input-custom"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}