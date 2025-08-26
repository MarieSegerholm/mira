/**
 * @fileoverview Test: PDF edge cases and layout
 * @description Long pack list with emoji prints readable (A4) with no layout crash
 */

import { test, expect } from '@playwright/test';

test.describe('PDF edge cases and layout stability', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/verktyg/packlista');
    await page.waitForSelector('[data-testid="packlista-container"]');
  });

  test('Long pack list with emojis renders in PDF without crash', async ({ page }) => {
    // Create a very long pack list with various emojis
    const longItems = [
      '👕 T-shirt basic vit (10 st)',
      '🩳 Shorts olika färger för varje dag',
      '👙 Bikini set rosa och blå',
      '🧴 Solkräm SPF 50+ för känslig hud',
      '🕶️ Solglasögon med UV-skydd',
      '👒 Solhatt med brett brätte',
      '📱 Mobiltelefon och laddare',
      '🔌 Universell resekontakt',
      '💊 Mediciner för hela resan (14 dagar)',
      '🪥 Tandborste och tandkräm',
      '🧴 Schampo och balsam travel size',
      '🧴 Duschkräm parfymfri',
      '🩴 Flipflops för stranden',
      '👟 Löparskor för jogging',
      '👕 Linne för varma dagar (7 st)',
      '🩱 Extra baddräkt som backup',
      '🧦 Sockar (14 par)',
      '👙 Underklädder (14 set)',
      '📚 Böcker att läsa på stranden',
      '🎧 Hörlurar för musik',
      '📷 Kamera för att fånga minnen',
      '🎒 Dagpacka för utflykter',
      '💧 Vattenflaska som kan återfyllas',
      '🍫 Snacks för resan',
      '🧴 Insektsmedel DEET 20%',
      '🩹 Plåster och första hjälpen kit',
      '💳 Kreditkort och kontanter',
      '🛂 Pass och resedokument',
      '🎫 Flygbiljetter (utskrivna och digitala)',
      '📋 Reseschema och bokningsbekräftelser'
    ];
    
    // Add all items to pack list
    for (const item of longItems) {
      await page.fill('[data-testid="add-item-input"]', item);
      await page.click('[data-testid="add-item-button"]');
    }
    
    // Wait for all items to be added
    await page.waitForSelector('[data-testid="pack-item"]');
    const itemCount = await page.locator('[data-testid="pack-item"]').count();
    expect(itemCount).toBe(longItems.length);
    
    // Try to generate PDF
    await page.click('[data-testid="generate-pdf"]');
    
    // Should not crash - wait for PDF generation to complete
    await page.waitForSelector('[data-testid="pdf-ready"]', { timeout: 10000 });
    
    // PDF should be downloadable
    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="download-pdf"]');
    
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/packlista.*\.pdf$/);
    
    // PDF should have reasonable size (not empty, not too large)
    const downloadPath = await download.path();
    if (downloadPath) {
      const fs = require('fs');
      const stats = fs.statSync(downloadPath);
      expect(stats.size).toBeGreaterThan(1000); // At least 1KB
      expect(stats.size).toBeLessThan(5 * 1024 * 1024); // Less than 5MB
    }
  });

  test('PDF maintains A4 dimensions with proper margins', async ({ page }) => {
    // Add some items
    const testItems = ['📱 Telefon', '👕 Kläder', '🧴 Schampo'];
    
    for (const item of testItems) {
      await page.fill('[data-testid="add-item-input"]', item);
      await page.click('[data-testid="add-item-button"]');
    }
    
    // Generate PDF
    await page.click('[data-testid="generate-pdf"]');
    await page.waitForSelector('[data-testid="pdf-ready"]');
    
    // Check PDF dimensions in preview (if available)
    const pdfPreview = page.locator('[data-testid="pdf-preview"]');
    if (await pdfPreview.count() > 0) {
      // Should have A4 proportions (210×297mm ≈ 1:1.414 ratio)
      const boundingBox = await pdfPreview.boundingBox();
      if (boundingBox) {
        const ratio = boundingBox.height / boundingBox.width;
        expect(ratio).toBeCloseTo(1.414, 0.1); // A4 ratio with tolerance
      }
    }
  });

  test('Emoji text failsafe prevents broken characters', async ({ page }) => {
    // Add items with complex emojis and special characters
    const complexItems = [
      '👩‍👩‍👧‍👦 Family photo prints',
      '🏃‍♀️ Running gear for marathon',
      '🤱🏽 Baby items including bottles',
      '🧑‍💻 Work laptop and accessories',
      '🌮🍕🍜 Local food to try list',
      'åäö Special Swedish characters',
      '中文 Chinese text example',
      '🔥💯✨ Multiple emojis together'
    ];
    
    for (const item of complexItems) {
      await page.fill('[data-testid="add-item-input"]', item);
      await page.click('[data-testid="add-item-button"]');
    }
    
    // Generate PDF
    await page.click('[data-testid="generate-pdf"]');
    await page.waitForSelector('[data-testid="pdf-ready"]');
    
    // Should complete without errors
    const errorMessage = page.locator('[data-testid="error-message"]');
    await expect(errorMessage).toHaveCount(0);
    
    // PDF should be generated successfully
    const downloadBtn = page.locator('[data-testid="download-pdf"]');
    await expect(downloadBtn).toBeVisible();
    await expect(downloadBtn).toBeEnabled();
  });

  test('PDF handles page breaks correctly for long lists', async ({ page }) => {
    // Create a list that definitely spans multiple pages (50+ items)
    const manyItems = Array.from({ length: 55 }, (_, i) => 
      `📦 Item nummer ${i + 1} med extra lång beskrivning för att testa radbrytning`
    );
    
    // Add all items
    for (const item of manyItems) {
      await page.fill('[data-testid="add-item-input"]', item);
      await page.click('[data-testid="add-item-button"]');
    }
    
    // Generate PDF
    await page.click('[data-testid="generate-pdf"]');
    await page.waitForSelector('[data-testid="pdf-ready"]', { timeout: 15000 });
    
    // Should handle page breaks without crashing
    const downloadPromise = page.waitForEvent('download');
    await page.click('[data-testid="download-pdf"]');
    
    const download = await downloadPromise;
    const downloadPath = await download.path();
    
    if (downloadPath) {
      const fs = require('fs');
      const stats = fs.statSync(downloadPath);
      
      // Multi-page PDF should be larger than single page
      expect(stats.size).toBeGreaterThan(2000);
      
      // But not excessively large (efficient compression)
      expect(stats.size).toBeLessThan(1024 * 1024); // Less than 1MB
    }
  });

  test('PDF preserves text formatting and readability', async ({ page }) => {
    // Add items with different formatting needs
    const formattedItems = [
      '✈️ FLIGHT: Stockholm → Bangkok 14:30',
      '🏨 HOTEL: Grand Palace Resort (3 nights)',
      '📍 ADDRESS: 123 Sukhumvit Road, Bangkok',
      '📞 PHONE: +66 2 123 4567',
      '💰 BUDGET: 15,000 SEK total for trip',
      '⏰ CHECK-IN: 15:00 local time',
      '🚕 TRANSPORT: Taxi to hotel ~400 THB'
    ];
    
    for (const item of formattedItems) {
      await page.fill('[data-testid="add-item-input"]', item);
      await page.click('[data-testid="add-item-button"]');
    }
    
    await page.click('[data-testid="generate-pdf"]');
    await page.waitForSelector('[data-testid="pdf-ready"]');
    
    // PDF should be ready and downloadable
    const downloadBtn = page.locator('[data-testid="download-pdf"]');
    await expect(downloadBtn).toBeVisible();
    
    // Check that no text overflow errors occurred
    const overflowError = page.locator('[data-testid="text-overflow-error"]');
    await expect(overflowError).toHaveCount(0);
  });

  test('PDF renders with proper font fallbacks', async ({ page }) => {
    // Test with various text that might need font fallbacks
    const diverseText = [
      '🌍 International symbols: €£$¥',
      '🔤 Swedish: åäö ÅÄÖ',
      '📐 Math symbols: ∑∏∆√',
      '★☆♠♥♦♣ Special symbols',
      '🎵 Music notes: ♪♫♬♭♯',
      '→←↑↓ Arrow symbols'
    ];
    
    for (const item of diverseText) {
      await page.fill('[data-testid="add-item-input"]', item);
      await page.click('[data-testid="add-item-button"]');
    }
    
    // Should not fail during PDF generation
    await page.click('[data-testid="generate-pdf"]');
    await page.waitForSelector('[data-testid="pdf-ready"]', { timeout: 10000 });
    
    // No font loading errors
    const fontError = page.locator('[data-testid="font-error"]');
    await expect(fontError).toHaveCount(0);
    
    // PDF should be successfully created
    const successMessage = page.locator('[data-testid="pdf-success"]');
    await expect(successMessage).toBeVisible();
  });

  test('PDF generation handles memory constraints gracefully', async ({ page }) => {
    // Create an extremely large list to test memory handling
    const hugeItemList = Array.from({ length: 200 }, (_, i) => 
      `🎯 Massive item ${i + 1} with very long description that contains many emojis 🎉🎊🎈🎁🎀🎂 and detailed information about this particular item that should stress test the PDF generation system`
    );
    
    // Add items in batches to avoid UI timeout
    for (let i = 0; i < hugeItemList.length; i += 10) {
      const batch = hugeItemList.slice(i, i + 10);
      for (const item of batch) {
        await page.fill('[data-testid="add-item-input"]', item);
        await page.click('[data-testid="add-item-button"]');
      }
      
      // Brief pause between batches
      await page.waitForTimeout(100);
    }
    
    // Try to generate PDF (may take longer)
    await page.click('[data-testid="generate-pdf"]');
    
    // Should either succeed or fail gracefully (no crash)
    await Promise.race([
      page.waitForSelector('[data-testid="pdf-ready"]', { timeout: 30000 }),
      page.waitForSelector('[data-testid="pdf-error"]', { timeout: 30000 })
    ]);
    
    // Check if PDF was created or error handled gracefully
    const pdfReady = await page.locator('[data-testid="pdf-ready"]').count();
    const pdfError = await page.locator('[data-testid="pdf-error"]').count();
    
    expect(pdfReady + pdfError).toBe(1); // Either success or graceful error
    
    // No browser crash or unhandled errors
    const browserError = await page.locator('[data-testid="browser-crash"]').count();
    expect(browserError).toBe(0);
  });
});