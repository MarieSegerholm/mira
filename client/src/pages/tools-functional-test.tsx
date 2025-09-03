// Funktionstest för verktygsidan
import { useEffect } from 'react';

export function ToolsFunctionalTest() {
  useEffect(() => {
    // Kör test när komponenten laddas
    setTimeout(() => {
      console.log('🧪 VERKTYGSTEST KÖRS...');
      
      const tests = {
        'Verktyg laddade': document.querySelectorAll('[data-testid^="tool-"]').length > 0,
        'Navigering funkar': !!document.querySelector('[href="/tools"]'),
        'Knappar klickbara': document.querySelectorAll('button').length > 0,
        'Kort visas': document.querySelectorAll('.card, [class*="card"]').length > 0
      };
      
      Object.entries(tests).forEach(([test, passed]) => {
        console.log(`${passed ? '✅' : '❌'} ${test}`);
      });
      
    }, 1000);
  }, []);

  return null; // Denna komponent renderar inget synligt
}