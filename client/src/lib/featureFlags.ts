/**
 * Feature flags för UI/UX uppdateringar
 * Default: false för alla nya UI-förändringar
 */

export interface FeatureFlags {
  UI_THEMING_ENABLED: boolean;
}

// Feature flags från environment eller localStorage
const getFeatureFlag = (key: string, defaultValue: boolean = false): boolean => {
  // Kolla först environment variabel
  const envKey = `VITE_${key}`;
  const envValue = import.meta.env[envKey];
  if (envValue !== undefined) {
    return envValue === 'true' || envValue === true;
  }
  
  // Kolla sedan localStorage (för dev/test)
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(`feature_${key}`);
    if (stored !== null) {
      return stored === 'true';
    }
  }
  
  return defaultValue;
};

export const featureFlags: FeatureFlags = {
  UI_THEMING_ENABLED: getFeatureFlag('UI_THEMING_ENABLED', false)
};

// Helper för att sätta feature flag i localStorage (för test)
export const setFeatureFlag = (key: keyof FeatureFlags, value: boolean) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(`feature_${key}`, String(value));
    // Uppdatera runtime värdet också
    featureFlags[key] = value;
  }
};

// Helper för att applicera theming baserat på feature flag
export const applyThemeFeatureFlag = () => {
  if (typeof window === 'undefined') return;
  
  const root = document.documentElement;
  
  if (featureFlags.UI_THEMING_ENABLED) {
    root.classList.add('new-theme-enabled');
    console.log('🎨 New UI theme enabled via feature flag');
  } else {
    root.classList.remove('new-theme-enabled');
    console.log('🎨 Using original theme (feature flag OFF)');
  }
};