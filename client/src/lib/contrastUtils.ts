/**
 * WCAG 2.1 AA Contrast Utility Functions
 * Ensures text and interactive elements meet accessibility standards
 */

/**
 * Convert hex color to RGB values
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

/**
 * Calculate relative luminance according to WCAG formula
 * https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html
 */
function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Calculate contrast ratio between two colors
 */
function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  if (!rgb1 || !rgb2) {
    throw new Error('Invalid hex color format');
  }

  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);

  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);

  return (brightest + 0.05) / (darkest + 0.05);
}

/**
 * Assert that contrast ratio meets WCAG 2.1 AA standard (4.5:1 for normal text)
 */
export function assertAA(foreground: string, background: string, minRatio: number = 4.5): boolean {
  const ratio = getContrastRatio(foreground, background);
  const passes = ratio >= minRatio;
  
  if (!passes) {
    console.warn(
      `WCAG AA Failure: Contrast ratio ${ratio.toFixed(2)}:1 is below minimum ${minRatio}:1 for colors ${foreground} on ${background}`
    );
  }
  
  return passes;
}

/**
 * Get readable contrast ratio for logging/testing
 */
export function getReadableContrastRatio(foreground: string, background: string): string {
  const ratio = getContrastRatio(foreground, background);
  return `${ratio.toFixed(2)}:1`;
}

/**
 * Test all cookie modal color combinations for WCAG AA compliance
 */
export function validateCookieModalContrast(): boolean {
  const tests = [
    // Modal surface
    { name: 'Modal title on background', fg: '#FFFFFF', bg: '#111827', minRatio: 4.5 },
    { name: 'Modal body text on background', fg: '#F9FAFB', bg: '#111827', minRatio: 4.5 },
    { name: 'Modal description on background', fg: '#E5E7EB', bg: '#111827', minRatio: 4.5 },
    
    // Inner panels
    { name: 'Category heading on panel', fg: '#FFFFFF', bg: '#1F2937', minRatio: 4.5 },
    { name: 'Category text on panel', fg: '#E5E7EB', bg: '#1F2937', minRatio: 4.5 },
    { name: 'Help text on panel', fg: '#D1D5DB', bg: '#1F2937', minRatio: 4.5 },
    
    // Buttons - Primary
    { name: 'Primary button text', fg: '#FFFFFF', bg: '#2563EB', minRatio: 4.5 },
    { name: 'Primary button hover text', fg: '#FFFFFF', bg: '#1D4ED8', minRatio: 4.5 },
    
    // Buttons - Secondary  
    { name: 'Secondary button text', fg: '#E5E7EB', bg: '#374151', minRatio: 4.5 },
    { name: 'Disabled button text', fg: '#E5E7EB', bg: '#374151', minRatio: 4.5 },
    
    // Badge
    { name: 'Required badge text', fg: '#ECFDF5', bg: '#065F46', minRatio: 4.5 },
    
    // Cookie chips
    { name: 'Cookie chip text', fg: '#E5E7EB', bg: '#0B1324', minRatio: 4.5 },
    
    // Links
    { name: 'Link text on background', fg: '#93C5FD', bg: '#111827', minRatio: 4.5 },
    { name: 'Link hover text on background', fg: '#FFFFFF', bg: '#111827', minRatio: 4.5 },
    
    // Interactive elements (3:1 minimum for UI components)
    { name: 'Switch ON background', fg: '#10B981', bg: '#111827', minRatio: 3.0 },
    { name: 'Switch OFF background', fg: '#4B5563', bg: '#111827', minRatio: 3.0 },
    { name: 'Focus ring', fg: '#93C5FD', bg: '#111827', minRatio: 3.0 },
  ];

  let allPassed = true;
  const results: Array<{ name: string; ratio: string; passed: boolean }> = [];

  tests.forEach(test => {
    const passed = assertAA(test.fg, test.bg, test.minRatio);
    const ratio = getReadableContrastRatio(test.fg, test.bg);
    
    results.push({
      name: test.name,
      ratio,
      passed
    });
    
    if (!passed) {
      allPassed = false;
    }
  });

  // Log results in development
  if (process.env.NODE_ENV === 'development') {
    console.group('🎨 Cookie Modal WCAG AA Contrast Validation');
    results.forEach(result => {
      const status = result.passed ? '✅' : '❌';
      console.log(`${status} ${result.name}: ${result.ratio}`);
    });
    console.groupEnd();
  }

  return allPassed;
}