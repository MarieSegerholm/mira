// [MIRA-TOOLS] Fullständig reset av alla användardata och cookies
export function clearAllUserData() {
  console.log('🧹 FULLSTÄNDIG RESET - Rensar allt från början...');
  
  // 1. Rensa ALLA localStorage keys
  try {
    const keysToKeep = ['theme-boot-timestamp']; // Behåll bara tema-boot
    const allKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && !keysToKeep.includes(key)) {
        allKeys.push(key);
      }
    }
    allKeys.forEach(key => localStorage.removeItem(key));
    console.log('✅ localStorage rensad');
  } catch (e) {
    console.warn('Could not clear localStorage:', e);
  }
  
  // 2. Rensa ALLA sessionStorage keys
  try {
    sessionStorage.clear();
    console.log('✅ sessionStorage rensad');
  } catch (e) {
    console.warn('Could not clear sessionStorage:', e);
  }
  
  // 3. Rensa ALLA cookies
  try {
    document.cookie.split(";").forEach(cookie => {
      const eqPos = cookie.indexOf("=");
      const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
      // Rensa för flera domäner och paths
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${window.location.hostname}`;
    });
    console.log('✅ Cookies rensade');
  } catch (e) {
    console.warn('Could not clear cookies:', e);
  }
  
  // 4. Rensa IndexedDB om det finns
  try {
    if ('indexedDB' in window) {
      indexedDB.databases().then(databases => {
        databases.forEach(db => {
          if (db.name) {
            indexedDB.deleteDatabase(db.name);
          }
        });
      });
      console.log('✅ IndexedDB rensad');
    }
  } catch (e) {
    console.warn('Could not clear IndexedDB:', e);
  }
  
  // 5. Rensa service worker cache om det finns
  try {
    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => {
          caches.delete(name);
        });
      });
      console.log('✅ Service Worker cache rensad');
    }
  } catch (e) {
    console.warn('Could not clear cache:', e);
  }
  
  console.log('🔄 KOMPLETT RESET KLAR - Som en helt ny besökare!');
}

// Enklare funktion för bara användardata (inte cookies)
export function clearUserDataOnly() {
  const keysToRemove = [
    'user_profile',
    'demo_user', 
    'conversation_history',
    'chat_messages',
    'user_preferences',
    'demo_auth',
    'temp_user_id',
    'onboarding_completed'
  ];
  
  keysToRemove.forEach(key => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn('Could not remove localStorage key:', key);
    }
  });
  
  // Rensa alla demo-user relaterade keys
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
  
  console.log('🔄 Användardata rensade');
}