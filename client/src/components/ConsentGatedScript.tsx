/**
 * ConsentGatedScript - Only loads scripts when proper consent is given
 * 
 * This component provides script gating functionality to ensure GDPR/ePrivacy compliance.
 * Scripts are only loaded and executed when the user has consented to the relevant category.
 */

import { useEffect, useState } from 'react';
import { useConsent, type ConsentCategory } from '@/lib/consentManager';

interface ConsentGatedScriptProps {
  category: ConsentCategory;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onLoad?: () => void;
  onBlock?: () => void;
}

/**
 * Renders children only when consent for the specified category is granted
 * 
 * @param category - The consent category required ('analysis', 'personalization', 'marketing')
 * @param children - Scripts/components to render when consent is granted
 * @param fallback - Optional fallback content when consent is not granted
 * @param onLoad - Callback when script is loaded due to consent
 * @param onBlock - Callback when script is blocked due to no consent
 */
export function ConsentGatedScript({
  category,
  children,
  fallback = null,
  onLoad,
  onBlock
}: ConsentGatedScriptProps) {
  const { isAllowed, hasConsented } = useConsent();
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    if (hasConsented()) {
      if (isAllowed(category)) {
        if (!hasLoaded) {
          console.log(`🟢 Loading script for category: ${category}`);
          setHasLoaded(true);
          onLoad?.();
        }
      } else {
        if (hasLoaded) {
          console.log(`🔴 Blocking script for category: ${category}`);
          setHasLoaded(false);
          onBlock?.();
        }
      }
    }
  }, [category, isAllowed(category), hasConsented(), hasLoaded, onLoad, onBlock]);

  // Don't render anything until user has made a consent choice
  if (!hasConsented()) {
    return null;
  }

  // Render children only if consent is granted for this category
  if (isAllowed(category)) {
    return <>{children}</>;
  }

  // Render fallback if consent is explicitly denied
  return <>{fallback}</>;
}

/**
 * Consent-gated Google Analytics component
 * Only loads GA when 'analysis' consent is granted
 */
export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  return (
    <ConsentGatedScript
      category="analysis"
      onLoad={() => {
        // Initialize Google Analytics
        if (typeof window !== 'undefined') {
          // Load gtag script
          const script = document.createElement('script');
          script.async = true;
          script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
          document.head.appendChild(script);

          // Initialize gtag
          script.onload = () => {
            (window as any).dataLayer = (window as any).dataLayer || [];
            function gtag(...args: any[]) {
              (window as any).dataLayer.push(args);
            }
            (window as any).gtag = gtag;
            
            gtag('js', new Date());
            gtag('config', measurementId, {
              anonymize_ip: true, // GDPR compliance
              cookie_flags: 'secure;samesite=none' // Secure cookies
            });
          };
        }
      }}
      onBlock={() => {
        // Disable GA tracking
        if (typeof window !== 'undefined' && (window as any).gtag) {
          (window as any).gtag('consent', 'update', {
            analytics_storage: 'denied'
          });
        }
      }}
    >
      <></>
    </ConsentGatedScript>
  );
}

/**
 * Consent-gated marketing pixels component
 * Only loads marketing scripts when 'marketing' consent is granted
 */
export function MarketingPixels() {
  return (
    <ConsentGatedScript
      category="marketing"
      onLoad={() => {
        console.log('🎯 Loading marketing pixels');
        // Example: Facebook Pixel, LinkedIn Insight Tag, etc.
        // if (window.fbq) {
        //   window.fbq('consent', 'grant');
        // }
      }}
      onBlock={() => {
        console.log('🚫 Blocking marketing pixels');
        // Disable marketing tracking
        // if (window.fbq) {
        //   window.fbq('consent', 'revoke');
        // }
      }}
    >
      <></>
    </ConsentGatedScript>
  );
}

/**
 * Just-in-time consent prompt for features that benefit from disabled categories
 * Shows explanatory message with option to re-enable consent
 */
interface JustInTimePromptProps {
  category: ConsentCategory;
  title: string;
  description: string;
  benefit: string;
  frequency?: 'once' | 'daily' | 'weekly';
}

export function JustInTimePrompt({ 
  category, 
  title, 
  description, 
  benefit,
  frequency = 'weekly'
}: JustInTimePromptProps) {
  const { isAllowed, setConsent, consent } = useConsent();
  const [isDismissed, setIsDismissed] = useState(false);
  const [lastShown, setLastShown] = useState<number | null>(null);

  useEffect(() => {
    // Load last shown timestamp from localStorage
    const key = `jit_prompt_${category}_last_shown`;
    const stored = localStorage.getItem(key);
    if (stored) {
      setLastShown(parseInt(stored));
    }
  }, [category]);

  const shouldShow = () => {
    if (!consent || isAllowed(category) || isDismissed) {
      return false;
    }

    if (!lastShown) {
      return true; // First time
    }

    const now = Date.now();
    const timeSinceLastShown = now - lastShown;
    
    switch (frequency) {
      case 'once':
        return false; // Never show again
      case 'daily':
        return timeSinceLastShown > 24 * 60 * 60 * 1000; // 24 hours
      case 'weekly':
        return timeSinceLastShown > 7 * 24 * 60 * 60 * 1000; // 7 days
      default:
        return false;
    }
  };

  const handleEnable = () => {
    if (consent) {
      const updatedConsent = {
        ...consent,
        [category]: true,
        timestamp: Date.now()
      };
      setConsent(updatedConsent);
    }
    setIsDismissed(true);
  };

  const handleDismiss = () => {
    const now = Date.now();
    const key = `jit_prompt_${category}_last_shown`;
    localStorage.setItem(key, now.toString());
    setLastShown(now);
    setIsDismissed(true);
  };

  if (!shouldShow()) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 max-w-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 z-50 calm:bg-[#FDFBFE] calm:border-gray-300">
      <div className="flex items-start gap-3">
        <div className="mt-1">
          💡
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900 dark:text-gray-100 calm:text-[#1E1B4B] mb-1">
            {title}
          </h4>
          <p className="text-sm text-gray-600 dark:text-gray-300 calm:text-gray-700 mb-2">
            {description}
          </p>
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400 calm:text-blue-800 mb-3">
            ✨ {benefit}
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleEnable}
              className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 calm:bg-[#86EFAC] calm:text-gray-900 calm:hover:bg-[#6EE7B7]"
            >
              Aktivera
            </button>
            <button
              onClick={handleDismiss}
              className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 calm:bg-gray-200 calm:hover:bg-gray-300"
            >
              Inte nu
            </button>
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 ml-2"
        >
          ✕
        </button>
      </div>
    </div>
  );
}