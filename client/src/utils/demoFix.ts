// [MIRA-TOOLS] Demo-läge fix för onboarding
export function fixDemoOnboarding() {
  console.log('🔧 DEMO FIX: Skapar temp_user_id för onboarding...');
  
  // Skapa temp_user_id baserat på demo user
  const demoUser = localStorage.getItem('supabase_demo_user');
  let tempId = `demo-temp-${Date.now()}`;
  
  if (demoUser) {
    const userData = JSON.parse(demoUser);
    tempId = userData.id || tempId;
  }
  
  localStorage.setItem('temp_user_id', tempId);
  console.log('✅ temp_user_id skapad:', tempId);
  
  // Kontrollera att vi har allt som behövs
  const hasTemp = localStorage.getItem('temp_user_id');
  const hasDemo = localStorage.getItem('supabase_demo_user');
  
  console.log('📊 Status efter fix:');
  console.log('- temp_user_id:', hasTemp ? '✅' : '❌');
  console.log('- demo_user:', hasDemo ? '✅' : '❌');
  
  if (hasTemp) {
    console.log('🎉 Onboarding borde fungera nu!');
    console.log('🔄 Ladda om sidan för att se onboarding-formuläret');
  }
  
  return { success: !!hasTemp, tempId };
}

// Auto-fix när denna fil importeras
if (typeof window !== 'undefined') {
  // Kör fix efter en kort delay
  setTimeout(() => {
    const needsFix = !localStorage.getItem('temp_user_id') && 
                     localStorage.getItem('supabase_demo_user');
    
    if (needsFix) {
      console.log('🚨 DEMO FIX BEHÖVS - Kör automatisk fix...');
      fixDemoOnboarding();
    }
  }, 500);
}

// Manuell export för konsol-användning
if (typeof window !== 'undefined') {
  (window as any).fixDemoOnboarding = fixDemoOnboarding;
}