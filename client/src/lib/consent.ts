/**
 * EU GDPR-compliant consent management with strict defaults
 * Only necessary cookies enabled by default, all others require explicit consent
 */

export type ConsentCategory = 'necessary' | 'analysis' | 'personalization' | 'marketing';

export interface Consent {
  necessary: boolean;
  analysis: boolean;
  personalization: boolean;
  marketing: boolean;
  policyVersion?: string;
  timestamp?: number;
  version?: string;
}

/**
 * GDPR-compliant defaults: only necessary=true, all others false
 * This ensures compliance with EU regulations requiring explicit consent
 */
export const DEFAULT_CONSENT: Consent = {
  necessary: true,
  analysis: false,
  personalization: false,
  marketing: false,
  policyVersion: '1.0',
  timestamp: Date.now(),
  version: '1.0'
};

/**
 * Read consent from localStorage with fallback to strict defaults
 */
export const readConsent = (): Consent | null => {
  try {
    const stored = localStorage.getItem('mira_consent');
    if (!stored) return null;
    
    const parsed = JSON.parse(stored);
    
    // Validate the structure and ensure GDPR-safe defaults
    return {
      necessary: true, // Always enforce necessary cookies
      analysis: parsed.analysis === true,
      personalization: parsed.personalization === true,
      marketing: parsed.marketing === true,
      policyVersion: parsed.policyVersion || '1.0',
      timestamp: parsed.timestamp || Date.now(),
      version: parsed.version || '1.0'
    };
  } catch {
    return null;
  }
};

/**
 * Save consent to localStorage
 */
export const saveConsent = (consent: Consent): void => {
  const consentWithTimestamp = {
    ...consent,
    timestamp: Date.now(),
    necessary: true // Always enforce necessary cookies
  };
  
  localStorage.setItem('mira_consent', JSON.stringify(consentWithTimestamp));
  
  // Dispatch custom event for script gating
  window.dispatchEvent(new CustomEvent('mira-consent-changed', { 
    detail: consentWithTimestamp 
  }));
};

/**
 * Check if a specific consent category is allowed
 * Returns false by default for non-necessary categories
 */
export const isAllowed = (category: keyof Consent): boolean => {
  const consent = readConsent() ?? DEFAULT_CONSENT;
  return consent[category] === true;
};

/**
 * Listen for consent changes (for script gating)
 */
export const onConsentChange = (callback: (consent: Consent) => void): (() => void) => {
  const handler = (event: Event) => {
    const customEvent = event as CustomEvent<Consent>;
    callback(customEvent.detail);
  };
  
  window.addEventListener('mira-consent-changed', handler);
  
  // Return cleanup function
  return () => {
    window.removeEventListener('mira-consent-changed', handler);
  };
};

/**
 * Get current consent state with strict defaults
 */
export const getCurrentConsent = (): Consent => {
  return readConsent() ?? DEFAULT_CONSENT;
};

/**
 * Clear all consent (resets to defaults)
 */
export const clearConsent = (): void => {
  localStorage.removeItem('mira_consent');
  window.dispatchEvent(new CustomEvent('mira-consent-changed', { 
    detail: DEFAULT_CONSENT 
  }));
};