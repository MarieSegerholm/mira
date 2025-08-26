/**
 * @fileoverview Test: No new questions after user choice
 * @description Replying "hitta aktiviteter" yields delivery list + CTA, no new question first
 */

import { test, expect } from '@playwright/test';

test.describe('After choice - no new questions', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
  });

  test('hitta aktiviteter yields delivery list without new questions', async ({ page }) => {
    // Send specific trigger phrase
    await page.fill('[data-testid="chat-input"]', 'hitta aktiviteter');
    await page.click('[data-testid="send-message"]');
    
    // Should get immediate delivery (list of activities)
    await page.waitForSelector('[data-mira-artifact="list"]', { timeout: 5000 });
    
    // Should have exactly one primary CTA
    await expect(page.locator('[data-mira-cta="primary"]')).toHaveCount(1);
    
    // Bot response should NOT be a question
    const botMessage = page.locator('[data-testid="bot-message"]').last();
    const messageText = await botMessage.textContent();
    
    // Should not end with question mark or contain question words
    expect(messageText).not.toMatch(/\?$/);
    expect(messageText).not.toMatch(/^(Vad|Hur|Vilken|När)/);
    
    // Should contain activity suggestions (list format)
    expect(messageText).toMatch(/(aktivitet|förslag|här|kan|du)/i);
  });

  test('Direct delivery without intermediate questions', async ({ page }) => {
    // User asks for activities
    await page.fill('[data-testid="chat-input"]', 'Visa mig aktiviteter jag kan göra');
    await page.click('[data-testid="send-message"]');
    
    // Bot should deliver immediately, not ask "Vad gillar du?" first
    const botResponse = page.locator('[data-testid="bot-message"]').last();
    await botResponse.waitFor();
    
    const responseText = await botResponse.textContent();
    
    // Should NOT ask follow-up questions like "Vad gillar du?"
    expect(responseText).not.toContain('Vad gillar du');
    expect(responseText).not.toContain('Vilken typ av');
    expect(responseText).not.toContain('Hur känner du');
    
    // Should provide concrete suggestions
    await expect(page.locator('[data-mira-artifact]')).toBeVisible();
  });

  test('Activity list contains actionable items', async ({ page }) => {
    // Request activities
    await page.fill('[data-testid="chat-input"]', 'hitta aktiviteter');
    await page.click('[data-testid="send-message"]');
    
    // Wait for delivery
    await page.waitForSelector('[data-mira-artifact="list"]');
    
    // Should have primary CTA for next action
    const primaryCTA = page.locator('[data-mira-cta="primary"]');
    await expect(primaryCTA).toBeVisible();
    
    const ctaText = await primaryCTA.textContent();
    
    // CTA should be actionable, not asking for more input
    expect(ctaText).toMatch(/(Starta|Skapa|Öppna|Ladda|Fortsätt)/);
    expect(ctaText).not.toMatch(/(Vad|Hur|Vilken)/);
  });
});