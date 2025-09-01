import React, { useState, useEffect } from 'react';
import { InteractiveTemplate, useLocalStorage } from '@/components/InteractiveTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Calendar, Clock, MapPin, Users, Trash2, Edit, ChevronLeft, ChevronRight } from 'lucide-react';

interface FamilyMember {
  id: string;
  name: string;
  color: string;
  icon: string;
  role: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: Date;
  startTime: string;
  endTime: string;
  location: string;
  assignedTo: string[];
  category: string;
  priority: 'low' | 'medium' | 'high';
  recurring?: 'none' | 'daily' | 'weekly' | 'monthly';
}

interface EventCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
}

const DEFAULT_FAMILY_MEMBERS: FamilyMember[] = [
  { id: 'parent1', name: 'Mamma', color: 'bg-pink-100 text-pink-800', icon: '👩', role: 'Förälder' },
  { id: 'parent2', name: 'Pappa', color: 'bg-blue-100 text-blue-800', icon: '👨', role: 'Förälder' },
  { id: 'child1', name: 'Emma', color: 'bg-purple-100 text-purple-800', icon: '👧', role: 'Barn' },
  { id: 'child2', name: 'Oskar', color: 'bg-green-100 text-green-800', icon: '👦', role: 'Barn' }
];

const DEFAULT_CATEGORIES: EventCategory[] = [
  { id: 'work', name: 'Jobb', icon: '💼', color: 'bg-gray-100 text-gray-800' },
  { id: 'school', name: 'Skola', icon: '🎒', color: 'bg-yellow-100 text-yellow-800' },
  { id: 'health', name: 'Hälsa', icon: '🏥', color: 'bg-red-100 text-red-800' },
  { id: 'activity', name: 'Aktivitet', icon: '⚽', color: 'bg-blue-100 text-blue-800' },
  { id: 'social', name: 'Socialt', icon: '👥', color: 'bg-purple-100 text-purple-800' },
  { id: 'travel', name: 'Resor', icon: '✈️', color: 'bg-green-100 text-green-800' },
  { id: 'household', name: 'Hem', icon: '🏠', color: 'bg-orange-100 text-orange-800' },
  { id: 'personal', name: 'Personligt', icon: '🌟', color: 'bg-pink-100 text-pink-800' }
];

