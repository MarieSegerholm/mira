// [MIRA-TOOLS] setCalmMode
export function setCalmMode(isCalm: boolean) {
  const el = document.documentElement;
  el.setAttribute('data-theme', isCalm ? 'calm' : 'normal');
  try { localStorage.setItem('MIRA_CALM_MODE', isCalm ? '1' : '0'); } catch {}
}

// [MIRA-TOOLS] getCalmMode
export function getCalmMode(): boolean {
  try {
    return localStorage.getItem('MIRA_CALM_MODE') === '1';
  } catch {
    return false;
  }
}

// [MIRA-TOOLS] init DISABLED - using new light/dark theme system instead
// if (typeof window !== 'undefined' && !document.documentElement.hasAttribute('data-theme')) {
//   const saved = localStorage.getItem('MIRA_CALM_MODE');
//   setCalmMode(saved === '1');
// }