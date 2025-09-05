// [MIRA-TOOLS] Stable SSR Component for Mira Planning Templates
import React from 'react';

interface PlanningTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: 'blue' | 'yellow' | 'green' | 'red' | 'purple';
  url: string;
  filename: string;
}

// [MIRA-TOOLS] Static data - always available, no async loading
const MIRA_PLANNING_TEMPLATES: PlanningTemplate[] = [
  {
    id: 'dagplanner',
    name: 'Daglig planner',
    description: 'Prioritera dagens viktigaste uppgifter och energihantering',
    icon: '📅',
    color: 'blue',
    url: '/verktyg/dagplanner-print.html',
    filename: 'dagplanner-print.html'
  },
  {
    id: 'veckoschema',
    name: 'Veckoschema',
    description: 'Strukturera veckan timme för timme med ADHD-anpassad layout',
    icon: '📅',
    color: 'blue',
    url: '/verktyg/veckoschema-print.html',
    filename: 'veckoschema-print.html'
  },
  {
    id: 'budget',
    name: 'Budget',
    description: 'Få koll på inkomster och utgifter med ADHD-buffert',
    icon: '💰',
    color: 'yellow',
    url: '/verktyg/budget-print.html',
    filename: 'budget-print.html'
  },
  {
    id: 'matsedel-inkop',
    name: 'Matsedel & inköp',
    description: 'Planera måltider och handla smart utan stress',
    icon: '🥗',
    color: 'green',
    url: '/verktyg/matsedel-print.html',
    filename: 'matsedel-print.html'
  },
  {
    id: 'packlista',
    name: 'Packlista',
    description: 'Glöm inget på resor med strukturerad checklista',
    icon: '🎒',
    color: 'red',
    url: '/verktyg/packlista-print.html',
    filename: 'packlista-print.html'
  },
  {
    id: 'vanor-tracker',
    name: 'Vana-tracker',
    description: 'Följ dina vanor i 30 dagar med visuell framsteg',
    icon: '✅',
    color: 'green',
    url: '/verktyg/vanor-tracker-print.html',
    filename: 'vanor-tracker-print.html'
  },
  {
    id: 'stad-rutin',
    name: 'Städ- & rutinchecklista',
    description: 'Dagliga, veckovis och månadsvis rutiner - små steg som blir gjorda',
    icon: '🧹',
    color: 'blue',
    url: '/verktyg/stad-rutin.html',
    filename: 'stad-rutin.html'
  },
  {
    id: 'morgon-kvall',
    name: 'Morgon- & kvällsrutin',
    description: 'Starta lugnt, avsluta mjukt – två tydliga checklistor',
    icon: '🌅',
    color: 'yellow',
    url: '/verktyg/morgon-kvall.html',
    filename: 'morgon-kvall.html'
  },
  {
    id: 'humor-cykel',
    name: 'Humör- & cykelspårning',
    description: 'Se mönster i mående och energi över cykeln',
    icon: '🌙',
    color: 'purple',
    url: '/verktyg/humor-cykel.html',
    filename: 'humor-cykel.html'
  },
  {
    id: 'snabbguide-tidsblock',
    name: 'Snabbguide tidsblockering',
    description: 'Lär dig dela upp dagen i block och undvik vanliga fällor',
    icon: '⏰',
    color: 'red',
    url: '/verktyg/snabbguide-tidsblock.html',
    filename: 'snabbguide-tidsblock.html'
  },
  {
    id: 'allt-i-ett',
    name: 'Allt-i-ett',
    description: 'Alla mallar samlade – klart att skriva ut',
    icon: '📖',
    color: 'purple',
    url: '/verktyg/allt-i-ett.html',
    filename: 'allt-i-ett.html'
  }
];

