// Bas-komponent för alla interaktiva Mira-mallar
import React, { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

interface InteractiveTemplateProps {
  title: string;
  subtitle?: string;
  icon?: string;
  children: ReactNode;
  onPrint?: () => void;
  onExport?: () => void;
  className?: string;
  printClassName?: string;
  toolId?: string; // För smart navigation
}

// Smart navigation data
const TOOL_NAVIGATION = [
  { id: 'packlista', name: '🎒 Packlista', path: '/verktyg/packlista' },
  { id: 'mikrosteg', name: '🚀 2-Minuters Start', path: '/verktyg/mikrosteg' },
  { id: 'rutiner', name: '⏰ Rutiner', path: '/verktyg/rutiner' },
  { id: 'stadning', name: '🧹 Städning', path: '/verktyg/stadning' }
];

export function InteractiveTemplate({ 
  title, 
  subtitle, 
  icon,
  children, 
  onPrint, 
  onExport,
  className = "",
  printClassName = "",
  toolId = ""
}: InteractiveTemplateProps) {
  
  const handlePrint = () => {
    if (onPrint) onPrint();
    window.print();
  };

  // Hitta nästa verktyg för smart navigation
  const currentIndex = TOOL_NAVIGATION.findIndex(tool => tool.id === toolId);
  const nextTool = currentIndex >= 0 && currentIndex < TOOL_NAVIGATION.length - 1 
    ? TOOL_NAVIGATION[currentIndex + 1] 
    : TOOL_NAVIGATION[0]; // Loop tillbaka till första

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { 
            background: white !important; 
            color: black !important;
            font-size: 12pt;
            line-height: 1.4;
          }
          h1, h2, h3 { 
            color: black !important; 
            page-break-after: avoid;
          }
          .print-container {
            max-width: none !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            margin: 0 !important;
            padding: 20px !important;
          }
          ${printClassName}
        }
        @media screen {
          .print-only { display: none; }
        }
      `}</style>
      
      <div className={`min-h-screen bg-gradient-to-br from-pink-50 via-violet-50 to-blue-50 ${className}`}>
        
        {/* Navigation Panel - ADHD-vänligt */}
        <div className="no-print bg-white/90 backdrop-blur-sm border-b border-purple-200 sticky top-0 z-40 px-4 py-3">
          <div className="container mx-auto flex items-center justify-between max-w-4xl">
            {/* Vänster - Tillbaka navigation */}
            <div className="flex items-center gap-4">
              <Link href="/interaktiva-verktyg">
                <Button variant="outline" size="sm" className="text-purple-700 border-purple-300 hover:bg-purple-50">
                  ← Alla verktyg
                </Button>
              </Link>
              <div className="text-sm text-gray-600">
                {icon} <strong>{title}</strong>
              </div>
            </div>

            {/* Höger - Snabb-navigation */}
            <div className="flex items-center gap-2">
              <Link href="/">
                <Button variant="outline" size="sm" className="text-pink-700 border-pink-300 hover:bg-pink-50">
                  💬 Chatta med Mira
                </Button>
              </Link>
              {nextTool && (
                <Link href={nextTool.path}>
                  <Button size="sm" className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white">
                    Nästa: {nextTool.name} →
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Skärmversion - print kontroller */}
        <div className="no-print fixed top-20 right-4 z-50 flex flex-col gap-2">
          <Button 
            onClick={handlePrint}
            className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
          >
            🖨️ Skriv ut
          </Button>
          {onExport && (
            <Button 
              onClick={onExport}
              variant="outline"
              className="border-purple-300 text-purple-700 hover:bg-purple-50"
            >
              💾 Exportera
            </Button>
          )}
        </div>

        {/* Huvudinnehåll */}
        <div className="print-container container mx-auto px-4 py-8 max-w-4xl">
          {/* Header - både skärm och print */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent mb-2 print:text-black print:text-3xl print:bg-none">
              {icon} {title}
            </h1>
            {subtitle && (
              <p className="text-lg text-gray-600 print:text-black print:text-base">
                {subtitle}
              </p>
            )}
            <div className="print-only text-center text-sm text-gray-600 mt-4 border-b border-gray-300 pb-2">
              Skapad med Mira - Din ADHD-coach | {new Date().toLocaleDateString('sv-SE')}
            </div>
          </div>

          {/* Mallens innehåll */}
          {children}

          {/* FokusNu Branding Footer */}
          <div className="print-only mt-12 pt-6 border-t border-gray-200 text-center">
            <div className="text-gray-500 text-sm" style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.1)' }}>
              <strong>www.fokusnu.se</strong> • Mira - Din coach i vardagen ❤️
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Hook för localStorage persistence
export function useLocalStorage<T>(key: string, defaultValue: T) {
  const [value, setValue] = React.useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const setStoredValue = (newValue: T) => {
    setValue(newValue);
    try {
      localStorage.setItem(key, JSON.stringify(newValue));
    } catch (error) {
      console.warn('Could not save to localStorage:', error);
    }
  };

  return [value, setStoredValue] as const;
}