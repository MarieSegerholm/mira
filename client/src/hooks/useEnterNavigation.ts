import { useEffect } from 'react';

export function useEnterNavigation(containerRef?: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        const target = e.target as HTMLElement;
        
        // Only handle if it's an input, textarea, or select
        if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
          return;
        }

        // Don't interfere with form submission buttons or textareas (allow line breaks)
        if (target.tagName === 'BUTTON' || (target.tagName === 'TEXTAREA' && !e.shiftKey)) {
          return;
        }

        e.preventDefault();
        
        // Find all focusable elements
        const container = containerRef?.current || document;
        const focusableElements = container.querySelectorAll(
          'input[type="text"], input[type="email"], input[type="password"], input[type="number"], input[type="date"], input[type="time"], select, textarea, button:not([disabled])'
        ) as NodeListOf<HTMLElement>;
        
        const focusableArray = Array.from(focusableElements);
        const currentIndex = focusableArray.indexOf(target);
        
        if (currentIndex >= 0 && currentIndex < focusableArray.length - 1) {
          focusableArray[currentIndex + 1].focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [containerRef]);
}