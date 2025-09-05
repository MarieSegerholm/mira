// [MIRA-TOOLS] robust mount v2.1
(() => {
  const LOG = (msg, ...args) => (localStorage.getItem('MIRA_TOOLS_DEBUG') === '1') && console.info('[MIRA-TOOLS]', msg, ...args);

  // Stoppa dubbelkörning
  if (window.__MIRA_TOOLS_MOUNTED__) { LOG('redetected, bailout'); return; }
  window.__MIRA_TOOLS_MOUNTED__ = false;

  // Konfig
  const TRY_FOR_MS = 8000, INTERVAL = 150;

  const TOOLS = [
    {icon:"📅", title:"Veckoschema", slug:"veckoschema", desc:"Strukturera veckan timme för timme och följ upp ditt mående. Med Miras veckoschema får du en tydlig överblick."},
    {icon:"🗒️", title:"Daglig planner", slug:"dagplanner", desc:"Prioritera dagens viktigaste och håll fokus i tidsblock med plats för pauser."},
    {icon:"💰", title:"Budget", slug:"budget", desc:"Få koll på inkomster, utgifter och sparmål – enkelt och överskådligt."},
    {icon:"🥗", title:"Matsedel + inköpslista", slug:"matsedel-inkop", desc:"Planera veckans måltider och gör handlingen snabb och stressfri."},
    {icon:"🎒", title:"Packlista", slug:"packlista", desc:"Glöm inget – weekend, jobbresa eller semester."},
    {icon:"🧹", title:"Städ- & rutinchecklista", slug:"stad-rutin", desc:"Dagligen, veckovis och månadsvis – små steg som blir gjorda."},
    {icon:"🌅", title:"Morgon- & kvällsrutin", slug:"morgon-kvall", desc:"Starta lugnt, avsluta mjukt – två tydliga checklistor."},
    {icon:"🌙", title:"Humör- & cykelspårning", slug:"humor-cykel", desc:"Se mönster i mående och energi över cykeln."},
    {icon:"✅", title:"Vana-tracker", slug:"vanor-tracker", desc:"Följ vanor 4 veckor och belöna 80% uppnått."},
    {icon:"⏰", title:"Snabbguide tidsblockering", slug:"snabbguide-tidsblock", desc:"Lär dig dela upp dagen i block och undvik vanliga fällor."},
    {icon:"📖", title:"Allt-i-ett", slug:"allt-i-ett", desc:"Alla mallar samlade – klart att skriva ut."}
  ];

  // Baspath-säker länk (stöder ev. base-tag eller basePath)
  const BASE = (document.querySelector('base')?.getAttribute('href')) || '/';
  const path = (p) => new URL(p.replace(/^\/+/, ''), location.origin + BASE).pathname;

  function findVerktygPanel() {
    // Först försök hitta via specifika ID:n och data-attribut
    let panel = document.getElementById('verktyg-page')
        || document.querySelector('[data-tab-panel="verktyg"]')
        || document.querySelector('[data-tab="verktyg"]')
        || document.getElementById('verktyg')
        || document.querySelector('.tab-panel.verktyg');
    
    if (panel) {
      LOG('found panel via selector', panel.id || panel.className);
      return panel;
    }
    
    // Hitta baserat på h1-text som innehåller "ADHD Verktygskit" eller "Verktyg"
    const h = Array.from(document.querySelectorAll('h1,h2'))
      .find(el => {
        const text = el.textContent || '';
        return /verktyg|ADHD\s*Verktygskit/i.test(text);
      });
    
    if (h) {
      // Hitta närmaste container
      panel = h.closest('section,main,div,article') || h.parentElement;
      LOG('found via heading', h.textContent, panel);
      return panel;
    }
    
    // Fallback: leta efter container-klasser
    panel = document.querySelector('.container, .page-container, main, #root > div, [class*="page"]');
    if (panel) {
      LOG('fallback container found', panel.className);
    }
    
    return panel;
  }

  function ensureCssLinked() {
    if (document.getElementById('mira-tools-css-link')) return;
    // För CSP: använd <link> istället för inline <style> när möjligt
    const link = document.createElement('link');
    link.id = 'mira-tools-css-link';
    link.rel = 'stylesheet';
    link.href = path('/styles/verktyg/app.css');
    document.head.appendChild(link);
  }

  function ensureMinimalFallbackCss() {
    if (document.getElementById('mira-tools-fallback-style')) return;
    const s = document.createElement('style');
    s.id = 'mira-tools-fallback-style';
    s.textContent = `
      /* [MIRA-TOOLS] minimal fallback – lokal scope */
      #mira-tools-planners { border-radius:16px; padding:1rem; margin-top:1rem; }
      .mira-tools-tagline{ color:#4b5563; font-size:.95rem; margin-top:.25rem; }
      .mira-tools-intro{ color:#4b5563; margin-top:.5rem; }
      .mira-tools-grid{ display:grid; gap:1.25rem; grid-template-columns: repeat(auto-fit, minmax(260px,1fr)); margin-top:1rem; }
      .mira-tools-card{ border:1px solid #e5e7eb; border-radius:12px; background:#fff; padding:1rem; }
      .mira-tools-card h3{ margin:.5rem 0; font-weight:600; }
      .mira-tools-card p{ color:#4b5563; }
      .mira-tools-actions .btn{ display:inline-block; padding:.5rem 1rem; border-radius:8px; text-decoration:none; font-weight:600; }
    `;
    document.head.appendChild(s);
  }

  function buildCard({icon,title,slug,desc}) {
    const a = document.createElement('a');
    a.href = path(`/verktyg/${slug}.html`);
    a.className = 'mira-tools-card';
    a.setAttribute('role','listitem');
    a.setAttribute('aria-label', `Öppna ${title}`);
    
    // Create elements safely without innerHTML
    const iconDiv = document.createElement('div');
    iconDiv.className = 'mira-tools-icon';
    iconDiv.setAttribute('aria-hidden', 'true');
    iconDiv.style.fontSize = '1.6rem';
    iconDiv.textContent = icon;
    
    const h3 = document.createElement('h3');
    h3.textContent = title;
    
    const p = document.createElement('p');
    p.textContent = desc;
    
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'mira-tools-actions';
    const btnSpan = document.createElement('span');
    btnSpan.className = 'btn';
    btnSpan.textContent = 'Öppna';
    actionsDiv.appendChild(btnSpan);
    
    // Assemble the card
    a.appendChild(iconDiv);
    a.appendChild(h3);
    a.appendChild(p);
    a.appendChild(actionsDiv);
    
    return a;
  }

  function createSection() {
    const section = document.createElement('section');
    section.id = 'mira-tools-planners';
    section.className = 'mira-tools-root';
    section.innerHTML = `
      <h2>Planeringsmallar (Mira ADHD-verktyg)</h2>
      <p class="mira-tools-tagline">Enkla verktyg som ger dig struktur, fokus och lugn – steg för steg.</p>
      <p class="mira-tools-intro">
        Här hittar du utskrivbara och ifyllbara mallar som hjälper dig planera och få översikt på ett ADHD-vänligt sätt.
        Alla mallar följer Miras design och kan skrivas ut i A4-format.
      </p>
      <div class="mira-tools-grid" role="list"></div>
    `;
    const grid = section.querySelector('.mira-tools-grid');
    TOOLS.forEach(t => grid.appendChild(buildCard(t)));
    return section;
  }

  function insertAfter(panel) {
    const sec = createSection();
    
    // Specifik logik för React Tools-sidan
    if (panel.id === 'verktyg-page' || panel.classList.contains('container')) {
      // Sätt in direkt efter header-sektionen med h1
      const header = panel.querySelector('h1');
      if (header) {
        const headerContainer = header.closest('div');
        if (headerContainer) {
          headerContainer.insertAdjacentElement('afterend', sec);
          LOG('inserted after header');
          return;
        }
      }
      
      // Fallback: lägg in före första grid/main content
      const grid = panel.querySelector('.grid, .lg\\:col-span-3, [class*="grid"]');
      if (grid) {
        grid.insertAdjacentElement('beforebegin', sec);
        LOG('inserted before grid');
        return;
      }
    }
    
    // Ursprunglig logik för andra sidor
    const anchor = Array.from(panel.querySelectorAll('h2,h3'))
      .find(el => /kalendersynkronisering/i.test(el.textContent || ''));
    const target = anchor?.closest('section,div,article') || panel;
    target.insertAdjacentElement(anchor ? 'afterend' : 'beforeend', sec);
    LOG('inserted with fallback logic');
  }

  function mount() {
    if (window.__MIRA_TOOLS_MOUNTED__) return true;
    const panel = findVerktygPanel();
    if (!panel) return false;

    // CSS
    ensureCssLinked();
    ensureMinimalFallbackCss();

    // Redan där?
    if (document.getElementById('mira-tools-planners')) {
      window.__MIRA_TOOLS_MOUNTED__ = true;
      LOG('exists, done');
      return true;
    }

    insertAfter(panel);
    window.__MIRA_TOOLS_MOUNTED__ = true;
    LOG('mounted OK');
    return true;
  }

  function runWithDeadline() {
    const start = performance.now();
    const timer = setInterval(() => {
      if (mount() || performance.now() - start > TRY_FOR_MS) {
        clearInterval(timer);
        obs?.disconnect();
      }
    }, INTERVAL);

    // Reagera på SPA/flikväxling men stäng av när klart
    const obs = new MutationObserver(() => {
      if (window.__MIRA_TOOLS_MOUNTED__) { obs.disconnect(); return; }
      mount();
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });

    document.addEventListener('visibilitychange', () => {
      if (!window.__MIRA_TOOLS_MOUNTED__ && document.visibilityState === 'visible') mount();
    }, { once: false });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runWithDeadline, { once: true });
  } else {
    runWithDeadline();
  }
})();