import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Palette, Eye, Zap } from "lucide-react";
import { featureFlags, setFeatureFlag, applyThemeFeatureFlag } from "@/lib/featureFlags";
import { useUserPreferences } from "../hooks/useUserPreferences";
import { toast } from "@/hooks/use-toast";

export default function Settings() {
  const [uiThemeEnabled, setUiThemeEnabled] = useState(featureFlags.UI_THEMING_ENABLED);
  const { preferences, updateTheme } = useUserPreferences();
  const [calmMode, setCalmMode] = useState(preferences?.theme?.calm ?? false);
  
  // Handle UI theme toggle (feature flag)
  const handleUiThemeToggle = (checked: boolean) => {
    setUiThemeEnabled(checked);
    setFeatureFlag('UI_THEMING_ENABLED', checked);
    applyThemeFeatureFlag();
    
    toast({
      title: checked ? "Nytt UI-tema aktiverat" : "Original UI återställt",
      description: checked 
        ? "Det nya temat med förbättrad tillgänglighet är nu aktivt."
        : "Originaltemat har återställts.",
    });
    
    // Reload för att tillämpa ändringarna helt
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };
  
  // Handle calm mode toggle (existing functionality)
  const handleCalmModeToggle = async (checked: boolean) => {
    setCalmMode(checked);
    await updateTheme({ calm: checked });
    
    const root = document.documentElement;
    if (checked) {
      root.classList.add("calm");
      root.setAttribute("data-calm", "true");
    } else {
      root.classList.remove("calm");
      root.removeAttribute("data-calm");
    }
    
    toast({
      title: checked ? "Lugnt läge aktiverat" : "Lugnt läge avaktiverat",
      description: checked 
        ? "Reducerad rörelse och högre kontrast för bättre fokus."
        : "Normal visning återställd.",
    });
  };
  
  return (
    <div className="min-h-screen gradient-bg">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="glass-card hover:bg-white/20"
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-white">Inställningar</h1>
        </div>
        
        {/* Feature Flag Section - Development Only */}
        {import.meta.env.DEV && (
          <Card className="glass-card mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Zap className="w-5 h-5" />
                Utvecklingsfunktioner
              </CardTitle>
              <CardDescription className="text-white/80">
                Experimentella funktioner för testning
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label 
                  htmlFor="ui-theme-toggle" 
                  className="flex flex-col gap-1 text-white"
                >
                  <span className="font-medium">Nytt UI-tema (Feature Flag)</span>
                  <span className="text-sm text-white/70">
                    Aktivera det nya designsystemet med förbättrad WCAG AA-compliance
                  </span>
                </Label>
                <Switch
                  id="ui-theme-toggle"
                  checked={uiThemeEnabled}
                  onCheckedChange={handleUiThemeToggle}
                  aria-label="Växla nytt UI-tema"
                />
              </div>
              
              {uiThemeEnabled && (
                <div className="space-y-3">
                  <div className="p-3 bg-white/10 rounded-lg text-sm text-white/90">
                    ⚠️ Feature flag aktiv: Nytt tema tillämpas efter omladdning.
                    Alla ändringar är isolerade och kan återställas genom att stänga av flaggan.
                  </div>
                  <Link href="/design-system">
                    <Button 
                      variant="secondary" 
                      className="w-full"
                      data-testid="button-view-design-system"
                    >
                      <Palette className="w-4 h-4 mr-2" />
                      Visa Design System Preview
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        )}
        
        {/* Accessibility Settings */}
        <Card className="glass-card mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Eye className="w-5 h-5" />
              Tillgänglighet
            </CardTitle>
            <CardDescription className="text-white/80">
              Anpassa gränssnittet för dina behov
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label 
                htmlFor="calm-mode-toggle" 
                className="flex flex-col gap-1 text-white"
              >
                <span className="font-medium">Lugnt läge</span>
                <span className="text-sm text-white/70">
                  Minskar animationer och ökar kontrast för WCAG AA
                </span>
              </Label>
              <Switch
                id="calm-mode-toggle"
                checked={calmMode}
                onCheckedChange={handleCalmModeToggle}
                aria-label="Växla lugnt läge"
              />
            </div>
          </CardContent>
        </Card>
        
        {/* Theme Settings */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Palette className="w-5 h-5" />
              Utseende
            </CardTitle>
            <CardDescription className="text-white/80">
              Anpassa färger och tema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div 
                  className="p-4 rounded-lg border-2 border-white/20 cursor-pointer hover:border-white/40 transition-colors"
                  onClick={() => document.documentElement.classList.remove("dark")}
                >
                  <div className="w-full h-20 bg-gradient-to-br from-pink-300 to-purple-400 rounded mb-2"></div>
                  <p className="text-sm font-medium text-white">Ljust tema</p>
                  <p className="text-xs text-white/60">Standard gradient</p>
                </div>
                <div 
                  className="p-4 rounded-lg border-2 border-white/20 cursor-pointer hover:border-white/40 transition-colors"
                  onClick={() => document.documentElement.classList.add("dark")}
                >
                  <div className="w-full h-20 bg-gradient-to-br from-slate-800 to-slate-900 rounded mb-2"></div>
                  <p className="text-sm font-medium text-white">Mörkt tema</p>
                  <p className="text-xs text-white/60">Skonsamt för ögonen</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Info about WCAG compliance */}
        <div className="mt-8 p-4 bg-white/10 rounded-lg">
          <h3 className="font-semibold text-white mb-2">Om tillgänglighet</h3>
          <p className="text-sm text-white/80">
            Mira följer WCAG 2.1 AA-standarder för tillgänglighet. 
            Detta säkerställer att appen är användbar för personer med olika funktionsvariationer,
            inklusive ADHD, synnedsättning och motoriska svårigheter.
          </p>
        </div>
        
      </div>
    </div>
  );
}