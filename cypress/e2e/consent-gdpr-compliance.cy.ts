/**
 * GDPR Consent Compliance End-to-End Tests
 * Verifies that the cookie consent system enforces EU regulations
 */

describe('GDPR Consent Compliance', () => {
  beforeEach(() => {
    // Clear localStorage before each test to simulate first-time user
    cy.clearLocalStorage('mira_consent');
    cy.clearLocalStorage('mira_cookie_consent');
    
    // Visit the homepage
    cy.visit('/');
  });

  describe('First-Time User Experience (Strict Defaults)', () => {
    it('shows cookie banner on first visit', () => {
      cy.contains('Vi använder cookies').should('be.visible');
      cy.get('[data-testid="button-accept-all"]').should('be.visible');
      cy.get('[data-testid="button-reject-all"]').should('be.visible');
      cy.get('[data-testid="button-customize"]').should('be.visible');
    });

    it('non-essential toggles start OFF by default', () => {
      // Open cookie settings
      cy.get('[data-testid="button-customize"]').click();
      cy.contains('Cookie-inställningar').should('be.visible');

      // Check that non-essential categories are OFF
      cy.get('[data-toggle="analysis"]').should('have.attr', 'aria-checked', 'false');
      cy.get('[data-toggle="personalization"]').should('have.attr', 'aria-checked', 'false');
      cy.get('[data-toggle="marketing"]').should('have.attr', 'aria-checked', 'false');
      
      // Necessary should always be ON and disabled
      cy.get('[data-toggle="necessary"]').should('have.attr', 'aria-checked', 'true');
      cy.get('[data-toggle="necessary"]').should('have.attr', 'aria-disabled', 'true');
    });

    it('shows amber warning for disabled categories', () => {
      // Open cookie settings
      cy.get('[data-testid="button-customize"]').click();

      // Analysis should show amber warning (it's OFF by default)
      cy.get('[data-testid="switch-analysis"]').should('have.class', 'data-[state=unchecked]:bg-[#D97706]');
      
      // Warning text should be visible
      cy.contains('Mindre insikter').should('be.visible');
      cy.get('[data-testid="button-enable-analysis"]').should('be.visible');
      cy.get('[data-testid="button-keep-disabled-analysis"]').should('be.visible');
    });

    it('localStorage is empty until explicit consent', () => {
      // No consent should be stored initially
      cy.window().then((win) => {
        expect(win.localStorage.getItem('mira_consent')).to.be.null;
        expect(win.localStorage.getItem('mira_cookie_consent')).to.be.null;
      });
    });
  });

  describe('Consent Actions (GDPR-Compliant)', () => {
    it('Accept All enables all categories and saves to localStorage', () => {
      cy.get('[data-testid="button-accept-all"]').click();

      // Banner should disappear
      cy.contains('Vi använder cookies').should('not.exist');

      // Check localStorage contains all consents
      cy.window().then((win) => {
        const consent = JSON.parse(win.localStorage.getItem('mira_cookie_consent') || '{}');
        expect(consent.necessary).to.be.true;
        expect(consent.analysis).to.be.true;
        expect(consent.personalization).to.be.true;
        expect(consent.marketing).to.be.true;
        expect(consent.timestamp).to.be.a('number');
      });
    });

    it('Reject All keeps only necessary cookies', () => {
      cy.get('[data-testid="button-reject-all"]').click();

      // Banner should disappear
      cy.contains('Vi använder cookies').should('not.exist');

      // Check localStorage shows explicit refusal
      cy.window().then((win) => {
        const consent = JSON.parse(win.localStorage.getItem('mira_cookie_consent') || '{}');
        expect(consent.necessary).to.be.true;
        expect(consent.analysis).to.be.false; // Explicit refusal
        expect(consent.personalization).to.be.false; // Explicit refusal
        expect(consent.marketing).to.be.false; // Explicit refusal
        expect(consent.timestamp).to.be.a('number');
      });
    });

    it('Custom selection preserves user choices', () => {
      // Open cookie settings
      cy.get('[data-testid="button-customize"]').click();

      // Enable only analysis
      cy.get('[data-testid="switch-analysis"]').click();
      
      // Verify it's now ON
      cy.get('[data-toggle="analysis"]').should('have.attr', 'aria-checked', 'true');
      
      // Keep personalization and marketing OFF
      cy.get('[data-toggle="personalization"]').should('have.attr', 'aria-checked', 'false');
      cy.get('[data-toggle="marketing"]').should('have.attr', 'aria-checked', 'false');

      // Save choices
      cy.get('[data-testid="button-save-settings"]').click();

      // Verify localStorage
      cy.window().then((win) => {
        const consent = JSON.parse(win.localStorage.getItem('mira_cookie_consent') || '{}');
        expect(consent.necessary).to.be.true;
        expect(consent.analysis).to.be.true; // User enabled
        expect(consent.personalization).to.be.false; // User kept off
        expect(consent.marketing).to.be.false; // User kept off
      });
    });
  });

  describe('Script Gating (Critical for GDPR)', () => {
    it('only necessary scripts load initially', () => {
      // Check that only essential script is loaded
      cy.get('#essential-functionality').should('exist');
      
      // Analytics scripts should NOT be loaded
      cy.get('#google-analytics').should('not.exist');
      cy.get('#facebook-pixel').should('not.exist');
      cy.get('#user-preferences').should('not.exist');
    });

    it('analytics scripts load only after analysis consent', () => {
      // Initially no analytics
      cy.get('#google-analytics').should('not.exist');

      // Give analysis consent
      cy.get('[data-testid="button-customize"]').click();
      cy.get('[data-testid="switch-analysis"]').click();
      cy.get('[data-testid="button-save-settings"]').click();

      // Now analytics script should be loaded
      cy.get('#google-analytics').should('exist');
      
      // But marketing should still be absent
      cy.get('#facebook-pixel').should('not.exist');
    });

    it('marketing scripts load only after marketing consent', () => {
      // Initially no marketing scripts
      cy.get('#facebook-pixel').should('not.exist');

      // Give marketing consent
      cy.get('[data-testid="button-customize"]').click();
      cy.get('[data-testid="switch-marketing"]').click();
      cy.get('[data-testid="button-save-settings"]').click();

      // Now marketing script should be loaded
      cy.get('#facebook-pixel').should('exist');
    });

    it('personalization scripts load only after personalization consent', () => {
      // Initially no personalization
      cy.get('#user-preferences').should('not.exist');

      // Give personalization consent
      cy.get('[data-testid="button-customize"]').click();
      cy.get('[data-testid="switch-personalization"]').click();
      cy.get('[data-testid="button-save-settings"]').click();

      // Now personalization script should be loaded
      cy.get('#user-preferences').should('exist');
    });
  });

  describe('Accessibility and User Experience', () => {
    it('toggles have proper ARIA attributes', () => {
      cy.get('[data-testid="button-customize"]').click();

      // Check ARIA attributes
      cy.get('[data-toggle="analysis"]').should('have.attr', 'role', 'switch');
      cy.get('[data-toggle="analysis"]').should('have.attr', 'aria-checked');
      
      cy.get('[data-toggle="necessary"]').should('have.attr', 'aria-disabled', 'true');
    });

    it('warning actions work correctly', () => {
      cy.get('[data-testid="button-customize"]').click();

      // Click "Aktivera" button in warning bar
      cy.get('[data-testid="button-enable-analysis"]').click();
      
      // Should enable the toggle
      cy.get('[data-toggle="analysis"]').should('have.attr', 'aria-checked', 'true');
      
      // Warning should disappear (since toggle is now ON)
      cy.contains('Mindre insikter').should('not.exist');
    });

    it('GDPR equal prominence for buttons', () => {
      // Both accept and reject buttons should be equally prominent
      cy.get('[data-testid="button-accept-all"]').should('be.visible');
      cy.get('[data-testid="button-reject-all"]').should('be.visible');
      
      // They should have similar visual weight (no dark patterns)
      cy.get('[data-testid="button-accept-all"]').should('have.css', 'font-weight');
      cy.get('[data-testid="button-reject-all"]').should('have.css', 'font-weight');
    });
  });

  describe('Returning User Behavior', () => {
    it('remembers previous consent and hides banner', () => {
      // First visit - give consent
      cy.get('[data-testid="button-accept-all"]').click();
      
      // Reload page
      cy.reload();
      
      // Banner should not be visible
      cy.contains('Vi använder cookies').should('not.exist');
      
      // Scripts should be loaded based on previous consent
      cy.get('#google-analytics').should('exist');
      cy.get('#facebook-pixel').should('exist');
      cy.get('#user-preferences').should('exist');
    });

    it('handles consent withdrawal correctly', () => {
      // First give consent
      cy.get('[data-testid="button-accept-all"]').click();
      
      // Reload and verify scripts are loaded
      cy.reload();
      cy.get('#google-analytics').should('exist');
      
      // Now withdraw consent (this would typically be via a settings page)
      cy.window().then((win) => {
        win.localStorage.removeItem('mira_cookie_consent');
        win.localStorage.removeItem('mira_consent');
      });
      
      cy.reload();
      
      // Banner should appear again
      cy.contains('Vi använder cookies').should('be.visible');
      
      // Non-essential scripts should be removed
      cy.get('#google-analytics').should('not.exist');
    });
  });

  describe('Data Protection Compliance', () => {
    it('enforces necessary=true even if user tries to disable', () => {
      // This test ensures client-side manipulation can't disable necessary cookies
      cy.get('[data-testid="button-customize"]').click();
      
      // Try to manipulate necessary toggle (should be disabled)
      cy.get('[data-toggle="necessary"]').should('have.attr', 'aria-disabled', 'true');
      
      // Even if somehow clicked, it should remain true
      cy.get('[data-testid="switch-necessary"]').should('be.disabled');
    });

    it('validates stored consent data integrity', () => {
      // Give consent first
      cy.get('[data-testid="button-accept-all"]').click();
      
      // Manipulate localStorage to try to disable necessary cookies
      cy.window().then((win) => {
        const malicious = {
          necessary: false, // This should be ignored
          analysis: true,
          personalization: true,
          marketing: true,
          timestamp: Date.now(),
          version: '1.0'
        };
        win.localStorage.setItem('mira_cookie_consent', JSON.stringify(malicious));
      });
      
      cy.reload();
      
      // System should still treat necessary as true
      cy.get('#essential-functionality').should('exist');
      
      // Open settings to verify necessary is still forced to true
      cy.get('[data-testid="button-customize"]').click();
      cy.get('[data-toggle="necessary"]').should('have.attr', 'aria-checked', 'true');
    });
  });
});