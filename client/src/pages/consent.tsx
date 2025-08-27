import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Users, Mail, ArrowRight, CheckCircle, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { COMPANY } from '@/config/company';

interface ConsentFormData {
  mandatory: boolean;
  research: boolean;
  notifications: boolean;
}

export default function ConsentPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState<ConsentFormData>({
    mandatory: false,
    research: false,
    notifications: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    // Get user ID from signup process
    const tempUserId = localStorage.getItem('temp_user_id');
    if (!tempUserId) {
      // Redirect to signup if no user ID
      setLocation('/signup');
      return;
    }
    setUserId(tempUserId);
  }, [setLocation]);

  const handleCheckboxChange = (field: keyof ConsentFormData, checked: boolean) => {
    setFormData(prev => ({ ...prev, [field]: checked }));
  };

  const canProceed = () => {
    return formData.mandatory;
  };

  const handleSubmit = async () => {
    if (!canProceed()) {
      toast({
        title: "Samtycke krävs",
        description: "Du måste ge ditt samtycke för att fortsätta.",
        variant: "destructive"
      });
      return;
    }

    if (!userId) {
      toast({
        title: "Sessionsfel",
        description: "Gå tillbaka till registrering och försök igen.",
        variant: "destructive"
      });
      setLocation('/signup');
      return;
    }

    setIsSubmitting(true);

    try {
      // Save consent preferences
      await apiRequest(
        'POST',
        '/api/user/consents',
        {
          consentType: 'gdpr_onboarding',
          consentVersion: '1.0',
          isGranted: true,
          metadata: JSON.stringify({
            research: formData.research,
            notifications: formData.notifications
          })
        }
      );

      // Log consent event
      await apiRequest(
        'POST',
        '/api/events',
        {
          userId,
          type: 'consent_given',
          payload: {
            research: formData.research,
            notifications: formData.notifications,
            timestamp: Date.now()
          }
        }
      );

      // Store consent preferences for later use
      localStorage.setItem('user_consents', JSON.stringify({
        research: formData.research,
        notifications: formData.notifications,
        timestamp: Date.now()
      }));

      // Success feedback
      toast({
        title: "Tack för ditt samtycke! ✨",
        description: "Nu kan vi personalisera din upplevelse.",
        variant: "default"
      });

      // Navigate to onboarding
      setLocation('/onboarding');
    } catch (error) {
      console.error('Consent error:', error);
      toast({
        title: "Något gick fel",
        description: "Försök igen om en stund.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!userId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
          <CardContent className="p-8 text-center space-y-4">
            <div className="w-12 h-12 bg-rosa-100 dark:bg-rosa-900/30 rounded-full flex items-center justify-center mx-auto">
              <Info className="w-6 h-6 text-rosa-600 dark:text-rosa-400" />
            </div>
            <h2 className="text-lg font-semibold">Sessionen har gått ut</h2>
            <p className="text-gray-600 dark:text-gray-400">Gå tillbaka till registrering för att fortsätta.</p>
            <Link href="/signup">
              <Button className="w-full bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white">
                Tillbaka till registrering
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-4 new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:p-[var(--spacing)]">
      <Card className="w-full max-w-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0 new-theme-enabled:max-w-[600px] new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:backdrop-blur-none new-theme-enabled:shadow-[var(--shadow-card)] new-theme-enabled:border new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-20 new-theme-enabled:rounded-[var(--radius)]">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-r from-rosa-500 to-lila-500 rounded-full flex items-center justify-center">
              <Shield className="text-white w-8 h-8" />
            </div>
          </div>
          
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-rosa-600 to-lila-600 bg-clip-text text-transparent new-theme-enabled:text-[var(--text-2xl)] new-theme-enabled:font-[var(--font-bold)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:bg-none">
            Dina rättigheter och våra åtaganden
          </CardTitle>
          
          <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed max-w-lg mx-auto new-theme-enabled:text-[var(--text-sm)] new-theme-enabled:text-[var(--color-muted)] new-theme-enabled:leading-[1.6] new-theme-enabled:max-w-prose new-theme-enabled:mx-auto">
            Vi respekterar din integritet. Här kan du bestämma hur vi får använda dina data för att förbättra FokusNu.
          </p>
        </CardHeader>

        <CardContent className="space-y-8">
          {/* Mandatory Consent */}
          <div className="p-6 bg-rosa-50 dark:bg-rosa-900/20 rounded-xl border border-rosa-200 dark:border-rosa-800 new-theme-enabled:p-[var(--spacing)] new-theme-enabled:bg-[var(--color-accent)] new-theme-enabled:bg-opacity-5 new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:border new-theme-enabled:border-[var(--color-accent)] new-theme-enabled:border-opacity-20">
            <div className="flex items-start gap-4 new-theme-enabled:gap-[var(--spacing)]">
              <div className="flex-shrink-0 mt-1 new-theme-enabled:mt-[calc(var(--spacing)/6)]">
                <Checkbox
                  id="mandatory"
                  checked={formData.mandatory}
                  onCheckedChange={(checked) => handleCheckboxChange('mandatory', checked === true)}
                  className="w-5 h-5 new-theme-enabled:w-[20px] new-theme-enabled:h-[20px]"
                  data-testid="checkbox-mandatory"
                />
              </div>
              <div className="flex-1 space-y-2">
                <label htmlFor="mandatory" className="block text-base font-semibold text-gray-900 dark:text-gray-100 cursor-pointer new-theme-enabled:text-[var(--text-base)] new-theme-enabled:font-[var(--font-semibold)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:cursor-pointer">
                  Grundläggande användning <span className="text-rosa-600 dark:text-rosa-400 new-theme-enabled:text-[var(--color-accent)]">(Krävs)</span>
                </label>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                  Jag samtycker till att {COMPANY.name} behandlar mina personuppgifter för att:
                </p>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1 ml-4">
                  <li>• Tillhandahålla personlig coaching och ADHD-stöd</li>
                  <li>• Spara mina preferenser och framsteg</li>
                  <li>• Säkerställa säker inloggning och kontosäkerhet</li>
                  <li>• Uppfylla våra juridiska skyldigheter</li>
                </ul>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  Enligt GDPR artikel 6(1)(b) - nödvändigt för att fullgöra avtalet med dig.
                </p>
              </div>
            </div>
          </div>

          {/* Research Consent - Optional */}
          <div className="p-6 bg-blå-50 dark:bg-blå-900/20 rounded-xl border border-blå-200 dark:border-blå-800">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 mt-1">
                <Checkbox
                  id="research"
                  checked={formData.research}
                  onCheckedChange={(checked) => handleCheckboxChange('research', checked === true)}
                  className="w-5 h-5"
                  data-testid="checkbox-research"
                />
              </div>
              <div className="flex-1 space-y-2">
                <label htmlFor="research" className="block text-base font-semibold text-gray-900 dark:text-gray-100 cursor-pointer flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Bidra till ADHD-forskning <span className="text-green-600 dark:text-green-400 text-sm">(Frivilligt)</span>
                </label>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                  Jag tillåter att mina anonymiserade data används för:
                </p>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1 ml-4">
                  <li>• Förbättra ADHD-stödet för andra användare</li>
                  <li>• Utveckla bättre coaching-strategier</li>
                  <li>• Forskningsstudier (helt anonymt)</li>
                </ul>
                <div className="bg-blå-100 dark:bg-blå-900/30 p-3 rounded-lg mt-3">
                  <p className="text-xs text-blå-700 dark:text-blå-300 flex items-start gap-2">
                    <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span>
                      All forskningsdata anonymiseras innan den delas. Ingen personlig information lämnas ut. 
                      Du kan när som helst ändra detta val i inställningarna.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications Consent - Optional */}
          <div className="p-6 bg-gul-50 dark:bg-gul-900/20 rounded-xl border border-gul-200 dark:border-gul-800">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 mt-1">
                <Checkbox
                  id="notifications"
                  checked={formData.notifications}
                  onCheckedChange={(checked) => handleCheckboxChange('notifications', checked === true)}
                  className="w-5 h-5"
                  data-testid="checkbox-notifications"
                />
              </div>
              <div className="flex-1 space-y-2">
                <label htmlFor="notifications" className="block text-base font-semibold text-gray-900 dark:text-gray-100 cursor-pointer flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Påminnelser och tips <span className="text-green-600 dark:text-green-400 text-sm">(Frivilligt)</span>
                </label>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                  Jag vill få:
                </p>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1 ml-4">
                  <li>• Hjälpsamma påminnelser (medicin, pauser)</li>
                  <li>• Nya funktioner och tips via e-post</li>
                  <li>• Personliga insights om mitt framsteg</li>
                </ul>
                <p className="text-xs text-gul-700 dark:text-gul-300 mt-2">
                  Du kan avregistrera dig när som helst.
                </p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              onClick={handleSubmit}
              disabled={!canProceed() || isSubmitting}
              className="w-full h-12 text-lg font-medium bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white rounded-xl shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="button-consent"
            >
              {isSubmitting ? (
                "Sparar dina val..."
              ) : (
                <span className="flex items-center justify-center gap-2">
                  {formData.mandatory && <CheckCircle className="w-5 h-5" />}
                  {canProceed() ? "Fortsätt till personalisering" : "Bekräfta grundläggande samtycke"}
                  <ArrowRight className="w-5 h-5" />
                </span>
              )}
            </Button>
            
            {!formData.mandatory && (
              <p className="text-sm text-rosa-600 dark:text-rosa-400 text-center mt-2">
                Du måste acceptera grundläggande användning för att använda FokusNu.
              </p>
            )}
          </div>

          {/* Company Info & Legal Links */}
          <div className="text-center text-xs text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
            <p>Personuppgiftsansvarig: {COMPANY.name}, {COMPANY.orgnr}</p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/privacy" className="hover:text-rosa-600 dark:hover:text-rosa-400 transition-colors">
                Integritetspolicy
              </Link>
              <Link href="/terms" className="hover:text-rosa-600 dark:hover:text-rosa-400 transition-colors">
                Användarvillkor
              </Link>
              <Link href="/cookie-policy" className="hover:text-rosa-600 dark:hover:text-rosa-400 transition-colors">
                Cookie-policy
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}