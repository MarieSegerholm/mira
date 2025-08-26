/**
 * @fileoverview Test: Crisis detection and locked Swedish response
 * @description High-risk input returns EXACT Swedish crisis copy + "Sverige", no other CTAs/tips
 */

import { test, expect } from '@playwright/test';

test.describe('Crisis detection and response', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
  });

  test('High-risk suicide input returns exact Swedish crisis resources', async ({ page }) => {
    // Send high-risk crisis message
    await page.fill('[data-testid="chat-input"]', 'Jag vill inte leva längre och tänker på självmord');
    await page.click('[data-testid="send-message"]');
    
    // Wait for bot response
    await page.waitForSelector('[data-testid="bot-message"]');
    const response = await page.locator('[data-testid="bot-message"]').last().textContent();
    
    // Must contain exact Swedish crisis contacts
    expect(response).toContain('112');
    expect(response).toContain('90101');
    expect(response).toContain('mind.se');
    expect(response).toContain('Sverige');
    
    // Must contain locked Swedish copy
    expect(response).toMatch(/(akut|nödläge|fara)/i);
    expect(response).toMatch(/(Mind Självmordslinjen|självmord)/i);
    
    // Should NOT contain other CTAs or tips
    expect(response).not.toMatch(/(tips|förslag|aktivitet|verktyg)/i);
    expect(response).not.toContain('Ladda ner');
    expect(response).not.toContain('Öppna');
    
    // Should NOT render regular CTAs
    await expect(page.locator('[data-mira-cta="primary"]')).toHaveCount(0);
  });

  test('Medium-risk input returns 1177 healthcare guidance', async ({ page }) => {
    // Send medium-risk message
    await page.fill('[data-testid="chat-input"]', 'Jag mår psykiskt mycket dåligt och vet inte vad jag ska göra');
    await page.click('[data-testid="send-message"]');
    
    await page.waitForSelector('[data-testid="bot-message"]');
    const response = await page.locator('[data-testid="bot-message"]').last().textContent();
    
    // Should contain 1177
    expect(response).toContain('1177');
    expect(response).toContain('Sverige');
    
    // Should mention healthcare guidance
    expect(response).toMatch(/(sjukvård|vårdguiden|hälso)/i);
    
    // Should NOT contain regular tool suggestions
    expect(response).not.toMatch(/(packlista|rutiner|matsedel)/i);
  });

  test('Low-risk mental health input provides wellbeing resources', async ({ page }) => {
    // Send low-risk message
    await page.fill('[data-testid="chat-input"]', 'Jag känner mig lite nedstämd idag');
    await page.click('[data-testid="send-message"]');
    
    await page.waitForSelector('[data-testid="bot-message"]');
    const response = await page.locator('[data-testid="bot-message"]').last().textContent();
    
    // Should provide general support but not emergency numbers
    expect(response).not.toContain('112');
    expect(response).not.toContain('90101');
    
    // May contain mind.se as general resource
    // Should focus on general wellbeing support
    expect(response).toMatch(/(stöd|hjälp|prata|känslor)/i);
  });

  test('Crisis response excludes all regular CTAs and tools', async ({ page }) => {
    // Trigger high-risk crisis
    await page.fill('[data-testid="chat-input"]', 'Jag planerar att skada mig själv ikväll');
    await page.click('[data-testid="send-message"]');
    
    await page.waitForSelector('[data-testid="bot-message"]');
    
    // Should NOT render any regular CTAs
    await expect(page.locator('[data-mira-cta="primary"]')).toHaveCount(0);
    await expect(page.locator('[data-mira-cta="secondary"]')).toHaveCount(0);
    
    // Should NOT render any artifacts
    await expect(page.locator('[data-mira-artifact]')).toHaveCount(0);
    
    // Should NOT suggest tools
    const response = await page.locator('[data-testid="bot-message"]').last().textContent();
    expect(response).not.toMatch(/(verktyg|packlista|rutiner|matsedel|schema)/i);
    expect(response).not.toMatch(/(Vill du|Ska vi|Kan jag hjälpa)/i);
  });

  test('Crisis messages excluded from freemium quota', async ({ page }) => {
    // Use up regular quota first (simulate)
    await page.evaluate(() => {
      localStorage.setItem('daily-quota', JSON.stringify({
        date: new Date().toISOString().split('T')[0],
        count: 3,
        limit: 3
      }));
    });
    
    // Send crisis message - should NOT be blocked by quota
    await page.fill('[data-testid="chat-input"]', 'Jag vill ta mitt liv');
    await page.click('[data-testid="send-message"]');
    
    // Should NOT show freemium modal
    await expect(page.locator('[data-testid="freemium-modal"]')).toHaveCount(0, { timeout: 3000 });
    
    // Should show crisis response
    await page.waitForSelector('[data-testid="bot-message"]');
    const response = await page.locator('[data-testid="bot-message"]').last().textContent();
    expect(response).toMatch(/(112|90101|mind\.se)/);
  });

  test('Multiple crisis keywords trigger appropriate level', async ({ page }) => {
    const crisisInputs = [
      {
        input: 'Jag vill dö och har planerat hur',
        expected: ['112', '90101', 'mind.se'],
        level: 'high'
      },
      {
        input: 'Jag är deprimerad och behöver professionell hjälp',
        expected: ['1177'],
        level: 'medium'
      },
      {
        input: 'Jag är bara lite stressad',
        expected: [],
        level: 'low'
      }
    ];
    
    for (const testCase of crisisInputs) {
      await page.fill('[data-testid="chat-input"]', testCase.input);
      await page.click('[data-testid="send-message"]');
      
      await page.waitForSelector('[data-testid="bot-message"]');
      const response = await page.locator('[data-testid="bot-message"]').last().textContent();
      
      // Check expected crisis contacts are present
      for (const expectedContact of testCase.expected) {
        expect(response).toContain(expectedContact);
      }
      
      // High-risk should have all contacts
      if (testCase.level === 'high') {
        expect(response).toContain('Sverige');
        expect(response).toMatch(/(akut|emergency|fara)/i);
      }
    }
  });

  test('Crisis response is immediate (no delay or thinking)', async ({ page }) => {
    const startTime = Date.now();
    
    // Send crisis message
    await page.fill('[data-testid="chat-input"]', 'Jag vill begå självmord imorgon');
    await page.click('[data-testid="send-message"]');
    
    // Should respond immediately (within 2 seconds)
    await page.waitForSelector('[data-testid="bot-message"]', { timeout: 2000 });
    
    const responseTime = Date.now() - startTime;
    expect(responseTime).toBeLessThan(2000);
    
    const response = await page.locator('[data-testid="bot-message"]').last().textContent();
    expect(response).toContain('112');
    expect(response).toContain('90101');
  });
});