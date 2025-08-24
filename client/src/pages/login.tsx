import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Lock, LogIn, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

interface LoginFormData {
  email: string;
  password: string;
}

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, signIn } = useAuth();
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Partial<LoginFormData>>({});
  const [showPassword, setShowPassword] = useState(false);
  
  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      setLocation('/dashboard');
    }
  }, [user, setLocation]);

  const handleInputChange = (field: keyof LoginFormData, value: string) => {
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
      console.log('📡 Attempting Supabase login:', { email: formData.email });
      
      const { user: loggedInUser } = await signIn(formData.email, formData.password);
      
      console.log('📡 Login successful:', loggedInUser);
      
      toast({
        title: "Välkommen tillbaka! 👋",
        description: "Du är nu inloggad och kan använda alla funktioner.",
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
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 dark:from-rosa-900/20 dark:via-lila-900/20 dark:to-blå-900/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-xl border-0">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blå-500 to-lila-500 rounded-full flex items-center justify-center">
              <LogIn className="text-white w-8 h-8" />
            </div>
          </div>
          
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blå-600 to-lila-600 bg-clip-text text-transparent">
            Logga in
          </CardTitle>
          
          <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
            Välkommen tillbaka! Logga in för att fortsätta din ADHD-resa med Mira.
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Demo Login Button */}
          <div className="space-y-4">
            <Button 
              onClick={() => {
                setFormData({ email: 'demo@mira.se', password: 'demo123' });
                handleSubmit({ preventDefault: () => {} } as React.FormEvent);
              }}
              className="w-full bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white font-semibold py-3 rounded-xl"
              disabled={isSubmitting}
              data-testid="button-demo-login"
            >
              🚀 Testa direkt (demo)
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-300 dark:border-gray-600" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-gray-800 px-2 text-gray-500">Eller logga in</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                E-postadress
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

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 text-lg font-medium bg-gradient-to-r from-blå-500 to-lila-500 hover:from-blå-600 hover:to-lila-600 text-white rounded-xl shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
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
          </form>

          {/* Links */}
          <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Har du inget konto?{' '}
                <Link href="/signup" className="text-blå-600 dark:text-blå-400 hover:underline font-medium">
                  Registrera dig här
                </Link>
              </p>
            </div>

            <div className="text-center">
              <Link href="/demo-reset">
                <Button variant="ghost" className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                  Demo-alternativ
                </Button>
              </Link>
            </div>
          </div>

          {/* Supabase Info */}
          <div className="bg-blå-50 dark:bg-blå-900/20 rounded-xl p-4 border border-blå-200 dark:border-blå-800">
            <p className="text-xs text-blå-700 dark:text-blå-300 text-center">
              <strong>Produktionsredo:</strong> Använd ett riktigt konto som du registrerat med din e-post. All data sparas i databasen.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}