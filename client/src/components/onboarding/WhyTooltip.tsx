import { HelpCircle } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface WhyTooltipProps {
  text: string;
}

export function WhyTooltip({ text }: WhyTooltipProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors group"
            data-testid="tooltip-why"
          >
            <HelpCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />
            Varför frågar vi detta?
          </button>
        </TooltipTrigger>
        <TooltipContent 
          className="max-w-sm p-4 text-sm bg-white dark:bg-gray-800 border shadow-lg rounded-lg"
          side="bottom"
          align="end"
        >
          <p className="leading-relaxed">{text}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}