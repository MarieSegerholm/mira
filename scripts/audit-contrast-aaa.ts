#!/usr/bin/env tsx
/**
 * WCAG 2.1 AAA Contrast Audit Script for Cookie Modal
 * Tests both Normal and Calm themes for AAA compliance
 */

import { validateCookieModalContrastAAA, assertAAA, getReadableContrastRatio } from '../client/src/lib/contrastUtils';

console.log('🔍 Running WCAG 2.1 AAA Contrast Audit for Cookie Modal');
console.log('=========================================================\n');

// Run the validation
const passed = validateCookieModalContrastAAA();

console.log('\n📊 Summary');
console.log('==========');
console.log(`Status: ${passed ? '✅ PASS' : '❌ FAIL'}`);
console.log(`Standard: WCAG 2.1 AAA`);
console.log(`Normal text: ≥ 7:1 contrast ratio`);
console.log(`Large text (≥18.66px bold, ≥24px regular): ≥ 4.5:1 contrast ratio`);
console.log(`UI components: ≥ 3:1 contrast ratio`);

if (!passed) {
  console.log('\n⚠️  Some contrast ratios failed AAA standards. Check the details above.');
  process.exit(1);
} else {
  console.log('\n🎉 All contrast ratios meet WCAG 2.1 AAA standards!');
}

console.log('\n💡 Pro tip: Open browser dev tools to see detailed validation when the modal opens.');