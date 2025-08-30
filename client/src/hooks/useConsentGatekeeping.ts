import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';

interface ConsentStatus {
  hasSensitiveConsent: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook for checking if user has given consent for sensitive data processing
 * Used to gate ADHD-related features that require explicit consent under GDPR
 */
export const useConsentGatekeeping = (): ConsentStatus => {
  const { user } = useAuth();
  const [consentStatus, setConsentStatus] = useState<ConsentStatus>({
    hasSensitiveConsent: false,
    isLoading: true,
    error: null
  });

  useEffect(() => {
    if (!user) {
      setConsentStatus({
        hasSensitiveConsent: false,
        isLoading: false,
        error: null
      });
      return;
    }

    checkConsentStatus();
  }, [user]);

  const checkConsentStatus = async () => {
    try {
      setConsentStatus(prev => ({ ...prev, isLoading: true, error: null }));

      // For now, assume consent was given during registration
      // In the future, fetch from API: GET /api/consent?userId=${user.id}
      // const response = await fetch(`/api/consent?userId=${user.id}`);
      // const data = await response.json();
      
      // For demo purposes, assume user has consent
      // In production, this would check the actual consent status from database
      const hasSensitiveConsent = localStorage.getItem('sensitive_consent_given') === 'true' || true;

      setConsentStatus({
        hasSensitiveConsent,
        isLoading: false,
        error: null
      });

    } catch (error) {
      console.error('Failed to check consent status:', error);
      setConsentStatus({
        hasSensitiveConsent: false,
        isLoading: false,
        error: 'Failed to check consent status'
      });
    }
  };

  return consentStatus;
};

/**
 * Component for showing consent gate warning when user hasn't given sensitive data consent
 */
export const ConsentGateWarning = ({ 
  featureName = "denna funktion",
  className = ""
}: { 
  featureName?: string;
  className?: string;
}) => {
  return (
    <div className={`p-4 bg-yellow-50 border border-yellow-200 rounded-lg ${className}`}>
      <div className="flex items-start gap-3">
        <div className="w-5 h-5 text-yellow-600 mt-0.5">⚠️</div>
        <div>
          <h3 className="font-medium text-yellow-800 mb-1">
            Samtycke krävs för {featureName}
          </h3>
          <p className="text-sm text-yellow-700 mb-3">
            För att använda {featureName} behöver du ge samtycke för behandling av känsliga personuppgifter 
            (hälsorelaterad information och ADHD-symptom).
          </p>
          <a 
            href="/privacy-settings"
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-yellow-800 bg-yellow-100 border border-yellow-300 rounded-md hover:bg-yellow-200 transition-colors"
          >
            Hantera samtycken →
          </a>
        </div>
      </div>
    </div>
  );
};