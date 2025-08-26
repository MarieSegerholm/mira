// Smart Packlista med drag & drop och sparade profiler
import React, { useState, useCallback } from 'react';
import { InteractiveTemplate, useLocalStorage } from '@/components/InteractiveTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Typer för packlistan
interface PackItem {
  id: string;
  text: string;
  checked: boolean;
  category: string;
  essential: boolean;
}

interface PackProfile {
  id: string;
  name: string;
  description: string;
  items: PackItem[];
  destination?: string;
  duration?: string;
  weather?: string;
}

// Fördefinierade profiler
const DEFAULT_PROFILES: PackProfile[] = [
  {
    id: 'weekend-trip',
    name: '🌴 Helgresa',
    description: '2-3 dagar bortresa',
    items: [
      { id: '1', text: 'Pass/ID-kort', checked: false, category: 'essentials', essential: true },
      { id: '2', text: 'Plånbok', checked: false, category: 'essentials', essential: true },
      { id: '3', text: 'Mobilladdare', checked: false, category: 'tech', essential: true },
      { id: '4', text: 'Mediciner', checked: false, category: 'essentials', essential: true },
      { id: '5', text: 'Tandborste & tandkräm', checked: false, category: 'hygiene', essential: false },
      { id: '6', text: 'Extra underkläder (3 st)', checked: false, category: 'clothes', essential: false },
      { id: '7', text: 'Pyjamas', checked: false, category: 'clothes', essential: false },
    ]
  },
  {
    id: 'gym',
    name: '💪 Gymväska',
    description: 'Träning och återhämtning',
    items: [
      { id: '1', text: 'Träningskläder', checked: false, category: 'clothes', essential: true },
      { id: '2', text: 'Handduk', checked: false, category: 'essentials', essential: true },
      { id: '3', text: 'Vattenflaska', checked: false, category: 'essentials', essential: true },
      { id: '4', text: 'Träningsskor', checked: false, category: 'clothes', essential: true },
      { id: '5', text: 'Duschtvål', checked: false, category: 'hygiene', essential: false },
      { id: '6', text: 'Proteinshake', checked: false, category: 'nutrition', essential: false },
    ]
  },
  {
    id: 'kids',
    name: '👶 Med Barn',
    description: 'Dagtripp med små barn',
    items: [
      { id: '1', text: 'Blöjor (extra)', checked: false, category: 'essentials', essential: true },
      { id: '2', text: 'Våtservetter', checked: false, category: 'essentials', essential: true },
      { id: '3', text: 'Mellanmål', checked: false, category: 'nutrition', essential: true },
      { id: '4', text: 'Extra kläder', checked: false, category: 'clothes', essential: true },
      { id: '5', text: 'Leksak/underhållning', checked: false, category: 'entertainment', essential: false },
      { id: '6', text: 'Första hjälpen-kit', checked: false, category: 'essentials', essential: false },
    ]
  }
];

const CATEGORIES = {
  essentials: { name: '🚨 Kritiskt', color: 'bg-red-50 border-red-200' },
  clothes: { name: '👕 Kläder', color: 'bg-blue-50 border-blue-200' },
  hygiene: { name: '🧴 Hygien', color: 'bg-green-50 border-green-200' },
  tech: { name: '📱 Elektronik', color: 'bg-purple-50 border-purple-200' },
  nutrition: { name: '🍎 Mat & Dryck', color: 'bg-yellow-50 border-yellow-200' },
  entertainment: { name: '🎯 Underhållning', color: 'bg-pink-50 border-pink-200' },
  other: { name: '📦 Övrigt', color: 'bg-gray-50 border-gray-200' }
};

