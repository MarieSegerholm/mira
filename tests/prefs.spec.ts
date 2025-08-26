/**
 * @fileoverview Test: User preference learning
 * @description Choosing "Ladda ner" twice makes it primary CTA next time; otherwise "Öppna"
 */

import { test, expect } from '@playwright/test';

test.describe('Preference learning and CTA adaptation', () => {
  
  test.beforeEach(async ({ page }) => {
    // Clear localStorage to start fresh
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
  });

  test('Default primary CTA is "Öppna" for new users', async ({ page }) => {
    // Generate something downloadable (e.g., packlista)
    await page.fill('[data-testid="chat-input"]', 'Skapa en packlista för semester');
    await page.click('[data-testid="send-message"]');
    
    // Wait for delivery with artifact
    await page.waitForSelector('[data-mira-artifact]');
    
    // Primary CTA should default to "Öppna"
    const primaryCTA = page.locator('[data-mira-cta="primary"]');
    await expect(primaryCTA).toHaveText(/Öppna/);
    
    // Secondary should be "Ladda ner"
    const secondaryCTA = page.locator('[data-mira-cta="secondary"]');
    if (await secondaryCTA.count() > 0) {
      await expect(secondaryCTA).toHaveText(/Ladda ner/);
    }
  });

  test('Primary CTA switches to "Ladda ner" after two download choices', async ({ page }) => {
    // First interaction - choose download
    await page.fill('[data-testid="chat-input"]', 'Skapa veckoschema');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-artifact]');
    
    // Click secondary "Ladda ner" (first time)
    const downloadBtn1 = page.locator('[data-mira-cta="secondary"]');
    if (await downloadBtn1.count() > 0) {
      await downloadBtn1.click();
    } else {
      // If already primary, click it
      await page.locator('[data-mira-cta="primary"]:has-text("Ladda ner")').click();
    }
    
    // Second interaction - choose download again
    await page.fill('[data-testid="chat-input"]', 'Skapa en annan packlista');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-artifact]');
    
    // Click download again (second time)
    const downloadOption = page.locator('[data-mira-cta]:has-text("Ladda ner")');
    await downloadOption.click();
    
    // Third interaction - primary should now be "Ladda ner"
    await page.fill('[data-testid="chat-input"]', 'Skapa matsedel');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-artifact]');
    
    // Primary CTA should now be "Ladda ner" (user's learned preference)
    const primaryCTA = page.locator('[data-mira-cta="primary"]');
    await expect(primaryCTA).toHaveText(/Ladda ner/);
    
    // Secondary should now be "Öppna"
    const secondaryCTA = page.locator('[data-mira-cta="secondary"]');
    if (await secondaryCTA.count() > 0) {
      await expect(secondaryCTA).toHaveText(/Öppna/);
    }
  });

  test('Preference persists across sessions', async ({ page }) => {
    // First session - establish download preference
    await page.fill('[data-testid="chat-input"]', 'Skapa packlista');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-artifact]');
    
    // Choose download twice
    for (let i = 0; i < 2; i++) {
      const downloadBtn = page.locator('[data-mira-cta]:has-text("Ladda ner")');
      await downloadBtn.click();
      
      if (i < 1) { // Generate another artifact for second choice
        await page.fill('[data-testid="chat-input"]', `Skapa schema ${i + 2}`);
        await page.click('[data-testid="send-message"]');
        await page.waitForSelector('[data-mira-artifact]');
      }
    }
    
    // Reload page (new session)
    await page.reload();
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Generate new artifact
    await page.fill('[data-testid="chat-input"]', 'Skapa ny rutinlista');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-artifact]');
    
    // Primary should still be "Ladda ner" (preference persisted)
    const primaryCTA = page.locator('[data-mira-cta="primary"]');
    await expect(primaryCTA).toHaveText(/Ladda ner/);
  });

  test('Mixed choices keep "Öppna" as primary', async ({ page }) => {
    // Choose download once
    await page.fill('[data-testid="chat-input"]', 'Skapa veckoplan');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-artifact]');
    
    const downloadBtn = page.locator('[data-mira-cta]:has-text("Ladda ner")');
    await downloadBtn.click();
    
    // Choose open next time
    await page.fill('[data-testid="chat-input"]', 'Skapa dagschema');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-artifact]');
    
    const openBtn = page.locator('[data-mira-cta]:has-text("Öppna")');
    await openBtn.click();
    
    // Third interaction - should still default to "Öppna" (mixed preferences)
    await page.fill('[data-testid="chat-input"]', 'Skapa aktivitetslista');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-artifact]');
    
    const primaryCTA = page.locator('[data-mira-cta="primary"]');
    await expect(primaryCTA).toHaveText(/Öppna/);
  });

  test('Preference learning works for logged-in users', async ({ page }) => {
    // Simulate logged-in state
    await page.evaluate(() => {
      localStorage.setItem('demo-user', JSON.stringify({
        id: 'test-user-123',
        email: 'test@example.com'
      }));
    });
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Establish preference (should sync to backend)
    await page.fill('[data-testid="chat-input"]', 'Skapa schema');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-artifact]');
    
    // Choose download twice
    for (let i = 0; i < 2; i++) {
      const downloadBtn = page.locator('[data-mira-cta]:has-text("Ladda ner")');
      await downloadBtn.click();
      
      if (i < 1) {
        await page.fill('[data-testid="chat-input"]', 'Skapa annan lista');
        await page.click('[data-testid="send-message"]');
        await page.waitForSelector('[data-mira-artifact]');
      }
    }
    
    // Clear local storage (but user still logged in)
    await page.evaluate(() => {
      const user = localStorage.getItem('demo-user');
      localStorage.clear();
      if (user) localStorage.setItem('demo-user', user);
    });
    
    await page.reload();
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Generate artifact
    await page.fill('[data-testid="chat-input"]', 'Skapa ny lista');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-artifact]');
    
    // Should remember preference from backend
    const primaryCTA = page.locator('[data-mira-cta="primary"]');
    await expect(primaryCTA).toHaveText(/Ladda ner/);
  });
});