// [MIRA-TOOLS] Systematisk funktionstest av alla komponenter
export function runSystematicFunctionTest() {
  console.log('🧪 SYSTEMATISK FUNKTIONSTEST STARTAR...');
  
  const tests = [
    // Navigation tests
    {
      name: 'Navigation till signup',
      test: () => {
        const signupLink = document.querySelector('[href="/signup"]') as HTMLElement;
        return signupLink ? 'Hittad' : 'Saknas';
      }
    },
    
    // Formulär tests
    {
      name: 'Registreringsformulär fält',
      test: () => {
        const firstName = document.querySelector('[data-testid="input-firstName"]');
        const lastName = document.querySelector('[data-testid="input-lastName"]');
        const email = document.querySelector('[data-testid="input-email"]');
        const password = document.querySelector('[data-testid="input-password"]');
        const submit = document.querySelector('[data-testid="button-signup"]');
        
        const fields = { firstName, lastName, email, password, submit };
        const missing = Object.entries(fields)
          .filter(([key, el]) => !el)
          .map(([key]) => key);
          
        return missing.length === 0 ? 'Alla fält finns' : `Saknar: ${missing.join(', ')}`;
      }
    },
    
    // Onboarding tests  
    {
      name: 'Onboarding komponenter',
      test: () => {
        const choices = document.querySelectorAll('[data-testid^="choice-"]');
        const nextBtn = document.querySelector('[data-testid="button-next"]');
        const backBtn = document.querySelector('[data-testid="button-back"]');
        
        return `Valkort: ${choices.length}, Nästa: ${nextBtn ? 'Ja' : 'Nej'}, Tillbaka: ${backBtn ? 'Ja' : 'Nej'}`;
      }
    },
    
    // Tema tests
    {
      name: 'Tema-system',
      test: () => {
        const htmlElement = document.documentElement;
        const themeAttr = htmlElement.getAttribute('data-theme');
        const darkMode = htmlElement.classList.contains('dark');
        
        return `Tema: ${themeAttr || 'Inget'}, Dark mode: ${darkMode ? 'På' : 'Av'}`;
      }
    },
    
    // LocalStorage tests
    {
      name: 'LocalStorage status',
      test: () => {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key) keys.push(key);
        }
        return `${keys.length} nycklar: ${keys.slice(0, 3).join(', ')}${keys.length > 3 ? '...' : ''}`;
      }
    },
    
    // Cookie tests
    {
      name: 'Cookies status', 
      test: () => {
        const cookies = document.cookie.split(';').filter(c => c.trim());
        return `${cookies.length} cookies aktiva`;
      }
    },
    
    // Kontrasttest
    {
      name: 'Synlig text kontrast',
      test: () => {
        const textElements = document.querySelectorAll('p, h1, h2, h3, label, button, span');
        let lowContrast = 0;
        let total = 0;
        
        textElements.forEach(el => {
          if (el.textContent?.trim() && (el as HTMLElement).offsetParent) {
            total++;
            const styles = window.getComputedStyle(el as HTMLElement);
            const textColor = styles.color;
            const bgColor = styles.backgroundColor;
            
            // Enkel kontrastcheck
            if (isLowContrast(textColor, bgColor)) {
              lowContrast++;
            }
          }
        });
        
        return `${lowContrast}/${total} element med låg kontrast`;
      }
    }
  ];
  
  console.log('📊 TESTRESULTAT:');
  tests.forEach(({ name, test }) => {
    try {
      const result = test();
      console.log(`✓ ${name}: ${result}`);
    } catch (error) {
      console.log(`❌ ${name}: FEL - ${error}`);
    }
  });
  
  console.log('🧪 FUNKTIONSTEST SLUTFÖRD');
}

function isLowContrast(textColor: string, bgColor: string): boolean {
  // Förenklad kontrastcheck - returnera true för möjliga problem
  if (textColor.includes('gray') && bgColor.includes('gray')) return true;
  if (textColor.includes('400') && bgColor.includes('800')) return true; 
  return false;
}

// Auto-run när sidan laddas - bara på relevanta sidor
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
    // Kör bara funktionstest på sidor där det är relevant
    const currentPath = window.location.pathname;
    const relevantPaths = ['/onboarding', '/signup', '/tools', '/interaktiva-verktyg'];
    
    if (relevantPaths.some(path => currentPath.includes(path))) {
      console.log('🧪 SYSTEMATISK FUNKTIONSTEST STARTAR...');
      setTimeout(runSystematicFunctionTest, 2000);
    } else {
      console.log('🧪 Hoppar över funktionstest - inte relevant för denna sida:', currentPath);
    }
  });
}