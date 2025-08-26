# 🧪 **Mira V2 Test Suite - Phase A**

This document describes how to run the Phase A skeleton tests for Mira V2. These tests encode the expected V2 behavior using Playwright end-to-end testing.

## **📋 Test Overview**

The Phase A test suite includes:

### **🎯 Behavioral Tests**
- **agera-fore-fraga.spec.ts** - Bot must deliver after user choice (no new questions)
- **after-choice-no-new-questions.spec.ts** - Direct delivery without intermediate questions
- **suggestions.spec.ts** - 10-minute throttling and 7-day snoozing with mocked time
- **freemium.spec.ts** - 3 chats/day quota with soft block modal
- **prefs.spec.ts** - User preference learning (download vs open CTA)

### **🔒 Locked Feature Tests**
- **crisis.spec.ts** - Exact Swedish crisis copy with locked resources
- **travel.spec.ts** - Timezone banner, routine shifts, ICS export with TZID
- **voice-unchanged.spec.ts** - Voice settings remain completely unchanged
- **integrations-unchanged.spec.ts** - External service providers preserved

### **⚡ Technical Tests**
- **pdf-edge.spec.ts** - PDF generation with emojis, A4 format, layout stability
- **metrics.spec.ts** - Event collection, PII sanitization, /dev/metrics panel

### **♿ Accessibility Tests**
- **a11y.smoke.spec.ts** - Axe scans, focus rings, aria-live updates

---

## **🚀 Quick Start**

### **Prerequisites**
```bash
# Ensure dependencies are installed
npm install

# Make sure application is running
npm run dev
```

### **Run All Tests**
```bash
# Run complete test suite
npx playwright test

# Run with UI mode (recommended for development)
npx playwright test --ui

# Run specific test file
npx playwright test tests/crisis.spec.ts
```

### **Run Tests by Category**
```bash
# Behavioral tests only
npx playwright test tests/agera-fore-fraga.spec.ts tests/after-choice-no-new-questions.spec.ts tests/suggestions.spec.ts tests/freemium.spec.ts tests/prefs.spec.ts

# Locked feature tests
npx playwright test tests/crisis.spec.ts tests/travel.spec.ts tests/voice-unchanged.spec.ts tests/integrations-unchanged.spec.ts

# Technical tests
npx playwright test tests/pdf-edge.spec.ts tests/metrics.spec.ts

# Accessibility tests
npx playwright test tests/a11y.smoke.spec.ts
```

---

## **🔧 Test Configuration**

### **Browser Support**
Tests run across multiple browsers:
- Chromium (Desktop)
- Firefox (Desktop)
- WebKit/Safari (Desktop)
- Mobile Chrome (Pixel 5)
- Mobile Safari (iPhone 12)

### **Test Environment**
- **Base URL**: `http://localhost:5000`
- **Timeout**: 30 seconds per test
- **Retries**: 2 retries on CI, 0 locally
- **Screenshots**: On failure only
- **Video**: Retained on failure

### **Reporters**
- HTML report (default)
- JSON results (`test-results.json`)
- JUnit XML (`test-results.xml`)

---

## **📊 Test Results**

### **Viewing Results**
```bash
# Open HTML report after test run
npx playwright show-report

# View specific test trace
npx playwright show-trace trace.zip
```

### **CI Integration**
Tests are configured for CI environments:
- Parallel execution disabled on CI
- 2 retries for flaky tests
- Comprehensive reporting formats

---

## **🧪 Key Test Patterns**

### **Data Attributes Required**
All tests use `data-mira-*` selectors:
```typescript
// Required artifacts
await page.waitForSelector('[data-mira-artifact="list"]');

// Required CTAs
await expect(page.locator('[data-mira-cta="primary"]')).toHaveCount(1);
```

### **Time Mocking**
Tests requiring time control use the mockable time service:
```typescript
import { setTimeOverride, resetTime } from '../client/src/time/now';

// Set specific time for testing
setTimeOverride(Date.now() + 1000 * 60 * 11); // +11 minutes

// Always reset in afterEach
test.afterEach(() => resetTime());
```

### **Accessibility Testing**
A11y tests use axe-core for comprehensive scans:
```typescript
import AxeBuilder from '@axe-core/playwright';

const results = await new AxeBuilder({ page }).analyze();
const blockers = results.violations.filter(v => 
  ['critical', 'serious'].includes(v.impact || '')
);
expect(blockers).toHaveLength(0);
```

---

## **🔍 Debugging Tests**

### **Interactive Mode**
```bash
# Debug specific test interactively
npx playwright test tests/crisis.spec.ts --debug

# Run in headed mode to see browser
npx playwright test tests/freemium.spec.ts --headed
```

### **Selector Inspection**
```bash
# Generate selectors for page elements
npx playwright codegen localhost:5000
```

### **Common Issues**
1. **Timeout errors**: Increase timeout or check selector specificity
2. **Flaky tests**: Add proper wait conditions before assertions
3. **Missing elements**: Verify data-testid attributes exist in components

---

## **📝 Test Maintenance**

### **Adding New Tests**
1. Create test file in `/tests` directory
2. Follow existing naming convention: `feature.spec.ts`
3. Use data-mira-* selectors exclusively
4. Include proper cleanup in `afterEach`

### **Updating Selectors**
When UI changes, update selectors consistently:
- Use `data-testid` for user interaction elements
- Use `data-mira-artifact` for deliveries
- Use `data-mira-cta` for call-to-action buttons

### **Performance Considerations**
- Tests run in parallel by default
- Use `test.describe.serial()` for dependent tests
- Mock external APIs to avoid rate limits

---

## **🎯 Phase A Success Criteria**

All tests should **pass without implementation**:
- Tests encode expected V2 behavior
- Skeletons provide proper structure
- No logic implementation required yet

**Next Phase**: Implement actual logic to make tests pass.

---

## **🚨 Critical Test Requirements**

### **LOCKED Features (Must Not Change)**
- **Voice settings**: No programmatic toggles
- **External integrations**: Same providers/endpoints
- **Crisis responses**: Exact Swedish copy
- **UI determinism**: Every delivery has artifact + primary CTA

### **Data Attribute Enforcement**
Every test verifies:
- `data-mira-artifact` on deliveries
- Exactly one `data-mira-cta="primary"` 
- Optional `data-mira-cta="secondary"`

### **Accessibility Compliance**
- No critical/serious axe violations
- Visible 2px focus rings
- Logical tab order to primary CTAs
- Aria-live announcements for status changes

---

**🎉 Ready to run tests! Use `npx playwright test --ui` to get started with the interactive test runner.**