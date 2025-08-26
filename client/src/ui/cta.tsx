/**
 * @fileoverview CTA Component with Required Data Attributes
 * @description Renders exactly one primary CTA with optional secondary link
 * 
 * REQUIRED ATTRIBUTES:
 * - data-mira-cta="primary" for primary CTA
 * - data-mira-cta="secondary" for optional secondary link
 * - NO other CTAs allowed per delivery
 * 
 * @author Mira V2 Team
 * @version 2.0.0
 */

import React from 'react';

export interface CTAProps {
  primary: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
    size?: 'default' | 'sm' | 'lg' | 'icon';
    className?: string;
  };
  secondary?: {
    label: string;
    onClick: () => void;
    className?: string;
  };
}

/**
 * Implemented CTA component with data attributes
 * - Exactly one primary CTA with data-mira-cta="primary"
 * - Optional small secondary link with data-mira-cta="secondary"
 * - No additional CTAs beyond primary + optional secondary
 * - Consistent styling with Mira design system
 */
export function CTA({ primary, secondary }: CTAProps): React.ReactElement {
  const handlePrimaryClick = () => {
    // Track primary CTA click
    const event = {
      type: 'METRIC_EVENT',
      event: 'primary_cta_clicked',
      timestamp: Date.now(),
      properties: {
        label: primary.label,
        timeMs: Date.now() // This would be calculated from when artifact was shown
      }
    };
    
    // Store event
    try {
      const events = JSON.parse(localStorage.getItem('metrics-events') || '[]');
      events.push(event);
      localStorage.setItem('metrics-events', JSON.stringify(events.slice(-1000)));
    } catch (e) {
      console.error('Failed to track CTA click:', e);
    }
    
    primary.onClick();
  };
  
  const handleSecondaryClick = () => {
    // Track secondary CTA click
    const event = {
      type: 'METRIC_EVENT',
      event: 'secondary_cta_clicked',
      timestamp: Date.now(),
      properties: {
        label: secondary?.label
      }
    };
    
    try {
      const events = JSON.parse(localStorage.getItem('metrics-events') || '[]');
      events.push(event);
      localStorage.setItem('metrics-events', JSON.stringify(events.slice(-1000)));
    } catch (e) {
      console.error('Failed to track secondary CTA click:', e);
    }
    
    secondary?.onClick();
  };
  
  return (
    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
      {/* Primary CTA - REQUIRED */}
      <button
        data-mira-cta="primary"
        onClick={handlePrimaryClick}
        className={`
          inline-flex items-center justify-center rounded-md text-sm font-medium 
          ring-offset-background transition-colors focus-visible:outline-none 
          focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
          disabled:pointer-events-none disabled:opacity-50
          bg-gradient-to-r from-pink-500 to-purple-600 text-white
          hover:from-pink-600 hover:to-purple-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2
          px-4 py-2 h-10
          ${primary.className || ''}
        `}
        style={{ outline: '2px solid transparent', outlineOffset: '2px' }}
      >
        {primary.label}
      </button>
      
      {/* Secondary Link - OPTIONAL */}
      {secondary && (
        <button
          data-mira-cta="secondary"
          onClick={handleSecondaryClick}
          className={`
            text-sm text-gray-600 dark:text-gray-400 
            hover:text-gray-900 dark:hover:text-gray-200
            focus:text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2
            underline decoration-dotted underline-offset-4
            ${secondary.className || ''}
          `}
          style={{ outline: '2px solid transparent', outlineOffset: '2px' }}
        >
          {secondary.label}
        </button>
      )}
    </div>
  );
}

/**
 * Hook to track CTA clicks
 * @param ctaType - Type of CTA (primary|secondary)
 * @param label - CTA label for tracking
 */
export function useCTATracking(ctaType: 'primary' | 'secondary', label: string) {
  const trackClick = React.useCallback(() => {
    const event = {
      type: 'METRIC_EVENT',
      event: `${ctaType}_cta_clicked`,
      timestamp: Date.now(),
      properties: {
        label,
        ctaType
      }
    };
    
    try {
      const events = JSON.parse(localStorage.getItem('metrics-events') || '[]');
      events.push(event);
      localStorage.setItem('metrics-events', JSON.stringify(events.slice(-1000)));
    } catch (e) {
      console.error('Failed to track CTA click:', e);
    }
  }, [ctaType, label]);
  
  return {
    onClick: trackClick
  };
}

/**
 * Validate CTA props to ensure compliance
 * @param props - CTA component props
 */
export function validateCTAProps(props: CTAProps): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (!props.primary) {
    errors.push('Primary CTA is required');
  }
  
  if (!props.primary?.label || props.primary.label.trim().length === 0) {
    errors.push('Primary CTA label is required');
  }
  
  if (!props.primary?.onClick) {
    errors.push('Primary CTA onClick handler is required');
  }
  
  if (props.secondary && (!props.secondary.label || props.secondary.label.trim().length === 0)) {
    errors.push('Secondary CTA label is required when secondary CTA is provided');
  }
  
  if (props.secondary && !props.secondary.onClick) {
    errors.push('Secondary CTA onClick handler is required when secondary CTA is provided');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}