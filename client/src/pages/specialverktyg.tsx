import React from 'react';
import { Link } from 'wouter';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface SpecialTool {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  path: string;
  description: string;
  status: 'available' | 'coming-soon';
}

const SPECIAL_TOOLS: SpecialTool[] = [
  {
    id: 'stadschema',
    title: 'Städschema Pro',
    subtitle: 'Veckovy + årsöversikt med återkommande uppgifter',
    icon: '🧹',
    path: '/verktyg/stadning',
    description: 'Städschema Pro-verktyget är under utveckling. Det kommer hjälpa dig planera städning utan att bli överväldigad.',
    status: 'available'
  },
  {
    id: 'matsedel',
    title: 'Matsedel Wizard',
    subtitle: '7-dagars plan med auto-inköpslista',
    icon: '🍽️',
    path: '/verktyg/matsedel',
    description: 'Planera måltider för en hel vecka och få automatisk inköpslista.',
    status: 'available'
  },
  {
    id: 'kassabok',
    title: 'Kassabok Enkelt',
    subtitle: 'Enkel kassabok med kategorier och summering',
    icon: '💰',
    path: '/verktyg/ekonomi',
    description: 'Håll koll på din ekonomi utan komplicerad bokföring.',
    status: 'available'
  },
  {
    id: 'familjekalender',
    title: 'Familjekalender',
    subtitle: 'Delad kalender med färgkodning per person',
    icon: '👨‍👩‍👧‍👦',
    path: '/verktyg/familjeschema',
    description: 'Håll reda på hela familjens schema på ett ställe.',
    status: 'available'
  },
  {
    id: 'energibalans',
    title: 'Energibalans',
    subtitle: 'Daglig energireflektion med heatmap',
    icon: '⚖️',
    path: '/verktyg/aktivitetsbalans',
    description: 'Förstå din energi och hitta balans i vardagen.',
    status: 'available'
  },
  {
    id: 'etiketter',
    title: 'Etikett-Maker',
    subtitle: 'Generera snygga etiketter med ikoner',
    icon: '🏷️',
    path: '/verktyg/etiketter',
    description: 'Skapa professionella etiketter för hemorganisation.',
    status: 'available'
  },
  {
    id: 'matvanor',
    title: 'Matvanor Plus',
    subtitle: 'Vanetracker med smarta nudges',
    icon: '🥗',
    path: '/verktyg/matvanor',
    description: 'Bygg hållbara matvanor med ADHD-anpassad feedback.',
    status: 'available'
  }
];

export default function SpecialVerktyg() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/dashboard">
            <Button variant="outline" size="sm" className="bg-white/80 hover:bg-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
            🛠️ Fler specialverktyg
          </h1>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SPECIAL_TOOLS.map((tool) => (
            <Card 
              key={tool.id} 
              className="p-6 hover:shadow-lg transition-all duration-200 bg-white/80 backdrop-blur-sm border-gray-200/50"
            >
              <div className="space-y-4">
                {/* Icon and Status */}
                <div className="flex items-start justify-between">
                  <div className="text-4xl">{tool.icon}</div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  </div>
                </div>

                {/* Title and Subtitle */}
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-1">
                    {tool.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {tool.subtitle}
                  </p>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-700 leading-relaxed">
                  {tool.description}
                </p>

                {/* Action Button */}
                <div className="pt-2">
                  {tool.status === 'available' ? (
                    <Link href={tool.path}>
                      <Button 
                        className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white"
                        data-testid={`button-open-${tool.id}`}
                      >
                        Öppna verktyg
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  ) : (
                    <Button 
                      disabled 
                      variant="outline" 
                      className="w-full"
                      data-testid={`button-coming-soon-${tool.id}`}
                    >
                      Kommer snart...
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* ADHD Benefits Section */}
        <div className="mt-12 bg-white/60 backdrop-blur-sm rounded-2xl p-8 border border-gray-200/50">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            🧠 ADHD-anpassade fördelar
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <span className="text-green-500">✅</span>
                Struktur utan överbelastning
              </h3>
              <p className="text-gray-600 text-sm">
                Alla verktyg är designade för att ge struktur utan att kännas överväldigande.
              </p>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <span className="text-blue-500">🎯</span>
                En sak i taget
              </h3>
              <p className="text-gray-600 text-sm">
                Fokuserad design som hjälper dig koncentrera dig på det viktiga.
              </p>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <span className="text-purple-500">🔄</span>
                Flexibel anpassning
              </h3>
              <p className="text-gray-600 text-sm">
                Alla verktyg kan anpassas efter dina behov och preferenser.
              </p>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <span className="text-pink-500">🎉</span>
                Positiv förstärkning
              </h3>
              <p className="text-gray-600 text-sm">
                Firar framsteg och uppmuntrar till fortsatt användning.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}