/**
 * GDPR Consent Compliance Tests
 * Ensures strict EU defaults and proper consent behavior
 */

import { DEFAULT_CONSENT, readConsent, saveConsent, isAllowed, clearConsent } from '@/lib/consent';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => store[key] = value,
    removeItem: (key: string) => delete store[key],
    clear: () => store = {},
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

// Mock window events
const mockEventListeners: Record<string, Function[]> = {};
Object.defineProperty(window, 'addEventListener', {
  value: (event: string, callback: Function) => {
    if (!mockEventListeners[event]) mockEventListeners[event] = [];
    mockEventListeners[event].push(callback);
  }
});

Object.defineProperty(window, 'dispatchEvent', {
  value: (event: Event) => {
    const eventType = event.type;
    if (mockEventListeners[eventType]) {
      mockEventListeners[eventType].forEach(callback => callback(event));
    }
  }
});

describe('GDPR Consent Compliance', () => {
  beforeEach(() => {
    localStorageMock.clear();
    Object.keys(mockEventListeners).forEach(key => {
      mockEventListeners[key] = [];
    });
  });

  describe('Default Consent (GDPR-Safe)', () => {
    test('defaults are strictly GDPR-compliant', () => {
      expect(DEFAULT_CONSENT).toEqual({
        necessary: true,
        analysis: false,
        personalization: false,
        marketing: false,
        policyVersion: '1.0',
        timestamp: expect.any(Number),
        version: '1.0'
      });
    });

    test('only necessary category allowed by default', () => {
      expect(isAllowed('necessary')).toBe(true);
      expect(isAllowed('analysis')).toBe(false);
      expect(isAllowed('personalization')).toBe(false);
      expect(isAllowed('marketing')).toBe(false);
    });

    test('readConsent returns null when no consent stored', () => {
      expect(readConsent()).toBeNull();
    });
  });

  describe('Consent Storage', () => {
    test('saveConsent stores consent with timestamp', () => {
      const consent = {
        necessary: true,
        analysis: true,
        personalization: false,
        marketing: false,
        policyVersion: '1.0'
      };

      saveConsent(consent);

      const stored = readConsent();
      expect(stored).toMatchObject({
        necessary: true,
        analysis: true,
        personalization: false,
        marketing: false,
        policyVersion: '1.0',
        timestamp: expect.any(Number),
        version: '1.0'
      });
    });

    test('necessary consent is always enforced', () => {
      // Try to save consent with necessary=false (should be overridden)
      const maliciousConsent = {
        necessary: false, // This should be forced to true
        analysis: true,
        personalization: true,
        marketing: true
      };

      saveConsent(maliciousConsent);

      const stored = readConsent();
      expect(stored?.necessary).toBe(true); // Should be forced to true
    });

    test('clearConsent resets to defaults', () => {
      // First save some consent
      saveConsent({
        necessary: true,
        analysis: true,
        personalization: true,
        marketing: true
      });

      // Then clear it
      clearConsent();

      // Should return to strict defaults
      expect(isAllowed('necessary')).toBe(true);
      expect(isAllowed('analysis')).toBe(false);
      expect(isAllowed('personalization')).toBe(false);
      expect(isAllowed('marketing')).toBe(false);
    });
  });

  describe('Consent Validation', () => {
    test('isAllowed handles invalid stored data gracefully', () => {
      // Corrupt the localStorage
      localStorageMock.setItem('mira_consent', 'invalid-json');

      expect(isAllowed('analysis')).toBe(false);
      expect(isAllowed('necessary')).toBe(true); // Falls back to default
    });

    test('readConsent validates and sanitizes stored data', () => {
      // Store consent with extra/malicious properties
      const maliciousData = {
        necessary: false, // Should be forced to true
        analysis: 'yes', // Should be converted to boolean
        personalization: true,
        marketing: undefined, // Should default to false
        maliciousScript: '<script>alert("xss")</script>',
        policyVersion: '1.0'
      };

      localStorageMock.setItem('mira_consent', JSON.stringify(maliciousData));

      const sanitized = readConsent();
      expect(sanitized).toEqual({
        necessary: true, // Forced to true
        analysis: false, // Non-boolean converted to false
        personalization: true,
        marketing: false, // Undefined converted to false
        policyVersion: '1.0',
        timestamp: expect.any(Number),
        version: '1.0'
      });
      // Malicious properties should not be present
      expect((sanitized as any).maliciousScript).toBeUndefined();
    });
  });

  describe('Event System', () => {
    test('saveConsent dispatches consent change event', () => {
      const mockCallback = jest.fn();
      window.addEventListener('mira-consent-changed', mockCallback);

      const consent = {
        necessary: true,
        analysis: true,
        personalization: false,
        marketing: false
      };

      saveConsent(consent);

      expect(mockCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'mira-consent-changed',
          detail: expect.objectContaining({
            necessary: true,
            analysis: true,
            personalization: false,
            marketing: false,
            timestamp: expect.any(Number)
          })
        })
      );
    });

    test('clearConsent dispatches event with defaults', () => {
      const mockCallback = jest.fn();
      window.addEventListener('mira-consent-changed', mockCallback);

      clearConsent();

      expect(mockCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'mira-consent-changed',
          detail: expect.objectContaining({
            necessary: true,
            analysis: false,
            personalization: false,
            marketing: false
          })
        })
      );
    });
  });

  describe('GDPR Compliance Edge Cases', () => {
    test('partial consent is preserved but sanitized', () => {
      const partialConsent = {
        necessary: true,
        analysis: true
        // Missing personalization and marketing - should default to false
      };

      saveConsent(partialConsent);
      const stored = readConsent();

      expect(stored).toMatchObject({
        necessary: true,
        analysis: true,
        personalization: false, // Should default to false
        marketing: false // Should default to false
      });
    });

    test('empty object defaults to strict GDPR compliance', () => {
      saveConsent({} as any);
      const stored = readConsent();

      expect(stored).toMatchObject({
        necessary: true,
        analysis: false,
        personalization: false,
        marketing: false
      });
    });

    test('null values are treated as false (except necessary)', () => {
      const nullConsent = {
        necessary: null as any,
        analysis: null as any,
        personalization: null as any,
        marketing: null as any
      };

      saveConsent(nullConsent);
      const stored = readConsent();

      expect(stored).toMatchObject({
        necessary: true, // Always true
        analysis: false,
        personalization: false,
        marketing: false
      });
    });
  });
});