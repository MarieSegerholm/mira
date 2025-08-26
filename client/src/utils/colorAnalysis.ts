// [MIRA-TOOLS] Färgkontrast-analys för WCAG AAA/AA compliance
export function analyzeColorContrast() {
  console.log('🎨 FÄRGKONTRAST-ANALYS STARTAR...');
  
  // Hämta alla relevanta element för analys
  const elements = [
    // Onboarding komponenter
    { selector: '.choice-grid button', name: 'Valkort', type: 'UI' },
    { selector: '.choice-grid .font-medium', name: 'Korttext huvudtext', type: 'normal' },
    { selector: '.choice-grid .text-sm', name: 'Korttext beskrivning', type: 'normal' },
    { selector: '.step-layout .bg-white', name: 'Huvudcontainer', type: 'UI' },
    { selector: 'input, textarea', name: 'Formulärfält', type: 'UI' },
    { selector: 'button', name: 'Knappar', type: 'UI' },
    { selector: 'label', name: 'Etiketter', type: 'normal' },
    { selector: 'p', name: 'Brödtext', type: 'normal' },
    { selector: 'h1, h2, h3', name: 'Rubriker', type: 'large' }
  ];
  
  const results: any[] = [];
  
  elements.forEach(({ selector, name, type }) => {
    const els = document.querySelectorAll(selector);
    if (els.length > 0) {
      const el = els[0] as HTMLElement;
      const styles = window.getComputedStyle(el);
      
      const bgColor = styles.backgroundColor;
      const textColor = styles.color;
      const border = styles.borderColor;
      
      // Beräkna kontrast (förenklad)
      const contrast = calculateContrast(textColor, bgColor);
      const wcagAA = type === 'large' ? 3.0 : 4.5;
      const wcagAAA = type === 'large' ? 4.5 : 7.0;
      const wcagUI = 3.0; // För UI-komponenter
      
      const requiredContrast = type === 'UI' ? wcagUI : wcagAAA;
      const passes = contrast >= requiredContrast;
      
      results.push({
        name,
        selector,
        textColor,
        bgColor,
        border,
        contrast: contrast.toFixed(2),
        required: requiredContrast,
        passes,
        type
      });
      
      console.log(`${passes ? '✅' : '❌'} ${name}: ${contrast.toFixed(2)}:1 (kräver: ${requiredContrast}:1 för ${type})`);
    }
  });
  
  return results;
}

function calculateContrast(color1: string, color2: string): number {
  // Förenklad kontrastberäkning
  const rgb1 = parseRGB(color1);
  const rgb2 = parseRGB(color2);
  
  if (!rgb1 || !rgb2) return 1;
  
  const l1 = getLuminance(rgb1);
  const l2 = getLuminance(rgb2);
  
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

function parseRGB(color: string): [number, number, number] | null {
  if (color.startsWith('rgb(')) {
    const values = color.match(/\d+/g);
    if (values && values.length >= 3) {
      return [parseInt(values[0]), parseInt(values[1]), parseInt(values[2])];
    }
  }
  if (color.startsWith('rgba(')) {
    const values = color.match(/[\d.]+/g);
    if (values && values.length >= 3) {
      return [parseInt(values[0]), parseInt(values[1]), parseInt(values[2])];
    }
  }
  return null;
}

function getLuminance([r, g, b]: [number, number, number]): number {
  const [rs, gs, bs] = [r, g, b].map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function runColorAnalysis() {
  setTimeout(() => {
    analyzeColorContrast();
  }, 1000); // Vänta tills komponenter laddats
}