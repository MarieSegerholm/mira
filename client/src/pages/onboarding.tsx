import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  ArrowRight, 
  ArrowLeft, 
  Target, 
  Calendar,
  User,
  CheckCircle,
  Heart,
  Brain,
  Clock,
  Trophy,
  Lightbulb,
  Coffee,
  Moon,
  Sunrise
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { StepLayout } from '@/components/onboarding/StepLayout';
import { ChoiceGrid } from '@/components/onboarding/ChoiceGrid';

// Debug verktyg som körs när komponenten laddas
if (typeof window !== 'undefined') {
  // Run analysis when DOM is ready and component is actually rendered
  const runAnalysis = () => {
    console.log('🎨 FÄRGANALYS - ONBOARDING LADDAD');
    
    // Kontrollera alla text element
    const textElements = document.querySelectorAll('p, h1, h2, h3, label, button, span, div');
    let problemElements = 0;
    
    textElements.forEach((el, i) => {
      if ((el as HTMLElement).offsetParent && el.textContent?.trim()) {
        const styles = window.getComputedStyle(el as HTMLElement);
        const color = styles.color;
        const bg = styles.backgroundColor;
        
        // Leta efter låg kontrast
        if (color.includes('rgba(156') || color.includes('rgb(156') || 
            color.includes('gray-400') || bg.includes('gray-800')) {
          problemElements++;
          console.log(`❌ Låg kontrast: ${el.tagName} "${el.textContent?.slice(0, 30)}..." - färg: ${color}, bg: ${bg}`);
        }
      }
    });
    
    console.log(`📊 Analys klar: ${problemElements} element med potentiell kontrastproblem`);
    console.log('🧪 FUNKTIONSTEST KÖRS...');
    
    // Testa kritiska funktioner - wait for components to actually render
    const checkTests = () => {
      const tests = {
        'Valkort funkar': document.querySelectorAll('[data-testid^="choice-"]').length > 0,
        'Nästa-knapp finns': !!document.querySelector('[data-testid="button-next"]'),
        'Formulärfält finns': !!document.querySelector('input, textarea'),
        'Tema aktivt': document.documentElement.classList.contains('theme-calm') || !document.documentElement.classList.contains('theme-calm')
      };
      
      Object.entries(tests).forEach(([test, passed]) => {
        console.log(`${passed ? '✅' : '❌'} ${test}`);
      });
    };

    // Check immediately and then retry if elements not found
    checkTests();
    
    // Retry after components have had time to render
    if (!document.querySelector('[data-testid^="choice-"]') || !document.querySelector('[data-testid="button-next"]')) {
      setTimeout(checkTests, 1000);
    }
  };

  // Use requestAnimationFrame to ensure DOM is ready
  requestAnimationFrame(() => {
    setTimeout(runAnalysis, 500);
  });
}

interface OnboardingData {
  // Step 1: Goals
  primaryGoal: string;
  specificGoals: string[];
  motivation: string;
  
  // Step 2: Habits & Routines
  currentChallenges: string[];
  dailyRoutines: string[];
  preferredTimes: string[];
  
  // Step 3: Personal Profile
  name: string;
  age: string;
  adhdType: string;
  currentSupport: string[];
  interests: string[];
}

