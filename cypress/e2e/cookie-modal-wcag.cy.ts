/// <reference types="cypress" />

describe('Cookie Customize Modal - WCAG 2.1 AAA Compliance', () => {
  beforeEach(() => {
    cy.visit('/')
    // Wait for the page to load
    cy.wait(1000)
  })

  it('should display cookie banner and open customize modal', () => {
    // Check if cookie banner is visible
    cy.get('[data-testid="cookie-banner"]').should('be.visible')
    
    // Click customize button to open modal
    cy.get('[data-testid="button-customize"]').click()
    
    // Verify modal is open and visible
    cy.get('[role="dialog"]').should('be.visible')
  })

  it('should display all required elements in customize modal with proper visibility', () => {
    // Open customize modal
    cy.get('[data-testid="button-customize"]').click()
    
    // Verify modal title is visible
    cy.contains('Cookie-inställningar').should('be.visible')
    
    // Verify action buttons are visible and readable
    cy.get('[data-testid="button-accept-all-detailed"]')
      .should('be.visible')
      .should('contain', 'Acceptera alla')
      .should('have.css', 'min-height')
      .then(($el) => {
        const minHeight = $el.css('min-height');
        expect(parseFloat(minHeight)).to.be.at.least(44) // 44px minimum height
      })
    
    cy.get('[data-testid="button-reject-all-detailed"]')
      .should('be.visible')
      .should('contain', 'Avböj alla')
      .should('have.css', 'min-height')
      .then(($el) => {
        const minHeight = $el.css('min-height');
        expect(parseFloat(minHeight)).to.be.at.least(44)
      })
    
    // Verify required badge is visible
    cy.contains('Strikt nödvändiga (krävs)').should('be.visible')
    cy.contains('Krävs').should('be.visible')
    
    // Verify all category switches are present
    cy.get('[data-testid="switch-necessary"]').should('be.visible')
    cy.get('[data-testid="switch-analysis"]').should('be.visible')
    cy.get('[data-testid="switch-personalization"]').should('be.visible')
    cy.get('[data-testid="switch-marketing"]').should('be.visible')
    
    // Verify the new cookie policy link is visible
    cy.get('[data-testid="link-cookie-details"]')
      .should('be.visible')
      .should('contain', 'Visa detaljer i cookiepolicyn')
      .should('have.attr', 'href', '/cookie-policy')
  })

  it('should have proper button styling without opacity fade', () => {
    cy.get('[data-testid="button-customize"]').click()
    
    // Check that "Avböj alla" button doesn't use opacity for text visibility
    cy.get('[data-testid="button-reject-all-detailed"]')
      .should('be.visible')
      .should('have.css', 'opacity', '1') // Should not have reduced opacity on the element itself
      .find('*') // Check all child elements
      .should(($children) => {
        // None of the child elements should have reduced opacity that makes text faint
        $children.each((index, child) => {
          const opacity = window.getComputedStyle(child).opacity
          expect(parseFloat(opacity)).to.be.at.least(0.9) // Allow minimal opacity but not faint text
        })
      })
  })

  it('should verify cookie policy link functionality', () => {
    cy.get('[data-testid="button-customize"]').click()
    
    // Verify the cookie policy link is present in each category section
    cy.get('[data-testid="link-cookie-details"]').should('have.length.at.least', 1)
    
    // Test first link (they should all be identical)
    cy.get('[data-testid="link-cookie-details"]').first()
      .should('be.visible')
      .should('contain', 'Visa detaljer i cookiepolicyn')
      .should('have.attr', 'href', '/cookie-policy')
      
    // Verify it has proper styling for AAA compliance
    cy.get('[data-testid="link-cookie-details"]').first()
      .should('have.css', 'text-decoration-line', 'underline')
  })

  it('should not display technical cookie examples', () => {
    cy.get('[data-testid="button-customize"]').click()
    
    // Verify that the technical cookie examples are no longer displayed
    cy.contains('Exempel på cookies').should('not.exist')
    cy.get('li[class*="font-mono"]').should('not.exist')
    
    // But usage purposes should still be visible
    cy.contains('Användningsområden').should('be.visible')
  })

  it('should have equal prominence for Accept/Decline buttons', () => {
    cy.get('[data-testid="button-customize"]').click()
    
    // Get button dimensions and styles
    cy.get('[data-testid="button-accept-all-detailed"]').then($acceptBtn => {
      cy.get('[data-testid="button-reject-all-detailed"]').then($declineBtn => {
        // Compare button heights
        const acceptHeight = $acceptBtn.height()
        const declineHeight = $declineBtn.height()
        expect(Math.abs((acceptHeight || 0) - (declineHeight || 0))).to.be.lessThan(5) // Allow 5px difference
        
        // Both should have minimum 44px height
        expect(acceptHeight).to.be.at.least(44)
        expect(declineHeight).to.be.at.least(44)
        
        // Both should have font-weight semibold (600) or bold (700)
        const acceptWeight = $acceptBtn.css('font-weight')
        const declineWeight = $declineBtn.css('font-weight')
        expect(parseInt(acceptWeight)).to.be.at.least(600)
        expect(parseInt(declineWeight)).to.be.at.least(600)
      })
    })
  })

  it('should have visible focus indicators on all interactive elements', () => {
    cy.get('[data-testid="button-customize"]').click()
    
    // Test focus visibility on buttons
    const focusableElements = [
      '[data-testid="button-accept-all-detailed"]',
      '[data-testid="button-reject-all-detailed"]', 
      '[data-testid="button-cancel-settings"]',
      '[data-testid="button-save-settings"]',
      '[data-testid="switch-analysis"]',
      '[data-testid="switch-personalization"]',
      '[data-testid="switch-marketing"]'
    ]
    
    focusableElements.forEach(selector => {
      cy.get(selector)
        .focus()
        .should('have.css', 'outline-width', '2px') // outline-2
        .should('have.css', 'outline-offset', '2px') // outline-offset-2
        .should('have.css', 'outline-color') // Should have outline color set
    })
  })

  it('should allow keyboard navigation and interaction', () => {
    cy.get('[data-testid="button-customize"]').click()
    
    // Test Tab navigation through modal
    cy.get('[data-testid="button-accept-all-detailed"]').focus()
    cy.focused().should('contain', 'Acceptera alla')
    
    // Tab to next element
    cy.focused().trigger('keydown', { key: 'Tab' })
    cy.focused().should('contain', 'Avböj alla')
    
    // Test Escape key closes modal
    cy.get('body').type('{esc}')
    cy.get('[role="dialog"]').should('not.exist')
  })

  it('should toggle switches with Space key', () => {
    cy.get('[data-testid="button-customize"]').click()
    
    // Focus on analysis switch and toggle with Space
    cy.get('[data-testid="switch-analysis"]')
      .focus()
      .type(' ') // Space key
      .should('have.attr', 'data-state', 'checked')
      
    // Toggle back off
    cy.get('[data-testid="switch-analysis"]')
      .type(' ') // Space key  
      .should('have.attr', 'data-state', 'unchecked')
  })

  it('should save preferences and close modal', () => {
    cy.get('[data-testid="button-customize"]').click()
    
    // Toggle some preferences
    cy.get('[data-testid="switch-analysis"]').click()
    cy.get('[data-testid="switch-personalization"]').click()
    
    // Save and verify modal closes
    cy.get('[data-testid="button-save-settings"]').click()
    cy.get('[role="dialog"]').should('not.exist')
    
    // Verify banner is gone (preferences saved)
    cy.get('[data-testid="cookie-banner"]').should('not.exist')
  })

  it('should accept all and close modal', () => {
    cy.get('[data-testid="button-customize"]').click()
    
    // Click accept all
    cy.get('[data-testid="button-accept-all-detailed"]').click()
    
    // Modal should close
    cy.get('[role="dialog"]').should('not.exist')
    
    // Banner should be gone
    cy.get('[data-testid="cookie-banner"]').should('not.exist')
  })
})

// Export to make this an external module
export {}