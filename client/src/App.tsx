import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CookieBanner } from "@/components/CookieBanner";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Widget from "@/pages/widget";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import CookiePolicy from "@/pages/cookie-policy";

// Import accessibility check in development
if (process.env.NODE_ENV === 'development') {
  import('@/lib/a11y/check');
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/widget" component={Widget} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/cookie-policy" component={CookiePolicy} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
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
