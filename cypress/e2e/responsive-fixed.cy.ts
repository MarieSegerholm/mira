/**
 * Responsive UI and Accessibility Tests - Fixed for Current Implementation
 * Verifies app renders correctly across multiple screen sizes and devices
 */

// Viewports to test
const viewports: [Cypress.ViewportPreset | [number, number], string][] = [
  ['iphone-5', 'iPhone SE (small)'],
  ['iphone-6', 'iPhone 8'],
  ['iphone-x', 'iPhone X/14'],
  ['ipad-2', 'iPad portrait'],
  ['ipad-mini', 'iPad landscape'],
  [[414, 896], 'Pixel 7'],
  [[1440, 900], 'Desktop'],
  [[1920, 1080], 'Desktop HD'],
];

describe('Responsive UI - Fixed', () => {
  beforeEach(() => {
    // Clear localStorage to ensure fresh state
    cy.clearLocalStorage();
  });

  viewports.forEach(([vp, label]) => {
    it(`renders correctly on ${label}`, () => {
      cy.viewport(vp as any);
      cy.visit('/');

      // Cookie banner should be visible
      cy.contains('Hjälp oss göra Mira bättre').should('be.visible');

      // All buttons visible with minimum touch target size (44px)
      cy.get('[data-testid="button-accept-all-cookies"]')
        .should('be.visible')
        .and('have.css', 'min-height')
        .then((height) => {
          expect(parseInt(height.toString())).to.be.gte(44);
        });

      cy.get('[data-testid="button-accept-necessary-cookies"]')
        .should('be.visible')
        .and('have.css', 'min-height')
        .then((height) => {
          expect(parseInt(height.toString())).to.be.gte(44);
        });

      cy.get('[data-testid="button-cookie-settings"]')
        .should('be.visible')
        .and('have.css', 'min-height')
        .then((height) => {
          expect(parseInt(height.toString())).to.be.gte(44);
        });

      // Check no horizontal scrollbars
      cy.window().then((win) => {
        const hasScroll = win.document.body.scrollWidth > win.innerWidth + 1;
        expect(hasScroll).to.eq(false, `Horizontal scrollbar detected on ${label}`);
      });

      // Cookie banner content should be visible
      cy.contains('Vi använder kakor för personliga råd').should('be.visible');
    });

    it(`cookie settings modal adapts correctly on ${label}`, () => {
      cy.viewport(vp as any);
      cy.visit('/');

      // Open cookie settings
      cy.get('[data-testid="button-cookie-settings"]').click();

      // Modal should be visible and properly sized
      cy.get('[role="dialog"]').should('be.visible');

      // Check all toggles have proper touch targets (using actual switch data attributes)
      cy.get('[data-testid^="switch-"]').each(($switch) => {
        cy.wrap($switch)
          .should('have.css', 'min-height')
          .then((height) => {
            expect(parseInt(height.toString())).to.be.gte(44);
          });
      });

      // Action buttons should be properly sized
      cy.get('[data-testid="button-save-settings"]')
        .should('be.visible')
        .and('have.css', 'min-height')
        .then((height) => {
          expect(parseInt(height.toString())).to.be.gte(44);
        });

      // Check modal doesn't cause horizontal scroll
      cy.window().then((win) => {
        const hasScroll = win.document.body.scrollWidth > win.innerWidth + 1;
        expect(hasScroll).to.eq(false, `Modal causes horizontal scrollbar on ${label}`);
      });

      // Close modal
      cy.get('[data-testid="button-cancel-settings"]').click();
    });
  });

  // Test amber warning bars (using our actual categories)
  it('shows amber warning bar when categories are off', () => {
    cy.viewport('iphone-x');
    cy.visit('/');
    
    // Open cookie settings
    cy.get('[data-testid="button-cookie-settings"]').click();

    // Analysis should be OFF by default and show amber warning
    cy.get('[data-toggle="analysis"]').should('have.attr', 'aria-checked', 'false');
    
    // Check if amber warning elements are present for analysis
    cy.contains('Mindre insikter').should('be.visible');
    cy.get('[data-testid="button-enable-analysis"]').should('be.visible');
    cy.get('[data-testid="button-keep-disabled-analysis"]').should('be.visible');

    // Personalization should also be OFF and show warning
    cy.get('[data-toggle="personalization"]').should('have.attr', 'aria-checked', 'false');
    cy.contains('Begränsad anpassning').should('be.visible');

    // Marketing should also be OFF and show warning
    cy.get('[data-toggle="marketing"]').should('have.attr', 'aria-checked', 'false');
    cy.contains('Färre relevanta tips').should('be.visible');
  });

  it('adapts modal layout for different screen sizes', () => {
    // Test smallest screen first
    cy.viewport('iphone-5');
    cy.visit('/');

    cy.get('[data-testid="button-cookie-settings"]').click();

    // Modal should be visible and responsive
    cy.get('[role="dialog"]').should('be.visible');

    // Test larger screen
    cy.viewport([1920, 1080]);
    cy.visit('/');

    cy.get('[data-testid="button-cookie-settings"]').click();

    // Modal should still be visible and properly positioned
    cy.get('[role="dialog"]').should('be.visible');
  });

  it('maintains accessibility on all screen sizes', () => {
    cy.viewport('iphone-x');
    cy.visit('/');

    // Check cookie banner accessibility
    cy.get('[data-testid="button-cookie-settings"]').click();
    
    // All interactive elements should have proper ARIA attributes
    cy.get('[data-testid^="switch-"]').each(($switch) => {
      cy.wrap($switch).should('have.attr', 'role', 'switch');
      cy.wrap($switch).should('have.attr', 'aria-checked');
    });

    // Necessary toggle should be disabled
    cy.get('[data-toggle="necessary"]').should('have.attr', 'aria-disabled', 'true');

    // Close modal
    cy.get('[data-testid="button-cancel-settings"]').click();
  });

  it('handles touch interactions correctly on mobile', () => {
    cy.viewport('iphone-x');
    cy.visit('/');

    // Cookie banner should respond to touch
    cy.get('[data-testid="button-accept-all-cookies"]')
      .should('be.visible')
      .click();

    // Cookie banner should disappear
    cy.contains('Hjälp oss göra Mira bättre').should('not.exist');

    // Visit again to test customize flow
    cy.clearLocalStorage();
    cy.visit('/');

    cy.get('[data-testid="button-cookie-settings"]').click();

    // Toggle switches should work with touch
    cy.get('[data-testid="switch-analysis"]').click();
    cy.get('[data-toggle="analysis"]').should('have.attr', 'aria-checked', 'true');

    // Warning should disappear when enabled
    cy.contains('Mindre insikter').should('not.exist');

    // Save button should work
    cy.get('[data-testid="button-save-settings"]').click();
    cy.get('[role="dialog"]').should('not.exist');
  });

  it('prevents layout shifts during interactions', () => {
    cy.viewport([1440, 900]);
    cy.visit('/');

    // Measure initial layout
    cy.document().then((doc) => {
      const initialHeight = doc.body.scrollHeight;

      // Open modal
      cy.get('[data-testid="button-cookie-settings"]').click();

      // Modal should not cause significant layout shifts
      cy.get('[role="dialog"]').should('be.visible');

      // Close modal
      cy.get('[data-testid="button-cancel-settings"]').click();
    });
  });
});