// [MIRA-TOOLS] Main Component
export default function MiraPlanningTemplates() {
  return (
    <section className="space-y-8" data-section="mira-planners" data-mira-artifact="planning-templates">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent mb-4">
          📋 Planeringsmallar för ADHD
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Enkla, utskrivbara verktyg som ger dig struktur, fokus och lugn – steg för steg. 
          Klicka för att öppna mallen och skriv ut direkt som PDF.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MIRA_PLANNING_TEMPLATES.map((template) => (
          <a
            key={template.id}
            href={template.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`glass-card p-6 rounded-xl border hover:shadow-lg transition-all duration-300 group cursor-pointer
              ${template.color === 'blue' ? 'border-blue-200 hover:border-blue-400' : ''}
              ${template.color === 'yellow' ? 'border-yellow-200 hover:border-yellow-400' : ''}
              ${template.color === 'green' ? 'border-green-200 hover:border-green-400' : ''}
              ${template.color === 'red' ? 'border-red-200 hover:border-red-400' : ''}
              ${template.color === 'purple' ? 'border-purple-200 hover:border-purple-400' : ''}
            `}
            data-testid={`template-${template.id}`}
          >
            <div className="text-4xl mb-4 text-center group-hover:scale-110 transition-transform">
              {template.icon}
            </div>
            <h3 className={`text-xl font-bold mb-3 text-center transition-colors
              ${template.color === 'blue' ? 'text-blue-600 group-hover:text-blue-700' : ''}
              ${template.color === 'yellow' ? 'text-yellow-600 group-hover:text-yellow-700' : ''}
              ${template.color === 'green' ? 'text-green-600 group-hover:text-green-700' : ''}
              ${template.color === 'red' ? 'text-red-600 group-hover:text-red-700' : ''}
              ${template.color === 'purple' ? 'text-purple-600 group-hover:text-purple-700' : ''}
            `}>
              {template.name}
            </h3>
            <p className={`text-sm mb-4 text-center leading-relaxed
              ${template.color === 'blue' ? 'text-blue-500' : ''}
              ${template.color === 'yellow' ? 'text-yellow-500' : ''}
              ${template.color === 'green' ? 'text-green-500' : ''}
              ${template.color === 'red' ? 'text-red-500' : ''}
              ${template.color === 'purple' ? 'text-purple-500' : ''}
            `}>
              {template.description}
            </p>
            <div className={`text-center text-xs font-semibold py-2 px-3 rounded-lg transition-colors
              ${template.color === 'blue' ? 'text-blue-600 bg-blue-50 group-hover:bg-blue-100' : ''}
              ${template.color === 'yellow' ? 'text-yellow-600 bg-yellow-50 group-hover:bg-yellow-100' : ''}
              ${template.color === 'green' ? 'text-green-600 bg-green-50 group-hover:bg-green-100' : ''}
              ${template.color === 'red' ? 'text-red-600 bg-red-50 group-hover:bg-red-100' : ''}
              ${template.color === 'purple' ? 'text-purple-600 bg-purple-50 group-hover:bg-purple-100' : ''}
            `}>
              📄 Öppna & skriv ut som PDF
            </div>
          </a>
        ))}
      </div>
      
      <div className="text-center mt-8">
        <div className="glass-card p-6 max-w-2xl mx-auto rounded-xl border border-blue-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            💡 Så här använder du mallarna
          </h3>
          <div className="space-y-2 text-sm text-gray-600">
            <p>1. Klicka på en mall för att öppna den i ny flik</p>
            <p>2. Tryck Ctrl+P (eller Cmd+P på Mac) för att skriva ut som PDF</p>
            <p>3. Välj "Spara som PDF" för digital version eller skriv ut på papper</p>
            <p>4. Mallarna är optimerade för A4-format och utskrift</p>
          </div>
          
          <div className="flex gap-3 justify-center">
            <button 
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
              onClick={() => window.location.href = '/interaktiva-verktyg'}
              data-mira-cta="primary"
            >
              🛠️ Interaktiva verktyg
            </button>
            <button 
              className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-2 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all duration-300"
              onClick={() => window.location.href = '/verktyg/interaktiv-dagplanner'}
              data-mira-cta="secondary"
            >
              ✨ Prova interaktiv dagplanner
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}