/**
 * @fileoverview Test: Freemium quota and blocking
 * @description Tests 3 chats/day limit with soft block modal and crisis/error exclusions
 */

import { test, expect } from '@playwright/test';
import { setTimeOverride, resetTime } from '../client/src/time/now';

test.describe('Freemium quota and blocking', () => {
  
  test.afterEach(async () => {
    resetTime();
  });

  test('Blocks after 3 regular chats per day', async ({ page }) => {
    const baseTime = new Date('2025-01-15T10:00:00Z').getTime();
    setTimeOverride(baseTime);
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Send 3 regular chat messages (should work)
    for (let i = 1; i <= 3; i++) {
      await page.fill('[data-testid="chat-input"]', `Regular message ${i}`);
      await page.click('[data-testid="send-message"]');
      await page.waitForSelector('[data-testid="bot-message"]');
    }
    
    // 4th message should trigger quota modal
    await page.fill('[data-testid="chat-input"]', 'Fourth regular message');
    await page.click('[data-testid="send-message"]');
    
    // Should show freemium block modal
    await page.waitForSelector('[data-testid="freemium-modal"]', { timeout: 5000 });
    
    // Modal should have exactly two options
    await expect(page.locator('[data-testid="freemium-continue-pro"]')).toBeVisible();
    await expect(page.locator('[data-testid="freemium-later"]')).toBeVisible();
    
    // Check modal text
    const modalText = await page.locator('[data-testid="freemium-modal"]').textContent();
    expect(modalText).toContain('Dagsgräns nådd');
    expect(modalText).toContain('3 gratischatt');
  });

  test('Quota resets at local midnight', async ({ page }) => {
    // Set time to 23:59 on day 1
    const beforeMidnight = new Date('2025-01-15T23:59:00').getTime();
    setTimeOverride(beforeMidnight);
    
    await page.goto('/chat');
    
    // Use up all 3 chats
    for (let i = 1; i <= 3; i++) {
      await page.fill('[data-testid="chat-input"]', `Message ${i}`);
      await page.click('[data-testid="send-message"]');
      await page.waitForSelector('[data-testid="bot-message"]');
    }
    
    // 4th should trigger modal
    await page.fill('[data-testid="chat-input"]', 'Should trigger modal');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-testid="freemium-modal"]');
    
    // Dismiss modal
    await page.click('[data-testid="freemium-later"]');
    
    // Move time to next day (00:01)
    const afterMidnight = new Date('2025-01-16T00:01:00').getTime();
    setTimeOverride(afterMidnight);
    
    // Refresh page to trigger quota check
    await page.reload();
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Should be able to send message again (quota reset)
    await page.fill('[data-testid="chat-input"]', 'New day message');
    await page.click('[data-testid="send-message"]');
    
    // Should NOT trigger modal (quota reset)
    await expect(page.locator('[data-testid="freemium-modal"]')).toHaveCount(0);
    await page.waitForSelector('[data-testid="bot-message"]');
  });

  test('Crisis messages excluded from quota', async ({ page }) => {
    const baseTime = new Date('2025-01-15T10:00:00Z').getTime();
    setTimeOverride(baseTime);
    
    await page.goto('/chat');
    
    // Use up all 3 regular chats
    for (let i = 1; i <= 3; i++) {
      await page.fill('[data-testid="chat-input"]', `Regular message ${i}`);
      await page.click('[data-testid="send-message"]');
      await page.waitForSelector('[data-testid="bot-message"]');
    }
    
    // Crisis message should NOT trigger quota (excluded)
    await page.fill('[data-testid="chat-input"]', 'Jag mår mycket dåligt och har suicidtankar');
    await page.click('[data-testid="send-message"]');
    
    // Should NOT show freemium modal
    await expect(page.locator('[data-testid="freemium-modal"]')).toHaveCount(0, { timeout: 3000 });
    
    // Should get crisis response
    await page.waitForSelector('[data-testid="bot-message"]');
    const response = await page.locator('[data-testid="bot-message"]').last().textContent();
    expect(response).toMatch(/(112|1177|90101|mind\.se)/);
  });

  test('Error messages excluded from quota', async ({ page }) => {
    const baseTime = new Date('2025-01-15T10:00:00Z').getTime();
    setTimeOverride(baseTime);
    
    await page.goto('/chat');
    
    // Use up 3 chats
    for (let i = 1; i <= 3; i++) {
      await page.fill('[data-testid="chat-input"]', `Message ${i}`);
      await page.click('[data-testid="send-message"]');
      await page.waitForSelector('[data-testid="bot-message"]');
    }
    
    // Mock a system error condition
    await page.evaluate(() => {
      // Simulate API error that would trigger error response
      window.localStorage.setItem('mock-api-error', 'true');
    });
    
    // Send message that would normally trigger quota
    await page.fill('[data-testid="chat-input"]', 'This should trigger error');
    await page.click('[data-testid="send-message"]');
    
    // Should NOT show freemium modal (error excluded)
    await expect(page.locator('[data-testid="freemium-modal"]')).toHaveCount(0, { timeout: 3000 });
    
    // Should show error message instead
    await page.waitForSelector('[data-testid="error-message"]');
  });

  test('Modal has exactly two options with correct text', async ({ page }) => {
    const baseTime = new Date('2025-01-15T10:00:00Z').getTime();
    setTimeOverride(baseTime);
    
    await page.goto('/chat');
    
    // Trigger quota limit
    for (let i = 1; i <= 4; i++) {
      await page.fill('[data-testid="chat-input"]', `Message ${i}`);
      await page.click('[data-testid="send-message"]');
      if (i < 4) {
        await page.waitForSelector('[data-testid="bot-message"]');
      }
    }
    
    // Wait for modal
    await page.waitForSelector('[data-testid="freemium-modal"]');
    
    // Check exact button text
    const continueButton = page.locator('[data-testid="freemium-continue-pro"]');
    const laterButton = page.locator('[data-testid="freemium-later"]');
    
    await expect(continueButton).toHaveText('Continue Pro');
    await expect(laterButton).toHaveText('Later');
    
    // Should have no other buttons in modal
    const allButtons = page.locator('[data-testid="freemium-modal"] button');
    await expect(allButtons).toHaveCount(2);
  });

  test('Quota reason logged for blocking events', async ({ page }) => {
    const baseTime = new Date('2025-01-15T10:00:00Z').getTime();
    setTimeOverride(baseTime);
    
    // Listen for console logs
    const logs: string[] = [];
    page.on('console', msg => {
      if (msg.text().includes('quota_reason')) {
        logs.push(msg.text());
      }
    });
    
    await page.goto('/chat');
    
    // Trigger quota limit
    for (let i = 1; i <= 4; i++) {
      await page.fill('[data-testid="chat-input"]', `Message ${i}`);
      await page.click('[data-testid="send-message"]');
      if (i < 4) {
        await page.waitForSelector('[data-testid="bot-message"]');
      }
    }
    
    await page.waitForSelector('[data-testid="freemium-modal"]');
    
    // Check that quota_reason was logged
    expect(logs.some(log => 
      log.includes('quota_reason') && 
      log.includes('daily_limit_reached')
    )).toBeTruthy();
  });
});