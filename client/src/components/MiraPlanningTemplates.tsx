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
    <section className="mira-planners-section" data-section="mira-planners">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mira-text mb-4">
          📋 Planeringsmallar för ADHD
        </h2>
        <p className="mira-text-muted text-lg max-w-2xl mx-auto">
          Enkla, utskrivbara verktyg som ger dig struktur, fokus och lugn – steg för steg. 
          Klicka för att öppna mallen och skriv ut direkt som PDF.
        </p>
      </div>
      
      <div className="mira-tools-grid">
        {MIRA_PLANNING_TEMPLATES.map((template) => (
          <a
            key={template.id}
            href={template.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mira-planner-card"
            data-testid={`template-${template.id}`}
          >
            <div className="mira-planner-icon">{template.icon}</div>
            <h3 className="mira-planner-title">{template.name}</h3>
            <p className="mira-planner-description">{template.description}</p>
            <div className="mira-planner-download">📄 Öppna & skriv ut som PDF</div>
          </a>
        ))}
      </div>
      
      <div className="text-center mt-8">
        <div className="mira-card p-6 max-w-2xl mx-auto">
          <h3 className="text-lg font-semibold mira-text mb-3">
            💡 Så här använder du mallarna
          </h3>
          <div className="space-y-2 text-sm mira-text-muted">
            <p>1. Klicka på en mall för att öppna den i ny flik</p>
            <p>2. Tryck Ctrl+P (eller Cmd+P på Mac) för att skriva ut som PDF</p>
            <p>3. Välj "Spara som PDF" för digital version eller skriv ut på papper</p>
            <p>4. Mallarna är optimerade för A4-format och utskrift</p>
          </div>
        </div>
      </div>
    </section>
  );
}