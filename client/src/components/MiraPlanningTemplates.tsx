// [MIRA-TOOLS] Stable SSR Component for Mira Planning Templates
import React from 'react';

interface PlanningTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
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
    url: '/verktyg/dagplanner-print.html',
    filename: 'dagplanner-print.html'
  },
  {
    id: 'veckoschema',
    name: 'Veckoschema',
    description: 'Strukturera veckan timme för timme med ADHD-anpassad layout',
    icon: '📅',
    url: '/verktyg/veckoschema-print.html',
    filename: 'veckoschema-print.html'
  },
  {
    id: 'budget',
    name: 'Budget',
    description: 'Få koll på inkomster och utgifter med ADHD-buffert',
    icon: '💰',
    url: '/verktyg/budget-print.html',
    filename: 'budget-print.html'
  },
  {
    id: 'matsedel-inkop',
    name: 'Matsedel & inköp',
    description: 'Planera måltider och handla smart utan stress',
    icon: '🥗',
    url: '/verktyg/matsedel-print.html',
    filename: 'matsedel-print.html'
  },
  {
    id: 'packlista',
    name: 'Packlista',
    description: 'Glöm inget på resor med strukturerad checklista',
    icon: '🎒',
    url: '/verktyg/packlista-print.html',
    filename: 'packlista-print.html'
  },
  {
    id: 'vanor-tracker',
    name: 'Vana-tracker',
    description: 'Följ dina vanor i 30 dagar med visuell framsteg',
    icon: '✅',
    url: '/verktyg/vanor-tracker-print.html',
    filename: 'vanor-tracker-print.html'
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
            className="glass-card p-6 rounded-xl border border-purple-200 hover:border-purple-400 hover:shadow-lg transition-all duration-300 group cursor-pointer"
            data-testid={`template-${template.id}`}
          >
            <div className="text-4xl mb-4 text-center group-hover:scale-110 transition-transform">
              {template.icon}
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-3 text-center group-hover:text-purple-600 transition-colors">
              {template.name}
            </h3>
            <p className="text-gray-600 text-sm mb-4 text-center leading-relaxed">
              {template.description}
            </p>
            <div className="text-center text-xs text-purple-600 font-semibold bg-purple-50 py-2 px-3 rounded-lg group-hover:bg-purple-100 transition-colors">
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
          
          <button 
            className="mt-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300"
            onClick={() => window.location.href = '/interaktiva-verktyg'}
            data-mira-cta="primary"
          >
            Se alla interaktiva verktyg →
          </button>
        </div>
      </div>
    </section>
  );
}