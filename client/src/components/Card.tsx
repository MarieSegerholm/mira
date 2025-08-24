import { ReactNode } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card as ShadcnCard, CardContent, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface CardProps {
  title: string;
  description: string;
  icon: ReactNode;
  accentColor: string;
  progress?: number;
  ctaLabel: string;
  ctaLink: string;
  className?: string;
  disabled?: boolean;
}

export function Card({
  title,
  description,
  icon,
  accentColor,
  progress,
  ctaLabel,
  ctaLink,
  className = '',
  disabled = false
}: CardProps) {
  return (
    <ShadcnCard 
      className={`bg-white shadow-md rounded-2xl border-0 hover:shadow-lg transition-all duration-200 ${disabled ? 'opacity-60' : ''} ${className}`}
      data-testid={`card-${title?.toLowerCase?.()?.replace(/\s+/g, '-') || 'untitled'}`}
    >
      <CardHeader className="pb-4">
        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-sm"
            style={{ backgroundColor: accentColor }}
          >
            {icon}
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-1">{title}</h3>
            <p className="text-gray-600 text-sm">{description}</p>
          </div>
        </div>
        {progress !== undefined && (
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-gray-500">Framsteg</span>
              <span className="text-xs font-medium" style={{ color: accentColor }}>
                {Math.round(progress)}%
              </span>
            </div>
            <Progress 
              value={progress} 
              className="h-2"
              style={{ 
                '--progress-background': accentColor 
              } as React.CSSProperties}
            />
          </div>
        )}
      </CardHeader>
      
      <CardContent className="pt-0 pb-6">
        <Link href={ctaLink}>
          <Button 
            className="w-full font-medium transition-all duration-200"
            style={{ 
              backgroundColor: accentColor,
              borderColor: accentColor
            }}
            disabled={disabled}
            data-testid={`button-${ctaLabel?.toLowerCase?.()?.replace(/\s+/g, '-') || 'untitled'}`}
          >
            {ctaLabel}
          </Button>
        </Link>
      </CardContent>
    </ShadcnCard>
  );
}