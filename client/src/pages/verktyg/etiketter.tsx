// Mira Etikett-Maker - ADHD-optimerad etikettgenerator
import React, { useState, useRef } from 'react';
import { Link } from 'wouter';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// ADHD-optimerat: Begränsade val för att undvika decision paralysis
const LABEL_CATEGORIES = {
  hem: {
    name: '🏠 Hemorganisation',
    icons: ['📦', '📁', '🗃️', '🧴', '👕', '📚', '🎮', '🧸'],
    colors: ['#EDE9FE', '#FEF3C7', '#D1FAE5', '#FEE2E2'],
    labels: ['Vinterkläder', 'Dokument', 'Leksaker', 'Badrum', 'Kök', 'Vardagsrum', 'Sovrum', 'Förråd']
  },
  kontor: {
    name: '💼 Kontor & Skola',
    icons: ['📝', '🖊️', '📐', '💻', '📊', '📋', '🗂️', '📎'],
    colors: ['#DBEAFE', '#F3E8FF', '#ECFCCB', '#FED7AA'],
    labels: ['Pennor', 'Papper', 'Räknemaskiner', 'Anteckningar', 'Projekt A', 'Projekt B', 'Fakturor', 'Kontakter']
  },
  barn: {
    name: '🧸 Barnens saker',
    icons: ['🎨', '🧩', '🚗', '👶', '🎯', '🎪', '🌈', '⭐'],
    colors: ['#FEF3C7', '#FECACA', '#C7D2FE', '#BBFBF3'],
    labels: ['Målarfärg', 'Pussel', 'Bilar', 'Babysaker', 'Spel', 'Kläder', 'Böcker', 'Favoritleksaker']
  }
};

const LABEL_SIZES = [
  { id: 'small', name: 'Liten (6x3cm)', width: '60mm', height: '30mm', cols: 3, rows: 8 },
  { id: 'medium', name: 'Medium (8x4cm)', width: '80mm', height: '40mm', cols: 2, rows: 6 },
  { id: 'large', name: 'Stor (10x5cm)', width: '100mm', height: '50mm', cols: 2, rows: 4 }
];

interface Label {
  id: string;
  text: string;
  icon: string;
  color: string;
  category: string;
}

