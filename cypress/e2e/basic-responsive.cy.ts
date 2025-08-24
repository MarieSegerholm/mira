/**
 * Basic responsive and accessibility tests
 * Tests the core cookie consent functionality across screen sizes
 */

const viewports: [Cypress.ViewportPreset | [number, number], string][] = [
  ['iphone-5', 'iPhone SE'],
  ['iphone-x', 'iPhone X'], 
  [[1440, 900], 'Desktop'],
];

describe('Basic Responsive Tests', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  viewports.forEach(([vp, label]) => {
    it(`cookie banner works on ${label}`, () => {
      if (Array.isArray(vp)) {
        cy.viewport(vp[0], vp[1]);
      } else {
        cy.viewport(vp);
      }
      cy.visit('/');

      // Cookie banner should be visible with proper content
      cy.contains('Hjälp oss göra Mira bättre').should('be.visible');
      
      // Main buttons should be present and clickable
      cy.get('[data-testid="button-accept-all-cookies"]').should('be.visible');
      cy.get('[data-testid="button-accept-necessary-cookies"]').should('be.visible');
      cy.get('[data-testid="button-cookie-settings"]').should('be.visible');

      // Check no horizontal scrollbar
      cy.window().then((win) => {
        const hasScroll = win.document.body.scrollWidth > win.innerWidth + 1;
        expect(hasScroll).to.eq(false, `No horizontal scrollbar on ${label}`);
      });

      // Accept all should hide banner
      cy.get('[data-testid="button-accept-all-cookies"]').click();
      cy.contains('Hjälp oss göra Mira bättre').should('not.exist');
    });

    it(`cookie settings modal works on ${label}`, () => {
      if (Array.isArray(vp)) {
        cy.viewport(vp[0], vp[1]);
      } else {
        cy.viewport(vp);
      }
      cy.visit('/');

      // Open cookie settings
      cy.get('[data-testid="button-cookie-settings"]').click();

      // Modal should open
      cy.get('[role="dialog"]').should('be.visible');
      cy.contains('Cookie-inställningar').should('be.visible');

      // Should have action buttons
      cy.get('[data-testid="button-save-settings"]').should('be.visible');
      cy.get('[data-testid="button-cancel-settings"]').should('be.visible');

      // Cancel should close modal
      cy.get('[data-testid="button-cancel-settings"]').click();
      cy.get('[role="dialog"]').should('not.exist');
    });
  });

  it('passes basic WCAG accessibility checks', () => {
    cy.visit('/');
    
    // Cookie settings modal accessibility
    cy.get('[data-testid="button-cookie-settings"]').click();
    
    // Dialog should have proper role
    cy.get('[role="dialog"]').should('exist');
    
    // All switches should have proper roles
    cy.get('[data-testid^="switch-"]').should('have.attr', 'role', 'switch');
    
    // Close modal
    cy.get('[data-testid="button-cancel-settings"]').click();
  });
});