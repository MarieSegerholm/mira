import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Lock, LogIn, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Checkbox } from '@/components/ui/checkbox';

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, signIn } = useAuth();
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: true // Default to true for ADHD users
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Partial<LoginFormData>>({});
  const [showPassword, setShowPassword] = useState(false);
  
  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      console.log('📡 Login: User detected, redirecting to dashboard', user);
      // Use direct window navigation instead of wouter
      window.location.href = '/dashboard';
    }
  }, [user]);

  const handleInputChange = (field: keyof LoginFormData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear validation error when user starts typing
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const errors: Partial<LoginFormData> = {};
    
    if (!formData.email || !formData.email.includes('@')) {
      errors.email = 'Ange en giltig e-postadress';
    }
    
    if (!formData.password) {
      errors.password = 'Lösenord krävs';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      console.log('📡 Attempting Supabase login:', { email: formData.email, rememberMe: formData.rememberMe });
      
      const { user: loggedInUser } = await signIn(formData.email, formData.password);
      
      console.log('📡 Login successful:', loggedInUser);
      
      // Save remember me preference for persistent login
      if (formData.rememberMe) {
        localStorage.setItem('mira_remember_me', 'true');
        const expireDate = new Date();
        expireDate.setDate(expireDate.getDate() + 30); // 30 days
        localStorage.setItem('mira_remember_expire', expireDate.toISOString());
        console.log('📡 Remember me enabled for 30 days');
      } else {
        localStorage.removeItem('mira_remember_me');
        localStorage.removeItem('mira_remember_expire');
      }
      
      toast({
        title: "Välkommen tillbaka! 👋",
        description: formData.rememberMe ? "Du är inloggad och vi kommer ihåg dig!" : "Du är nu inloggad och kan använda alla funktioner.",
      });

      // Navigate to dashboard immediately
      console.log('📡 Navigating to dashboard...');
      setLocation('/dashboard');
      
    } catch (error: any) {
      console.error('📡 Login error:', error);
      
      let errorMessage = 'Kontrollera dina uppgifter och försök igen.';
      
      if (error?.message?.includes('Invalid login credentials')) {
        errorMessage = 'Felaktiga inloggningsuppgifter. Kontrollera e-post och lösenord.';
      } else if (error?.message?.includes('Email not confirmed')) {
        errorMessage = 'Vänligen bekräfta din e-post innan du loggar in.';
      } else {
        errorMessage = error.message || 'Ett fel uppstod vid inloggning. Försök igen.';
      }
      
      toast({
        title: "Inloggning misslyckades",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 flex items-center justify-center p-4" style={{background: 'var(--bg)'}}>
      <Card className="w-full max-w-md bg-[var(--card)] backdrop-blur-sm shadow-xl border-0">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blå-500 to-lila-500 rounded-full flex items-center justify-center">
              <LogIn className="text-white w-8 h-8" />
            </div>
          </div>
          
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blå-600 to-lila-600 bg-clip-text text-transparent">
            Logga in
          </CardTitle>
          
          <p className="text-[var(--muted-text)] text-sm leading-relaxed">
            Välkommen tillbaka! Logga in för att fortsätta din ADHD-resa med Mira.
          </p>
        </CardHeader>

        <CardContent className="space-y-6">

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-[var(--text)])">
                Email/Användarnamn:
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`pl-10 h-12 text-base border-2 rounded-xl transition-colors ${
                    validationErrors.email 
                      ? 'border-red-300 focus:border-red-400 dark:border-red-700 dark:focus:border-red-600' 
                      : 'border-gray-200 focus:border-blå-400 dark:border-gray-700 dark:focus:border-blå-600'
                  }`}
                  placeholder="din.epost@exempel.se"
                  data-testid="input-email"
                />
              </div>
              {validationErrors.email && (
                <p className="text-red-600 dark:text-red-400 text-sm">{validationErrors.email}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Lösenord
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className={`pl-10 pr-10 h-12 text-base border-2 rounded-xl transition-colors ${
                    validationErrors.password 
                      ? 'border-red-300 focus:border-red-400 dark:border-red-700 dark:focus:border-red-600' 
                      : 'border-gray-200 focus:border-blå-400 dark:border-gray-700 dark:focus:border-blå-600'
                  }`}
                  placeholder="Ditt lösenord"
                  data-testid="input-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {validationErrors.password && (
                <p className="text-red-600 dark:text-red-400 text-sm">{validationErrors.password}</p>
              )}
            </div>
            
            {/* Remember Me Checkbox - ADHD Friendly */}
            <div className="flex items-center space-x-2 py-2">
              <Checkbox
                id="rememberMe"
                checked={formData.rememberMe}
                onCheckedChange={(checked) => handleInputChange('rememberMe', checked as boolean)}
                className="w-5 h-5"
                data-testid="checkbox-remember-me"
              />
              <Label 
                htmlFor="rememberMe" 
                className="text-sm font-medium cursor-pointer select-none text-gray-700 dark:text-gray-300"
              >
                💝 Kom ihåg mig (30 dagar) - För ADHD-hjärnan som glömmer!
              </Label>
            </div>

            {/* Submit Button - Larger for ADHD accessibility */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-14 text-xl font-semibold bg-gradient-to-r from-blå-500 to-lila-500 hover:from-blå-600 hover:to-lila-600 text-white rounded-xl shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mb-4"
              data-testid="button-login"
            >
              {isSubmitting ? (
                "Loggar in..."
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <LogIn className="w-5 h-5" />
                  Logga in
                </span>
              )}
            </Button>
            
            {/* Guest Mode - ADHD Friendly Alternative */}
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-3">
                Glömt inloggning? ADHD-hjärnan förstår! 🧠
              </p>
              <Button
                type="button"
                variant="outline"
                className="w-full h-12 text-base border-2 border-gray-300 hover:border-fokus-pink hover:bg-rosa-50 transition-all duration-200"
                onClick={() => {
                  // Create temporary guest user
                  const guestUser = {
                    id: `guest-${Date.now()}`,
                    email: 'guest@example.com',
                    created_at: new Date().toISOString(),
                    app_metadata: {},
                    user_metadata: { name: 'Gäst' },
                    aud: 'authenticated',
                    role: 'authenticated'
                  };
                  
                  const guestEntitlements = { plan: 'free' };
                  const guestProfile = {
                    name: "Gäst",
                    primaryGoal: "focus",
                    adhdType: "combined"
                  };
                  
                  localStorage.setItem('backend_user', JSON.stringify(guestUser));
                  localStorage.setItem('entitlements', JSON.stringify(guestEntitlements));
                  localStorage.setItem('user_profile', JSON.stringify(guestProfile));
                  
                  toast({
                    title: "Välkommen som gäst! 🎉",
                    description: "Du kan nu testa alla grundfunktioner.",
                  });
                  
                  window.location.href = '/dashboard';
                }}
                data-testid="button-guest-mode"
              >
                <UserPlus className="w-5 h-5 mr-2" />
                Testa utan konto (3 gratis chattar)
              </Button>
            </div>
          </form>

          {/* Links - More ADHD friendly spacing */}
          <div className="space-y-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <p className="text-base text-gray-600 dark:text-gray-400 mb-4">
                Har du inget konto? Inga problem! ✨
              </p>
              <Link href="/signup">
                <Button 
                  variant="outline" 
                  className="w-full h-12 text-lg border-2 border-fokus-yellow hover:bg-gul-50 hover:border-fokus-yellow font-semibold text-gray-700 transition-all duration-200"
                  data-testid="button-to-signup"
                >
                  Skapa konto → Kom igång på 2 min
                </Button>
              </Link>
            </div>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}