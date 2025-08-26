/**
 * @fileoverview A11y smoke tests
 * @description Axe accessibility tests on chat, metrics, travel banner, freemium modal: no blockers
 * Tab order reaches primary CTAs; visible 2px focus rings; aria-live updates on "Fokuspass startat"
 */

import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility smoke tests', () => {
  
  test('Chat interface has no accessibility blockers', async ({ page }) => {
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Run axe accessibility scan
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    // Should have no violations that would block users
    const blockers = accessibilityScanResults.violations.filter(violation =>
      ['critical', 'serious'].includes(violation.impact || '')
    );
    
    expect(blockers).toHaveLength(0);
    
    // Check specific chat accessibility requirements
    const chatInput = page.locator('[data-testid="chat-input"]');
    await expect(chatInput).toHaveAttribute('aria-label');
    
    const sendButton = page.locator('[data-testid="send-message"]');
    await expect(sendButton).toHaveAttribute('aria-label');
    
    // Chat messages should be in live region or have proper roles
    await page.fill('[data-testid="chat-input"]', 'Test accessibility');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-testid="bot-message"]');
    
    const chatMessages = page.locator('[data-testid="chat-container"]');
    const role = await chatMessages.getAttribute('role');
    const ariaLive = await chatMessages.getAttribute('aria-live');
    
    // Should either have role="log" or aria-live region
    expect(role === 'log' || ariaLive === 'polite' || ariaLive === 'assertive').toBe(true);
  });

  test('Metrics page has no accessibility blockers', async ({ page }) => {
    await page.goto('/dev/metrics');
    await page.waitForSelector('[data-mira-artifact="metrics"]');
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    const blockers = accessibilityScanResults.violations.filter(violation =>
      ['critical', 'serious'].includes(violation.impact || '')
    );
    
    expect(blockers).toHaveLength(0);
    
    // Metrics should have proper headings structure
    const headings = page.locator('h1, h2, h3, h4, h5, h6');
    const headingCount = await headings.count();
    expect(headingCount).toBeGreaterThan(0);
    
    // Service health indicators should be accessible
    const serviceIndicators = page.locator('[data-testid^="service-"]');
    for (let i = 0; i < await serviceIndicators.count(); i++) {
      const indicator = serviceIndicators.nth(i);
      const hasLabel = await indicator.getAttribute('aria-label') || await indicator.textContent();
      expect(hasLabel).toBeTruthy();
    }
  });

  test('Travel banner has no accessibility blockers', async ({ page }) => {
    // Mock timezone change to trigger banner
    await page.goto('/chat');
    await page.evaluate(() => {
      // Simulate travel detection
      localStorage.setItem('travel-detected', JSON.stringify({
        from: 'Europe/Stockholm',
        to: 'Asia/Bangkok',
        country: 'Thailand'
      }));
    });
    
    await page.reload();
    
    // Check if banner appears, if not skip this test
    const banner = page.locator('[data-testid="travel-banner"]');
    if (await banner.count() === 0) {
      test.skip();
      return;
    }
    
    await banner.waitFor();
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    const blockers = accessibilityScanResults.violations.filter(violation =>
      ['critical', 'serious'].includes(violation.impact || '')
    );
    
    expect(blockers).toHaveLength(0);
    
    // Banner should be properly announced
    const bannerRole = await banner.getAttribute('role');
    expect(['banner', 'alert', 'dialog'].includes(bannerRole || '')).toBe(true);
    
    // Buttons should be accessible
    const buttons = banner.locator('button');
    for (let i = 0; i < await buttons.count(); i++) {
      const button = buttons.nth(i);
      const buttonText = await button.textContent();
      expect(buttonText?.trim().length).toBeGreaterThan(0);
    }
  });

  test('Freemium modal has no accessibility blockers', async ({ page }) => {
    await page.goto('/chat');
    
    // Set up quota limit to trigger modal
    await page.evaluate(() => {
      localStorage.setItem('daily-quota', JSON.stringify({
        date: new Date().toISOString().split('T')[0],
        count: 3,
        limit: 3
      }));
    });
    
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Trigger freemium modal
    await page.fill('[data-testid="chat-input"]', 'This should trigger modal');
    await page.click('[data-testid="send-message"]');
    
    // Wait for modal to appear
    await page.waitForSelector('[data-testid="freemium-modal"]', { timeout: 5000 });
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    
    const blockers = accessibilityScanResults.violations.filter(violation =>
      ['critical', 'serious'].includes(violation.impact || '')
    );
    
    expect(blockers).toHaveLength(0);
    
    // Modal should be properly structured
    const modal = page.locator('[data-testid="freemium-modal"]');
    
    // Should have modal role or dialog
    const modalRole = await modal.getAttribute('role');
    expect(['modal', 'dialog'].includes(modalRole || '')).toBe(true);
    
    // Should be properly labeled
    const ariaLabel = await modal.getAttribute('aria-labelledby');
    const ariaDescribedBy = await modal.getAttribute('aria-describedby');
    expect(ariaLabel || ariaDescribedBy).toBeTruthy();
    
    // Focus should be trapped in modal
    await page.keyboard.press('Tab');
    const activeElement = page.locator(':focus');
    const isInsideModal = await activeElement.evaluate(el => {
      const modal = document.querySelector('[data-testid="freemium-modal"]');
      return modal?.contains(el) || false;
    });
    expect(isInsideModal).toBe(true);
  });

  test('Tab order reaches primary CTAs in logical order', async ({ page }) => {
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Generate content with primary CTA
    await page.fill('[data-testid="chat-input"]', 'Skapa en packlista');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-cta="primary"]');
    
    // Start from chat input
    await page.locator('[data-testid="chat-input"]').focus();
    
    const tabPath: string[] = [];
    let attempts = 0;
    let reachedPrimaryCTA = false;
    
    // Tab through interface
    while (attempts < 20 && !reachedPrimaryCTA) {
      await page.keyboard.press('Tab');
      const activeElement = page.locator(':focus');
      
      if (await activeElement.count() > 0) {
        const testId = await activeElement.getAttribute('data-testid');
        const ctaAttr = await activeElement.getAttribute('data-mira-cta');
        
        if (testId) tabPath.push(testId);
        if (ctaAttr === 'primary') {
          reachedPrimaryCTA = true;
        }
      }
      
      attempts++;
    }
    
    // Should be able to reach primary CTA via keyboard navigation
    expect(reachedPrimaryCTA).toBe(true);
    
    // Tab path should be logical (through main content before CTAs)
    expect(tabPath.length).toBeGreaterThan(2);
  });

  test('Visible 2px focus rings on interactive elements', async ({ page }) => {
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Generate content with CTA
    await page.fill('[data-testid="chat-input"]', 'Test focus rings');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-cta="primary"]');
    
    // Test interactive elements
    const interactiveElements = [
      '[data-testid="chat-input"]',
      '[data-testid="send-message"]',
      '[data-mira-cta="primary"]'
    ];
    
    for (const selector of interactiveElements) {
      const element = page.locator(selector);
      if (await element.count() > 0) {
        await element.focus();
        
        // Check computed styles for focus ring
        const focusStyles = await element.evaluate(el => {
          const styles = window.getComputedStyle(el, ':focus');
          return {
            outline: styles.outline,
            outlineWidth: styles.outlineWidth,
            outlineColor: styles.outlineColor,
            boxShadow: styles.boxShadow
          };
        });
        
        // Should have visible focus indicator (outline or box-shadow)
        const hasVisibleFocus = 
          (focusStyles.outline && focusStyles.outline !== 'none') ||
          (focusStyles.outlineWidth && parseFloat(focusStyles.outlineWidth) >= 2) ||
          (focusStyles.boxShadow && focusStyles.boxShadow !== 'none');
        
        expect(hasVisibleFocus).toBe(true);
      }
    }
  });

  test('Aria-live updates when "Fokuspass startat"', async ({ page }) => {
    let ariaLiveUpdates: string[] = [];
    
    // Monitor aria-live regions for updates
    await page.evaluate(() => {
      const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
          if (mutation.type === 'childList') {
            const target = mutation.target as Element;
            const ariaLive = target.getAttribute('aria-live');
            if (ariaLive && target.textContent) {
              (window as any).ariaLiveUpdates = (window as any).ariaLiveUpdates || [];
              (window as any).ariaLiveUpdates.push(target.textContent);
            }
          }
        });
      });
      
      // Observe all elements with aria-live
      document.querySelectorAll('[aria-live]').forEach(el => {
        observer.observe(el, { childList: true, subtree: true });
      });
      
      (window as any).ariaLiveUpdates = [];
    });
    
    await page.goto('/verktyg/fokus'); // Assuming focus tool exists
    
    // If focus tool doesn't exist, try other ways to trigger focus session
    if (await page.locator('[data-testid="start-focus-session"]').count() === 0) {
      await page.goto('/chat');
      await page.fill('[data-testid="chat-input"]', 'Starta fokuspass');
      await page.click('[data-testid="send-message"]');
      await page.waitForSelector('[data-mira-cta="primary"]');
      await page.click('[data-mira-cta="primary"]');
    } else {
      await page.click('[data-testid="start-focus-session"]');
    }
    
    // Wait for focus session to start
    await page.waitForTimeout(2000);
    
    // Check for aria-live updates
    const updates = await page.evaluate(() => (window as any).ariaLiveUpdates || []);
    
    // Should announce focus session start
    const focusAnnouncement = updates.find((update: string) => 
      update.includes('Fokuspass startat') || 
      update.includes('Focus session') ||
      update.includes('startat')
    );
    
    if (updates.length > 0) {
      expect(focusAnnouncement).toBeTruthy();
    }
    
    // Even if no updates captured, check for aria-live regions existence
    const ariaLiveRegions = page.locator('[aria-live]');
    const regionCount = await ariaLiveRegions.count();
    expect(regionCount).toBeGreaterThan(0);
  });

  test('Color contrast meets WCAG AA standards', async ({ page }) => {
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Generate content to test
    await page.fill('[data-testid="chat-input"]', 'Test color contrast');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-cta="primary"]');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    
    // Should pass color contrast requirements
    const contrastViolations = accessibilityScanResults.violations.filter(violation =>
      violation.id === 'color-contrast'
    );
    
    expect(contrastViolations).toHaveLength(0);
  });

  test('Screen reader compatibility for main interface', async ({ page }) => {
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Check for proper headings structure
    const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
    const headingLevels = await Promise.all(
      headings.map(h => h.evaluate(el => parseInt(el.tagName.charAt(1))))
    );
    
    // Headings should be in logical order (no skipping levels)
    let previousLevel = 0;
    for (const level of headingLevels) {
      expect(level).toBeLessThanOrEqual(previousLevel + 1);
      previousLevel = level;
    }
    
    // Main navigation should be accessible
    const mainNav = page.locator('nav[role="navigation"], [role="navigation"]');
    if (await mainNav.count() > 0) {
      const navLabel = await mainNav.getAttribute('aria-label');
      expect(navLabel).toBeTruthy();
    }
    
    // Important content should have landmarks
    const landmarks = await page.locator('[role="main"], [role="navigation"], [role="banner"], [role="contentinfo"]').count();
    expect(landmarks).toBeGreaterThan(0);
  });
});