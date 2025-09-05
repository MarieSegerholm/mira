import { Switch, Route } from "wouter";
import { queryClient } from "@/lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CookieBanner } from "@/components/CookieBanner";
import ErrorBoundary from "@/components/ErrorBoundary";
import { 
  registerAnalyticsScript, 
  registerPersonalizationScript, 
  registerMarketingScript,
  registerNecessaryScript 
} from "@/lib/scriptGating";
import { useEffect, lazy, Suspense } from "react";
import { applyThemeFeatureFlag } from "@/lib/featureFlags";
import { useAuth } from "@/hooks/useAuth";

// Critical pages loaded immediately for better UX
import Login from "@/pages/login";
import Home from "@/pages/home";
import Widget from "@/pages/widget";

// All other pages lazy loaded for better performance
const NotFound = lazy(() => import("@/pages/not-found"));
const Privacy = lazy(() => import("@/pages/privacy"));
const Terms = lazy(() => import("@/pages/terms"));
const CookiePolicy = lazy(() => import("@/pages/cookie-policy"));
const Signup = lazy(() => import("@/pages/signup"));
const Consent = lazy(() => import("@/pages/consent"));
const PrivacySettingsPage = lazy(() => import("@/pages/privacy-settings"));
const Onboarding = lazy(() => import("@/pages/onboarding"));
const Dashboard = lazy(() => import("@/pages/dashboard"));
const SimpleDashboard = lazy(() => import("@/pages/simple-dashboard"));
const FocusPage = lazy(() => import("@/pages/focus"));
const CyclePage = lazy(() => import("@/pages/cycle"));
const EmergencyPage = lazy(() => import("@/pages/emergency"));
const ChatPage = lazy(() => import("@/pages/chat"));
const QuizPage = lazy(() => import("@/pages/quiz"));
const ToolsPage = lazy(() => import("@/pages/tools"));
const ToolsDebugPage = lazy(() => import("@/pages/tools-debug"));
const HistoryPage = lazy(() => import("@/pages/history"));
const InteraktivaVerktyg = lazy(() => import("@/pages/interaktiva-verktyg"));
const SmartPacklista = lazy(() => import("@/pages/verktyg/packlista"));
const MikrostegTool = lazy(() => import("@/pages/verktyg/mikrosteg"));
const RutinerTool = lazy(() => import("@/pages/verktyg/rutiner"));
const EtikettMaker = lazy(() => import("@/pages/verktyg/etiketter"));
const StadschemaPro = lazy(() => import("@/pages/verktyg/stadschema-pro"));
const MatsedelWizard = lazy(() => import("@/pages/verktyg/matsedel-wizard"));
const KassakokEnkelt = lazy(() => import("@/pages/verktyg/kassabok-enkelt"));
const Familjekalender = lazy(() => import("@/pages/verktyg/familjekalender"));
const Energibalans = lazy(() => import("@/pages/verktyg/energibalans"));
const MatvanorPlus = lazy(() => import("@/pages/verktyg/matvanor-plus"));
const InteraktivDagplanner = lazy(() => import("@/pages/verktyg/interaktiv-dagplanner"));
const SpecialVerktyg = lazy(() => import("@/pages/specialverktyg"));
const CommunityPage = lazy(() => import("@/pages/community"));
const Settings = lazy(() => import("@/pages/settings"));
const DesignSystem = lazy(() => import("@/pages/design-system"));
const MetricsPanel = lazy(() => import("@/metrics/panel").then(m => ({ default: m.MetricsPanel })));
const Subscribe = lazy(() => import("@/pages/subscribe"));
const Checkout = lazy(() => import("@/pages/checkout"));
const SubscriptionSuccess = lazy(() => import("@/pages/subscription-success"));
const PricingPage = lazy(() => import("@/pages/pricing"));
const ThankYouPage = lazy(() => import("@/pages/thank-you"));
const CancelledPage = lazy(() => import("@/pages/cancelled"));

// Import accessibility check in development
if (process.env.NODE_ENV === 'development') {
  import('@/lib/a11y/check');
}

function Router() {
  const { user, loading } = useAuth();
  
  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen hero-gradient flex items-center justify-center">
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
    '/onboarding',
    '/subscribe',
    '/checkout',
    '/subscription-success',
    '/privacy',
    '/terms',
    '/cookie-policy',
  ];
  
  const currentPath = window.location.pathname;
  const isPublicRoute = publicRoutes.includes(currentPath);
  
  
  // If user is not authenticated and not on a public route, show login
  // But allow some grace time for demo/guest users to be set up
  if (!user && !isPublicRoute && !loading) {
    return <Login />;
  }
  
  const LoadingFallback = () => (
    <div className="min-h-screen hero-gradient flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-blue-600 font-medium">Laddar...</p>
      </div>
    </div>
  );

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Switch>
        <Route path="/" component={() => <Home />} />
        <Route path="/widget" component={() => <Widget />} />
        <Route path="/login" component={() => <Login />} />
        <Route path="/signup" component={Signup} />
        <Route path="/consent" component={Consent} />
        <Route path="/onboarding" component={Onboarding} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/simple-dashboard" component={SimpleDashboard} />
        <Route path="/focus" component={FocusPage} />
        <Route path="/cycle" component={CyclePage} />
        <Route path="/emergency" component={EmergencyPage} />
        <Route path="/chat" component={ChatPage} />
        <Route path="/chatta" component={ChatPage} />
        <Route path="/quiz" component={QuizPage} />
        <Route path="/tools" component={ToolsPage} />
        <Route path="/tools-debug" component={ToolsDebugPage} />
        <Route path="/history" component={HistoryPage} />
        <Route path="/interaktiva-verktyg" component={InteraktivaVerktyg} />
        <Route path="/community" component={CommunityPage} />
        <Route path="/systerhood" component={CommunityPage} />
        <Route path="/verktyg/packlista" component={SmartPacklista} />
        <Route path="/verktyg/mikrosteg" component={MikrostegTool} />
        <Route path="/verktyg/rutiner" component={RutinerTool} />
        <Route path="/verktyg/stadning" component={StadschemaPro} />
        <Route path="/specialverktyg" component={SpecialVerktyg} />
        <Route path="/verktyg/matsedel" component={MatsedelWizard} />
        <Route path="/settings" component={Settings} />
        <Route path="/privacy-settings" component={PrivacySettingsPage} />
        <Route path="/design-system" component={DesignSystem} />
        <Route path="/verktyg/ekonomi" component={KassakokEnkelt} />
        <Route path="/verktyg/familjeschema" component={Familjekalender} />
        <Route path="/verktyg/aktivitetsbalans" component={Energibalans} />
        <Route path="/verktyg/etiketter" component={EtikettMaker} />
        <Route path="/verktyg/matvanor" component={MatvanorPlus} />
        <Route path="/verktyg/interaktiv-dagplanner" component={InteraktivDagplanner} />
        <Route path="/dev/metrics" component={MetricsPanel} />
        <Route path="/subscribe" component={Subscribe} />
        <Route path="/checkout" component={Checkout} />
        <Route path="/subscription-success" component={SubscriptionSuccess} />
        <Route path="/priser" component={PricingPage} />
        <Route path="/tack" component={ThankYouPage} />
        <Route path="/avbrutet" component={CancelledPage} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/terms" component={Terms} />
        <Route path="/cookie-policy" component={CookiePolicy} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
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
        // CSRF protection, session management, security headers
        // Basic error reporting (anonymized)
      `
    });

  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
          <CookieBanner />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