export default function EtikettMaker() {
  const [selectedCategory, setSelectedCategory] = useState<string>('hem');
  const [selectedSize, setSelectedSize] = useState<string>('medium');
  const [customText, setCustomText] = useState<string>('');
  const [selectedIcon, setSelectedIcon] = useState<string>('📦');
  const [selectedColor, setSelectedColor] = useState<string>('#EDE9FE');
  const [labels, setLabels] = useState<Label[]>([]);
  const printRef = useRef<HTMLDivElement>(null);

  const category = LABEL_CATEGORIES[selectedCategory as keyof typeof LABEL_CATEGORIES];
  const size = LABEL_SIZES.find(s => s.id === selectedSize) || LABEL_SIZES[1];

  const addQuickLabel = (text: string, icon: string) => {
    const newLabel: Label = {
      id: Date.now().toString(),
      text,
      icon,
      color: selectedColor,
      category: selectedCategory
    };
    setLabels([...labels, newLabel]);
  };

  const addCustomLabel = () => {
    if (customText.trim()) {
      const newLabel: Label = {
        id: Date.now().toString(),
        text: customText.trim(),
        icon: selectedIcon,
        color: selectedColor,
        category: selectedCategory
      };
      setLabels([...labels, newLabel]);
      setCustomText('');
    }
  };

  const removeLabel = (id: string) => {
    setLabels(labels.filter(label => label.id !== id));
  };

  const clearAllLabels = () => {
    setLabels([]);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-violet-50 to-blue-50 p-4">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              🏷️ Etikett-Maker
            </h1>
            <p className="text-gray-600">Skapa snygga etiketter för organisation</p>
          </div>
          <Link href="/interaktiva-verktyg">
            <Button variant="outline" className="gap-2">
              ← Tillbaka till verktyg
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kontrollpanel */}
        <div className="lg:col-span-1 space-y-6">
          {/* Kategori */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3">📂 Välj kategori</h3>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(LABEL_CATEGORIES).map(([key, cat]) => (
                  <SelectItem key={key} value={key}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Card>

          {/* Storlek */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3">📏 Etikettstorlek</h3>
            <Select value={selectedSize} onValueChange={setSelectedSize}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LABEL_SIZES.map(size => (
                  <SelectItem key={size.id} value={size.id}>{size.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Card>

          {/* Färg */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3">🎨 Välj färg</h3>
            <div className="grid grid-cols-4 gap-2">
              {category.colors.map(color => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`w-12 h-12 rounded-lg border-2 ${
                    selectedColor === color ? 'border-gray-800' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </Card>

          {/* Snabbval */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3">⚡ Snabbval från {category.name}</h3>
            <div className="grid grid-cols-2 gap-2">
              {category.labels.slice(0, 8).map((label, index) => (
                <Button
                  key={label}
                  variant="outline"
                  size="sm"
                  onClick={() => addQuickLabel(label, category.icons[index])}
                  className="text-xs p-2 h-auto flex flex-col items-center gap-1"
                >
                  <span className="text-lg">{category.icons[index]}</span>
                  <span className="text-xs">{label}</span>
                </Button>
              ))}
            </div>
          </Card>

          {/* Egen etikett */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3">✏️ Skapa egen etikett</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">Text:</label>
                <Input
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Skriv din text..."
                  onKeyDown={(e) => e.key === 'Enter' && addCustomLabel()}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Ikon:</label>
                <div className="grid grid-cols-4 gap-2 mt-1">
                  {category.icons.map(icon => (
                    <button
                      key={icon}
                      onClick={() => setSelectedIcon(icon)}
                      className={`p-2 text-lg border rounded ${
                        selectedIcon === icon ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <Button onClick={addCustomLabel} className="w-full" disabled={!customText.trim()}>
                ➕ Lägg till etikett
              </Button>
            </div>
          </Card>
        </div>

        {/* Förhandsvisning */}
        <div className="lg:col-span-2">
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">
                👀 Förhandsvisning ({labels.length} etiketter)
              </h3>
              <div className="flex gap-2">
                <Button variant="outline" onClick={clearAllLabels} disabled={labels.length === 0}>
                  🗑️ Rensa alla
                </Button>
                <Button onClick={handlePrint} disabled={labels.length === 0}>
                  🖨️ Skriv ut
                </Button>
              </div>
            </div>

            {labels.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <div className="text-4xl mb-2">📝</div>
                <p>Lägg till etiketter för att se förhandsvisning</p>
              </div>
            ) : (
              <div 
                ref={printRef}
                className="print:p-4"
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${size.cols}, 1fr)`,
                  gap: '4px',
                  maxHeight: '600px',
                  overflowY: 'auto'
                }}
              >
                {labels.map((label) => (
                  <div
                    key={label.id}
                    className="relative group border border-gray-300 rounded-lg flex flex-col items-center justify-center text-center p-2 print:border-black print:break-inside-avoid"
                    style={{
                      backgroundColor: label.color,
                      width: size.width,
                      height: size.height,
                      minHeight: '60px'
                    }}
                  >
                    <button
                      onClick={() => removeLabel(label.id)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity print:hidden"
                    >
                      ✕
                    </button>
                    <div className="text-2xl mb-1">{label.icon}</div>
                    <div className="text-sm font-medium text-gray-800 break-words leading-tight">
                      {label.text}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          body { margin: 0; }
          .print\\:hidden { display: none !important; }
          .print\\:block { display: block !important; }
          .print\\:p-4 { padding: 1rem !important; }
          .print\\:border-black { border-color: black !important; }
          .print\\:break-inside-avoid { break-inside: avoid; }
        }
      `}</style>
    </div>
  );
}