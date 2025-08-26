// Mira Interaktiva Verktyg - ADHD-optimerad översiktssida
import React, { useState } from 'react';
import { Link } from 'wouter';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

// ADHD-optimerat: Bara 3 huvudval först
const POPULAR_TOOLS = [
  {
    id: 'packlista',
    name: '🎒 Smart Packlista',
    description: 'Packa smart med mallar - bara klicka och bocka!',
    features: ['3 färdiga profiler', '2-klick start'],
    path: '/verktyg/packlista',
    color: 'from-blue-400 to-purple-500'
  },
  {
    id: 'mikrosteg',
    name: '🚀 2-Minuters Start',
    description: 'Fastnat? Dela upp i mikro-steg och börja direkt',
    features: ['Instant motivation', 'Inga val att göra'],
    path: '/verktyg/mikrosteg',
    color: 'from-green-400 to-teal-500'
  },
  {
    id: 'rutiner',
    name: '⏰ Smarta Rutiner',
    description: 'Morgon/kväll-rutiner med automatiska timers',
    features: ['Inga beslut', 'Bara följa med'],
    path: '/verktyg/rutiner',
    color: 'from-purple-400 to-pink-500'
  }
];

const MORE_TOOLS = [
  {
    id: 'stadning',
    name: '🧹 Städschema Pro',
    description: 'Veckovy + årsöversikt med återkommande uppgifter',
    path: '/verktyg/stadning'
  },
  {
    id: 'matsedel',
    name: '🍽️ Matsedel Wizard',
    description: '7-dagars plan med auto-inköpslista',
    path: '/verktyg/matsedel'
  },
  {
    id: 'ekonomi',
    name: '💰 Kassabok Enkelt',
    description: 'Enkel kassabok med kategorier och summering',
    path: '/verktyg/ekonomi'
  },
  {
    id: 'familjeschema',
    name: '👨‍👩‍👧‍👦 Familjekalender',
    description: 'Delad kalender med färgkodning per person',
    path: '/verktyg/familjeschema'
  },
  {
    id: 'aktivitetsbalans',
    name: '⚖️ Energibalans',
    description: 'Daglig energireflektion med heatmap',
    path: '/verktyg/aktivitetsbalans'
  },
  {
    id: 'etiketter',
    name: '🏷️ Etikett-Maker',
    description: 'Generera snygga etiketter med ikoner',
    path: '/verktyg/etiketter'
  },
  {
    id: 'matvanor',
    name: '🥗 Matvanor Plus',
    description: 'Vanetracker med smarta nudges',
    path: '/verktyg/matvanor'
  }
];

export default function InteraktivaVerktyg() {
  const [showMore, setShowMore] = useState(false);
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent mb-4">
          🎯 Välj ett verktyg
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-2">
          <strong>ADHD-tips:</strong> Börja med ett verktyg nedan. Alla är enkla att komma igång med!
        </p>
        <p className="text-sm text-gray-500 max-w-xl mx-auto">
          💡 Tveka inte - alla verktyg fungerar både digitalt och som utskrift
        </p>
      </div>

      {/* Populära verktyg - ADHD-optimerat: Max 3 val */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-center mb-6 text-purple-800">
          ⭐ Börja här - mest populära
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {POPULAR_TOOLS.map((tool) => (
            <Card key={tool.id} className="p-6 text-center hover:shadow-xl transition-all duration-300 group border-2 border-purple-200">
              <Link href={tool.path} className="block">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r ${tool.color} flex items-center justify-center text-2xl text-white shadow-lg group-hover:scale-110 transition-transform`}>
                  {tool.name.split(' ')[0]}
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-800 group-hover:text-purple-600 transition-colors">
                  {tool.name.replace(/^\S+\s/, '')}
                </h3>
                <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                  {tool.description}
                </p>
                <div className="flex flex-wrap gap-1 justify-center mb-4">
                  {tool.features.map((feature, index) => (
                    <span key={index} className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                      {feature}
                    </span>
                  ))}
                </div>
                <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold">
                  Börja nu →
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </div>

      {/* Visa mer-knapp */}
      <div className="text-center mb-8">
        <Button 
          onClick={() => setShowMore(!showMore)}
          variant="outline"
          className="px-8 py-3 text-purple-700 border-purple-300 hover:bg-purple-50"
        >
          {showMore ? '👆 Visa mindre' : '👇 Visa fler verktyg'} ({MORE_TOOLS.length} till)
        </Button>
      </div>

      {/* Fler verktyg - endast när användaren klickar */}
      {showMore && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-center mb-6 text-gray-700">
            🔧 Fler specialverktyg
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-90">
            {MORE_TOOLS.map((tool) => (
              <Card key={tool.id} className="p-4 hover:shadow-lg transition-all duration-300 group">
                <Link href={tool.path} className="block">
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-purple-600 transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-gray-600 mb-3 text-sm">
                    {tool.description}
                  </p>
                  <div className="text-xs font-medium text-purple-600 group-hover:text-purple-800">
                    Öppna verktyg →
                  </div>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ADHD-vänlig information */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded-lg border-2 border-green-200">
        <h3 className="text-lg font-semibold mb-4 text-center text-green-800">
          🧠 ADHD-tips för att komma igång
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="bg-white p-4 rounded-lg">
            <strong className="text-green-700">✅ Fastnat? Starta här:</strong>
            <ul className="mt-2 space-y-1 text-gray-700">
              <li>• Välj <strong>Smart Packlista</strong> för snabbstart</li>
              <li>• Eller <strong>2-Minuters Start</strong> om du kör fast</li>
              <li>• Klicka bara - inget att tänka på!</li>
            </ul>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <strong className="text-blue-700">🎯 Så enkelt funkar det:</strong>
            <ul className="mt-2 space-y-1 text-gray-700">
              <li>• Allt sparas automatiskt</li>
              <li>• Fungerar offline i din webbläsare</li>
              <li>• Skriv ut när du vill ha papper</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}