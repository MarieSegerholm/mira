import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Zap, ZapOff } from 'lucide-react';

export default function ThemeToggle() {
  const [calm, setCalm] = useState<boolean>(false);

  // Load calm mode from localStorage
  useEffect(() => {
    const savedCalm = localStorage.getItem('theme-calm') === '1';
    setCalm(savedCalm);
    applyTheme(savedCalm);
  }, []);

  const applyTheme = (isCalm: boolean) => {
    const html = document.documentElement;
    
    // Update HTML class - affects <html> element, not <body>
    if (isCalm) {
      html.classList.add('theme-calm');
    } else {
      html.classList.remove('theme-calm');
    }
  };

  const toggleTheme = () => {
    const newCalm = !calm;
    setCalm(newCalm);
    applyTheme(newCalm);
    localStorage.setItem('theme-calm', newCalm ? '1' : '0');
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleTheme}
      className="flex items-center gap-2"
      data-testid="theme-toggle"
    >
      {calm ? (
        <>
          <Zap className="w-4 h-4" />
          Switch to Normal mode
        </>
      ) : (
        <>
          <ZapOff className="w-4 h-4" />
          Switch to Calm mode
        </>
      )}
    </Button>
  );
}