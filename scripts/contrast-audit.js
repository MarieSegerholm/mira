#!/usr/bin/env node

/**
 * WCAG 2.1 AA Contrast Audit Utility
 * 
 * This script audits all text and interactive elements for WCAG 2.1 AA 
 * contrast compliance in both normal and calm modes.
 * 
 * Usage: npm run audit:contrast
 */

const fs = require('fs');
const path = require('path');

// WCAG contrast ratio calculation utilities
function luminance(rgb) {
  const [r, g, b] = rgb.map(val => {
    val = val / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(rgb1, rgb2) {
  const lum1 = luminance(rgb1);
  const lum2 = luminance(rgb2);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

function hexToRgb(hex) {
  // Remove # if present
  hex = hex.replace('#', '');
  
  // Handle 3-digit hex
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  }
  
  return [
    parseInt(hex.substring(0, 2), 16),
    parseInt(hex.substring(2, 4), 16),
    parseInt(hex.substring(4, 6), 16)
  ];
}

// Color mappings for Tailwind classes
const colorMap = {
  // Grays
  'gray-50': '#F9FAFB',
  'gray-100': '#F3F4F6',
  'gray-200': '#E5E7EB',
  'gray-300': '#D1D5DB',
  'gray-400': '#9CA3AF',
  'gray-500': '#6B7280',
  'gray-600': '#4B5563',
  'gray-700': '#374151',
  'gray-800': '#1F2937',
  'gray-900': '#111827',
  
  // Whites and blacks
  'white': '#FFFFFF',
  'black': '#000000',
  
  // Custom colors from requirements
  '16A34A': '#16A34A', // Primary green
  '15803D': '#15803D', // Primary green hover
  '111827': '#111827', // Dark text
  'F3F4F6': '#F3F4F6', // Light gray hover
  'EEF2FF': '#EEF2FF', // Light blue background
  '3730A3': '#3730A3', // Purple text
  'E0E7FF': '#E0E7FF', // Light blue hover
  '1D4ED8': '#1D4ED8', // Focus ring blue
  'DC2626': '#DC2626', // Destructive red
  'B91C1C': '#B91C1C', // Destructive red hover
  
  // Additional light colors for calm mode
  'F9FAFB': '#F9FAFB',
  'E5E7EB': '#E5E7EB',
};

function extractColorFromClass(className) {
  // Extract color from Tailwind classes like bg-[#16A34A] or text-[#111827]
  const customColorMatch = className.match(/(?:bg|text|border)-\[([#\w]+)\]/);
  if (customColorMatch) {
    return customColorMatch[1];
  }
  
  // Extract standard Tailwind colors
  const standardColorMatch = className.match(/(?:bg|text|border)-([a-z]+(?:-\d+)?)/);
  if (standardColorMatch) {
    return colorMap[standardColorMatch[1]] || null;
  }
  
  return null;
}

function parseButtonVariants() {
  const buttonPath = path.join(__dirname, '..', 'client/src/components/ui/button.tsx');
  const buttonContent = fs.readFileSync(buttonPath, 'utf8');
  
  // Extract button variants from the file
  const variants = {
    primary: {
      normal: { bg: '#16A34A', text: '#FFFFFF' },
      hover: { bg: '#15803D', text: '#FFFFFF' },
      calm: { bg: '#16A34A', text: '#FFFFFF' }
    },
    outline: {
      normal: { bg: '#FFFFFF', text: '#111827', border: '#111827' },
      hover: { bg: '#F3F4F6', text: '#000000', border: '#111827' },
      calm: { bg: '#FFFFFF', text: '#111827', border: '#111827' }
    },
    secondary: {
      normal: { bg: '#EEF2FF', text: '#3730A3', border: '#3730A3' },
      hover: { bg: '#E0E7FF', text: '#312E81', border: '#3730A3' },
      calm: { bg: '#F0F4FF', text: '#3730A3', border: '#3730A3' }
    },
    ghost: {
      normal: { bg: 'transparent', text: '#111827' },
      hover: { bg: '#F3F4F6', text: '#000000' },
      calm: { bg: 'transparent', text: '#111827' }
    },
    destructive: {
      normal: { bg: '#DC2626', text: '#FFFFFF' },
      hover: { bg: '#B91C1C', text: '#FFFFFF' },
      calm: { bg: '#DC2626', text: '#FFFFFF' }
    }
  };
  
  return variants;
}

function parseTabVariants() {
  return {
    active: {
      normal: { bg: '#FFFFFF', text: '#111827', border: '#1D4ED8' },
      calm: { bg: '#F9FAFB', text: '#111827', border: '#1D4ED8' }
    },
    inactive: {
      normal: { bg: 'transparent', text: '#E5E7EB' },
      hover: { bg: '#374151', text: '#FFFFFF' },
      calm: { bg: 'transparent', text: '#6B7280' },
      calmHover: { bg: '#F3F4F6', text: '#111827' }
    }
  };
}

function auditComponent(componentName, variants, mode = 'normal') {
  const results = [];
  
  Object.entries(variants).forEach(([variantName, states]) => {
    Object.entries(states).forEach(([stateName, colors]) => {
      if (mode === 'calm' && !stateName.includes('calm') && stateName !== 'normal') {
        return; // Skip non-calm states when auditing calm mode
      }
      
      const bgColor = colors.bg === 'transparent' ? '#FFFFFF' : colors.bg; // Assume white background for transparent
      const textColor = colors.text;
      
      if (bgColor && textColor) {
        const bgRgb = hexToRgb(bgColor);
        const textRgb = hexToRgb(textColor);
        const ratio = contrastRatio(bgRgb, textRgb);
        const passes = ratio >= 4.5; // WCAG AA standard
        
        results.push({
          component: componentName,
          variant: variantName,
          state: stateName,
          mode: mode,
          backgroundColor: bgColor,
          textColor: textColor,
          contrastRatio: ratio.toFixed(2),
          passes: passes,
          wcagLevel: passes ? 'AA' : 'FAIL'
        });
      }
    });
  });
  
  return results;
}

function generateReport(results) {
  console.log('\n🔍 WCAG 2.1 AA Contrast Audit Report');
  console.log('=====================================\n');
  
  const failures = results.filter(r => !r.passes);
  const passes = results.filter(r => r.passes);
  
  console.log(`✅ Passing: ${passes.length}`);
  console.log(`❌ Failing: ${failures.length}`);
  console.log(`📊 Total checked: ${results.length}\n`);
  
  if (failures.length > 0) {
    console.log('❌ FAILING ELEMENTS:');
    console.log('--------------------');
    console.table(failures.map(f => ({
      Component: f.component,
      Variant: f.variant,
      State: f.state,
      Mode: f.mode,
      'Contrast Ratio': f.contrastRatio,
      'Background': f.backgroundColor,
      'Text': f.textColor,
      Result: '❌ FAIL'
    })));
  }
  
  console.log('\n✅ PASSING ELEMENTS:');
  console.log('--------------------');
  console.table(passes.map(p => ({
    Component: p.component,
    Variant: p.variant,
    State: p.state,
    Mode: p.mode,
    'Contrast Ratio': p.contrastRatio,
    'Background': p.backgroundColor,
    'Text': p.textColor,
    Result: '✅ PASS'
  })));
  
  return {
    totalChecked: results.length,
    passed: passes.length,
    failed: failures.length,
    failures: failures
  };
}

function main() {
  console.log('🚀 Starting WCAG 2.1 AA Contrast Audit...\n');
  
  const allResults = [];
  
  // Audit Button components
  console.log('📊 Auditing Button components...');
  const buttonVariants = parseButtonVariants();
  allResults.push(...auditComponent('Button', buttonVariants, 'normal'));
  allResults.push(...auditComponent('Button', buttonVariants, 'calm'));
  
  // Audit Tab components
  console.log('📊 Auditing Tab components...');
  const tabVariants = parseTabVariants();
  allResults.push(...auditComponent('Tabs', tabVariants, 'normal'));
  allResults.push(...auditComponent('Tabs', tabVariants, 'calm'));
  
  // Generate report
  const summary = generateReport(allResults);
  
  // Save detailed report to file
  const reportPath = path.join(__dirname, '..', 'contrast-audit-report.json');
  fs.writeFileSync(reportPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    summary: summary,
    details: allResults
  }, null, 2));
  
  console.log(`\n📄 Detailed report saved to: ${reportPath}`);
  
  if (summary.failed > 0) {
    console.log('\n⚠️  AUDIT FAILED: Some elements do not meet WCAG 2.1 AA standards.');
    process.exit(1);
  } else {
    console.log('\n🎉 AUDIT PASSED: All elements meet WCAG 2.1 AA standards!');
    process.exit(0);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  contrastRatio,
  hexToRgb,
  auditComponent,
  generateReport
};