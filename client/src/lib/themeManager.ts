// Theme management for Mira
const THEME_KEY = 'mira-calm-theme';
const TAB_KEY = 'mira-active-tab';

export type Theme = 'normal' | 'calm' | 'focus';

export function loadTheme(): Theme {
  if (typeof window === 'undefined') return 'normal';
  return (localStorage.getItem(THEME_KEY) as Theme) || 'normal';
}

export function saveTheme(theme: Theme): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(THEME_KEY, theme);
}

export function applyTheme(theme: Theme): void {
  if (typeof window === 'undefined') return;
  
  const html = document.documentElement;
  
  // Remove all theme classes first
  html.removeAttribute('data-calm');
  html.removeAttribute('data-focus');
  html.classList.remove('calm', 'focus');
  
  if (theme === 'calm') {
    html.setAttribute('data-calm', 'true');
    html.classList.add('calm'); // Keep for backward compatibility
  } else if (theme === 'focus') {
    html.setAttribute('data-focus', 'true');
    html.classList.add('focus');
  }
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