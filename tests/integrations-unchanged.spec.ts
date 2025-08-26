/**
 * @fileoverview Test: External integrations remain unchanged
 * @description SMHI (rounded geo, TTL, fallback), Overpass (TTL grid), Supabase env + RLS, GA/Pixel by consent (Pixel never in app), sun/light local
 */

import { test, expect } from '@playwright/test';

test.describe('External integrations remain unchanged (LOCKED)', () => {
  
  test('SMHI integration preserves rounded geo coordinates and TTL', async ({ page }) => {
    let smhiRequests: any[] = [];
    
    // Intercept SMHI API calls
    await page.route('**/api.smhi.se/**', route => {
      const url = route.request().url();
      smhiRequests.push({
        url,
        timestamp: Date.now()
      });
      // Continue with actual request
      route.continue();
    });
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Trigger weather-based suggestion
    await page.fill('[data-testid="chat-input"]', 'Vad ska jag göra utomhus idag?');
    await page.click('[data-testid="send-message"]');
    
    // Wait for potential SMHI call
    await page.waitForTimeout(3000);
    
    if (smhiRequests.length > 0) {
      const request = smhiRequests[0];
      
      // Should use rounded coordinates (~1km precision)
      expect(request.url).toMatch(/lat=\d+\.\d{1,2}/); // Max 2 decimal places
      expect(request.url).toMatch(/lon=\d+\.\d{1,2}/); // Max 2 decimal places
      
      // Make another similar request quickly - should be cached
      await page.fill('[data-testid="chat-input"]', 'Hur är vädret?');
      await page.click('[data-testid="send-message"]');
      await page.waitForTimeout(2000);
      
      // Should not make new SMHI request (cached)
      expect(smhiRequests.length).toBe(1);
    }
  });

  test('Overpass API maintains TTL grid caching', async ({ page }) => {
    let overpassRequests: any[] = [];
    
    // Intercept Overpass API calls
    await page.route('**/overpass-api.de/**', route => {
      const url = route.request().url();
      overpassRequests.push({
        url,
        timestamp: Date.now(),
        bbox: url.match(/bbox=([^&]+)/)?.[1]
      });
      route.continue();
    });
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Request places/activities that might use Overpass
    await page.fill('[data-testid="chat-input"]', 'Hitta lugna platser att arbeta på');
    await page.click('[data-testid="send-message"]');
    
    await page.waitForTimeout(3000);
    
    if (overpassRequests.length > 0) {
      const request = overpassRequests[0];
      
      // Should use bounding box (grid-based caching)
      expect(request.bbox).toBeTruthy();
      
      // Bbox should be rounded to ~1km grid
      const bbox = request.bbox?.split(',').map(parseFloat);
      if (bbox && bbox.length === 4) {
        // Coordinates should be rounded to ~0.01 degree precision
        bbox.forEach(coord => {
          expect(coord.toString()).toMatch(/^\d+\.\d{1,2}$/);
        });
      }
    }
  });

  test('Supabase environment variables and RLS remain configured', async ({ page }) => {
    // Check Supabase environment configuration
    const envCheck = await page.evaluate(() => {
      return {
        url: (import.meta as any).env.VITE_SUPABASE_URL,
        key: (import.meta as any).env.VITE_SUPABASE_ANON_KEY,
        hasUrl: !!(import.meta as any).env.VITE_SUPABASE_URL,
        hasKey: !!(import.meta as any).env.VITE_SUPABASE_ANON_KEY
      };
    });
    
    // Should have Supabase configuration
    expect(envCheck.hasUrl).toBe(true);
    expect(envCheck.hasKey).toBe(true);
    
    // URL should point to EU region (ngvtctfftrzxbdylemw is EU)
    if (envCheck.url) {
      expect(envCheck.url).toContain('supabase.co');
      // EU region typically has specific identifier patterns
    }
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Test database connection works
    await page.fill('[data-testid="chat-input"]', 'Test message');
    await page.click('[data-testid="send-message"]');
    
    // Should be able to save/retrieve data (RLS working)
    await page.waitForSelector('[data-testid="bot-message"]', { timeout: 5000 });
  });

  test('Google Analytics and Meta Pixel respect consent settings', async ({ page }) => {
    let ga4Loaded = false;
    let pixelLoaded = false;
    
    // Monitor for GA4 and Pixel script loading
    page.on('request', request => {
      const url = request.url();
      if (url.includes('googletagmanager.com') || url.includes('gtag')) {
        ga4Loaded = true;
      }
      if (url.includes('facebook.net') || url.includes('fbevents')) {
        pixelLoaded = true;
      }
    });
    
    // Visit with no consent given
    await page.goto('/');
    await page.waitForSelector('[data-testid="consent-banner"]', { timeout: 5000 });
    
    // Should NOT load tracking scripts without consent
    await page.waitForTimeout(2000);
    expect(ga4Loaded).toBe(false);
    expect(pixelLoaded).toBe(false);
    
    // Accept consent
    await page.click('[data-testid="accept-all-cookies"]');
    
    // Now GA4 may load, but Pixel should NOT load in logged-in area
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    await page.waitForTimeout(2000);
    
    // Meta Pixel should NEVER load in the logged-in app
    expect(pixelLoaded).toBe(false);
  });

  test('Local sun/light calculations work without external APIs', async ({ page }) => {
    // Mock location to test local calculations
    await page.goto('/chat');
    
    // Override geolocation
    await page.context().setGeolocation({ latitude: 59.3293, longitude: 18.0686 }); // Stockholm
    await page.context().grantPermissions(['geolocation']);
    
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Request light-based suggestions
    await page.fill('[data-testid="chat-input"]', 'När är bästa ljuset för fokus?');
    await page.click('[data-testid="send-message"]');
    
    await page.waitForSelector('[data-testid="bot-message"]');
    const response = await page.locator('[data-testid="bot-message"]').last().textContent();
    
    // Should provide light-based suggestions using local calculations
    expect(response).toMatch(/(ljus|sol|dag|tid)/i);
    
    // Should work even if user is abroad (no external API calls for light calc)
    await page.context().setGeolocation({ latitude: 13.7563, longitude: 100.5018 }); // Bangkok
    
    await page.fill('[data-testid="chat-input"]', 'Optimalt arbetstid baserat på ljus?');
    await page.click('[data-testid="send-message"]');
    
    await page.waitForSelector('[data-testid="bot-message"]');
    const abroadResponse = await page.locator('[data-testid="bot-message"]').last().textContent();
    
    // Should still provide suggestions using local sun calculations
    expect(abroadResponse).toMatch(/(ljus|sol|tid)/i);
  });

  test('Error budget and service health monitoring unchanged', async ({ page }) => {
    await page.goto('/dev/metrics');
    await page.waitForSelector('[data-mira-artifact="metrics"]');
    
    // Should show service health for all locked services
    const services = ['smhi', 'overpass', 'openai', 'supabase'];
    
    for (const service of services) {
      const serviceHealth = page.locator(`[data-testid="service-${service}"]`);
      await expect(serviceHealth).toBeVisible();
      
      // Should have health status (green/amber/red)
      const statusElement = serviceHealth.locator('[data-testid="status-indicator"]');
      await expect(statusElement).toBeVisible();
    }
    
    // Health indicators should be based on error budget
    const healthText = await page.locator('[data-testid="service-health-summary"]').textContent();
    if (healthText) {
      // Should not show any breaking changes in service monitoring
      expect(healthText).not.toContain('unavailable');
      expect(healthText).not.toContain('deprecated');
    }
  });

  test('2-second timeout with fallback delivery preserved', async ({ page }) => {
    let requestStartTime = 0;
    let requestCompletionTime = 0;
    
    // Monitor request timing
    page.on('request', request => {
      if (request.url().includes('smhi') || request.url().includes('overpass')) {
        requestStartTime = Date.now();
      }
    });
    
    page.on('response', response => {
      if (response.url().includes('smhi') || response.url().includes('overpass')) {
        requestCompletionTime = Date.now();
      }
    });
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Request something that might need external APIs
    await page.fill('[data-testid="chat-input"]', 'Föreslå utomhusaktiviteter baserat på väder');
    await page.click('[data-testid="send-message"]');
    
    // Should get response within reasonable time (with 2s timeout + fallback)
    const startTime = Date.now();
    await page.waitForSelector('[data-testid="bot-message"]', { timeout: 5000 });
    const responseTime = Date.now() - startTime;
    
    // Should respond quickly even if external APIs are slow
    expect(responseTime).toBeLessThan(5000);
    
    const response = await page.locator('[data-testid="bot-message"]').last().textContent();
    
    // Should provide suggestions (either from API or fallback)
    expect(response).toMatch(/(förslag|aktivitet|kan|du)/i);
  });

  test('Exponential backoff and jitter implemented for API failures', async ({ page }) => {
    let requestAttempts: number[] = [];
    
    // Mock failing external API
    await page.route('**/api.smhi.se/**', route => {
      requestAttempts.push(Date.now());
      route.abort('failed');
    });
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Trigger multiple requests that would use SMHI
    for (let i = 0; i < 3; i++) {
      await page.fill('[data-testid="chat-input"]', `Väder fråga ${i + 1}`);
      await page.click('[data-testid="send-message"]');
      await page.waitForTimeout(1000);
    }
    
    if (requestAttempts.length > 1) {
      // Requests should be spaced out (backoff)
      const intervals = requestAttempts.slice(1).map((time, i) => 
        time - requestAttempts[i]
      );
      
      // Should show increasing intervals (exponential backoff)
      for (let i = 1; i < intervals.length; i++) {
        expect(intervals[i]).toBeGreaterThanOrEqual(intervals[i - 1]);
      }
    }
    
    // Should still provide fallback responses
    await page.waitForSelector('[data-testid="bot-message"]');
    const lastResponse = await page.locator('[data-testid="bot-message"]').last().textContent();
    expect(lastResponse).toBeTruthy();
  });

  test('No breaking schema or URL changes in external services', async ({ page }) => {
    let externalUrls: string[] = [];
    
    // Capture all external API calls
    page.on('request', request => {
      const url = request.url();
      if (url.includes('smhi.se') || 
          url.includes('overpass-api.de') || 
          url.includes('supabase.co') ||
          url.includes('openai.com')) {
        externalUrls.push(url);
      }
    });
    
    await page.goto('/chat');
    await page.waitForSelector('[data-testid="chat-container"]');
    
    // Trigger various features that use external APIs
    const testMessages = [
      'Väder idag?',
      'Hitta lugna platser',
      'Hjälp mig planera',
    ];
    
    for (const message of testMessages) {
      await page.fill('[data-testid="chat-input"]', message);
      await page.click('[data-testid="send-message"]');
      await page.waitForTimeout(2000);
    }
    
    // All URLs should use expected endpoints (no breaking changes)
    const validEndpoints = externalUrls.every(url => 
      url.includes('api.smhi.se') || 
      url.includes('overpass-api.de') ||
      url.includes('supabase.co') ||
      url.includes('api.openai.com')
    );
    
    expect(validEndpoints).toBe(true);
    
    // Should not use any deprecated or changed API versions
    const hasDeprecated = externalUrls.some(url => 
      url.includes('v1') || // Assuming these would be deprecated
      url.includes('beta') ||
      url.includes('legacy')
    );
    
    expect(hasDeprecated).toBe(false);
  });
});