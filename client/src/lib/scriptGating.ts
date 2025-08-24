/**
 * Script Gating for GDPR Compliance
 * Prevents loading analytics, marketing, and personalization scripts until explicit consent
 */

import { isAllowed, onConsentChange, type Consent } from './consent';

interface ScriptConfig {
  id: string;
  src?: string;
  innerHTML?: string;
  async?: boolean;
  defer?: boolean;
  [key: string]: any;
}

class ScriptGatingManager {
  private initializedScripts = new Set<string>();
  private pendingScripts = new Map<string, ScriptConfig[]>();

  constructor() {
    // Set up consent change listener
    onConsentChange((consent) => {
      this.handleConsentChange(consent);
    });
  }

  /**
   * Register scripts to load when specific consent is given
   */
  registerScript(category: keyof Consent, config: ScriptConfig): void {
    if (category === 'necessary') {
      // Load necessary scripts immediately
      this.loadScript(config);
      return;
    }

    // Store for later loading when consent is given
    if (!this.pendingScripts.has(category)) {
      this.pendingScripts.set(category, []);
    }
    this.pendingScripts.get(category)!.push(config);

    // Load immediately if consent already granted
    if (isAllowed(category)) {
      this.loadScript(config);
    }
  }

  /**
   * Load a script safely
   */
  private loadScript(config: ScriptConfig): void {
    if (this.initializedScripts.has(config.id)) {
      return; // Already loaded
    }

    const script = document.createElement('script');
    script.id = config.id;

    if (config.src) {
      script.src = config.src;
    }

    if (config.innerHTML) {
      script.textContent = config.innerHTML;
    }

    if (config.async) script.async = true;
    if (config.defer) script.defer = true;

    // Add any additional attributes
    Object.entries(config).forEach(([key, value]) => {
      if (!['id', 'src', 'innerHTML', 'async', 'defer'].includes(key) && value !== undefined) {
        script.setAttribute(key, value);
      }
    });

    document.head.appendChild(script);
    this.initializedScripts.add(config.id);

    console.log(`✅ Loaded script: ${config.id}`);
  }

  /**
   * Remove/disable a script category
   */
  private disableScriptCategory(category: keyof Consent): void {
    const scripts = this.pendingScripts.get(category) || [];
    
    scripts.forEach((config) => {
      if (this.initializedScripts.has(config.id)) {
        // Remove script element
        const existingScript = document.getElementById(config.id);
        if (existingScript) {
          existingScript.remove();
        }
        this.initializedScripts.delete(config.id);
        console.log(`🔴 Removed script: ${config.id}`);
      }
    });

    // Handle specific teardown logic
    this.handleScriptTeardown(category);
  }

  /**
   * Handle consent changes
   */
  private handleConsentChange(consent: Consent): void {
    // Check each category and load/remove scripts accordingly
    const categories: (keyof Consent)[] = ['analysis', 'personalization', 'marketing'];
    
    categories.forEach((category) => {
      const scripts = this.pendingScripts.get(category) || [];
      
      if (consent[category]) {
        // Load scripts for this category
        scripts.forEach((config) => {
          if (!this.initializedScripts.has(config.id)) {
            this.loadScript(config);
          }
        });
        this.initializeScriptCategory(category);
      } else {
        // Disable/remove scripts for this category
        this.disableScriptCategory(category);
      }
    });
  }

  /**
   * Initialize script-specific logic when consent is granted
   */
  private initializeScriptCategory(category: keyof Consent): void {
    switch (category) {
      case 'analysis':
        this.initializeAnalytics();
        break;
      case 'personalization':
        this.initializePersonalization();
        break;
      case 'marketing':
        this.initializeMarketing();
        break;
    }
  }

  /**
   * Handle script teardown when consent is revoked
   */
  private handleScriptTeardown(category: keyof Consent): void {
    switch (category) {
      case 'analysis':
        this.teardownAnalytics();
        break;
      case 'personalization':
        this.teardownPersonalization();
        break;
      case 'marketing':
        this.teardownMarketing();
        break;
    }
  }

  // Analytics initialization/teardown
  private initializeAnalytics(): void {
    console.log('🔬 Initializing analytics tracking');
    
    // Example: Google Analytics
    if (window.gtag) {
      window.gtag('consent', 'update', {
        analytics_storage: 'granted'
      });
    }

    // Example: Custom analytics
    // this.trackEvent('consent_granted', { category: 'analysis' });
  }

  private teardownAnalytics(): void {
    console.log('🚫 Disabling analytics tracking');
    
    // Example: Google Analytics
    if (window.gtag) {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied'
      });
    }

    // Clear analytics cookies/localStorage
    this.clearAnalyticsCookies();
  }

  // Personalization initialization/teardown
  private initializePersonalization(): void {
    console.log('👤 Initializing personalization features');
    
    // Example: Load user preferences, AI coaching data
    // this.loadUserPreferences();
    // this.enableAdaptiveFeatures();
  }

  private teardownPersonalization(): void {
    console.log('🚫 Disabling personalization features');
    
    // Clear personalization data
    // this.clearUserPreferences();
    // this.disableAdaptiveFeatures();
  }

  // Marketing initialization/teardown
  private initializeMarketing(): void {
    console.log('📢 Initializing marketing tracking');
    
    // Example: Facebook Pixel
    if (window.fbq) {
      window.fbq('consent', 'grant');
    }

    // Example: Other marketing pixels
    // this.loadMarketingPixels();
  }

  private teardownMarketing(): void {
    console.log('🚫 Disabling marketing tracking');
    
    // Example: Facebook Pixel
    if (window.fbq) {
      window.fbq('consent', 'revoke');
    }

    // Clear marketing cookies
    this.clearMarketingCookies();
  }

  // Utility methods for cookie cleanup
  private clearAnalyticsCookies(): void {
    // Clear Google Analytics cookies
    this.deleteCookie('_ga');
    this.deleteCookie('_ga_*');
    this.deleteCookie('_gid');
    this.deleteCookie('_gat');
  }

  private clearMarketingCookies(): void {
    // Clear Facebook cookies
    this.deleteCookie('_fbp');
    this.deleteCookie('_fbc');
    // Clear other marketing cookies as needed
  }

  private deleteCookie(name: string): void {
    // Delete cookie with different path/domain combinations
    const domains = [location.hostname, `.${location.hostname}`];
    const paths = ['/', ''];

    domains.forEach(domain => {
      paths.forEach(path => {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; domain=${domain}; path=${path}`;
      });
    });
  }
}

// Global script gating manager
export const scriptGating = new ScriptGatingManager();

// Convenience functions
export const registerAnalyticsScript = (config: ScriptConfig) => {
  scriptGating.registerScript('analysis', config);
};

export const registerPersonalizationScript = (config: ScriptConfig) => {
  scriptGating.registerScript('personalization', config);
};

export const registerMarketingScript = (config: ScriptConfig) => {
  scriptGating.registerScript('marketing', config);
};

export const registerNecessaryScript = (config: ScriptConfig) => {
  scriptGating.registerScript('necessary', config);
};

// Type declarations for window objects
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    fbq?: (...args: any[]) => void;
  }
}