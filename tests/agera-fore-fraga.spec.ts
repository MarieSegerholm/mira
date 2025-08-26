/**
 * @fileoverview Test: Bot must deliver after user choice (no new questions)
 * @description After user chooses an offered option, next bot turn must render artifact + primary CTA, no new questions
 */

import { test, expect } from '@playwright/test';
import { setTimeOverride } from '../client/src/time/now';

test.describe('Agera före fråga - Bot delivers after user choice', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
  });

  test('Bot delivers artifact and CTA after user chooses offered option', async ({ page }) => {
    // Send initial message that triggers bot to offer options
    await page.fill('[data-testid="chat-input"]', 'Jag behöver hjälp med att planera min dag');
    await page.click('[data-testid="send-message"]');
    
    // Wait for bot response with options
    await page.waitForSelector('[data-testid="bot-message"]');
    
    // User chooses one of the offered options
    const firstOption = page.locator('[data-testid^="option-"]').first();
    await firstOption.click();
    
    // Bot should respond with delivery (not new question)
    const lastBotMessage = page.locator('[data-testid="bot-message"]').last();
    await expect(lastBotMessage).toBeVisible();
    
    // Must render an artifact with data-mira-artifact attribute
    await expect(page.locator('[data-mira-artifact]')).toBeVisible();
    
    // Must render exactly one primary CTA
    await expect(page.locator('[data-mira-cta="primary"]')).toHaveCount(1);
    
    // Should NOT render new question (no question marks in bot response)
    const botText = await lastBotMessage.textContent();
    expect(botText).not.toMatch(/\?$/); // Should not end with question mark
  });

  test('Bot does not ask follow-up questions after choice delivery', async ({ page }) => {
    // Send message that leads to options
    await page.fill('[data-testid="chat-input"]', 'hitta aktiviteter');
    await page.click('[data-testid="send-message"]');
    
    // Choose option when presented
    await page.waitForSelector('[data-testid^="option-"]');
    await page.click('[data-testid^="option-"]');
    
    // Wait for delivery response
    await page.waitForSelector('[data-mira-artifact]');
    
    // Verify no additional questions in the delivery
    const deliveryMessage = page.locator('[data-testid="bot-message"]').last();
    const messageText = await deliveryMessage.textContent();
    
    // Should be a delivery, not asking for more input
    expect(messageText).not.toContain('Vad');
    expect(messageText).not.toContain('Hur');
    expect(messageText).not.toContain('Vilken');
    expect(messageText).not.toMatch(/\?/);
  });

  test('Artifact and CTA are properly attributed', async ({ page }) => {
    // Trigger option choice flow
    await page.fill('[data-testid="chat-input"]', 'Jag vill skapa en rutin');
    await page.click('[data-testid="send-message"]');
    
    // Select offered option
    await page.waitForSelector('[data-testid^="option-"]');
    await page.click('[data-testid^="option-"]');
    
    // Verify proper data attributes exist
    const artifact = page.locator('[data-mira-artifact]');
    await expect(artifact).toBeVisible();
    
    const artifactType = await artifact.getAttribute('data-mira-artifact');
    expect(['plan', 'list', 'routine', 'focus', 'ics', 'pdf']).toContain(artifactType);
    
    // Verify primary CTA exists and is properly attributed
    const primaryCTA = page.locator('[data-mira-cta="primary"]');
    await expect(primaryCTA).toHaveCount(1);
    await expect(primaryCTA).toBeVisible();
  });
});