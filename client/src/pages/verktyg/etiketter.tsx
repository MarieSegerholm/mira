// Mira Etikett-Maker - ADHD-optimerad etikettgenerator
import React, { useState, useRef } from 'react';
import { InteractiveTemplate, useLocalStorage } from '@/components/InteractiveTemplate';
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
  const [labels, setLabels] = useLocalStorage<Label[]>('mira-labels', []);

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

  // Uppdatera vald färg när kategori ändras
  React.useEffect(() => {
    if (category && category.colors.length > 0) {
      setSelectedColor(category.colors[0]);
    }
  }, [selectedCategory]);

  // Uppdatera vald ikon när kategori ändras
  React.useEffect(() => {
    if (category && category.icons.length > 0) {
      setSelectedIcon(category.icons[0]);
    }
  }, [selectedCategory]);

  return (
    <InteractiveTemplate
      title="Etikett-Maker"
      subtitle="Skapa snygga etiketter för organisation"
      icon="🏷️"
      printClassName="
        .print\\:grid-cols-2 { grid-template-columns: repeat(2, 1fr) !important; }
        .print\\:grid-cols-3 { grid-template-columns: repeat(3, 1fr) !important; }
        .print\\:gap-1 { gap: 0.25rem !important; }
        .print\\:text-xs { font-size: 0.75rem !important; }
        .print\\:text-sm { font-size: 0.875rem !important; }
        .print\\:min-h-16 { min-height: 4rem !important; }
      "
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kontrollpanel */}
        <div className="lg:col-span-1 space-y-6 no-print">
          {/* Kategori */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3">📂 Välj kategori</h3>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger data-testid="select-category">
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
              <SelectTrigger data-testid="select-size">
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
                  data-testid={`color-${color}`}
                  onClick={() => setSelectedColor(color)}
                  className={`w-12 h-12 rounded-lg border-2 transition-all hover:scale-105 ${
                    selectedColor === color ? 'border-gray-800 ring-2 ring-gray-400' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                  title={`Färg: ${color}`}
                />
              ))}
            </div>
            <div className="mt-2 text-xs text-gray-600">
              Vald färg: <span className="font-mono">{selectedColor}</span>
            </div>
          </Card>

          {/* Snabbval */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3">⚡ Snabbval från {category.name}</h3>
            <div className="grid grid-cols-2 gap-2">
              {category.labels.slice(0, 8).map((label, index) => (
                <Button
                  key={label}
                  data-testid={`quick-label-${label}`}
                  variant="outline"
                  size="sm"
                  onClick={() => addQuickLabel(label, category.icons[index])}
                  className="text-xs p-2 h-auto flex flex-col items-center gap-1 hover:bg-purple-50"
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
                <label className="text-sm font-medium block mb-1">Text:</label>
                <Input
                  data-testid="input-custom-text"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Skriv din text..."
                  onKeyDown={(e) => e.key === 'Enter' && addCustomLabel()}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Ikon:</label>
                <div className="grid grid-cols-4 gap-2 mt-1">
                  {category.icons.map(icon => (
                    <button
                      key={icon}
                      data-testid={`icon-${icon}`}
                      onClick={() => setSelectedIcon(icon)}
                      className={`p-2 text-lg border rounded transition-all hover:scale-105 ${
                        selectedIcon === icon ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-300' : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
                <div className="mt-1 text-xs text-gray-600">
                  Vald ikon: {selectedIcon}
                </div>
              </div>
              <Button 
                data-testid="button-add-custom"
                onClick={addCustomLabel} 
                className="w-full" 
                disabled={!customText.trim()}
              >
                ➕ Lägg till etikett
              </Button>
            </div>
          </Card>
        </div>

        {/* Förhandsvisning och utskrift */}
        <div className="lg:col-span-2">
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4 no-print">
              <h3 className="font-semibold">
                👀 Förhandsvisning ({labels.length} etiketter)
              </h3>
              <div className="flex gap-2">
                <Button 
                  data-testid="button-clear-all"
                  variant="outline" 
                  onClick={clearAllLabels} 
                  disabled={labels.length === 0}
                  className="text-red-600 border-red-300 hover:bg-red-50"
                >
                  🗑️ Rensa alla
                </Button>
              </div>
            </div>

            {labels.length === 0 ? (
              <div className="text-center py-12 text-gray-500 no-print">
                <div className="text-4xl mb-2">📝</div>
                <p>Lägg till etiketter för att se förhandsvisning</p>
                <p className="text-sm mt-2">Tips: Använd snabbval eller skapa egna etiketter</p>
              </div>
            ) : (
              <div 
                className={`
                  print:p-4 
                  ${size.cols === 2 ? 'print:grid-cols-2' : 'print:grid-cols-3'}
                  print:gap-1
                `}
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${size.cols}, 1fr)`,
                  gap: '8px',
                  maxHeight: '600px',
                  overflowY: 'auto'
                }}
              >
                {labels.map((label) => (
                  <div
                    key={label.id}
                    data-testid={`label-${label.id}`}
                    className={`
                      relative group border border-gray-300 rounded-lg flex flex-col items-center justify-center text-center p-2 
                      print:border-black print:break-inside-avoid print:min-h-16 print:text-sm
                      hover:shadow-md transition-shadow
                    `}
                    style={{
                      backgroundColor: label.color,
                      width: size.width,
                      height: size.height,
                      minHeight: '60px'
                    }}
                  >
                    <button
                      data-testid={`remove-label-${label.id}`}
                      onClick={() => removeLabel(label.id)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity no-print hover:bg-red-600"
                      title="Ta bort etikett"
                    >
                      ✕
                    </button>
                    <div className="text-2xl mb-1 print:text-lg">{label.icon}</div>
                    <div className="text-sm font-medium text-gray-800 break-words leading-tight print:text-xs">
                      {label.text}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Utskriftsinformation */}
          {labels.length > 0 && (
            <Card className="p-4 mt-4 no-print bg-blue-50 border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2">📄 Utskriftsinformation</h4>
              <div className="text-sm text-blue-700 space-y-1">
                <p>• <strong>Etiketter:</strong> {labels.length} st</p>
                <p>• <strong>Storlek:</strong> {size.name}</p>
                <p>• <strong>Format:</strong> {size.cols} kolumner per rad</p>
                <p>• <strong>Tips:</strong> Använd A4-papper för bästa resultat</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </InteractiveTemplate>
  );
}