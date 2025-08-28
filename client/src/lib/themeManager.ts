// Theme management for Mira
const THEME_KEY = 'mira-calm-theme';
const TAB_KEY = 'mira-active-tab';

export type Theme = 'normal' | 'calm';

export const themes = {
  normal: {
    background: '#0f1226',
    text: '#ffffff',
    accent: '#21d2c4'
  },
  calm: {
    background: '#F8FAFC',   // ljus, lugn
    surface: '#FFFFFF',
    text: '#0F172A',
    subtle: '#334155',
    border: '#64748B',       // bättre kontrast
    accent: '#0E7490',
    accentStrong: '#1E40AF',
    focusRing: '#1E3A8A'
  }
} as const;

export function loadTheme(): Theme {
  if (typeof window === 'undefined') return 'normal';
  return (localStorage.getItem(THEME_KEY) as Theme) || 'normal';
}

export function saveTheme(theme: Theme): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(THEME_KEY, theme);
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

export function loadActiveTab(): string {
  if (typeof window === 'undefined') return 'idag';
  
  // Check URL first
  const urlParams = new URLSearchParams(window.location.search);
  const urlTab = urlParams.get('tab');
  if (urlTab) return urlTab;
  
  // Fall back to localStorage
  return localStorage.getItem(TAB_KEY) || 'idag';
}

export function saveActiveTab(tab: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TAB_KEY, tab);
  
  // Update URL without reload
  const url = new URL(window.location.href);
  url.searchParams.set('tab', tab);
  window.history.replaceState({}, '', url.toString());
}