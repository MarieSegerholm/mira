import { useState, useEffect } from "react";
import { Memory, type UserPrefs } from "@/lib/memory";
import { toast } from "@/hooks/use-toast";

/**
 * Hook för att hantera användarpreferenser
 */
export function useUserPreferences() {
  const [preferences, setPreferences] = useState<UserPrefs | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Ladda preferenser vid mount
  useEffect(() => {
    loadPreferences();
  }, []);
  
  const loadPreferences = async () => {
    try {
      setIsLoading(true);
      const prefs = await Memory.getPrefs();
      setPreferences(prefs);
      
      // Applicera tema om det finns
      if (prefs?.theme?.calm) {
        document.documentElement.classList.add("calm");
        document.documentElement.setAttribute("data-calm", "true");
      }
    } catch (error) {
      console.error("Failed to load user preferences:", error);
      toast({
        title: "Kunde inte ladda inställningar",
        description: "Standardinställningar används.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const updateTheme = async (theme: Partial<UserPrefs['theme']>) => {
    try {
      const currentPrefs = preferences || {};
      const newTheme = {
        ...currentPrefs.theme,
        ...theme
      };
      
      const updatedPrefs = await Memory.setPrefs({ theme: newTheme });
      setPreferences(updatedPrefs);
      
      // Applicera tema direkt
      if (theme.calm !== undefined) {
        if (theme.calm) {
          document.documentElement.classList.add("calm");
          document.documentElement.setAttribute("data-calm", "true");
        } else {
          document.documentElement.classList.remove("calm");
          document.documentElement.removeAttribute("data-calm");
        }
      }
      
      return true;
    } catch (error) {
      console.error("Failed to update theme:", error);
      toast({
        title: "Kunde inte spara tema",
        description: "Försök igen senare.",
        variant: "destructive"
      });
      return false;
    }
  };
  
  const updatePreferences = async (prefs: Partial<UserPrefs>) => {
    try {
      const updatedPrefs = await Memory.setPrefs(prefs);
      setPreferences(updatedPrefs);
      return true;
    } catch (error) {
      console.error("Failed to update preferences:", error);
      toast({
        title: "Kunde inte spara inställningar",
        description: "Försök igen senare.",
        variant: "destructive"
      });
      return false;
    }
  };
  
  return {
    preferences,
    isLoading,
    updateTheme,
    updatePreferences,
    refreshPreferences: loadPreferences
  };
}