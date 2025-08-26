// Smarta Rutiner - Placeholder
import React from 'react';
import { InteractiveTemplate } from '@/components/InteractiveTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from 'wouter';

export default function RutinerTool() {
  return (
    <InteractiveTemplate 
      title="Smarta Rutiner" 
      subtitle="Morgon/kväll med tidsbudget och timer"
      icon="⏰"
      toolId="rutiner"
    >
      <div className="space-y-6">
        {/* Coming Soon Banner */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-lg p-8 text-center">
          <div className="text-6xl mb-4">🚧</div>
          <h2 className="text-2xl font-bold text-purple-800 mb-4">
            Kommer snart!
          </h2>
          <p className="text-lg text-purple-700 mb-6">
            Smarta Rutiner-verktyget är under utveckling. Det kommer hjälpa dig skapa ADHD-anpassade morgon- och kvällsrutiner.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <Card className="p-4 bg-white">
              <h3 className="font-semibold text-purple-800 mb-2">Kommer att innehålla:</h3>
              <ul className="text-sm text-purple-700 space-y-1">
                <li>• Anpassbara timers</li>
                <li>• Morgon/kväll-mallar</li>
                <li>• Streak-tracking</li>
                <li>• Ljudpåminnelser</li>
              </ul>
            </Card>
            <Card className="p-4 bg-white">
              <h3 className="font-semibold text-purple-800 mb-2">ADHD-anpassat för:</h3>
              <ul className="text-sm text-purple-700 space-y-1">
                <li>• Tidsblindhet</li>
                <li>• Glömska</li>
                <li>• Struktur-behov</li>
                <li>• Övergångs-svårigheter</li>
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