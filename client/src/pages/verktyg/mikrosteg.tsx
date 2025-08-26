// 2-Minuters Start - Placeholder
import React from 'react';
import { InteractiveTemplate } from '@/components/InteractiveTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from 'wouter';

export default function MikrostegTool() {
  return (
    <InteractiveTemplate 
      title="2-Minuters Start" 
      subtitle="Mikro-steg för att komma igång"
      icon="🚀"
      toolId="mikrosteg"
    >
      <div className="space-y-6">
        {/* Coming Soon Banner */}
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-lg p-8 text-center">
          <div className="text-6xl mb-4">🚧</div>
          <h2 className="text-2xl font-bold text-orange-800 mb-4">
            Kommer snart!
          </h2>
          <p className="text-lg text-orange-700 mb-6">
            2-Minuters Start-verktyget är under utveckling. Det kommer hjälpa dig dela upp överväldigande uppgifter i små, hanterbara steg.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <Card className="p-4 bg-white">
              <h3 className="font-semibold text-orange-800 mb-2">Kommer att innehålla:</h3>
              <ul className="text-sm text-orange-700 space-y-1">
                <li>• Automatisk uppgiftsuppdelning</li>
                <li>• 2-minuters timer</li>
                <li>• Motivations-boost</li>
                <li>• "Bara börja"-knapp</li>
              </ul>
            </Card>
            <Card className="p-4 bg-white">
              <h3 className="font-semibold text-orange-800 mb-2">ADHD-anpassat för:</h3>
              <ul className="text-sm text-orange-700 space-y-1">
                <li>• Prokrastinering</li>
                <li>• Överväldigande uppgifter</li>
                <li>• Startstopp</li>
                <li>• Hyperfokus-balans</li>
              </ul>
            </Card>
          </div>

          <div className="mt-6 flex gap-4 justify-center">
            <Link href="/verktyg/packlista">
              <Button className="bg-blue-500 hover:bg-blue-600">
                🎒 Använd Packlistan istället
              </Button>
            </Link>
            <Link href="/interaktiva-verktyg">
              <Button variant="outline">
                ← Tillbaka till verktyg
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </InteractiveTemplate>
  );
}