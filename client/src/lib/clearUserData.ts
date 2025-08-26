// [MIRA-TOOLS] Rensa alla användardata för ny start
export function clearAllUserData() {
  const keysToRemove = [
    'user_profile',
    'demo_user',
    'stats-demo-user-1756168910903',
    'memory-demo-user-1756168910903',
    'cycle_data_demo-user-1756168910903',
    'conversation_history',
    'chat_messages',
    'MIRA_CALM_MODE',
    'theme',
    'user_preferences',
    'demo_auth'
  ];
  
  // Rensa alla relevanta localStorage keys
  keysToRemove.forEach(key => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn('Could not remove localStorage key:', key);
    }
  });
  
  // Rensa alla keys som börjar med 'demo-user-'
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && (
        key.startsWith('demo-user-') || 
        key.startsWith('stats-') ||
        key.startsWith('memory-') ||
        key.startsWith('cycle_data_')
      )) {
        localStorage.removeItem(key);
      }
    }
  } catch (e) {
    console.warn('Could not clear demo keys');
  }
  
  console.log('🔄 Alla användardata rensade - börjar från början');
}