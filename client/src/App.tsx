import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CookieBanner } from "@/components/CookieBanner";
import { 
  registerAnalyticsScript, 
  registerPersonalizationScript, 
  registerMarketingScript,
  registerNecessaryScript 
} from "@/lib/scriptGating";
import { useEffect } from "react";
import { applyThemeFeatureFlag } from "@/lib/featureFlags";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Widget from "@/pages/widget";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import CookiePolicy from "@/pages/cookie-policy";
import Signup from "@/pages/signup";
import Consent from "@/pages/consent";
import PrivacySettingsPage from "@/pages/privacy-settings";
import Onboarding from "@/pages/onboarding";
import Dashboard from "@/pages/dashboard";
import DemoReset from "@/pages/demo-reset";
import Login from "@/pages/login";
import FocusPage from "@/pages/focus";
import CyclePage from "@/pages/cycle";
import EmergencyPage from "@/pages/emergency";
import ChatPage from "@/pages/chat";
import QuizPage from "@/pages/quiz";
import ToolsPage from "@/pages/tools";
import ToolsDebugPage from "@/pages/tools-debug";
import HistoryPage from "@/pages/history";
import InteraktivaVerktyg from "@/pages/interaktiva-verktyg";
import SmartPacklista from "@/pages/verktyg/packlista";
import MikrostegTool from "@/pages/verktyg/mikrosteg";
import RutinerTool from "@/pages/verktyg/rutiner";
import { PlaceholderTool } from "@/pages/verktyg/placeholder";
import EtikettMaker from "@/pages/verktyg/etiketter";
import CommunityPage from "@/pages/community";
import { MetricsPanel } from "@/metrics/panel";
import Settings from "./pages/settings";
import DesignSystem from "@/pages/design-system";

// Import accessibility check in development
if (process.env.NODE_ENV === 'development') {
  import('@/lib/a11y/check');
}