export default function Familjekalender() {
  const [familyMembers, setFamilyMembers] = useLocalStorage('mira-family-members', DEFAULT_FAMILY_MEMBERS);
  const [events, setEvents] = useLocalStorage('mira-family-events', []);
  const [categories, setCategories] = useLocalStorage('mira-event-categories', DEFAULT_CATEGORIES);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [showEventForm, setShowEventForm] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    startTime: '09:00',
    endTime: '10:00',
    location: '',
    category: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    recurring: 'none' as 'none' | 'daily' | 'weekly' | 'monthly'
  });

  // Hämta veckodag-namn
  const getWeekDay = (date: Date) => {
    const days = ['Sön', 'Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör'];
    return days[date.getDay()];
  };

  // Hämta månad-namn
  const getMonthName = (date: Date) => {
    const months = [
      'Januari', 'Februari', 'Mars', 'April', 'Maj', 'Juni',
      'Juli', 'Augusti', 'September', 'Oktober', 'November', 'December'
    ];
    return months[date.getMonth()];
  };

  // Generera veckodagar för aktuell vecka
  const getWeekDays = () => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Justerar så måndag är första dagen
    startOfWeek.setDate(diff);

    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      weekDays.push(date);
    }
    return weekDays;
  };

  // Hämta events för specifikt datum
  const getEventsForDate = (date: Date) => {
    const dateString = date.toDateString();
    return events.filter((event: CalendarEvent) => 
      new Date(event.date).toDateString() === dateString
    );
  };

  // Lägg till nytt event
  const addEvent = () => {
    if (!newEvent.title || selectedMembers.length === 0) return;

    const event: CalendarEvent = {
      id: Date.now().toString(),
      title: newEvent.title,
      description: newEvent.description,
      date: selectedDate,
      startTime: newEvent.startTime,
      endTime: newEvent.endTime,
      location: newEvent.location,
      assignedTo: selectedMembers,
      category: newEvent.category,
      priority: newEvent.priority,
      recurring: newEvent.recurring
    };

    setEvents((prev: CalendarEvent[]) => [...prev, event]);
    
    // Återställ formulär
    setNewEvent({
      title: '',
      description: '',
      startTime: '09:00',
      endTime: '10:00',
      location: '',
      category: '',
      priority: 'medium',
      recurring: 'none'
    });
    setSelectedMembers([]);
    setShowEventForm(false);
  };

  // Ta bort event
  const deleteEvent = (eventId: string) => {
    setEvents((prev: CalendarEvent[]) => prev.filter((e: CalendarEvent) => e.id !== eventId));
  };

  // Navigera mellan veckor/månader
  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (viewMode === 'week') {
      newDate.setDate(currentDate.getDate() + (direction === 'next' ? 7 : -7));
    } else {
      newDate.setMonth(currentDate.getMonth() + (direction === 'next' ? 1 : -1));
    }
    setCurrentDate(newDate);
  };

  // Räkna events för familjemedlem denna vecka
  const getMemberWeeklyStats = (memberId: string) => {
    const weekDays = getWeekDays();
    const weekEvents = weekDays.reduce((total, day) => {
      const dayEvents = getEventsForDate(day).filter((event: CalendarEvent) => 
        event.assignedTo.includes(memberId)
      );
      return total + dayEvents.length;
    }, 0);
    return weekEvents;
  };

  const weekDays = getWeekDays();
  const today = new Date();

  return (
    <InteractiveTemplate
      title="👨‍👩‍👧‍👦 Familjekalender"
      subtitle="Delad kalender med färgkodning per person"
    >
      <div className="space-y-6">
        
        {/* Familjeöversikt */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50">
          <h3 className="text-lg font-semibold mb-4">Familjemedlemmar</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {familyMembers.map((member: FamilyMember) => (
              <div key={member.id} className="text-center">
                <div className="text-3xl mb-2">{member.icon}</div>
                <div className="font-medium">{member.name}</div>
                <div className="text-sm text-gray-600">{member.role}</div>
                <Badge className={member.color} variant="outline">
                  {getMemberWeeklyStats(member.id)} events
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Kalendernavigation */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigateDate('prev')}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <h2 className="text-xl font-semibold">
              {viewMode === 'week' 
                ? `Vecka ${Math.ceil((currentDate.getDate() + new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()) / 7)}, ${getMonthName(currentDate)} ${currentDate.getFullYear()}`
                : `${getMonthName(currentDate)} ${currentDate.getFullYear()}`
              }
            </h2>
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigateDate('next')}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as 'week' | 'month')}>
              <TabsList>
                <TabsTrigger value="week">Vecka</TabsTrigger>
                <TabsTrigger value="month">Månad</TabsTrigger>
              </TabsList>
            </Tabs>
            
            <Button 
              onClick={() => setShowEventForm(true)}
              className="ml-4"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nytt event
            </Button>
          </div>
        </div>

        {/* Veckokalender */}
        {viewMode === 'week' && (
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            {weekDays.map((day, index) => {
              const dayEvents = getEventsForDate(day);
              const isToday = day.toDateString() === today.toDateString();
              
              return (
                <Card 
                  key={index}
                  className={`p-4 min-h-40 cursor-pointer hover:shadow-md transition-all ${
                    isToday ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                  }`}
                  onClick={() => {
                    setSelectedDate(day);
                    setShowEventForm(true);
                  }}
                >
                  <div className="text-center mb-3">
                    <div className="font-medium">{getWeekDay(day)}</div>
                    <div className={`text-2xl font-bold ${isToday ? 'text-blue-600' : 'text-gray-800'}`}>
                      {day.getDate()}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {dayEvents.map((event: CalendarEvent) => {
                      const category = categories.find((c: EventCategory) => c.id === event.category);
                      const assignedMembers = familyMembers.filter((m: FamilyMember) => 
                        event.assignedTo.includes(m.id)
                      );
                      
                      return (
                        <div 
                          key={event.id}
                          className={`p-2 rounded text-xs ${category?.color || 'bg-gray-100'}`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="font-medium truncate">{event.title}</div>
                          <div className="flex items-center gap-1 mt-1">
                            <Clock className="w-3 h-3" />
                            <span>{event.startTime}</span>
                          </div>
                          <div className="flex gap-1 mt-1">
                            {assignedMembers.map((member: FamilyMember) => (
                              <span key={member.id} className="text-xs">
                                {member.icon}
                              </span>
                            ))}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteEvent(event.id);
                            }}
                            className="mt-1 h-4 px-1 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                  
                  {dayEvents.length === 0 && (
                    <div className="text-center text-gray-400 text-sm mt-4">
                      Inga events
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {/* Event-formulär */}
        {showEventForm && (
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                Nytt event - {selectedDate.toLocaleDateString('sv-SE')}
              </h3>
              <Button 
                variant="outline" 
                onClick={() => setShowEventForm(false)}
              >
                Stäng
              </Button>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {/* Titel */}
                <div>
                  <label className="block text-sm font-medium mb-2">Titel</label>
                  <Input
                    placeholder="Vad händer?"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                {/* Tid */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-sm font-medium mb-2">Starttid</label>
                    <Input
                      type="time"
                      value={newEvent.startTime}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, startTime: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Sluttid</label>
                    <Input
                      type="time"
                      value={newEvent.endTime}
                      onChange={(e) => setNewEvent(prev => ({ ...prev, endTime: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Kategori */}
                <div>
                  <label className="block text-sm font-medium mb-2">Kategori</label>
                  <Select 
                    value={newEvent.category} 
                    onValueChange={(value) => setNewEvent(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Välj kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category: EventCategory) => (
                        <SelectItem key={category.id} value={category.id}>
                          <div className="flex items-center gap-2">
                            <span>{category.icon}</span>
                            <span>{category.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Plats */}
                <div>
                  <label className="block text-sm font-medium mb-2">Plats (valfritt)</label>
                  <Input
                    placeholder="Var?"
                    value={newEvent.location}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, location: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-4">
                {/* Familjemedlemmar */}
                <div>
                  <label className="block text-sm font-medium mb-2">Vem deltar?</label>
                  <div className="grid grid-cols-2 gap-2">
                    {familyMembers.map((member: FamilyMember) => (
                      <Button
                        key={member.id}
                        variant={selectedMembers.includes(member.id) ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => {
                          setSelectedMembers(prev => 
                            prev.includes(member.id)
                              ? prev.filter(id => id !== member.id)
                              : [...prev, member.id]
                          );
                        }}
                        className="flex items-center gap-2 justify-start"
                      >
                        <span>{member.icon}</span>
                        <span>{member.name}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Prioritet */}
                <div>
                  <label className="block text-sm font-medium mb-2">Prioritet</label>
                  <Select 
                    value={newEvent.priority} 
                    onValueChange={(value) => setNewEvent(prev => ({ ...prev, priority: value as 'low' | 'medium' | 'high' }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">🟢 Låg</SelectItem>
                      <SelectItem value="medium">🟡 Medel</SelectItem>
                      <SelectItem value="high">🔴 Hög</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Beskrivning */}
                <div>
                  <label className="block text-sm font-medium mb-2">Beskrivning (valfritt)</label>
                  <Textarea
                    placeholder="Detaljer..."
                    value={newEvent.description}
                    onChange={(e) => setNewEvent(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                  />
                </div>

                <Button 
                  onClick={addEvent}
                  className="w-full"
                  disabled={!newEvent.title || selectedMembers.length === 0}
                >
                  Lägg till event
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* ADHD-tips */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            ADHD-tips för familjeplanering
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-blue-700 mb-2">🎨 Färgkodning</h4>
              <p className="text-blue-600">
                Varje familjemedlem har sin färg. Det gör det enkelt att snabbt se vems schema det är.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-blue-700 mb-2">📅 Veckoöversikt</h4>
              <p className="text-blue-600">
                Se hela veckans schema på en gång. Undvik överbokning och hitta lediga stunder.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-blue-700 mb-2">🔔 Prioritera</h4>
              <p className="text-blue-600">
                Markera viktiga events så de sticker ut. Hjälper dig fokusera på det viktigaste.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-blue-700 mb-2">⏰ Buffertid</h4>
              <p className="text-blue-600">
                Planera inte för tätt. Lämna utrymme mellan aktiviteter för oväntade händelser.
              </p>
            </div>
          </div>
        </Card>

      </div>
    </InteractiveTemplate>
  );
}