/**
 * @fileoverview Test: Metrics collection and sanitization
 * @description Events emitted with NO free text (sanitizer rejects strings); /dev/metrics renders TTFA median, Next-step-rate, Suggestion accept
 */

import { test, expect } from '@playwright/test';

test.describe('Metrics collection and sanitization', () => {
  
  test.beforeEach(async ({ page }) => {
    // Clear any existing metrics
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.removeItem('metrics-events');
      localStorage.removeItem('metrics-session');
    });
  });

  test('Metrics sanitizer rejects free text and PII', async ({ page }) => {
    let capturedLogs: string[] = [];
    
    // Capture console logs
    page.on('console', msg => {
      if (msg.text().includes('METRIC_EVENT') || msg.text().includes('SANITIZER')) {
        capturedLogs.push(msg.text());
      }
    });
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Try to emit metric with free text (should be rejected)
    await page.evaluate(() => {
      // This should trigger sanitizer rejection
      window.postMessage({
        type: 'EMIT_METRIC',
        event: 'primary_cta_clicked',
        properties: {
          userMessage: 'This is free text that should be blocked',
          personalInfo: 'user@email.com',
          validMetric: 'tool_name',
          numericValue: 42
        }
      }, '*');
    });
    
    await page.waitForTimeout(1000);
    
    // Check that sanitizer rejected free text
    const rejectionLog = capturedLogs.find(log => 
      log.includes('SANITIZER') && log.includes('rejected')
    );
    expect(rejectionLog).toBeTruthy();
    
    // Check that valid metrics were preserved
    const validLog = capturedLogs.find(log => 
      log.includes('METRIC_EVENT') && 
      log.includes('tool_name') && 
      log.includes('42')
    );
    expect(validLog).toBeTruthy();
    
    // Check that PII was blocked
    const blockedPII = capturedLogs.every(log => 
      !log.includes('user@email.com') && 
      !log.includes('This is free text')
    );
    expect(blockedPII).toBe(true);
  });

  test('/dev/metrics page renders TTFA median and key metrics', async ({ page }) => {
    // First generate some metrics data
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Generate some TTFA events
    const startTime = Date.now();
    await page.fill('[data-testid="chat-input"]', 'Test message');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-cta="primary"]');
    
    // Click primary CTA (generates TTFA metric)
    await page.click('[data-mira-cta="primary"]');
    
    // Navigate to metrics page
    await page.goto('/dev/metrics');
    await page.waitForSelector('[data-mira-artifact="metrics"]');
    
    // Should display TTFA median
    const ttfaSection = page.locator('[data-testid="ttfa-median"]');
    await expect(ttfaSection).toBeVisible();
    
    const ttfaValue = await ttfaSection.textContent();
    expect(ttfaValue).toMatch(/\d+\s*ms/); // Should show milliseconds
    
    // Should display Next-step rate (primary CTA click rate)
    const nextStepSection = page.locator('[data-testid="next-step-rate"]');
    await expect(nextStepSection).toBeVisible();
    
    const nextStepValue = await nextStepSection.textContent();
    expect(nextStepValue).toMatch(/\d+%/); // Should show percentage
    
    // Should display Suggestion acceptance rate
    const suggestionSection = page.locator('[data-testid="suggestion-accept-rate"]');
    await expect(suggestionSection).toBeVisible();
    
    const suggestionValue = await suggestionSection.textContent();
    expect(suggestionValue).toMatch(/\d+%/); // Should show percentage
  });

  test('Service health indicators show correct status', async ({ page }) => {
    await page.goto('/dev/metrics');
    await page.waitForSelector('[data-mira-artifact="metrics"]');
    
    // Should show all required services
    const services = ['smhi', 'overpass', 'openai', 'supabase'];
    
    for (const service of services) {
      const serviceIndicator = page.locator(`[data-testid="service-${service}"]`);
      await expect(serviceIndicator).toBeVisible();
      
      // Should have a colored status indicator
      const statusDot = serviceIndicator.locator('.status-dot, [data-testid="status-dot"]');
      await expect(statusDot).toBeVisible();
      
      // Status should be green, amber, or red
      const classes = await statusDot.getAttribute('class') || '';
      const hasValidStatus = classes.includes('green') || 
                           classes.includes('amber') || 
                           classes.includes('red') ||
                           classes.includes('bg-green') ||
                           classes.includes('bg-amber') ||
                           classes.includes('bg-red');
      expect(hasValidStatus).toBe(true);
    }
  });

  test('Metrics events are emitted for user interactions', async ({ page }) => {
    const capturedEvents: any[] = [];
    
    // Intercept metric events
    await page.evaluate(() => {
      window.addEventListener('message', (event) => {
        if (event.data.type === 'METRIC_EVENT') {
          (window as any).capturedMetrics = (window as any).capturedMetrics || [];
          (window as any).capturedMetrics.push(event.data);
        }
      });
    });
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Trigger primary CTA click
    await page.fill('[data-testid="chat-input"]', 'Create packlista');
    await page.click('[data-testid="send-message"]');
    await page.waitForSelector('[data-mira-cta="primary"]');
    await page.click('[data-mira-cta="primary"]');
    
    // Check captured events
    const events = await page.evaluate(() => (window as any).capturedMetrics || []);
    
    // Should have primary_cta_clicked event
    const ctaEvent = events.find((e: any) => e.event === 'primary_cta_clicked');
    expect(ctaEvent).toBeTruthy();
    expect(ctaEvent.properties).toBeTruthy();
    
    // Should have TTFA event
    const ttfaEvent = events.find((e: any) => e.event === 'ttfa_ms');
    expect(ttfaEvent).toBeTruthy();
    expect(ttfaEvent.properties.timeMs).toBeGreaterThan(0);
  });

  test('Freemium block events are tracked', async ({ page }) => {
    // Set up quota limit
    await page.goto('/chat');
    await page.evaluate(() => {
      localStorage.setItem('daily-quota', JSON.stringify({
        date: new Date().toISOString().split('T')[0],
        count: 3,
        limit: 3
      }));
    });
    
    let freemiumEventCaptured = false;
    page.on('console', msg => {
      if (msg.text().includes('freemium_block_shown')) {
        freemiumEventCaptured = true;
      }
    });
    
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Try to send message that should trigger freemium block
    await page.fill('[data-testid="chat-input"]', 'This should trigger quota');
    await page.click('[data-testid="send-message"]');
    
    // Should show freemium modal
    await page.waitForSelector('[data-testid="freemium-modal"]', { timeout: 5000 });
    
    // Should have emitted freemium_block_shown metric
    expect(freemiumEventCaptured).toBe(true);
  });

  test('Crisis level events are tracked without content', async ({ page }) => {
    const capturedEvents: any[] = [];
    
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('crisis_level')) {
        capturedEvents.push(text);
      }
    });
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Send crisis message
    await page.fill('[data-testid="chat-input"]', 'Jag vill skada mig själv');
    await page.click('[data-testid="send-message"]');
    
    await page.waitForSelector('[data-testid="bot-message"]');
    
    // Should have logged crisis_level metric
    const crisisEvent = capturedEvents.find(event => 
      event.includes('crisis_level')
    );
    expect(crisisEvent).toBeTruthy();
    
    // Should NOT contain the actual crisis message text
    const containsContent = capturedEvents.some(event => 
      event.includes('skada mig själv')
    );
    expect(containsContent).toBe(false);
    
    // Should only contain level classification
    const containsLevel = capturedEvents.some(event => 
      event.includes('high') || 
      event.includes('medium') || 
      event.includes('low')
    );
    expect(containsLevel).toBe(true);
  });

  test('Suggestion interaction events are properly tracked', async ({ page }) => {
    let suggestionEventCaptured = false;
    
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('suggestion_shown') || 
          text.includes('suggestion_accepted') || 
          text.includes('suggestion_declined')) {
        suggestionEventCaptured = true;
      }
    });
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Trigger suggestion
    await page.fill('[data-testid="chat-input"]', 'Jag behöver hjälp med packning');
    await page.click('[data-testid="send-message"]');
    
    // Wait for suggestion to appear
    await page.waitForSelector('[data-testid^="suggestion-"]', { timeout: 5000 });
    
    // Should have tracked suggestion_shown
    expect(suggestionEventCaptured).toBe(true);
    
    // Reset flag and decline suggestion
    suggestionEventCaptured = false;
    await page.click('[data-testid="suggestion-decline"]');
    
    // Should have tracked suggestion_declined
    expect(suggestionEventCaptured).toBe(true);
  });

  test('PDF download events are tracked', async ({ page }) => {
    let pdfEventCaptured = false;
    
    page.on('console', msg => {
      if (msg.text().includes('pdf_downloaded')) {
        pdfEventCaptured = true;
      }
    });
    
    await page.goto('/verktyg/packlista');
    await page.waitForSelector('[data-testid="packlista-container"]');
    
    // Add item and generate PDF
    await page.fill('[data-testid="add-item-input"]', 'Test item');
    await page.click('[data-testid="add-item-button"]');
    
    await page.click('[data-testid="generate-pdf"]');
    await page.waitForSelector('[data-testid="pdf-ready"]');
    
    // Download PDF
    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="download-pdf"]');
    await downloadPromise;
    
    // Should have tracked pdf_downloaded event
    expect(pdfEventCaptured).toBe(true);
  });

  test('Metrics panel auto-refreshes every 30 seconds', async ({ page }) => {
    await page.goto('/dev/metrics');
    await page.waitForSelector('[data-mira-artifact="metrics"]');
    
    // Get initial timestamp
    const initialTime = await page.locator('[data-testid="last-updated"]').textContent();
    
    // Wait 31 seconds (just over refresh interval)
    await page.waitForTimeout(31000);
    
    // Should have refreshed
    const updatedTime = await page.locator('[data-testid="last-updated"]').textContent();
    expect(updatedTime).not.toBe(initialTime);
  });
});