/**
 * GDPR/ePrivacy Consent Manager
 * Provides script gating and consent checking functionality
 */

import { useState, useEffect } from 'react';
import type { ConsentPreferences } from '@/components/CookieBanner';

export type ConsentCategory = 'necessary' | 'analysis' | 'personalization' | 'marketing';

class ConsentManager {
  private listeners: Set<(consent: ConsentPreferences) => void> = new Set();
  private currentConsent: ConsentPreferences | null = null;
  private initialized = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initialize();
    }
  }

  private initialize() {
    if (this.initialized) return;
    
    // Load current consent from localStorage
    this.loadConsent();
    
    // Listen for storage changes (for multi-tab support)
    window.addEventListener('storage', (e) => {
      if (e.key === 'mira_cookie_consent') {
        this.loadConsent();
      }
    });
    
    this.initialized = true;
  }

  private loadConsent() {
    try {
      const stored = localStorage.getItem('mira_cookie_consent');
      if (stored) {
        const consent = JSON.parse(stored) as ConsentPreferences;
        this.updateConsent(consent);
      }
    } catch (error) {
      console.warn('Failed to load consent from localStorage:', error);
    }
  }

  private updateConsent(consent: ConsentPreferences) {
    const previousConsent = this.currentConsent;
    this.currentConsent = consent;
    
    // Notify all listeners of consent changes
    this.listeners.forEach(listener => listener(consent));
    
    // Handle script initialization/teardown if consent changed
    if (previousConsent) {
      this.handleConsentChanges(previousConsent, consent);
    }
  }

  private handleConsentChanges(oldConsent: ConsentPreferences, newConsent: ConsentPreferences) {
    // Analytics scripts
    if (!oldConsent.analysis && newConsent.analysis) {
      this.initializeAnalytics();
    } else if (oldConsent.analysis && !newConsent.analysis) {
      this.teardownAnalytics();
    }

    // Personalization scripts
    if (!oldConsent.personalization && newConsent.personalization) {
      this.initializePersonalization();
    } else if (oldConsent.personalization && !newConsent.personalization) {
      this.teardownPersonalization();
    }

    // Marketing scripts
    if (!oldConsent.marketing && newConsent.marketing) {
      this.initializeMarketing();
    } else if (oldConsent.marketing && !newConsent.marketing) {
      this.teardownMarketing();
    }
  }

  /**
   * Check if a specific consent category is allowed
   * @param category The consent category to check
   * @returns true if the category is consented to, false otherwise
   */
  public isAllowed(category: ConsentCategory): boolean {
    if (!this.currentConsent) return false;
    
    // Necessary cookies are always allowed
    if (category === 'necessary') return true;
    
    return this.currentConsent[category] === true;
  }

  /**
   * Get current consent preferences
   */
  public getConsent(): ConsentPreferences | null {
    return this.currentConsent;
  }

  /**
   * Update consent preferences
   * @param consent New consent preferences
   */
  public setConsent(consent: ConsentPreferences) {
    // Save to localStorage
    localStorage.setItem('mira_cookie_consent', JSON.stringify(consent));
    
    // Update internal state
    this.updateConsent(consent);
    
    // Send to backend for GDPR compliance
    this.saveConsentToBackend(consent);
  }

  /**
   * Listen for consent changes
   * @param callback Function to call when consent changes
   * @returns Function to remove the listener
   */
  public onConsentChange(callback: (consent: ConsentPreferences) => void): () => void {
    this.listeners.add(callback);
    
    // Call immediately with current consent if available
    if (this.currentConsent) {
      callback(this.currentConsent);
    }
    
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Check if user has given any consent (banner should be hidden)
   */
  public hasConsented(): boolean {
    return this.currentConsent !== null;
  }

  /**
   * Revoke all non-necessary consent
   */
  public revokeConsent() {
    const revokedConsent: ConsentPreferences = {
      necessary: true,
      analysis: false,
      personalization: false,
      marketing: false,
      timestamp: Date.now(),
      version: '1.0'
    };
    
    this.setConsent(revokedConsent);
  }

  // Script management methods
  private initializeAnalytics() {
    console.log('🟢 Initializing analytics scripts');
    // Initialize analytics tracking (e.g., Google Analytics, Mixpanel)
    // Example:
    // if (window.gtag) {
    //   window.gtag('consent', 'update', { analytics_storage: 'granted' });
    // }
  }

  private teardownAnalytics() {
    console.log('🔴 Tearing down analytics scripts');
    // Disable analytics tracking
    // Example:
    // if (window.gtag) {
    //   window.gtag('consent', 'update', { analytics_storage: 'denied' });
    // }
  }

  private initializePersonalization() {
    console.log('🟢 Initializing personalization scripts');
    // Initialize personalization features
    // Could involve loading user preferences, AI coaching data, etc.
  }

  private teardownPersonalization() {
    console.log('🔴 Tearing down personalization scripts');
    // Disable personalization features
    // Clear personalization data, stop adaptive features, etc.
  }

  private initializeMarketing() {
    console.log('🟢 Initializing marketing scripts');
    // Initialize marketing pixels, retargeting, etc.
    // Example:
    // if (window.fbq) {
    //   window.fbq('consent', 'grant');
    // }
  }

  private teardownMarketing() {
    console.log('🔴 Tearing down marketing scripts');
    // Disable marketing tracking
    // Example:
    // if (window.fbq) {
    //   window.fbq('consent', 'revoke');
    // }
  }

  private async saveConsentToBackend(consent: ConsentPreferences) {
    try {
      // Try to get current user ID from localStorage or use anonymous
      const userSession = localStorage.getItem('user_session');
      let userId = null;
      let anonId = this.getOrCreateAnonId();
      
      if (userSession) {
        try {
          const session = JSON.parse(userSession);
          userId = session.userId || null;
        } catch {
          // Invalid session, keep anonymous
        }
      }

      await fetch('/api/consent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          anonId,
          policyVersion: '1.0', // Should be from config/environment
          copyVersion: 'sv-SE@2025-08-24', // Should be from config/environment
          copyVariant: 'A_community', // Should be from A/B testing system
          locale: 'sv-SE',
          categories: {
            necessary: consent.necessary,
            analysis: consent.analysis,
            personalization: consent.personalization,
            marketing: consent.marketing
          }
        })
      });
    } catch (error) {
      console.warn('Failed to save consent to backend:', error);
    }
  }

  private getOrCreateAnonId(): string {
    let anonId = localStorage.getItem('mira_anon_id');
    if (!anonId) {
      anonId = 'anon_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('mira_anon_id', anonId);
    }
    return anonId;
  }
}

// Export singleton instance
export const consentManager = new ConsentManager();

// Convenience function for checking consent
export function isAllowed(category: ConsentCategory): boolean {
  return consentManager.isAllowed(category);
}

// React hook for using consent in components
export function useConsent() {
  const [consent, setConsent] = useState<ConsentPreferences | null>(null);

  useEffect(() => {
    // Get initial consent
    setConsent(consentManager.getConsent());

    // Listen for changes
    const unsubscribe = consentManager.onConsentChange((newConsent) => {
      setConsent(newConsent);
    });

    return unsubscribe;
  }, []);

  return {
    consent,
    isAllowed: (category: ConsentCategory) => consentManager.isAllowed(category),
    hasConsented: () => consentManager.hasConsented(),
    setConsent: (newConsent: ConsentPreferences) => consentManager.setConsent(newConsent),
    revokeConsent: () => consentManager.revokeConsent()
  };
}