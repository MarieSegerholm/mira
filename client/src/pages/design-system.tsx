import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Heart, Settings, AlertCircle, Check, X } from "lucide-react";
import { featureFlags } from "@/lib/featureFlags";

export default function DesignSystem() {
  const isNewTheme = featureFlags.UI_THEMING_ENABLED;
  
  return (
    <div className="min-h-screen gradient-bg">
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        
        {/* Header */}
        <div className="mb-8">
          <Link href="/settings">
            <Button 
              variant="outline" 
              size="sm"
              className="mb-4"
              data-testid="button-back-settings"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka till inställningar
            </Button>
          </Link>
          
          <h1 className="text-3xl font-bold text-white mb-2">
            Design System Preview
          </h1>
          <p className="text-white/80">
            {isNewTheme 
              ? "🎨 Nytt tema aktivt (Feature Flag ON)" 
              : "🎨 Original tema (Feature Flag OFF)"
            }
          </p>
        </div>
        
        {/* Button Variants */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Knappar</CardTitle>
            <CardDescription>
              Alla knappvarianter med nya design tokens
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Primary Buttons */}
            <div className="space-y-2">
              <p className="text-sm font-medium mb-2">Primary (CTA)</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" size="sm">
                  <Check className="w-4 h-4" />
                  Small
                </Button>
                <Button variant="primary">
                  <Heart className="w-4 h-4" />
                  Default
                </Button>
                <Button variant="primary" size="lg">
                  Large Button
                </Button>
                <Button variant="primary" disabled>
                  Disabled
                </Button>
              </div>
            </div>
            
            {/* Secondary Buttons */}
            <div className="space-y-2">
              <p className="text-sm font-medium mb-2">Secondary</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary">
                  <Settings className="w-4 h-4" />
                  Secondary
                </Button>
                <Button variant="secondary" disabled>
                  Disabled
                </Button>
              </div>
            </div>
            
            {/* Outline Buttons */}
            <div className="space-y-2">
              <p className="text-sm font-medium mb-2">Outline</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline">
                  <X className="w-4 h-4" />
                  Outline
                </Button>
                <Button variant="outline" disabled>
                  Disabled
                </Button>
              </div>
            </div>
            
            {/* Ghost Buttons */}
            <div className="space-y-2">
              <p className="text-sm font-medium mb-2">Ghost</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost">Ghost</Button>
                <Button variant="ghost" disabled>Disabled</Button>
              </div>
            </div>
            
            {/* Destructive Buttons */}
            <div className="space-y-2">
              <p className="text-sm font-medium mb-2">Destructive</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="destructive">
                  <AlertCircle className="w-4 h-4" />
                  Delete
                </Button>
                <Button variant="destructive" disabled>
                  Disabled
                </Button>
              </div>
            </div>
            
            {/* Link Buttons */}
            <div className="space-y-2">
              <p className="text-sm font-medium mb-2">Link</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="link">Link Style</Button>
                <Button variant="link" disabled>Disabled</Button>
              </div>
            </div>
            
            {/* Icon Buttons */}
            <div className="space-y-2">
              <p className="text-sm font-medium mb-2">Icon Only</p>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" size="icon">
                  <Heart className="w-5 h-5" />
                </Button>
                <Button variant="outline" size="icon">
                  <Settings className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon">
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Standard Card</CardTitle>
              <CardDescription>
                Ett kort med nya design tokens
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>Detta är innehållet i kortet. Design tokens ger konsekvent spacing och färger.</p>
              <div className="mt-4 flex gap-2">
                <Button variant="primary" size="sm">Åtgärd</Button>
                <Button variant="outline" size="sm">Avbryt</Button>
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Glass Card</CardTitle>
              <CardDescription>
                Med glass-card klassen
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>Glass effect kombinerat med design tokens för en modern look.</p>
              <div className="mt-4">
                <Button variant="secondary" className="w-full">
                  Full Width Button
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Typography Scales */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Typografi</CardTitle>
            <CardDescription>
              Text storlekar enligt design tokens
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="new-theme-enabled:text-[var(--text-4xl)]">
              4XL - Stor rubrik
            </div>
            <div className="new-theme-enabled:text-[var(--text-3xl)]">
              3XL - Sektion rubrik
            </div>
            <div className="new-theme-enabled:text-[var(--text-2xl)]">
              2XL - Underrubrik
            </div>
            <div className="new-theme-enabled:text-[var(--text-xl)]">
              XL - Stor text
            </div>
            <div className="new-theme-enabled:text-[var(--text-lg)]">
              LG - Medium stor text
            </div>
            <div className="new-theme-enabled:text-[var(--text-base)]">
              Base - Normal text (16px)
            </div>
            <div className="new-theme-enabled:text-[var(--text-sm)]">
              SM - Liten text
            </div>
            <div className="new-theme-enabled:text-[var(--text-xs)]">
              XS - Extra liten text
            </div>
          </CardContent>
        </Card>
        
        {/* Form Components */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Formulärkomponenter</CardTitle>
            <CardDescription>
              Input, textarea och switch med design tokens
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Input Fields */}
            <div className="space-y-2">
              <Label htmlFor="email">E-post</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="din@email.se"
                data-testid="input-email"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="message">Meddelande</Label>
              <Textarea 
                id="message" 
                placeholder="Skriv ditt meddelande här..."
                data-testid="textarea-message"
              />
            </div>
            
            {/* Switch */}
            <div className="flex items-center space-x-2">
              <Switch id="notifications" data-testid="switch-notifications" />
              <Label htmlFor="notifications">Aktivera notifikationer</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch id="dark-mode" disabled data-testid="switch-dark-mode" />
              <Label htmlFor="dark-mode">Mörkt läge (disabled)</Label>
            </div>
          </CardContent>
        </Card>
        
        {/* Color Palette */}
        <Card>
          <CardHeader>
            <CardTitle>Färgpalett</CardTitle>
            <CardDescription>
              FokusNu färger från design tokens
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <div className="w-full h-20 rounded-lg new-theme-enabled:bg-[var(--color-accent)]"></div>
                <p className="text-sm font-medium">Accent (Lila)</p>
                <p className="text-xs opacity-75">Primary CTA</p>
              </div>
              <div className="space-y-2">
                <div className="w-full h-20 rounded-lg new-theme-enabled:bg-[var(--color-accent-2)]"></div>
                <p className="text-sm font-medium">Accent 2 (Turkos)</p>
                <p className="text-xs opacity-75">Secondary</p>
              </div>
              <div className="space-y-2">
                <div className="w-full h-20 rounded-lg new-theme-enabled:bg-[var(--color-accent-3)]"></div>
                <p className="text-sm font-medium">Accent 3 (Rosa)</p>
                <p className="text-xs opacity-75">Highlight</p>
              </div>
              <div className="space-y-2">
                <div className="w-full h-20 rounded-lg new-theme-enabled:bg-[var(--color-success)]"></div>
                <p className="text-sm font-medium">Success</p>
                <p className="text-xs opacity-75">Bekräftelse</p>
              </div>
              <div className="space-y-2">
                <div className="w-full h-20 rounded-lg new-theme-enabled:bg-[var(--color-warning)]"></div>
                <p className="text-sm font-medium">Warning</p>
                <p className="text-xs opacity-75">Varning</p>
              </div>
              <div className="space-y-2">
                <div className="w-full h-20 rounded-lg new-theme-enabled:bg-[var(--color-error)]"></div>
                <p className="text-sm font-medium">Error</p>
                <p className="text-xs opacity-75">Fel/Destruktiv</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Dialog & Navigation sektion */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Dialog & Navigation</CardTitle>
            <CardDescription>
              Modaler och navigation med design tokens
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm font-medium text-green-800 mb-2">✅ Uppdaterade komponenter:</p>
              <div className="grid grid-cols-2 gap-2 text-sm text-green-700">
                <div>• Dialog</div>
                <div>• AlertDialog</div>
                <div>• NavigationMenu</div>
                <div>• Touch targets</div>
              </div>
            </div>
            
            <p className="text-sm text-gray-600">
              📝 Design tokens för modaler och navigation:
            </p>
            <div className="grid grid-cols-2 gap-4 text-sm text-gray-700">
              <ul className="space-y-1">
                <li>• <code>var(--color-bg)</code> - Modal bakgrund</li>
                <li>• <code>var(--color-muted)</code> - Border färg</li>
                <li>• <code>var(--spacing)</code> - Padding</li>
                <li>• <code>var(--radius)</code> - Border radius</li>
              </ul>
              <ul className="space-y-1">
                <li>• <code>var(--shadow-card)</code> - Skuggor</li>
                <li>• <code>var(--touch-target)</code> - Min höjd</li>
                <li>• <code>var(--transition-fast)</code> - Animationer</li>
                <li>• <code>var(--text-lg/sm)</code> - Typografi</li>
              </ul>
            </div>
          </CardContent>
        </Card>
        
        {/* Info Box */}
        <div className="mt-8 p-4 bg-white/10 rounded-lg">
          <h3 className="font-semibold text-white mb-2">Om Design Tokens</h3>
          <p className="text-sm text-white/80">
            Design tokens säkerställer konsekvent design genom hela applikationen.
            Alla komponenter använder samma färger, storlekar och spacing.
            {isNewTheme 
              ? " Nya temat är aktivt och använder FokusNu:s designspecifikation."
              : " Aktivera feature flag i Settings för att se det nya temat."}
          </p>
        </div>
        
      </div>
    </div>
  );
}