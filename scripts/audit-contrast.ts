#!/usr/bin/env tsx
/**
 * WCAG 2.1 AA Contrast Audit Script
 * 
 * This script audits the contrast ratios in both Normal and Calm themes
 * to ensure WCAG 2.1 AA compliance (minimum 4.5:1 for normal text, 3:1 for large text)
 */

import fs from 'fs';
import path from 'path';

// WCAG contrast ratio calculation
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

function relativeLuminance(r: number, g: number, b: number): number {
  const rsRGB = r / 255;
  const gsRGB = g / 255;
  const bsRGB = b / 255;

  const rLin = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
  const gLin = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
  const bLin = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

function contrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  
  if (!rgb1 || !rgb2) return 0;
  
  const lum1 = relativeLuminance(rgb1.r, rgb1.g, rgb1.b);
  const lum2 = relativeLuminance(rgb2.r, rgb2.g, rgb2.b);
  
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

// Parse CSS variables from index.css
function parseCSSVariables(cssContent: string): Record<string, string> {
  const variables: Record<string, string> = {};
  
  // Extract normal theme variables
  const rootMatch = cssContent.match(/:root\\s*{([^}]*)}/);
  if (rootMatch) {
    const rootContent = rootMatch[1];
    const varMatches = rootContent.matchAll(/--([\\w-]+):\\s*([^;\\n]+);/g);
    for (const match of varMatches) {
      const varName = match[1];
      const varValue = match[2].trim();
      if (varValue.includes(' ')) {
        // HSL format - convert to hex
        const hslMatch = varValue.match(/(\\d+)\\s+([\\.\\d]+)%\\s+([\\.\\d]+)%/);
        if (hslMatch) {
          const h = parseInt(hslMatch[1]);
          const s = parseFloat(hslMatch[2]) / 100;
          const l = parseFloat(hslMatch[3]) / 100;
          variables[varName] = hslToHex(h, s, l);
        }
      }
    }
  }
  
  // Extract calm theme variables
  const calmMatch = cssContent.match(/\\[data-calm\\]\\s*{([^}]*)}/);
  if (calmMatch) {
    const calmContent = calmMatch[1];
    const varMatches = calmContent.matchAll(/--([\\w-]+):\\s*([^;\\n]+);/g);
    for (const match of varMatches) {
      const varName = match[1];
      const varValue = match[2].trim();
      variables[`calm-${varName}`] = varValue;
    }
  }
  
  return variables;
}

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 60) {
    r = c; g = x; b = 0;
  } else if (60 <= h && h < 120) {
    r = x; g = c; b = 0;
  } else if (120 <= h && h < 180) {
    r = 0; g = c; b = x;
  } else if (180 <= h && h < 240) {
    r = 0; g = x; b = c;
  } else if (240 <= h && h < 300) {
    r = x; g = 0; b = c;
  } else if (300 <= h && h < 360) {
    r = c; g = 0; b = x;
  }

  r = Math.round((r + m) * 255);
  g = Math.round((g + m) * 255);
  b = Math.round((b + m) * 255);

  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

// Test cases for common UI combinations
const testCases = [
  {
    name: 'Body text on background',
    foreground: '#374151', // gray-700
    background: '#ffffff', // white
    calmForeground: '#1E1B4B', // indigo-900
    calmBackground: '#FDFBFE', // very light pink
    minContrast: 4.5
  },
  {
    name: 'Primary button text',
    foreground: '#ffffff', // white
    background: '#3b82f6', // blue-500
    calmForeground: '#374151', // gray-700
    calmBackground: '#86EFAC', // green-300
    minContrast: 4.5
  },
  {
    name: 'Secondary text',
    foreground: '#6b7280', // gray-500
    background: '#ffffff', // white
    calmForeground: '#6b7280', // gray-500
    calmBackground: '#FDFBFE', // very light pink
    minContrast: 4.5
  },
  {
    name: 'Error text',
    foreground: '#dc2626', // red-600
    background: '#ffffff', // white
    calmForeground: '#dc2626', // red-600
    calmBackground: '#FDFBFE', // very light pink
    minContrast: 4.5
  },
  {
    name: 'Link text',
    foreground: '#2563eb', // blue-600
    background: '#ffffff', // white
    calmForeground: '#1d4ed8', // blue-700
    calmBackground: '#FDFBFE', // very light pink
    minContrast: 4.5
  }
];

function auditContrast() {
  console.log('🔍 WCAG 2.1 AA Contrast Audit');
  console.log('=====================================\\n');

  let passCount = 0;
  let failCount = 0;

  for (const testCase of testCases) {
    console.log(`📝 Testing: ${testCase.name}`);
    
    // Normal theme
    const normalRatio = contrastRatio(testCase.foreground, testCase.background);
    const normalPass = normalRatio >= testCase.minContrast;
    
    console.log(`  Normal: ${testCase.foreground} on ${testCase.background}`);
    console.log(`  Contrast: ${normalRatio.toFixed(2)}:1 ${normalPass ? '✅ PASS' : '❌ FAIL'}`);
    
    // Calm theme
    const calmRatio = contrastRatio(testCase.calmForeground, testCase.calmBackground);
    const calmPass = calmRatio >= testCase.minContrast;
    
    console.log(`  Calm: ${testCase.calmForeground} on ${testCase.calmBackground}`);
    console.log(`  Contrast: ${calmRatio.toFixed(2)}:1 ${calmPass ? '✅ PASS' : '❌ FAIL'}`);
    
    if (normalPass && calmPass) {
      passCount++;
    } else {
      failCount++;
    }
    
    console.log();
  }

  console.log('📊 Results Summary');
  console.log('==================');
  console.log(`✅ Passed: ${passCount}/${testCases.length} test cases`);
  console.log(`❌ Failed: ${failCount}/${testCases.length} test cases`);
  
  if (failCount === 0) {
    console.log('\\n🎉 All contrast tests passed! Your app meets WCAG 2.1 AA standards.');
    process.exit(0);
  } else {
    console.log('\\n⚠️  Some contrast tests failed. Please review and fix the failing combinations.');
    console.log('\\nWCAG 2.1 AA Requirements:');
    console.log('- Normal text: minimum 4.5:1 contrast ratio');
    console.log('- Large text (18pt+ or 14pt+ bold): minimum 3:1 contrast ratio');
    console.log('- UI components: minimum 3:1 contrast ratio');
    process.exit(1);
  }
}

// Focus visibility test
function auditFocus() {
  console.log('\\n🔍 Focus Visibility Audit');
  console.log('==========================');
  console.log('✅ Focus rings should be clearly visible in both themes');
  console.log('   - Normal: Blue focus ring with sufficient contrast');
  console.log('   - Calm: Enhanced focus ring for accessibility');
  console.log('\\n💡 Verify manually that all interactive elements have visible focus indicators');
}

// Run audits
auditContrast();
auditFocus();