export default function SmartPacklista() {
  const [profiles, setProfiles] = useLocalStorage<PackProfile[]>('mira-pack-profiles', DEFAULT_PROFILES);
  const [activeProfile, setActiveProfile] = useState<PackProfile | null>(profiles[0] || null);
  const [newItemText, setNewItemText] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('other');
  
  // Lägg till nytt item
  const addItem = useCallback(() => {
    if (!newItemText.trim() || !activeProfile) return;
    
    const newItem: PackItem = {
      id: Date.now().toString(),
      text: newItemText.trim(),
      checked: false,
      category: newItemCategory,
      essential: false
    };
    
    const updatedProfile = {
      ...activeProfile,
      items: [...activeProfile.items, newItem]
    };
    
    setActiveProfile(updatedProfile);
    setProfiles(profiles.map(p => p.id === activeProfile.id ? updatedProfile : p));
    setNewItemText('');
  }, [newItemText, newItemCategory, activeProfile, profiles, setProfiles]);

  // Toggle item checked
  const toggleItem = useCallback((itemId: string) => {
    if (!activeProfile) return;
    
    const updatedProfile = {
      ...activeProfile,
      items: activeProfile.items.map(item => 
        item.id === itemId ? { ...item, checked: !item.checked } : item
      )
    };
    
    setActiveProfile(updatedProfile);
    setProfiles(profiles.map(p => p.id === activeProfile.id ? updatedProfile : p));
  }, [activeProfile, profiles, setProfiles]);

  // Ta bort item
  const removeItem = useCallback((itemId: string) => {
    if (!activeProfile) return;
    
    const updatedProfile = {
      ...activeProfile,
      items: activeProfile.items.filter(item => item.id !== itemId)
    };
    
    setActiveProfile(updatedProfile);
    setProfiles(profiles.map(p => p.id === activeProfile.id ? updatedProfile : p));
  }, [activeProfile, profiles, setProfiles]);

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    e.dataTransfer.setData('text/plain', itemId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetCategory: string) => {
    e.preventDefault();
    const draggedItemId = e.dataTransfer.getData('text/plain');
    
    if (!activeProfile) return;
    
    const updatedProfile = {
      ...activeProfile,
      items: activeProfile.items.map(item => 
        item.id === draggedItemId ? { ...item, category: targetCategory } : item
      )
    };
    
    setActiveProfile(updatedProfile);
    setProfiles(profiles.map(p => p.id === activeProfile.id ? updatedProfile : p));
  };

  // Skapa ny profil
  const createNewProfile = () => {
    const newProfile: PackProfile = {
      id: Date.now().toString(),
      name: '🎒 Ny Lista',
      description: 'Anpassad packlista',
      items: []
    };
    
    const updatedProfiles = [...profiles, newProfile];
    setProfiles(updatedProfiles);
    setActiveProfile(newProfile);
  };

  const handlePrint = () => {
    // Optimera för utskrift
    document.body.classList.add('print-mode');
    setTimeout(() => {
      document.body.classList.remove('print-mode');
    }, 1000);
  };

  if (!activeProfile) {
    return (
      <InteractiveTemplate title="Smart Packlista" subtitle="Inga profiler hittades">
        <Button onClick={createNewProfile}>Skapa första profil</Button>
      </InteractiveTemplate>
    );
  }

  const itemsByCategory = activeProfile.items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, PackItem[]>);

  const checkedCount = activeProfile.items.filter(item => item.checked).length;
  const totalCount = activeProfile.items.length;
  const progress = totalCount > 0 ? (checkedCount / totalCount) * 100 : 0;

  return (
    <InteractiveTemplate 
      title="Smart Packlista" 
      subtitle={activeProfile.name}
      icon="🎒"
      onPrint={handlePrint}
    >
      <div className="space-y-6">
        {/* Profilväljare och stats */}
        <div className="no-print flex flex-wrap gap-4 items-center justify-between bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center gap-4">
            <Select value={activeProfile.id} onValueChange={(id) => setActiveProfile(profiles.find(p => p.id === id) || null)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {profiles.map(profile => (
                  <SelectItem key={profile.id} value={profile.id}>
                    {profile.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={createNewProfile} variant="outline" size="sm">
              ➕ Ny profil
            </Button>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600">
              {checkedCount}/{totalCount} färdigt ({Math.round(progress)}%)
            </div>
            <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-pink-500 to-purple-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Lägg till nytt item */}
        <Card className="no-print p-4">
          <div className="flex gap-2">
            <Input
              placeholder="Lägg till något att packa..."
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addItem()}
              className="flex-1"
            />
            <Select value={newItemCategory} onValueChange={setNewItemCategory}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CATEGORIES).map(([key, cat]) => (
                  <SelectItem key={key} value={key}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={addItem}>➕</Button>
          </div>
        </Card>

        {/* Packlistans kategorier */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(CATEGORIES).map(([categoryKey, category]) => {
            const categoryItems = itemsByCategory[categoryKey] || [];
            if (categoryItems.length === 0) return null;
            
            return (
              <Card 
                key={categoryKey}
                className={`p-4 ${category.color} min-h-[200px]`}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, categoryKey)}
              >
                <h3 className="font-semibold mb-3 flex items-center justify-between">
                  {category.name}
                  <span className="text-xs bg-white px-2 py-1 rounded-full">
                    {categoryItems.filter(item => item.checked).length}/{categoryItems.length}
                  </span>
                </h3>
                
                <div className="space-y-2">
                  {categoryItems
                    .sort((a, b) => a.essential === b.essential ? 0 : a.essential ? -1 : 1)
                    .map((item) => (
                    <div
                      key={item.id}
                      className={`
                        flex items-center gap-2 p-2 rounded cursor-pointer
                        ${item.checked ? 'bg-white/50 opacity-60' : 'bg-white/80'}
                        ${item.essential ? 'border-l-4 border-red-500' : ''}
                        hover:bg-white transition-colors
                      `}
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onClick={() => toggleItem(item.id)}
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => toggleItem(item.id)}
                        className="w-4 h-4"
                      />
                      <span className={`flex-1 text-sm ${item.checked ? 'line-through' : ''}`}>
                        {item.essential && <span className="text-red-500 mr-1">⚠️</span>}
                        {item.text}
                      </span>
                      <Button
                        onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}
                        variant="ghost"
                        size="sm"
                        className="no-print w-6 h-6 p-0 text-gray-400 hover:text-red-500"
                      >
                        ✕
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Utskriftsvänlig version */}
        <div className="print-only">
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">{activeProfile.name}</h2>
            <p className="text-gray-600">{activeProfile.description}</p>
          </div>
          
          {Object.entries(CATEGORIES).map(([categoryKey, category]) => {
            const categoryItems = itemsByCategory[categoryKey] || [];
            if (categoryItems.length === 0) return null;
            
            return (
              <div key={categoryKey} className="mb-6">
                <h3 className="font-semibold mb-3 border-b border-gray-300 pb-1">
                  {category.name}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {categoryItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-2">
                      <div className="w-4 h-4 border border-gray-400 rounded"></div>
                      <span className="text-sm">
                        {item.essential && <span className="font-bold mr-1">⚠️</span>}
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </InteractiveTemplate>
  );
}