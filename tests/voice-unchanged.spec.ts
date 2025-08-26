/**
 * @fileoverview Test: Voice settings remain unchanged
 * @description Voice prefs/UI/consent unchanged before/after flows; no programmatic toggles without user gesture
 */

import { test, expect } from '@playwright/test';

test.describe('Voice settings remain unchanged (LOCKED)', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
  });

  test('Voice UI elements remain identical before and after flows', async ({ page }) => {
    // Capture initial voice UI state
    const initialVoiceButton = page.locator('[data-testid="voice-toggle"]');
    const initialVoiceSettings = page.locator('[data-testid="voice-settings"]');
    
    let initialButtonState: any = null;
    let initialSettingsState: any = null;
    
    if (await initialVoiceButton.count() > 0) {
      initialButtonState = {
        text: await initialVoiceButton.textContent(),
        classes: await initialVoiceButton.getAttribute('class'),
        disabled: await initialVoiceButton.isDisabled(),
        visible: await initialVoiceButton.isVisible()
      };
    }
    
    if (await initialVoiceSettings.count() > 0) {
      initialSettingsState = {
        visible: await initialVoiceSettings.isVisible(),
        innerHTML: await initialVoiceSettings.innerHTML()
      };
    }
    
    // Perform some chat interactions
    await page.fill('[data-testid="chat-input"]', 'Hej, jag behöver hjälp');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-testid="bot-message"]');
    
    // Trigger some other flows
    await page.fill('[data-testid="chat-input"]', 'Skapa en packlista');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-artifact]');
    
    // Voice UI should remain exactly the same
    if (initialButtonState) {
      const currentButtonState = {
        text: await initialVoiceButton.textContent(),
        classes: await initialVoiceButton.getAttribute('class'),
        disabled: await initialVoiceButton.isDisabled(),
        visible: await initialVoiceButton.isVisible()
      };
      
      expect(currentButtonState).toEqual(initialButtonState);
    }
    
    if (initialSettingsState) {
      const currentSettingsState = {
        visible: await initialVoiceSettings.isVisible(),
        innerHTML: await initialVoiceSettings.innerHTML()
      };
      
      expect(currentSettingsState).toEqual(initialSettingsState);
    }
  });

  test('Voice preferences cannot be toggled programmatically', async ({ page }) => {
    // Check if voice toggle exists
    const voiceToggle = page.locator('[data-testid="voice-toggle"]');
    
    if (await voiceToggle.count() > 0) {
      const initialChecked = await voiceToggle.isChecked?.() || false;
      
      // Try to programmatically toggle voice (should not work)
      await page.evaluate(() => {
        const toggle = document.querySelector('[data-testid="voice-toggle"]') as HTMLInputElement;
        if (toggle) {
          toggle.checked = !toggle.checked;
          toggle.dispatchEvent(new Event('change'));
        }
      });
      
      // State should remain unchanged (programmatic toggle blocked)
      if (voiceToggle.isChecked) {
        expect(await voiceToggle.isChecked()).toBe(initialChecked);
      }
    }
  });

  test('Voice consent flow unchanged after V2 upgrade', async ({ page }) => {
    // Look for voice consent elements
    const consentModal = page.locator('[data-testid="voice-consent-modal"]');
    const consentButton = page.locator('[data-testid="voice-consent-button"]');
    const micPermission = page.locator('[data-testid="mic-permission"]');
    
    // If consent elements exist, they should remain unchanged
    if (await consentModal.count() > 0) {
      // Consent modal should have same structure
      const modalContent = await consentModal.innerHTML();
      expect(modalContent).toContain('mikrofon'); // Should still be in Swedish
      expect(modalContent).toContain('röst'); // Should still mention voice
    }
    
    // Voice activation should still require user click
    if (await consentButton.count() > 0) {
      // Button should be clickable by user
      await expect(consentButton).toBeEnabled();
      
      // But no automatic voice activation
      const isVoiceActive = await page.evaluate(() => {
        return 'speechSynthesis' in window && speechSynthesis.speaking;
      });
      expect(isVoiceActive).toBe(false);
    }
  });

  test('Voice settings are read-only to application code', async ({ page }) => {
    // Check that voice preferences can only be read, not written
    const voicePrefs = await page.evaluate(() => {
      // Try to access voice preferences
      const prefs = localStorage.getItem('voice-preferences');
      return prefs ? JSON.parse(prefs) : null;
    });
    
    if (voicePrefs) {
      // Remember original state
      const originalPrefs = JSON.stringify(voicePrefs);
      
      // Try to modify voice preferences programmatically (should be blocked)
      await page.evaluate(() => {
        try {
          const prefs = JSON.parse(localStorage.getItem('voice-preferences') || '{}');
          prefs.voiceMode = prefs.voiceMode === 'off' ? 'full' : 'off';
          localStorage.setItem('voice-preferences', JSON.stringify(prefs));
        } catch (e) {
          // Expected to fail or be ignored
        }
      });
      
      // Trigger a page refresh to see if changes took effect
      await page.reload();
      await page.waitForSelector('[data-testid="chat-container"]');
      
      // Voice preferences should be restored to original (changes ignored)
      const afterPrefs = await page.evaluate(() => {
        return localStorage.getItem('voice-preferences');
      });
      
      // Should match original or be null (changes rejected)
      if (afterPrefs) {
        expect(afterPrefs).toBe(originalPrefs);
      }
    }
  });

  test('No new voice permissions requested', async ({ page }) => {
    let permissionRequested = false;
    
    // Monitor for permission requests
    await page.context().grantPermissions([]);
    
    page.on('dialog', dialog => {
      if (dialog.message().includes('microphone') || dialog.message().includes('mikrofon')) {
        permissionRequested = true;
      }
      dialog.dismiss();
    });
    
    // Perform various actions that might trigger permission requests
    await page.fill('[data-testid="chat-input"]', 'Test voice interaction');
    await page.click('[data-testid="send-message"]');
    
    // Navigate through different tools
    await page.goto('/verktyg/rutiner');
    await page.goto('/verktyg/packlista');
    await page.goto('/chat');
    
    // No new permission requests should have been made
    expect(permissionRequested).toBe(false);
  });

  test('Voice UI maintains accessibility compliance', async ({ page }) => {
    const voiceElements = await page.locator('[data-testid^="voice-"]').all();
    
    for (const element of voiceElements) {
      // All voice elements should maintain proper ARIA attributes
      if (await element.isVisible()) {
        // Should have proper roles and labels
        const role = await element.getAttribute('role');
        const ariaLabel = await element.getAttribute('aria-label');
        const ariaDescribedBy = await element.getAttribute('aria-describedby');
        
        // Voice controls should be properly labeled
        if (role === 'button' || role === 'switch') {
          expect(ariaLabel || await element.textContent()).toBeTruthy();
        }
        
        // Should be keyboard accessible
        await element.focus();
        const isFocused = await element.evaluate(el => document.activeElement === el);
        expect(isFocused).toBe(true);
      }
    }
  });

  test('Voice functionality state preserved across navigation', async ({ page }) => {
    // Check initial voice state
    const initialVoiceState = await page.evaluate(() => {
      return {
        speechSynthesis: 'speechSynthesis' in window,
        recognition: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
        voicePrefs: localStorage.getItem('voice-preferences')
      };
    });
    
    // Navigate through different pages
    await page.goto('/verktyg/rutiner');
    await page.goto('/verktyg/packlista');
    await page.goto('/chat');
    
    // Voice state should remain identical
    const finalVoiceState = await page.evaluate(() => {
      return {
        speechSynthesis: 'speechSynthesis' in window,
        recognition: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
        voicePrefs: localStorage.getItem('voice-preferences')
      };
    });
    
    expect(finalVoiceState).toEqual(initialVoiceState);
  });
});