function Router() {
  const { user, loading } = useAuth();
  
  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-violet-50 to-blue-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-blue-600 font-medium">Laddar din profil...</p>
        </div>
      </div>
    );
  }
  
  // Public routes that don't require authentication
  const publicRoutes = [
    '/widget',
    '/signup', 
    '/login',
    '/privacy',
    '/terms',
    '/cookie-policy',
    '/demo-reset'
  ];
  
  const currentPath = window.location.pathname;
  const isPublicRoute = publicRoutes.includes(currentPath);
  
  console.log('Router debug:', { currentPath, isPublicRoute, hasUser: !!user });
  
  // If user is not authenticated and not on a public route, show login
  if (!user && !isPublicRoute) {
    console.log('Redirecting to login because user not authenticated and not on public route');
    return <Login />;
  }
  
  return (
    <Switch>
      <Route path="/" component={() => <Home />} />
      <Route path="/widget" component={() => <Widget />} />
      <Route path="/signup" component={() => <Signup />} />
      <Route path="/consent" component={() => <Consent />} />
      <Route path="/onboarding" component={() => <Onboarding />} />
      <Route path="/dashboard" component={() => <Dashboard />} />
      <Route path="/demo-reset" component={() => <DemoReset />} />
      <Route path="/login" component={() => <Login />} />
      <Route path="/focus" component={() => <FocusPage />} />
      <Route path="/cycle" component={() => <CyclePage />} />
      <Route path="/emergency" component={() => <EmergencyPage />} />
      <Route path="/chat" component={() => <ChatPage />} />
      <Route path="/chatta" component={() => <ChatPage />} />
      <Route path="/quiz" component={() => <QuizPage />} />
      <Route path="/tools" component={() => <ToolsPage />} />
      <Route path="/tools-debug" component={() => <ToolsDebugPage />} />
      <Route path="/history" component={() => <HistoryPage />} />
      <Route path="/interaktiva-verktyg" component={() => <InteraktivaVerktyg />} />
      <Route path="/community" component={() => <CommunityPage />} />
      <Route path="/systerhood" component={() => <CommunityPage />} />
      <Route path="/verktyg/packlista" component={() => <SmartPacklista />} />
      <Route path="/verktyg/mikrosteg" component={() => <MikrostegTool />} />
      <Route path="/verktyg/rutiner" component={() => <RutinerTool />} />
      <Route path="/verktyg/stadning" component={() => <PlaceholderTool 
        title="Städschema Pro" 
        subtitle="Veckovy + årsöversikt med återkommande uppgifter"
        icon="🧹"
        toolId="stadning"
        description="Städschema Pro-verktyget är under utveckling. Det kommer hjälpa dig planera städning utan att bli överväldigad."
        features={['Rums-uppdelning', 'Tidsestimat', 'Säsongsstädning', 'Auto-påminnelser']}
        adhdBenefits={['Struktur och rutin', 'Inga överväldigande listor', 'Flexibel planering', 'Belöningssystem']}
      />} />
      <Route path="/verktyg/matsedel" component={() => <PlaceholderTool 
        title="Matsedel Wizard" 
        subtitle="7-dagars plan med auto-inköpslista"
        icon="🍽️"
        toolId="matsedel"
        description="Matsedel Wizard-verktyget är under utveckling. Det kommer hjälpa dig planera måltider och handla smart."
        features={['7-dagars planering', 'Auto-inköpslista', 'Näringskoll', 'Rester-hantering']}
        adhdBenefits={['Färre måltidsbeslut', 'Struktur i vardagen', 'Mindre stress', 'Budget-kontroll']}
      />} />
      <Route path="/settings" component={() => <Settings />} />
      <Route path="/privacy-settings" component={() => <PrivacySettingsPage />} />
      <Route path="/design-system" component={() => <DesignSystem />} />
      <Route path="/verktyg/ekonomi" component={() => <PlaceholderTool 
        title="Kassabok Enkelt" 
        subtitle="Enkel kassabok med kategorier och summering"
        icon="💰"
        toolId="ekonomi"
        description="Kassabok Enkelt-verktyget är under utveckling. Det kommer hjälpa dig hålla koll på ekonomin utan komplex bokföring."
        features={['Enkel inmatning', 'Visuella rapporter', 'Budget-varningar', 'ADHD-buffert']}
        adhdBenefits={['Förenkla ekonomi', 'Visuell feedback', 'Stress-minskning', 'Impuls-kontroll']}
      />} />
      <Route path="/verktyg/familjeschema" component={() => <PlaceholderTool 
        title="Familjekalender" 
        subtitle="Delad kalender med färgkodning per person"
        icon="👨‍👩‍👧‍👦"
        toolId="familjeschema"
        description="Familjekalender-verktyget är under utveckling. Det kommer hjälpa hela familjen hålla koll på scheman."
        features={['Färgkodning', 'Delad access', 'Konflikt-varningar', 'Aktivitetsbalans']}
        adhdBenefits={['Familjeöversikt', 'Mindre glömska', 'Bättre planering', 'Stress-minskning']}
      />} />
      <Route path="/verktyg/aktivitetsbalans" component={() => <PlaceholderTool 
        title="Energibalans" 
        subtitle="Daglig energireflektion med heatmap"
        icon="⚖️"
        toolId="aktivitetsbalans"
        description="Energibalans-verktyget är under utveckling. Det kommer hjälpa dig förstå din energi och hitta balans."
        features={['Energispårning', 'Heatmap-visualisering', 'Personliga rekommendationer', 'Burnout-varning']}
        adhdBenefits={['Självkännedom', 'Burnout-prevention', 'Energioptimering', 'Mönsterigenkänning']}
      />} />
      <Route path="/verktyg/etiketter" component={() => <EtikettMaker />} />
      <Route path="/verktyg/matvanor" component={() => <PlaceholderTool 
        title="Matvanor Plus" 
        subtitle="Vanetracker med smarta nudges"
        icon="🥗"
        toolId="matvanor"
        description="Matvanor Plus-verktyget är under utveckling. Det kommer hjälpa dig skapa hållbara matvanor."
        features={['Vanetracking', 'Smarta påminnelser', 'Visuella streaks', 'Progressmätning']}
        adhdBenefits={['Vanebyggande', 'Positiv förstärkning', 'Långsiktig hälsa', 'ADHD-anpassad nutrition']}
      />} />
      <Route path="/dev/metrics" component={() => <MetricsPanel />} />
      <Route path="/privacy" component={() => <Privacy />} />
      <Route path="/terms" component={() => <Terms />} />
      <Route path="/cookie-policy" component={() => <CookiePolicy />} />
      <Route component={() => <NotFound />} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    // Apply feature flags on mount
    applyThemeFeatureFlag();
    // Register scripts that should only load with appropriate consent
    
    // Analytics scripts (require 'analysis' consent)
    registerAnalyticsScript({
      id: 'google-analytics',
      innerHTML: `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'GA_MEASUREMENT_ID', {
          anonymize_ip: true,
          cookie_flags: 'SameSite=None;Secure'
        });
      `
    });

    // Personalization scripts (require 'personalization' consent)  
    registerPersonalizationScript({
      id: 'user-preferences',
      innerHTML: `
        console.log('🎯 Loading personalization features');
        // Initialize adaptive ADHD coaching features
        // Load user preference system
        // Enable cycle tracking personalization
      `
    });

    // Marketing scripts (require 'marketing' consent)
    registerMarketingScript({
      id: 'facebook-pixel',
      innerHTML: `
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', 'PIXEL_ID');
        fbq('track', 'PageView');
      `
    });

    // Necessary scripts (always load)
    registerNecessaryScript({
      id: 'essential-functionality',
      innerHTML: `
        console.log('🔧 Loading essential scripts');
        // CSRF protection, session management, security headers
        // Basic error reporting (anonymized)
      `
    });

  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
        <CookieBanner />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
