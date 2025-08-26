/**
 * @fileoverview Test: Travel timezone handling
 * @description Stockholm→Bangkok: banner; one click; routines shift to 07:00 local; ICS has TZID=Asia/Bangkok; quota/streak after 3h buffer
 */

import { test, expect } from '@playwright/test';
import { setTimeOverride, resetTime } from '../client/src/time/now';

test.describe('Travel timezone handling', () => {
  
  test.afterEach(async () => {
    resetTime();
  });

  test('Shows banner when timezone changes from Stockholm to Bangkok', async ({ page }) => {
    // Start in Stockholm timezone
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Simulate timezone change to Bangkok
    await page.evaluate(() => {
      // Mock timezone detection
      Object.defineProperty(Intl.DateTimeFormat.prototype, 'resolvedOptions', {
        value: () => ({ timeZone: 'Asia/Bangkok' })
      });
    });
    
    // Trigger timezone change detection
    await page.reload();
    
    // Should show travel banner
    await page.waitForSelector('[data-testid="travel-banner"]', { timeout: 5000 });
    
    const banner = page.locator('[data-testid="travel-banner"]');
    const bannerText = await banner.textContent();
    
    // Should show current location and timezone
    expect(bannerText).toContain('Thailand');
    expect(bannerText).toContain('UTC+7');
    
    // Should have two choice buttons
    await expect(page.locator('[data-testid="timezone-use-local"]')).toBeVisible();
    await expect(page.locator('[data-testid="timezone-keep-home"]')).toBeVisible();
    
    const useLocalBtn = await page.locator('[data-testid="timezone-use-local"]').textContent();
    const keepHomeBtn = await page.locator('[data-testid="timezone-keep-home"]').textContent();
    
    expect(useLocalBtn).toContain('Use local time');
    expect(keepHomeBtn).toContain('Keep Swedish time');
  });

  test('One-click timezone choice affects routines', async ({ page }) => {
    await page.goto('/verktyg/rutiner');
    await page.waitForSelector('[data-testid="routine-container"]');
    
    // Set up morning routine at 07:00 Stockholm time
    await page.fill('[data-testid="routine-time"]', '07:00');
    await page.fill('[data-testid="routine-activity"]', 'Morgonkaffe');
    await page.click('[data-testid="add-routine"]');
    
    // Simulate travel to Bangkok
    await page.evaluate(() => {
      Object.defineProperty(Intl.DateTimeFormat.prototype, 'resolvedOptions', {
        value: () => ({ timeZone: 'Asia/Bangkok' })
      });
    });
    
    await page.reload();
    await page.waitForSelector('[data-testid="travel-banner"]');
    
    // Choose "Use local time"
    await page.click('[data-testid="timezone-use-local"]');
    
    // Routines should shift to local time
    // 07:00 Stockholm = 13:00 Bangkok, but routine should show as 07:00 local Bangkok time
    await page.waitForSelector('[data-testid="routine-item"]');
    const routineTime = await page.locator('[data-testid="routine-time-display"]').textContent();
    
    // Should show 07:00 (local Bangkok time, not converted Stockholm time)
    expect(routineTime).toContain('07:00');
  });

  test('ICS export includes correct TZID for travel destination', async ({ page }) => {
    await page.goto('/verktyg/rutiner');
    await page.waitForSelector('[data-testid="routine-container"]');
    
    // Create routine
    await page.fill('[data-testid="routine-time"]', '08:00');
    await page.fill('[data-testid="routine-activity"]', 'Morning workout');
    await page.click('[data-testid="add-routine"]');
    
    // Simulate Bangkok timezone
    await page.evaluate(() => {
      Object.defineProperty(Intl.DateTimeFormat.prototype, 'resolvedOptions', {
        value: () => ({ timeZone: 'Asia/Bangkok' })
      });
    });
    
    await page.reload();
    await page.waitForSelector('[data-testid="travel-banner"]');
    await page.click('[data-testid="timezone-use-local"]');
    
    // Wait for banner to dismiss
    await expect(page.locator('[data-testid="travel-banner"]')).toHaveCount(0);
    
    // Export to ICS
    await page.click('[data-testid="export-ics"]');
    
    // Check download content (mock the download)
    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="download-ics-file"]');
    
    const download = await downloadPromise;
    const downloadPath = await download.path();
    
    if (downloadPath) {
      const fs = require('fs');
      const icsContent = fs.readFileSync(downloadPath, 'utf8');
      
      // Should contain Bangkok timezone
      expect(icsContent).toContain('TZID=Asia/Bangkok');
      expect(icsContent).not.toContain('TZID=Europe/Stockholm');
    }
  });

  test('Quota and streak timing uses 3-hour buffer for day change', async ({ page }) => {
    // Set up scenario: 23:30 Bangkok time (should still count as same day with 3h buffer)
    const bangkokLateNight = new Date('2025-01-15T23:30:00+07:00').getTime();
    setTimeOverride(bangkokLateNight);
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Simulate Bangkok timezone
    await page.evaluate(() => {
      Object.defineProperty(Intl.DateTimeFormat.prototype, 'resolvedOptions', {
        value: () => ({ timeZone: 'Asia/Bangkok' })
      });
    });
    
    // Set quota to 2/3 for the day
    await page.evaluate(() => {
      localStorage.setItem('daily-quota', JSON.stringify({
        date: '2025-01-15',
        count: 2,
        limit: 3
      }));
    });
    
    // Send message (should still count for same day due to 3h buffer)
    await page.fill('[data-testid="chat-input"]', 'Test message');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-testid="bot-message"]');
    
    // Move time to 02:30 next day Bangkok (still within 3h buffer)
    const bangkokEarlyMorning = new Date('2025-01-16T02:30:00+07:00').getTime();
    setTimeOverride(bangkokEarlyMorning);
    
    // Should still be same quota day (within buffer)
    await page.fill('[data-testid="chat-input"]', 'Another test');
    await page.click('[data-testid="send-message"]');
    
    // This should trigger quota limit (3rd message same day)
    await page.fill('[data-testid="chat-input"]', 'Should trigger quota');
    await page.click('[data-testid="send-message"]');
    
    // Should show quota modal (still same day)
    await page.waitForSelector('[data-testid="freemium-modal"]');
    
    // Move time past 3-hour buffer (03:31 Bangkok = new day)
    const bangkokNewDay = new Date('2025-01-16T03:31:00+07:00').getTime();
    setTimeOverride(bangkokNewDay);
    
    await page.click('[data-testid="freemium-later"]'); // Dismiss modal
    await page.reload();
    
    // Should now be new quota day
    await page.fill('[data-testid="chat-input"]', 'New day message');
    await page.click('[data-testid="send-message"]');
    
    // Should NOT trigger quota (new day)
    await expect(page.locator('[data-testid="freemium-modal"]')).toHaveCount(0);
    await page.waitForSelector('[data-testid="bot-message"]');
  });

  test('Medication schedule gets one-time choice prompt', async ({ page }) => {
    await page.goto('/meds'); // Assuming medication page exists
    
    // Set up medication schedule in Stockholm
    await page.fill('[data-testid="med-name"]', 'Morning vitamins');
    await page.fill('[data-testid="med-time"]', '08:00');
    await page.click('[data-testid="add-medication"]');
    
    // Simulate travel to Bangkok
    await page.evaluate(() => {
      Object.defineProperty(Intl.DateTimeFormat.prototype, 'resolvedOptions', {
        value: () => ({ timeZone: 'Asia/Bangkok' })
      });
    });
    
    await page.reload();
    
    // Should show timezone banner
    await page.waitForSelector('[data-testid="travel-banner"]');
    
    // Choose local time
    await page.click('[data-testid="timezone-use-local"]');
    
    // Should show medication adjustment modal
    await page.waitForSelector('[data-testid="medication-timezone-modal"]', { timeout: 5000 });
    
    const modal = page.locator('[data-testid="medication-timezone-modal"]');
    const modalText = await modal.textContent();
    
    expect(modalText).toMatch(/(medication|schema|tid)/i);
    
    // Should have choice buttons
    await expect(page.locator('[data-testid="med-use-local"]')).toBeVisible();
    await expect(page.locator('[data-testid="med-keep-home"]')).toBeVisible();
    
    // Choose to adjust to local time
    await page.click('[data-testid="med-use-local"]');
    
    // Medication time should remain 08:00 (local Bangkok time)
    await page.waitForSelector('[data-testid="med-schedule-item"]');
    const medTime = await page.locator('[data-testid="med-time-display"]').textContent();
    expect(medTime).toContain('08:00');
  });

  test('Banner dismisses after choice and does not reappear', async ({ page }) => {
    await page.goto('/chat');
    
    // Simulate timezone change
    await page.evaluate(() => {
      Object.defineProperty(Intl.DateTimeFormat.prototype, 'resolvedOptions', {
        value: () => ({ timeZone: 'Asia/Bangkok' })
      });
    });
    
    await page.reload();
    await page.waitForSelector('[data-testid="travel-banner"]');
    
    // Make choice
    await page.click('[data-testid="timezone-use-local"]');
    
    // Banner should dismiss
    await expect(page.locator('[data-testid="travel-banner"]')).toHaveCount(0);
    
    // Navigate to different page and back
    await page.goto('/verktyg/rutiner');
    await page.goto('/chat');
    
    // Banner should NOT reappear (choice already made)
    await expect(page.locator('[data-testid="travel-banner"]')).toHaveCount(0, { timeout: 2000 });
  });
});