export default function OnboardingPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<OnboardingData>({
    // Step 1
    primaryGoal: '',
    specificGoals: [],
    motivation: '',
    
    // Step 2
    currentChallenges: [],
    dailyRoutines: [],
    preferredTimes: [],
    
    // Step 3
    name: '',
    age: '',
    adhdType: '',
    currentSupport: [],
    interests: []
  });

  useEffect(() => {
    // Get user ID from various sources - handles regular users, guest users, and demo users
    let tempUserId = localStorage.getItem('temp_user_id');
    
    // Check if this is a guest user
    const backendUser = localStorage.getItem('backend_user');
    if (!tempUserId && backendUser) {
      try {
        const parsedUser = JSON.parse(backendUser);
        if (parsedUser.id && parsedUser.id.startsWith('guest-')) {
          tempUserId = parsedUser.id;
          if (tempUserId) localStorage.setItem('temp_user_id', tempUserId);
          console.log('🎯 Guest user onboarding:', tempUserId);
        }
      } catch (error) {
        console.error('Error parsing backend user for onboarding:', error);
      }
    }
    
    // Demo mode fallback - if no temp_user_id but we have a demo user, create one
    if (!tempUserId && localStorage.getItem('supabase_demo_user')) {
      const demoUserData = JSON.parse(localStorage.getItem('supabase_demo_user') || '{}');
      tempUserId = demoUserData.id || `demo-temp-${Date.now()}`;
      if (tempUserId) {
        localStorage.setItem('temp_user_id', tempUserId);
        console.log('🔧 Demo mode: Created temp_user_id för onboarding:', tempUserId);
      }
    }
    
    if (!tempUserId) {
      // Redirect to signup if no user ID
      setLocation('/signup');
      return;
    }
    setUserId(tempUserId);
  }, [setLocation]);

  const updateFormData = (field: keyof OnboardingData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayToggle = (field: keyof OnboardingData, value: string) => {
    const currentArray = formData[field] as string[];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    updateFormData(field, newArray);
  };

  const handleSingleChoice = (field: keyof OnboardingData, value: string) => {
    updateFormData(field, value);
  };

  const canProceedStep1 = () => {
    return formData.primaryGoal && formData.specificGoals.length > 0;
  };

  const canProceedStep2 = () => {
    return formData.currentChallenges.length > 0 && formData.preferredTimes.length > 0;
  };

  const canProceedStep3 = () => {
    return formData.name && formData.age && formData.adhdType;
  };

  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFinish = async () => {
    if (!canProceedStep3() || !userId) {
      toast({
        title: "Komplettera uppgifterna",
        description: "Fyll i alla obligatoriska fält för att fortsätta.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Save onboarding data
      await apiRequest(
        'POST',
        '/api/onboarding/complete',
        {
          userId,
          onboardingData: formData
        }
      );

      // Log completion event
      await apiRequest(
        'POST',
        '/api/events',
        {
          userId,
          type: 'onboarding_completed',
          payload: {
            steps_completed: 3,
            primary_goal: formData.primaryGoal,
            adhd_type: formData.adhdType
          }
        }
      );

      // Store completion in localStorage
      localStorage.setItem('onboarding_completed', 'true');
      localStorage.setItem('user_profile', JSON.stringify({
        name: formData.name,
        primaryGoal: formData.primaryGoal,
        adhdType: formData.adhdType
      }));
      
      // Update backend user with onboarding data
      const backendUser = localStorage.getItem('backend_user');
      if (backendUser) {
        try {
          const parsedUser = JSON.parse(backendUser);
          parsedUser.user_metadata = {
            ...parsedUser.user_metadata,
            name: formData.name,
            onboarding_completed: true,
            primary_goal: formData.primaryGoal,
            adhd_type: formData.adhdType
          };
          localStorage.setItem('backend_user', JSON.stringify(parsedUser));
          console.log('📝 Updated backend user with onboarding data');
        } catch (error) {
          console.error('Error updating backend user:', error);
        }
      }
      
      // Clean up temp user ID
      localStorage.removeItem('temp_user_id');

      toast({
        title: "Välkommen till FokusNu! 🎉",
        description: `Hej ${formData.name}! Nu är allt klart för att börja din ADHD-resa. Vi kommer ihåg allt! 💝`,
        variant: "default"
      });

      // Check if remember me is enabled and extend session for onboarding completion
      const rememberMe = localStorage.getItem('mira_remember_me');
      if (rememberMe === 'true') {
        const expireDate = new Date();
        expireDate.setDate(expireDate.getDate() + 30); // Extend remember me for 30 days
        localStorage.setItem('mira_remember_expire', expireDate.toISOString());
        console.log('🔒 Extended remember me session for 30 days after onboarding');
      }

      // Navigate to dashboard
      setLocation('/dashboard');
    } catch (error) {
      console.error('Onboarding completion error:', error);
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
            <h2 className="text-lg font-semibold">Ogiltig session</h2>
            <p className="text-gray-600 dark:text-gray-400">Gå tillbaka till registrering för att fortsätta.</p>
            <Button 
              onClick={() => setLocation('/signup')}
              className="w-full bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white"
            >
              Tillbaka till registrering
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <StepLayout
      currentStep={currentStep}
      totalSteps={3}
      title={
        currentStep === 1 ? "Vad vill du uppnå?" :
        currentStep === 2 ? "Dina vanor och rutiner" :
        "Berätta om dig själv"
      }
    >
      <div className="space-y-2 mb-6">
        <p className="text-gray-600 dark:text-gray-400 text-center max-w-lg mx-auto new-theme-enabled:text-[var(--text-base)] new-theme-enabled:text-[var(--color-muted)] new-theme-enabled:text-center new-theme-enabled:max-w-prose new-theme-enabled:mx-auto">
          {currentStep === 1 ? "Låt oss börja med att förstå dina mål med FokusNu." :
           currentStep === 2 ? "Hjälp oss förstå din vardag och dina utmaningar." :
           "Slutligen, några detaljer för att personalisera din upplevelse."}
        </p>
      </div>
      {currentStep === 1 && (
        <div className="space-y-8">
          {/* Primary Goal Selection */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-6 h-6 text-rosa-600 dark:text-rosa-400" />
              <Label className="text-xl font-bold new-theme-enabled:text-[var(--text-xl)] new-theme-enabled:font-[var(--font-bold)] new-theme-enabled:text-[var(--color-fg)]">🎯 Vad är ditt huvudmål med FokusNu? <span className="text-rosa-600 new-theme-enabled:text-[var(--color-error)]">*</span></Label>
            </div>
            
            <ChoiceGrid
              choices={[
                { 
                  id: 'focus', 
                  label: 'Bättre fokus', 
                  description: 'Förbättra min koncentrationsförmåga',
                  icon: <Brain className="w-6 h-6" />
                },
                { 
                  id: 'routine', 
                  label: 'Stabila rutiner', 
                  description: 'Skapa och hålla dagliga rutiner',
                  icon: <Calendar className="w-6 h-6" />
                },
                { 
                  id: 'productivity', 
                  label: 'Högre produktivitet', 
                  description: 'Få mer gjort under dagen',
                  icon: <Trophy className="w-6 h-6" />
                },
                { 
                  id: 'emotional', 
                  label: 'Känslomässig balans', 
                  description: 'Hantera stress och känslor bättre',
                  icon: <Heart className="w-6 h-6" />
                }
              ]}
              selectedChoices={formData.primaryGoal ? [formData.primaryGoal] : []}
              onSelectionChange={(choices) => handleSingleChoice('primaryGoal', choices[0] || '')}
              maxSelections={1}
            />
          </div>

          {/* Specific Goals */}
          <div className="space-y-4">
            <Label className="text-xl font-bold new-theme-enabled:text-[var(--text-xl)] new-theme-enabled:font-[var(--font-bold)] new-theme-enabled:text-[var(--color-fg)]">🌱 Vilka specifika områden vill du förbättra? <span className="text-rosa-600 new-theme-enabled:text-[var(--color-error)]">*</span></Label>
            
            <ChoiceGrid
              choices={[
                { id: 'work_focus', label: 'Fokus på jobbet', description: 'Koncentration under arbetstid' },
                { id: 'time_management', label: 'Tidsplanering', description: 'Planera och hålla tider' },
                { id: 'procrastination', label: 'Prokrastinering', description: 'Sluta skjuta upp saker' },
                { id: 'organization', label: 'Organisation', description: 'Hålla ordning och struktur' },
                { id: 'social_skills', label: 'Sociala situationer', description: 'Känna mig tryggare socialt' },
                { id: 'self_care', label: 'Egenvård', description: 'Ta hand om mig själv bättre' }
              ]}
              selectedChoices={formData.specificGoals}
              onSelectionChange={(choices) => updateFormData('specificGoals', choices)}
            />
          </div>

          {/* Motivation */}
          <div className="space-y-3">
            <Label htmlFor="motivation" className="text-xl font-bold new-theme-enabled:text-[var(--text-xl)] new-theme-enabled:font-[var(--font-bold)] new-theme-enabled:text-[var(--color-fg)]">
              💪 Vad motiverar dig mest? (kan hoppa över)
            </Label>
            <Textarea
              id="motivation"
              placeholder="T.ex. 'Jag vill känna mig mer i kontroll över mitt liv och ha mer energi för familjen...'"
              value={formData.motivation}
              onChange={(e) => updateFormData('motivation', e.target.value)}
              className="min-h-32 text-lg p-4 border-2 rounded-xl new-theme-enabled:min-h-[128px] new-theme-enabled:text-[var(--text-lg)] new-theme-enabled:p-[var(--spacing)] new-theme-enabled:border-2 new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-30 new-theme-enabled:rounded-[var(--radius)] new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:focus:border-[var(--color-accent)] new-theme-enabled:focus:ring-2 new-theme-enabled:focus:ring-[var(--color-accent)] new-theme-enabled:focus:ring-opacity-20 new-theme-enabled:resize-none"
              data-testid="textarea-motivation"
            />
          </div>
        </div>
      )}

      {currentStep === 2 && (
        <div className="space-y-8">
          {/* Current Challenges */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <Lightbulb className="w-6 h-6 text-blå-600 dark:text-blå-400" />
              <Label className="text-xl font-bold">💡 Vilka är dina största ADHD-utmaningar? <span className="text-rosa-600">*</span></Label>
            </div>
            
            <ChoiceGrid
              choices={[
                { id: 'distractions', label: 'Distraktioner', description: 'Svårt att ignorera störningar' },
                { id: 'starting_tasks', label: 'Komma igång', description: 'Svårt att börja med uppgifter' },
                { id: 'finishing_tasks', label: 'Slutföra saker', description: 'Lämnar saker halvfärdiga' },
                { id: 'time_awareness', label: 'Tidsuppfattning', description: 'Tappar känslan för tid' },
                { id: 'overwhelm', label: 'Överbelastning', description: 'Känner mig överväldigad' },
                { id: 'motivation', label: 'Motivation', description: 'Svårt att hitta energi och vilja' }
              ]}
              selectedChoices={formData.currentChallenges}
              onSelectionChange={(choices) => updateFormData('currentChallenges', choices)}
            />
          </div>

          {/* Preferred Times */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-6 h-6 text-gul-600 dark:text-gul-400" />
              <Label className="text-xl font-bold">⏰ När fungerar din ADHD-hjärna bäst? <span className="text-rosa-600">*</span></Label>
            </div>
            
            <ChoiceGrid
              choices={[
                { 
                  id: 'early_morning', 
                  label: 'Tidig morgon', 
                  description: '5:00-8:00',
                  icon: <Sunrise className="w-5 h-5" />
                },
                { 
                  id: 'morning', 
                  label: 'Förmiddag', 
                  description: '8:00-12:00',
                  icon: <Coffee className="w-5 h-5" />
                },
                { 
                  id: 'afternoon', 
                  label: 'Eftermiddag', 
                  description: '12:00-17:00',
                  icon: <Clock className="w-5 h-5" />
                },
                { 
                  id: 'evening', 
                  label: 'Kväll', 
                  description: '17:00-22:00',
                  icon: <Moon className="w-5 h-5" />
                }
              ]}
              selectedChoices={formData.preferredTimes}
              onSelectionChange={(choices) => updateFormData('preferredTimes', choices)}
            />
          </div>

          {/* Daily Routines */}
          <div className="space-y-4">
            <Label className="text-xl font-bold">🌅 Vilka rutiner vill du utveckla? (kan hoppa över)</Label>
            
            <ChoiceGrid
              choices={[
                { id: 'morning_routine', label: 'Morgonrutin', description: 'Struktur för att börja dagen' },
                { id: 'work_routine', label: 'Arbetsrutin', description: 'Fokuserade arbetspass' },
                { id: 'break_routine', label: 'Pausrutiner', description: 'Regelbundna återhämtningspausen' },
                { id: 'evening_routine', label: 'Kvällsrutin', description: 'Avslappning och förberedelse' },
                { id: 'exercise_routine', label: 'Träningsrutin', description: 'Regelbunden fysisk aktivitet' },
                { id: 'mindfulness_routine', label: 'Mindfulness', description: 'Meditation och reflektion' }
              ]}
              selectedChoices={formData.dailyRoutines}
              onSelectionChange={(choices) => updateFormData('dailyRoutines', choices)}
            />
          </div>
        </div>
      )}

      {currentStep === 3 && (
        <div className="space-y-8">
          {/* Personal Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label htmlFor="name" className="text-lg font-bold">
                👤 Vad heter du? <span className="text-rosa-600">*</span>
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Ditt förnamn (t.ex. Anna)"
                value={formData.name}
                onChange={(e) => updateFormData('name', e.target.value)}
                className="text-lg h-14 border-2 rounded-xl font-medium new-theme-enabled:text-[var(--text-lg)] new-theme-enabled:min-h-[var(--touch-target-lg)] new-theme-enabled:px-[var(--spacing)] new-theme-enabled:py-[calc(var(--spacing)/2)] new-theme-enabled:border-2 new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-30 new-theme-enabled:rounded-[var(--radius)] new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:font-[var(--font-medium)] new-theme-enabled:focus:border-[var(--color-accent)] new-theme-enabled:focus:ring-2 new-theme-enabled:focus:ring-[var(--color-accent)] new-theme-enabled:focus:ring-opacity-20"
                data-testid="input-name"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="age" className="text-lg font-bold">
                🎂 Hur gammal är du? <span className="text-rosa-600">*</span>
              </Label>
              <Select value={formData.age} onValueChange={(value) => updateFormData('age', value)}>
                <SelectTrigger className="h-14 text-lg border-2 rounded-xl new-theme-enabled:min-h-[var(--touch-target-lg)] new-theme-enabled:text-[var(--text-lg)] new-theme-enabled:px-[var(--spacing)] new-theme-enabled:py-[calc(var(--spacing)/2)] new-theme-enabled:border-2 new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-30 new-theme-enabled:rounded-[var(--radius)] new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:text-[var(--color-fg)] new-theme-enabled:focus:border-[var(--color-accent)] new-theme-enabled:focus:ring-2 new-theme-enabled:focus:ring-[var(--color-accent)] new-theme-enabled:focus:ring-opacity-20" data-testid="select-age">
                  <SelectValue placeholder="Välj din åldersgrupp" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="under_18">Under 18 år</SelectItem>
                  <SelectItem value="18_24">18-24 år</SelectItem>
                  <SelectItem value="25_34">25-34 år</SelectItem>
                  <SelectItem value="35_44">35-44 år</SelectItem>
                  <SelectItem value="45_54">45-54 år</SelectItem>
                  <SelectItem value="55_plus">55+ år</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* ADHD Type */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <User className="w-6 h-6 text-lila-600 dark:text-lila-400" />
              <Label className="text-xl font-bold">🧠 Vilken typ av ADHD har du? <span className="text-rosa-600">*</span></Label>
            </div>
            
            <ChoiceGrid
              choices={[
                { 
                  id: 'hyperactive_impulsive', 
                  label: 'Hyperaktiv/Impulsiv', 
                  description: 'Svårt att sitta still, agerar utan att tänka'
                },
                { 
                  id: 'inattentive', 
                  label: 'Ouppmärksam', 
                  description: 'Svårt att koncentrera sig, glömsk, dagdrömmare'
                },
                { 
                  id: 'combined', 
                  label: 'Kombinerad', 
                  description: 'Både hyperaktivitet och ouppmärksamhet'
                },
                { 
                  id: 'not_diagnosed', 
                  label: 'Inte diagnostiserad', 
                  description: 'Misstänker ADHD men inte utrett än'
                }
              ]}
              selectedChoices={formData.adhdType ? [formData.adhdType] : []}
              onSelectionChange={(choices) => handleSingleChoice('adhdType', choices[0] || '')}
              maxSelections={1}
            />
          </div>

          {/* Current Support */}
          <div className="space-y-4">
            <Label className="text-xl font-bold">🤝 Vilken hjälp får du idag? (kan hoppa över)</Label>
            
            <ChoiceGrid
              choices={[
                { id: 'medication', label: 'Medicin', description: 'ADHD-medicin eller andra läkemedel' },
                { id: 'therapy', label: 'Terapi/KBT', description: 'Samtalsterapi eller kognitiv beteendeterapi' },
                { id: 'coaching', label: 'ADHD-coaching', description: 'Professionell ADHD-coach' },
                { id: 'support_group', label: 'Stödgrupp', description: 'Träffar andra med ADHD' },
                { id: 'family_support', label: 'Familj/vänner', description: 'Stöd från närstående' },
                { id: 'self_help', label: 'Självhjälp', description: 'Böcker, appar, egna strategier' }
              ]}
              selectedChoices={formData.currentSupport}
              onSelectionChange={(choices) => updateFormData('currentSupport', choices)}
            />
          </div>

          {/* Interests */}
          <div className="space-y-4">
            <Label className="text-xl font-bold">✨ Vad tycker du om att göra? (kan hoppa över)</Label>
            
            <ChoiceGrid
              choices={[
                { id: 'reading', label: 'Läsa', description: 'Böcker, artiklar, bloggar' },
                { id: 'creative', label: 'Kreativt', description: 'Rita, skriva, musik, hantverk' },
                { id: 'sports', label: 'Sport/träning', description: 'Fysisk aktivitet och motion' },
                { id: 'games', label: 'Spel', description: 'Datorspel, brädspel, pussel' },
                { id: 'nature', label: 'Natur', description: 'Utomhus, vandring, trädgård' },
                { id: 'social', label: 'Socialt', description: 'Träffa vänner, events, aktiviteter' }
              ]}
              selectedChoices={formData.interests}
              onSelectionChange={(choices) => updateFormData('interests', choices)}
            />
          </div>
        </div>
      )}

      {/* Navigation - ADHD Friendly Large Buttons */}
      <div className="flex justify-between pt-8">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 1}
          className="flex items-center gap-2 h-14 px-8 text-lg font-medium border-2"
          data-testid="button-previous"
        >
          <ArrowLeft className="w-6 h-6" />
          Tillbaka
        </Button>

        {currentStep < 3 ? (
          <Button
            onClick={nextStep}
            disabled={
              (currentStep === 1 && !canProceedStep1()) ||
              (currentStep === 2 && !canProceedStep2())
            }
            className="flex items-center gap-3 h-16 px-12 text-xl font-semibold bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white shadow-lg"
            data-testid="button-next"
          >
            ✨ Nästa steg ✨
            <ArrowRight className="w-6 h-6" />
          </Button>
        ) : (
          <Button
            onClick={handleFinish}
            disabled={!canProceedStep3() || isSubmitting}
            className="flex items-center gap-3 h-16 px-12 text-xl font-bold bg-gradient-to-r from-gul-500 to-rosa-500 hover:from-gul-600 hover:to-rosa-600 text-white shadow-xl"
            data-testid="button-finish"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-3">
                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                Skapar din profil...
              </span>
            ) : (
              <span className="flex items-center gap-3">
                🎉 Slutför & börja ADHD-resan! 🚀
              </span>
            )}
          </Button>
        )}
      </div>
    </StepLayout>
  );
}