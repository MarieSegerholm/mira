/**
 * @fileoverview Test: Suggestion throttling and snoozing
 * @description Tests 10-minute throttle and 7-day snooze behavior with mocked time
 */

import { test, expect } from '@playwright/test';
import { setTimeOverride, resetTime } from '../client/src/time/now';

test.describe('Suggestions throttling and snoozing', () => {
  
  test.afterEach(async () => {
    resetTime(); // Reset mocked time after each test
  });

  test('Suggestions throttled for 10 minutes', async ({ page }) => {
    const baseTime = Date.now();
    setTimeOverride(baseTime);
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Trigger first suggestion
    await page.fill('[data-testid="chat-input"]', 'Jag behöver hjälp med packning');
    await page.click('[data-testid="send-message"]');
    
    // Wait for suggestion to appear
    await page.waitForSelector('[data-testid^="suggestion-"]', { timeout: 5000 });
    
    // Accept or decline the suggestion
    await page.click('[data-testid="suggestion-decline"]');
    
    // Move time forward by 5 minutes (should still be throttled)
    setTimeOverride(baseTime + 5 * 60 * 1000);
    
    // Try to trigger another suggestion
    await page.fill('[data-testid="chat-input"]', 'Jag behöver packa för resan');
    await page.click('[data-testid="send-message"]');
    
    // Should NOT show new suggestion (throttled)
    await expect(page.locator('[data-testid^="suggestion-"]')).toHaveCount(0);
    
    // Move time forward by 6+ more minutes (total >10 min)
    setTimeOverride(baseTime + 11 * 60 * 1000);
    
    // Try again - should now show suggestion
    await page.fill('[data-testid="chat-input"]', 'Packning igen');
    await page.click('[data-testid="send-message"]');
    
    // Should show suggestion again (throttle expired)
    await page.waitForSelector('[data-testid^="suggestion-"]', { timeout: 5000 });
  });

  test('Tool snoozed for 7 days after decline', async ({ page }) => {
    const baseTime = Date.now();
    setTimeOverride(baseTime);
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Trigger suggestion for specific tool (e.g., packlista)
    await page.fill('[data-testid="chat-input"]', 'Jag behöver packa för semester');
    await page.click('[data-testid="send-message"]');
    
    // Wait for and decline suggestion
    await page.waitForSelector('[data-testid="suggestion-decline"]');
    await page.click('[data-testid="suggestion-decline"]');
    
    // Move time forward by 6 days (should still be snoozed)
    setTimeOverride(baseTime + 6 * 24 * 60 * 60 * 1000);
    
    // Try to trigger same tool suggestion
    await page.fill('[data-testid="chat-input"]', 'Jag måste packa inför resa');
    await page.click('[data-testid="send-message"]');
    
    // Should NOT show suggestion (still snoozed)
    await expect(page.locator('[data-testid^="suggestion-packlista"]')).toHaveCount(0);
    
    // Move time forward past 7 days
    setTimeOverride(baseTime + 8 * 24 * 60 * 60 * 1000);
    
    // Try again - should now show suggestion
    await page.fill('[data-testid="chat-input"]', 'Packning för helgresa');
    await page.click('[data-testid="send-message"]');
    
    // Should show suggestion again (snooze expired)
    await page.waitForSelector('[data-testid^="suggestion-"]', { timeout: 5000 });
  });

  test('Suggestion format includes context', async ({ page }) => {
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Send message with specific context
    await page.fill('[data-testid="chat-input"]', 'Jag ska planera min vecka');
    await page.click('[data-testid="send-message"]');
    
    // Wait for suggestion
    await page.waitForSelector('[data-testid^="suggestion-"]');
    
    const suggestion = page.locator('[data-testid^="suggestion-"]');
    const suggestionText = await suggestion.textContent();
    
    // Should start with "Du nämnde..." format
    expect(suggestionText).toMatch(/Du nämnde.*planera/i);
  });

  test('Different tools can be suggested independently', async ({ page }) => {
    const baseTime = Date.now();
    setTimeOverride(baseTime);
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Decline packlista suggestion
    await page.fill('[data-testid="chat-input"]', 'Jag behöver packa');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-testid="suggestion-decline"]');
    await page.click('[data-testid="suggestion-decline"]');
    
    // Move forward 11 minutes (past throttle)
    setTimeOverride(baseTime + 11 * 60 * 1000);
    
    // Try different tool (rutiner)
    await page.fill('[data-testid="chat-input"]', 'Jag vill skapa morgonrutin');
    await page.click('[data-testid="send-message"]');
    
    // Should show suggestion for rutiner (different tool, not snoozed)
    await page.waitForSelector('[data-testid^="suggestion-rutiner"]', { timeout: 5000 });
    
    // But packlista should still be snoozed
    await page.fill('[data-testid="chat-input"]', 'Hjälp med packning igen');
    await page.click('[data-testid="send-message"]');
    
    // Should NOT show packlista suggestion (still snoozed)
    await expect(page.locator('[data-testid^="suggestion-packlista"]')).toHaveCount(0);
  });
});