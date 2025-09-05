import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, EyeOff, Mail, Lock, ArrowRight, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { COMPANY } from '@/config/company';
import PremiumOfferModal from '@/components/PremiumOfferModal';

interface SignupFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
  acceptSensitive: boolean;
}

export default function SignupPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, signUp } = useAuth();
  const [formData, setFormData] = useState<SignupFormData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
    acceptSensitive: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Partial<SignupFormData>>({});
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState<string>('');

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      // Use direct window navigation instead of wouter
      window.location.href = '/dashboard';
    }
  }, [user]);

  // Real-time validation
  const validateField = (field: keyof SignupFormData, value: string | boolean) => {
    const errors = { ...validationErrors };

    switch (field) {
      case 'firstName':
        if (typeof value === 'string' && !value.trim()) {
          errors.firstName = 'Förnamn krävs';
        } else {
          delete errors.firstName;
        }
        break;
        
      case 'lastName':
        if (typeof value === 'string' && !value.trim()) {
          errors.lastName = 'Efternamn krävs';
        } else {
          delete errors.lastName;
        }
        break;
        
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (typeof value === 'string') {
          if (!value) {
            errors.email = 'E-postadress krävs';
          } else if (!emailRegex.test(value)) {
            errors.email = 'Ange en giltig e-postadress';
          } else {
            delete errors.email;
          }
        }
        break;

      case 'password':
        if (typeof value === 'string') {
          if (!value) {
            errors.password = 'Lösenord krävs';
          } else if (value.length < 8) {
            errors.password = 'Lösenordet måste vara minst 8 tecken';
          } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(value)) {
            errors.password = 'Minst 1 stor bokstav, 1 liten bokstav och 1 siffra';
          } else {
            delete errors.password;
          }
          // Re-validate confirm password if it exists
          if (formData.confirmPassword && value !== formData.confirmPassword) {
            errors.confirmPassword = 'Lösenorden matchar inte';
          } else if (formData.confirmPassword && value === formData.confirmPassword) {
            delete errors.confirmPassword;
          }
        }
        break;

      case 'confirmPassword':
        if (typeof value === 'string') {
          if (!value) {
            errors.confirmPassword = 'Bekräfta ditt lösenord';
          } else if (value !== formData.password) {
            errors.confirmPassword = 'Lösenorden matchar inte';
          } else {
            delete errors.confirmPassword;
          }
        }
        break;
        
      case 'acceptTerms':
      case 'acceptSensitive':
        // Checkbox validation can be added here if needed
        break;
    }

    setValidationErrors(errors);
  };

  const handleInputChange = (field: keyof SignupFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    validateField(field, value);
  };

  const isFormValid = () => {
    return (
      formData.firstName &&
      formData.lastName &&
      formData.email &&
      formData.password &&
      formData.confirmPassword &&
      formData.acceptTerms &&
      formData.acceptSensitive &&
      Object.keys(validationErrors).length === 0
    );
  };

  const handleSubmit = async () => {
    if (!isFormValid()) {
      toast({
        title: "Kontrollera formuläret",
        description: "Fyll i alla fält korrekt innan du fortsätter.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      
      const { user: newUser } = await signUp(formData.email, formData.password, {
        name: `${formData.firstName} ${formData.lastName}`.trim()
      });
      
      
      if (!newUser) {
        throw new Error('User creation failed');
      }
        
      toast({
        title: "Välkommen till FokusNu! ✨",
        description: "Ditt konto har skapats. Du kan nu börja använda alla funktioner.",
        variant: "default"
      });
      
      // Send consent data to API
      try {
        const consentData = {
          entries: [
            { consent_type: 'terms', value: true, policy_version: import.meta.env.CONSENTS_POLICY_VERSION || 'v1.0' },
            { consent_type: 'privacy', value: true, policy_version: import.meta.env.CONSENTS_POLICY_VERSION || 'v1.0' },
            { consent_type: 'sensitive', value: true, policy_version: import.meta.env.CONSENTS_POLICY_VERSION || 'v1.0' }
          ],
          ip: null, // Will be filled by server
          ua: navigator.userAgent
        };
        
        await fetch('/api/consent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(consentData)
        });
      } catch (consentError) {
        console.warn('Failed to save consent data:', consentError);
        // Continue with registration even if consent tracking fails
      }
      
      // Rensa onboarding status och spara användarinfo
      localStorage.removeItem('onboarding_completed');
      localStorage.setItem('temp_user_id', newUser.id);
      setNewUserEmail(formData.email);
      
      // Visa erbjudande-modal istället för omedelbar omdirigering
      setTimeout(() => {
        setShowOfferModal(true);
      }, 1000);
      
    } catch (error: any) {
      
      let errorMessage = 'Försök igen om en stund.';
      
      if (error?.message?.includes('User already registered')) {
        errorMessage = 'Den här e-postadressen är redan registrerad. Försök logga in istället.';
      } else if (error?.message?.includes('Password should be at least')) {
        errorMessage = 'Lösenordet är för svagt. Använd minst 8 tecken med stor/liten bokstav och siffra.';
      } else if (error?.message?.includes('Invalid email')) {
        errorMessage = 'E-postadressen är inte giltig. Kontrollera stavningen.';
      } else {
        errorMessage = error.message || 'Ett fel uppstod vid registrering. Försök igen.';
      }
      
      toast({
        title: "Något gick fel",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const strengthIndicator = () => {
    const password = formData.password;
    if (!password) return null;

    const checks = [
      { label: '8+ tecken', valid: password.length >= 8 },
      { label: 'Stor bokstav', valid: /[A-Z]/.test(password) },
      { label: 'Liten bokstav', valid: /[a-z]/.test(password) },
      { label: 'Siffra', valid: /\d/.test(password) }
    ];

    return (
      <div className="mt-2 space-y-1">
        <div className="text-sm text-gray-600 dark:text-gray-400">Lösenordsstyrka:</div>
        <div className="flex flex-wrap gap-2">
          {checks.map((check, index) => (
            <div
              key={index}
              className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full transition-colors ${
                check.valid
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              <CheckCircle className={`w-3 h-3 ${check.valid ? 'text-green-500' : 'text-gray-400'}`} />
              {check.label}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const handleOfferAccept = () => {
    setShowOfferModal(false);
    // Redirect to Stripe checkout
    window.location.href = '/checkout?offer=welcome-premium';
  };

  const handleOfferDecline = () => {
    setShowOfferModal(false);
    // Continue to onboarding
    setTimeout(() => {
      window.location.href = '/onboarding';
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-4 new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:p-[var(--spacing)]">
      <Card className="w-full max-w-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0 new-theme-enabled:max-w-[600px] new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:backdrop-blur-none new-theme-enabled:shadow-[var(--shadow-card)] new-theme-enabled:border new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-20 new-theme-enabled:rounded-[var(--radius)]">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-r from-rosa-500 to-lila-500 rounded-full flex items-center justify-center">
              <span className="text-2xl text-white font-bold">M</span>
            </div>
          </div>
          
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-rosa-600 to-lila-600 bg-clip-text text-transparent new-theme-enabled:text-[var(--text-2xl)] new-theme-enabled:font-[var(--font-bold)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:bg-none new-theme-enabled:leading-[var(--line-height-tight)]">
            Välkommen till FokusNu
          </CardTitle>
          
          <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed new-theme-enabled:text-[var(--text-base)] new-theme-enabled:text-[var(--color-muted)] new-theme-enabled:leading-[1.6] new-theme-enabled:max-w-prose">
            🧠 Skapa konto på 2 minuter - För ADHD-hjärnan som vill komma igång snabbt! ✨
          </p>
        </CardHeader>

        <CardContent className="space-y-8">
          {/* Simplified Name Field - ADHD Friendly */}
          <div className="space-y-2">
            <Label htmlFor="firstName" className="text-base font-semibold text-gray-700 dark:text-gray-300 new-theme-enabled:text-[var(--text-base)] new-theme-enabled:font-[var(--font-semibold)] new-theme-enabled:text-[var(--color-fg)]">
              💫 Vad vill du kallas? (För- och efternamn)
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="firstName"
                type="text"
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                className={`h-14 text-lg border-2 rounded-xl transition-colors font-medium new-theme-enabled:min-h-[var(--touch-target-lg)] new-theme-enabled:text-[var(--text-lg)] new-theme-enabled:border-2 new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-40 new-theme-enabled:rounded-[var(--radius)] new-theme-enabled:px-[var(--spacing)] new-theme-enabled:py-[calc(var(--spacing)/2)] new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:font-[var(--font-medium)] new-theme-enabled:transition-[var(--transition-base)] new-theme-enabled:focus:border-[var(--color-accent)] new-theme-enabled:focus:ring-2 new-theme-enabled:focus:ring-[var(--color-accent)] new-theme-enabled:focus:ring-opacity-30 ${
                  validationErrors.firstName 
                    ? 'border-red-300 focus:border-red-400 dark:border-red-700 dark:focus:border-red-600 new-theme-enabled:border-[var(--color-error)] new-theme-enabled:focus:border-[var(--color-error)] new-theme-enabled:focus:ring-[var(--color-error)]' 
                    : 'border-gray-200 focus:border-fokus-pink dark:border-gray-700 dark:focus:border-fokus-pink'
                }`}
                placeholder="Anna"
                data-testid="input-firstName"
              />
              <Input
                id="lastName"
                type="text"
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                className={`h-14 text-lg border-2 rounded-xl transition-colors font-medium ${
                  validationErrors.lastName 
                    ? 'border-red-300 focus:border-red-400 dark:border-red-700 dark:focus:border-red-600' 
                    : 'border-gray-200 focus:border-fokus-pink dark:border-gray-700 dark:focus:border-fokus-pink'
                }`}
                placeholder="Andersson"
                data-testid="input-lastName"
              />
            </div>
            {(validationErrors.firstName || validationErrors.lastName) && (
              <p className="text-red-600 dark:text-red-400 text-sm bg-red-50 p-2 rounded-lg">
                💭 Både för- och efternamn behövs för att skapa ditt konto
              </p>
            )}
          </div>

          {/* Email Field - ADHD Friendly */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-base font-semibold text-gray-700 dark:text-gray-300">
              📧 Din e-postadress (för inloggning)
            </Label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className={`pl-12 h-14 text-lg border-2 rounded-xl transition-colors font-medium ${
                  validationErrors.email 
                    ? 'border-red-300 focus:border-red-400 dark:border-red-700 dark:focus:border-red-600' 
                    : 'border-gray-200 focus:border-fokus-pink dark:border-gray-700 dark:focus:border-fokus-pink'
                }`}
                placeholder="din.epost@exempel.se"
                data-testid="input-email"
              />
            </div>
            {validationErrors.email && (
              <p className="text-red-600 dark:text-red-400 text-sm bg-red-50 p-2 rounded-lg">
                💭 {validationErrors.email}
              </p>
            )}
          </div>

          {/* Password Field - ADHD Friendly */}
          <div className="space-y-2">
            <Label htmlFor="password" className="text-base font-semibold text-gray-700 dark:text-gray-300">
              🔐 Välj lösenord (vi hjälper dig!)
            </Label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className={`pl-12 pr-12 h-14 text-lg border-2 rounded-xl transition-colors font-medium ${
                  validationErrors.password 
                    ? 'border-red-300 focus:border-red-400 dark:border-red-700 dark:focus:border-red-600' 
                    : 'border-gray-200 focus:border-fokus-pink dark:border-gray-700 dark:focus:border-fokus-pink'
                }`}
                placeholder="Minst 8 tecken"
                data-testid="input-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                data-testid="button-toggle-password"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {validationErrors.password && (
              <p className="text-red-600 dark:text-red-400 text-sm bg-red-50 p-2 rounded-lg">
                💭 {validationErrors.password}
              </p>
            )}
            {strengthIndicator()}
          </div>

          {/* Confirm Password Field */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Bekräfta lösenord
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                className={`pl-10 pr-10 h-12 text-base border-2 rounded-xl transition-colors ${
                  validationErrors.confirmPassword 
                    ? 'border-red-300 focus:border-red-400 dark:border-red-700 dark:focus:border-red-600' 
                    : 'border-gray-200 focus:border-rosa-400 dark:border-gray-700 dark:focus:border-rosa-600'
                }`}
                placeholder="Skriv lösenordet igen"
                data-testid="input-confirm-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                data-testid="button-toggle-confirm-password"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {validationErrors.confirmPassword && (
              <p className="text-red-600 dark:text-red-400 text-sm">{validationErrors.confirmPassword}</p>
            )}
          </div>

          {/* GDPR Consent Checkboxes */}
          <div className="space-y-4 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="acceptTerms"
                checked={formData.acceptTerms}
                onChange={(e) => handleInputChange('acceptTerms', e.target.checked)}
                className="mt-1 w-4 h-4 text-rosa-600 bg-gray-100 border-gray-300 rounded focus:ring-rosa-500 dark:focus:ring-rosa-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                data-testid="checkbox-accept-terms"
              />
              <label htmlFor="acceptTerms" className="text-sm text-gray-700 dark:text-gray-300">
                Jag har läst och godkänner{' '}
                <a 
                  href={import.meta.env.VITE_TOS_URL} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-rosa-600 hover:text-rosa-700 dark:text-rosa-400 underline"
                  data-testid="link-terms"
                >
                  Användarvillkor
                </a>
                {' '}och{' '}
                <a 
                  href={import.meta.env.VITE_PRIVACY_URL} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-rosa-600 hover:text-rosa-700 dark:text-rosa-400 underline"
                  data-testid="link-privacy"
                >
                  Integritetspolicy
                </a>
                .
              </label>
            </div>
            
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="acceptSensitive"
                checked={formData.acceptSensitive}
                onChange={(e) => handleInputChange('acceptSensitive', e.target.checked)}
                className="mt-1 w-4 h-4 text-rosa-600 bg-gray-100 border-gray-300 rounded focus:ring-rosa-500 dark:focus:ring-rosa-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                data-testid="checkbox-accept-sensitive"
              />
              <label htmlFor="acceptSensitive" className="text-sm text-gray-700 dark:text-gray-300">
                Jag samtycker uttryckligen till att Mira kan behandla uppgifter av känslig karaktär (t.ex. hälsa, rutiner, välmående) enligt Integritetspolicyn. Jag kan när som helst återkalla mitt samtycke.
              </label>
            </div>
          </div>

          {/* Submit Button - ADHD Friendly Large */}
          <Button
            onClick={handleSubmit}
            disabled={!isFormValid() || isSubmitting}
            className="w-full h-16 text-xl font-semibold bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white rounded-xl shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mb-4 new-theme-enabled:w-full new-theme-enabled:min-h-[var(--touch-target-lg)] new-theme-enabled:text-[var(--text-xl)] new-theme-enabled:font-[var(--font-semibold)] new-theme-enabled:bg-[var(--color-accent)] new-theme-enabled:text-[var(--color-bg)] new-theme-enabled:rounded-[var(--radius)] new-theme-enabled:shadow-[var(--shadow-button)] new-theme-enabled:transition-[var(--transition-base)] new-theme-enabled:hover:bg-[var(--color-accent-hover)] new-theme-enabled:disabled:opacity-50 new-theme-enabled:disabled:pointer-events-none new-theme-enabled:px-[calc(var(--spacing)*1.5)] new-theme-enabled:py-[var(--spacing)]"
            data-testid="button-signup"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-3">
                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                Skapar konto... Nästan klar! 🎉
              </span>
            ) : (
              <span className="flex items-center justify-center gap-3">
                ✨ Skapa mitt konto → Börja ADHD-resan ✨
                <ArrowRight className="w-6 h-6" />
              </span>
            )}
          </Button>

          {/* Login Link */}
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            Har du redan ett konto?{' '}
            <Link 
              href="/login" 
              className="text-rosa-600 hover:text-rosa-700 dark:text-rosa-400 dark:hover:text-rosa-300 font-medium transition-colors"
              data-testid="link-login"
            >
              Logga in här
            </Link>
          </div>

          {/* Company Info */}
          <div className="text-center text-xs text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-200 dark:border-gray-700">
            <p>Drivs av {COMPANY.name}</p>
            <p>Org.nr: {COMPANY.orgnr}</p>
          </div>
          
          {/* Supabase Info */}
          <div className="bg-rosa-50 dark:bg-rosa-900/20 rounded-xl p-4 border border-rosa-200 dark:border-rosa-800">
            <p className="text-xs text-rosa-700 dark:text-rosa-300 text-center">
              <strong>Produktionsredo:</strong> Skapa ett riktigt konto med din e-post. All data sparas säkert i databasen.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Premium Offer Modal */}
      <PremiumOfferModal
        isOpen={showOfferModal}
        onClose={handleOfferDecline}
        onAccept={handleOfferAccept}
        userEmail={newUserEmail}
      />
    </div>
  );
}