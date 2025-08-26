// Mira Interaktiva Verktyg - Översiktssida
import React from 'react';
import { Link } from 'wouter';
import { Card } from '@/components/ui/card';

// Interaktiva verktyg med både skärm- och utskriftsfunktioner
const INTERACTIVE_TOOLS = [
  {
    id: 'packlista',
    name: '🎒 Smart Packlista',
    description: 'Dynamisk checklista med drag-&-släpp och sparade profiler',
    features: ['Resa, gym, barn-profiler', 'Drag & drop', 'Kom ihåg-funktioner'],
    path: '/verktyg/packlista'
  },
  {
    id: 'stadning',
    name: '🧹 Städschema Pro',
    description: 'Veckovy + årsöversikt med återkommande uppgifter',
    features: ['Tidsestimat per rum', 'Auto-påminnelser', 'Säsongsstädning'],
    path: '/verktyg/stadning'
  },
  {
    id: 'rutiner',
    name: '⏰ Smarta Rutiner',
    description: 'Morgon/kväll med tidsbudget och timer',
    features: ['Send till mobil/klocka', 'Anpassbar timing', 'Streak-tracking'],
    path: '/verktyg/rutiner'
  },
  {
    id: 'matsedel',
    name: '🍽️ Matsedel Wizard',
    description: '7-dagars plan med auto-inköpslista',
    features: ['Köpt-bockning i butik', 'Näringsbalans', 'Rester-hantering'],
    path: '/verktyg/matsedel'
  },
  {
    id: 'ekonomi',
    name: '💰 Kassabok Enkelt',
    description: 'Enkel kassabok med kategorier och summering',
    features: ['Visuella månadsrapporter', 'Budget-varningar', 'ADHD-buffert'],
    path: '/verktyg/ekonomi'
  },
  {
    id: 'familjeschema',
    name: '👨‍👩‍👧‍👦 Familjekalender',
    description: 'Delad kalender med färgkodning per person',
    features: ['Google Cal-synk', 'Konflikt-detection', 'Aktivitetsbalans'],
    path: '/verktyg/familjeschema'
  },
  {
    id: 'aktivitetsbalans',
    name: '⚖️ Energibalans',
    description: 'Daglig energireflektion med heatmap',
    features: ['Personliga rekommendationer', 'Trend-analys', 'Burnout-varning'],
    path: '/verktyg/aktivitetsbalans'
  },
  {
    id: 'mikrosteg',
    name: '🚀 2-Minuters Start',
    description: 'Mikro-steg guide för att komma igång',
    features: ['Smart uppdelning', 'Motivation-boost', 'Timer-integration'],
    path: '/verktyg/mikrosteg'
  },
  {
    id: 'etiketter',
    name: '🏷️ Etikett-Maker',
    description: 'Generera snygga etiketter med ikoner',
    features: ['A4-optimerat', 'Svensk text', 'Kategorisering'],
    path: '/verktyg/etiketter'
  },
  {
    id: 'matvanor',
    name: '🥗 Matvanor Plus',
    description: 'Vanetracker med smarta nudges',
    features: ['Visuella streaks', 'Glömde?-påminnelser', 'Progressmätning'],
    path: '/verktyg/matvanor'
  }
];

export default function InteraktivaVerktyg() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent mb-4">
          🎯 Interaktiva Mira-Verktyg
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Smarta, interaktiva verktyg som anpassar sig efter ditt ADHD. 
          Fungerar både digitalt och som utskriftsvänliga mallar.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {INTERACTIVE_TOOLS.map((tool) => (
          <Card key={tool.id} className="p-6 hover:shadow-lg transition-all duration-300 group">
            <Link href={tool.path} className="block">
              <h3 className="text-xl font-semibold mb-3 group-hover:text-purple-600 transition-colors">
                {tool.name}
              </h3>
              <p className="text-gray-600 mb-4 text-sm">
                {tool.description}
              </p>
              <div className="space-y-1">
                {tool.features.map((feature, index) => (
                  <div key={index} className="text-xs text-gray-500 flex items-center">
                    <span className="w-1.5 h-1.5 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full mr-2"></span>
                    {feature}
                  </div>
                ))}
              </div>
              <div className="mt-4 text-sm font-medium text-purple-600 group-hover:text-purple-800">
                Öppna verktyg →
              </div>
            </Link>
          </Card>
        ))}
      </div>

      <div className="bg-gradient-to-r from-pink-50 to-purple-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-3 text-center">
          💡 Så fungerar de interaktiva verktygen
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <div className="text-2xl mb-2">🖥️</div>
            <strong>Använd på skärmen</strong>
            <p className="text-gray-600 mt-1">Klicka, dra, spara data lokalt. Allt sparas automatiskt i din webbläsare.</p>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-2">🖨️</div>
            <strong>Skriv ut som vanligt</strong>
            <p className="text-gray-600 mt-1">Klicka "Skriv ut" så får du en snygg pappersversion av ditt arbete.</p>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-2">🔄</div>
            <strong>Synka & kom ihåg</strong>
            <p className="text-gray-600 mt-1">Dina inställningar och profiler sparas för nästa gång.</p>
          </div>
        </div>
      </div>
    </div>
  );
}