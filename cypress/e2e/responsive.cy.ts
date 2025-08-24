/**
 * Responsive UI and Accessibility Tests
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

describe('Responsive UI', () => {
  beforeEach(() => {
    // Clear localStorage to ensure fresh state
    cy.clearLocalStorage();
  });

  viewports.forEach(([vp, label]) => {
    it(`renders correctly on ${label}`, () => {
      cy.viewport(vp as any);
      cy.visit('/');

      // Cookie modal should be visible
      cy.contains('Vi använder cookies').should('be.visible');

      // All buttons visible with minimum touch target size (44px)
      cy.get('[data-testid="button-accept-all"]')
        .should('be.visible')
        .and('have.css', 'min-height')
        .then((height) => {
          expect(parseInt(height.toString())).to.be.gte(44);
        });

      cy.get('[data-testid="button-reject-all"]')
        .should('be.visible')
        .and('have.css', 'min-height')
        .then((height) => {
          expect(parseInt(height.toString())).to.be.gte(44);
        });

      cy.get('[data-testid="button-customize"]')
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

      // Footer/banner actions should be visible
      cy.get('[data-testid="cookie-banner"]').should('be.visible');
    });

    it(`cookie settings modal adapts correctly on ${label}`, () => {
      cy.viewport(vp as any);
      cy.visit('/');

      // Open cookie settings
      cy.get('[data-testid="button-customize"]').click();

      // Modal should be visible and properly sized
      cy.get('[data-testid="cookie-settings-modal"]').should('be.visible');

      // Check all toggles have proper touch targets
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

  // Additional assertions for amber warning bars
  it('shows amber warning bar when a category is off', () => {
    cy.viewport('iphone-x');
    cy.visit('/');
    
    // Open cookie settings
    cy.get('[data-testid="button-customize"]').click();

    // Analysis should be OFF by default and show amber warning
    cy.get('[data-toggle="analysis"]').should('have.attr', 'aria-checked', 'false');
    
    // Check if amber warning elements are present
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

  it('adapts modal layout for small screens', () => {
    // Test smallest screen first
    cy.viewport('iphone-5');
    cy.visit('/');

    cy.get('[data-testid="button-customize"]').click();

    // Modal should take up appropriate space on small screens
    cy.get('[data-testid="cookie-settings-modal"]')
      .should('be.visible')
      .then(($modal) => {
        const modalWidth = $modal.outerWidth();
        const windowWidth = Cypress.config('viewportWidth') as number;
        
        // On small screens, modal should use most of the width
        expect(modalWidth! / windowWidth).to.be.gte(0.8);
      });

    // Test larger screen
    cy.viewport([1920, 1080]);
    cy.visit('/');

    cy.get('[data-testid="button-customize"]').click();

    // Modal should be centered and not take full width on large screens
    cy.get('[data-testid="cookie-settings-modal"]')
      .should('be.visible')
      .then(($modal) => {
        const modalWidth = $modal.outerWidth();
        const windowWidth = Cypress.config('viewportWidth') as number;
        
        // On large screens, modal should not use full width
        expect(modalWidth! / windowWidth).to.be.lt(0.8);
      });
  });

  it('maintains accessibility on all screen sizes', () => {
    viewports.forEach(([vp, label]) => {
      cy.viewport(vp as any);
      cy.visit('/');

      // Check color contrast (amber warnings should be visible)
      cy.get('[data-testid="button-customize"]').click();
      
      // Amber toggle indicators should be visible
      cy.get('[data-testid="switch-analysis"]')
        .should('have.css', 'background-color')
        .then((bgColor) => {
          // Should have amber background when OFF
          expect(bgColor).to.satisfy((color: string) => {
            // Check for amber-like colors
            return color.includes('rgb(217, 119, 6)') || color.includes('#D97706');
          });
        });

      // All interactive elements should be focusable
      cy.get('[data-testid^="switch-"]').each(($switch) => {
        cy.wrap($switch).should('have.attr', 'role', 'switch');
        cy.wrap($switch).should('have.attr', 'aria-checked');
      });

      // Close modal for next iteration
      cy.get('[data-testid="button-cancel-settings"]').click();
    });
  });

  it('handles touch interactions correctly on mobile viewports', () => {
    // Test on mobile viewport
    cy.viewport('iphone-x');
    cy.visit('/');

    // Cookie banner should be responsive to touch
    cy.get('[data-testid="button-accept-all"]')
      .should('be.visible')
      .click();

    // Banner should disappear after accepting
    cy.get('[data-testid="cookie-banner"]').should('not.exist');

    // Visit again to test customize flow
    cy.clearLocalStorage();
    cy.visit('/');

    cy.get('[data-testid="button-customize"]').click();

    // Toggle switches should work with touch
    cy.get('[data-testid="switch-analysis"]').click();
    cy.get('[data-toggle="analysis"]').should('have.attr', 'aria-checked', 'true');

    // Warning should disappear when enabled
    cy.contains('Mindre insikter').should('not.exist');

    // Save button should work
    cy.get('[data-testid="button-save-settings"]').click();
    cy.get('[data-testid="cookie-settings-modal"]').should('not.exist');
  });

  it('prevents layout shifts during modal transitions', () => {
    cy.viewport([1440, 900]);
    cy.visit('/');

    // Measure initial layout
    cy.document().then((doc) => {
      const initialHeight = doc.body.scrollHeight;

      // Open modal
      cy.get('[data-testid="button-customize"]').click();

      // Check that body hasn't significantly changed height
      cy.document().then((newDoc) => {
        const newHeight = newDoc.body.scrollHeight;
        const heightDiff = Math.abs(newHeight - initialHeight);
        
        // Allow small differences but prevent major layout shifts
        expect(heightDiff).to.be.lt(50, 'Modal caused significant layout shift');
      });

      // Close modal
      cy.get('[data-testid="button-cancel-settings"]').click();
    });
  });
});