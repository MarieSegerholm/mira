// Generic placeholder för verktyg under utveckling
import React from 'react';
import { InteractiveTemplate } from '@/components/InteractiveTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from 'wouter';

interface PlaceholderToolProps {
  title: string;
  subtitle: string;
  icon: string;
  toolId: string;
  description: string;
  features: string[];
  adhdBenefits: string[];
}

export function PlaceholderTool({ 
  title, 
  subtitle, 
  icon, 
  toolId, 
  description, 
  features, 
  adhdBenefits 
}: PlaceholderToolProps) {
  return (
    <InteractiveTemplate 
      title={title}
      subtitle={subtitle}
      icon={icon}
      toolId={toolId}
    >
      <div className="space-y-6">
        {/* Coming Soon Banner */}
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-lg p-8 text-center">
          <div className="text-6xl mb-4">🚧</div>
          <h2 className="text-2xl font-bold text-blue-800 mb-4">
            Kommer snart!
          </h2>
          <p className="text-lg text-blue-700 mb-6">
            {description}
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <Card className="p-4 bg-white">
              <h3 className="font-semibold text-blue-800 mb-2">Kommer att innehålla:</h3>
              <ul className="text-sm text-blue-700 space-y-1">
                {features.map((feature, index) => (
                  <li key={index}>• {feature}</li>
                ))}
              </ul>
            </Card>
            <Card className="p-4 bg-white">
              <h3 className="font-semibold text-blue-800 mb-2">ADHD-anpassat för:</h3>
              <ul className="text-sm text-blue-700 space-y-1">
                {adhdBenefits.map((benefit, index) => (
                  <li key={index}>• {benefit}</li>
                ))}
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