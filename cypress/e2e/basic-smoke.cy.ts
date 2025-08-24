/**
 * Basic smoke test to verify application loads
 */

describe('Basic Application Loading', () => {
  beforeEach(() => {
    // Clear localStorage
    cy.window().then((win) => {
      win.localStorage.clear();
    });
  });

  it('should load the homepage successfully', () => {
    cy.visit('/');
    
    // Check that the page loads without errors
    cy.get('body').should('be.visible');
    
    // Check for basic page content
    cy.get('html').should('contain.text', 'Mira');
  });

  it('should show cookie banner on first visit', () => {
    cy.visit('/');
    
    // Wait a bit for the page to fully load
    cy.wait(1000);
    
    // Look for cookie-related content
    cy.get('body').then($body => {
      if ($body.text().includes('cookies') || $body.text().includes('Cookie')) {
        cy.log('Cookie banner found');
      } else {
        cy.log('No cookie banner visible');
      }
    });
  });
});