import { useState, useEffect } from 'react';
import type { ConsentPreferences } from '@/components/CookieBanner';

const DEFAULT_CONSENT: ConsentPreferences = {
  necessary: true,
  analysis: false,
  personalization: false,
  marketing: false,
  timestamp: Date.now(),
  version: '1.0'
};

export function useConsent() {
  const [consent, setConsent] = useState<ConsentPreferences>(DEFAULT_CONSENT);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    const storedConsent = localStorage.getItem('mira_cookie_consent');
    if (storedConsent) {
      try {
        const parsed = JSON.parse(storedConsent);
        setConsent(parsed);
        setHasInteracted(true);
      } catch {
        // Invalid stored consent, will show banner
      }
    }
  }, []);

  const updateConsent = (newConsent: Partial<ConsentPreferences>) => {
    const updated = {
      ...consent,
      ...newConsent,
      timestamp: Date.now()
    };
    
    setConsent(updated);
    setHasInteracted(true);
    localStorage.setItem('mira_cookie_consent', JSON.stringify(updated));
    
    // Send to backend for GDPR compliance
    saveConsentToBackend(updated);
  };

  const saveConsentToBackend = async (preferences: ConsentPreferences) => {
    try {
      // Try to get current user ID from localStorage or use anonymous
      const userSession = localStorage.getItem('user_session');
      let userId = 'anonymous-user';
      
      if (userSession) {
        try {
          const session = JSON.parse(userSession);
          userId = session.userId || 'anonymous-user';
        } catch {
          // Invalid session, keep anonymous
        }
      }

      await fetch('/api/user/consents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId
        },
        body: JSON.stringify({
          consentType: 'cookies',
          consentVersion: preferences.version,
          isGranted: true,
          metadata: JSON.stringify(preferences)
        })
      });
    } catch (error) {
      console.warn('Failed to save consent to backend:', error);
    }
  };

  const openCookieSettings = () => {
    // This would be handled by the parent component
    const event = new CustomEvent('openCookieSettings');
    window.dispatchEvent(event);
  };

  return {
    consent,
    hasInteracted,
    updateConsent,
    openCookieSettings,
    // Helper methods for checking specific consents
    canUseAnalytics: consent.analysis,
    canUseMarketing: consent.marketing,
    canUseFunctional: consent.personalization
  };
}