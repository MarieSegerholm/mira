import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Shield, AlertTriangle, CheckCircle, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface ConsentSettings {
  terms: boolean;
  privacy: boolean;
  sensitive: boolean;
}

export default function PrivacySettingsPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [consents, setConsents] = useState<ConsentSettings>({
    terms: false,
    privacy: false,
    sensitive: false
  });
  const [isLoading, setIsLoading] = useState(false);

  // Load current consent status
  useEffect(() => {
    if (user) {
      loadConsentStatus();
    }
  }, [user]);

  const loadConsentStatus = async () => {
    try {
      setIsLoading(true);
      // For now, assume user has given consent during registration
      // In the future, fetch from API: GET /api/consent?userId=${user.id}
      setConsents({
        terms: true,
        privacy: true,
        sensitive: true
      });
    } catch (error) {
      console.error('Failed to load consent status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateConsent = async (consentType: string, value: boolean) => {
    if (!user) return;

    try {
      setIsLoading(true);
      
      const consentData = {
        entries: [
          { 
            consent_type: consentType, 
            value, 
            policy_version: import.meta.env.CONSENTS_POLICY_VERSION || 'v1.0' 
          }
        ],
        ip: null,
        ua: navigator.userAgent
      };

      const response = await fetch('/api/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(consentData)
      });

      if (!response.ok) {
        throw new Error('Failed to update consent');
      }

      // Update local state
      setConsents(prev => ({ ...prev, [consentType]: value }));

      toast({
        title: value ? "Samtycke beviljat" : "Samtycke återkallat",
        description: value 
          ? "Dina inställningar har uppdaterats."
          : "Du kan när som helst bevilja samtycke igen.",
        variant: "default"
      });

    } catch (error) {
      console.error('Failed to update consent:', error);
      toast({
        title: "Fel uppstod",
        description: "Kunde inte uppdatera dina integritetsinställningar. Försök igen.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 to-lila-50 dark:from-gray-900 dark:to-gray-800 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Logga in för att hantera integritetsinställningar
            </h1>
            <Button
              onClick={() => window.location.href = '/login'}
              className="bg-rosa-500 hover:bg-rosa-600 text-white"
            >
              Logga in
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 to-lila-50 dark:from-gray-900 dark:to-gray-800 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Integritetsinställningar
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Hantera dina samtycken för databehandling enligt GDPR.
          </p>
        </div>

        <div className="space-y-6">
          {/* Necessary Consent (Cannot be disabled) */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-green-600" />
                <CardTitle className="text-lg">Nödvändiga samtycken</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex-1">
                  <Label className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    Användarvillkor
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Krävs för att använda tjänsten. Kan inte återkallas.
                  </p>
                </div>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>

              <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex-1">
                  <Label className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    Grundläggande integritetspolicy
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Krävs för att hantera ditt konto säkert. Kan inte återkallas.
                  </p>
                </div>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </CardContent>
          </Card>

          {/* Optional Sensitive Data Consent */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <CardTitle className="text-lg">Valfria samtycken</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="flex-1">
                  <Label htmlFor="sensitive-consent" className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    Känsliga personuppgifter
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Tillåter Mira att behandla hälsorelaterad information, menstruationscykel, 
                    ADHD-symptom och välbefinnande för personaliserade råd.
                  </p>
                  <div className="mt-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Utan detta samtycke kommer vissa AI-funktioner att vara begränsade.
                    </span>
                  </div>
                </div>
                <Switch
                  id="sensitive-consent"
                  checked={consents.sensitive}
                  onCheckedChange={(checked) => updateConsent('sensitive', checked)}
                  disabled={isLoading}
                  data-testid="switch-sensitive-consent"
                />
              </div>
            </CardContent>
          </Card>

          {/* Links to Policies */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Policydokument</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-gray-300">Användarvillkor</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(import.meta.env.VITE_TOS_URL, '_blank')}
                  className="text-xs"
                  data-testid="button-view-terms"
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Läs
                </Button>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-gray-300">Integritetspolicy</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(import.meta.env.VITE_PRIVACY_URL, '_blank')}
                  className="text-xs"
                  data-testid="button-view-privacy"
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Läs
                </Button>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-gray-300">Cookie-policy</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(import.meta.env.VITE_COOKIES_URL, '_blank')}
                  className="text-xs"
                  data-testid="button-view-cookies"
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Läs
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Warning about consent withdrawal */}
          {!consents.sensitive && (
            <Card className="border-orange-200 dark:border-orange-800">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-orange-800 dark:text-orange-200">
                      Begränsad funktionalitet
                    </h3>
                    <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
                      Utan samtycke för känsliga uppgifter kan Mira inte ge personaliserade råd 
                      för ADHD-hantering och menstruationscykel. Du kan när som helst aktivera 
                      detta igen.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}