// Runtime accessibility checker (development only)
import { contrastRatio, assertAA } from './colors';

export interface ContrastResult {
  element: string;
  foreground: string;
  background: string;
  ratio: number;
  passes: boolean;
  level: 'AAA' | 'AA' | 'FAIL';
}

// Extract computed color from element
function getComputedColor(element: Element, property: 'color' | 'background-color'): string {
  const computed = getComputedStyle(element);
  const value = computed.getPropertyValue(property);
  
  // Convert RGB to hex
  if (value.startsWith('rgb')) {
    const matches = value.match(/\d+/g);
    if (matches && matches.length >= 3) {
      const [r, g, b] = matches.map(n => parseInt(n));
      return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
    }
  }
  
  return value;
}

// Check contrast for a specific element
function checkElementContrast(element: Element, selector: string): ContrastResult | null {
  const foreground = getComputedColor(element, 'color');
  const background = getComputedColor(element, 'background-color');
  
  if (!foreground || !background || background === 'rgba(0, 0, 0, 0)' || background === 'transparent') {
    return null;
  }
  
  const ratio = contrastRatio(foreground, background);
  const passesAA = assertAA(foreground, background);
  const passesAAA = ratio >= 7.0;
  
  return {
    element: selector,
    foreground,
    background,
    ratio,
    passes: passesAA,
    level: passesAAA ? 'AAA' : (passesAA ? 'AA' : 'FAIL')
  };
}

// Check common UI elements for contrast compliance
export function runAccessibilityCheck(): ContrastResult[] {
  if (typeof window === 'undefined' || process.env.NODE_ENV !== 'development') {
    return [];
  }
  
  const selectors = [
    // Text elements
    'body',
    'h1, h2, h3, h4, h5, h6',
    'p',
    'button',
    'a',
    
    // UI components
    '.glass-card',
    '.badge',
    '[role="tab"]',
    '.mira-tab-content',
    
    // Status elements
    '.text-fokus-pink',
    '.text-fokus-purple', 
    '.text-fokus-blue',
    '.text-fokus-yellow',
    
    // Forms
    'input',
    'textarea',
    'select'
  ];
  
  const results: ContrastResult[] = [];
  
  selectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach((element, index) => {
      const result = checkElementContrast(element, `${selector}${index > 0 ? `[${index}]` : ''}`);
      if (result) {
        results.push(result);
      }
    });
  });
  
  // Log failures
  const failures = results.filter(r => !r.passes);
  if (failures.length > 0) {
    console.group('[A11Y/AA] Contrast Check Failures');
    failures.forEach(failure => {
      console.warn(
        `${failure.element}: ${failure.foreground} vs ${failure.background} = ${failure.ratio.toFixed(2)}:1 (FAIL)`
      );
    });
    console.groupEnd();
  }
  
  // Log summary
  const passed = results.filter(r => r.passes).length;
  console.log(`[A11Y/AA] Contrast check: ${passed}/${results.length} passed`);
  
  return results;
}

// Auto-run check on page load (development only)
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => runAccessibilityCheck(), 1000); // Wait for styles to load
  });
}