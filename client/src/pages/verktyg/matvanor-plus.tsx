import React, { useState, useEffect } from 'react';
import { InteractiveTemplate, useLocalStorage } from '@/components/InteractiveTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle2, Target, TrendingUp, Award, Plus, Calendar, Lightbulb, Flame } from 'lucide-react';

interface Habit {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  color: string;
  targetFrequency: number; // per week
  difficulty: 'easy' | 'medium' | 'hard';
  startDate: Date;
  isActive: boolean;
  completions: HabitCompletion[];
}

interface HabitCompletion {
  id: string;
  date: Date;
  completed: boolean;
  notes?: string;
  satisfaction: number; // 1-5
}

interface HabitCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}

interface WeeklyStats {
  totalHabits: number;
  completedThisWeek: number;
  currentStreak: number;
  completionRate: number;
}

const HABIT_CATEGORIES: HabitCategory[] = [
  {
    id: 'nutrition',
    name: 'Näring',
    icon: '🥗',
    color: 'bg-green-100 text-green-800',
    description: 'Hälsosamma matvanor och näring'
  },
  {
    id: 'hydration',
    name: 'Vätskebalans',
    icon: '💧',
    color: 'bg-blue-100 text-blue-800',
    description: 'Vattenintag och vätskebalans'
  },
  {
    id: 'mindful-eating',
    name: 'Medveten måltid',
    icon: '🧘‍♀️',
    color: 'bg-purple-100 text-purple-800',
    description: 'Medvetenhet kring måltider'
  },
  {
    id: 'meal-planning',
    name: 'Matplanering',
    icon: '📋',
    color: 'bg-orange-100 text-orange-800',
    description: 'Planering och struktur'
  },
  {
    id: 'supplements',
    name: 'Kosttillskott',
    icon: '💊',
    color: 'bg-yellow-100 text-yellow-800',
    description: 'Vitaminer och kosttillskott'
  }
];

const DEFAULT_HABITS: Habit[] = [
  {
    id: '1',
    name: 'Drick ett glas vatten på morgonen',
    description: 'Börja dagen med att återvätska kroppen efter natten',
    category: 'hydration',
    icon: '💧',
    color: 'bg-blue-100 text-blue-800',
    targetFrequency: 7,
    difficulty: 'easy',
    startDate: new Date(),
    isActive: true,
    completions: []
  },
  {
    id: '2',
    name: 'Ät 5 portioner frukt och grönt',
    description: 'Inkludera minst 5 portioner färgstarka växter per dag',
    category: 'nutrition',
    icon: '🥗',
    color: 'bg-green-100 text-green-800',
    targetFrequency: 7,
    difficulty: 'medium',
    startDate: new Date(),
    isActive: true,
    completions: []
  },
  {
    id: '3',
    name: 'Ät lunch utan distraktion',
    description: 'Fokusera på maten utan telefon eller TV',
    category: 'mindful-eating',
    icon: '🧘‍♀️',
    color: 'bg-purple-100 text-purple-800',
    targetFrequency: 5,
    difficulty: 'medium',
    startDate: new Date(),
    isActive: true,
    completions: []
  }
];

export default function MatvanorPlus() {
  const [habits, setHabits] = useLocalStorage('mira-food-habits', DEFAULT_HABITS);
  const [activeTab, setActiveTab] = useState('today');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [newHabit, setNewHabit] = useState({
    name: '',
    description: '',
    category: '',
    targetFrequency: 7,
    difficulty: 'medium' as 'easy' | 'medium' | 'hard'
  });

  // Markera habit som slutförd
  const completeHabit = (habitId: string, satisfaction: number = 5) => {
    const today = selectedDate;
    
    setHabits((prevHabits: Habit[]) => 
      prevHabits.map((habit: Habit) => {
        if (habit.id !== habitId) return habit;

        const existingCompletion = habit.completions.find((comp: HabitCompletion) => 
          new Date(comp.date).toISOString().split('T')[0] === today
        );

        if (existingCompletion) {
          // Ändra status på befintlig completion
          return {
            ...habit,
            completions: habit.completions.map((comp: HabitCompletion) =>
              comp.id === existingCompletion.id
                ? { ...comp, completed: !comp.completed, satisfaction }
                : comp
            )
          };
        } else {
          // Lägg till ny completion
          const newCompletion: HabitCompletion = {
            id: Date.now().toString(),
            date: new Date(today),
            completed: true,
            satisfaction
          };
          return {
            ...habit,
            completions: [...habit.completions, newCompletion]
          };
        }
      })
    );
  };

  // Kontrollera om habit är slutförd för datum
  const isHabitCompleted = (habit: Habit, date: string) => {
    const completion = habit.completions.find((comp: HabitCompletion) => 
      new Date(comp.date).toISOString().split('T')[0] === date
    );
    return completion?.completed || false;
  };

  // Beräkna veckostatistik
  const getWeeklyStats = (): WeeklyStats => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay() + 1); // Måndag
    
    const activeHabits = habits.filter((h: Habit) => h.isActive);
    let completedThisWeek = 0;
    
    // Räkna slutförda habits denna vecka
    activeHabits.forEach((habit: Habit) => {
      for (let i = 0; i < 7; i++) {
        const checkDate = new Date(weekStart);
        checkDate.setDate(weekStart.getDate() + i);
        const dateString = checkDate.toISOString().split('T')[0];
        
        if (isHabitCompleted(habit, dateString)) {
          completedThisWeek++;
        }
      }
    });

    // Beräkna total möjliga completions denna vecka
    const totalPossible = activeHabits.reduce((sum: number, habit: Habit) => 
      sum + Math.min(habit.targetFrequency, 7), 0
    );

    // Beräkna streak (förenklad version)
    let currentStreak = 0;
    const yesterdayString = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const completedYesterday = activeHabits.every((habit: Habit) => 
      isHabitCompleted(habit, yesterdayString)
    );
    
    if (completedYesterday) currentStreak = 1; // Förenklad streak-logik

    return {
      totalHabits: activeHabits.length,
      completedThisWeek,
      currentStreak,
      completionRate: totalPossible > 0 ? (completedThisWeek / totalPossible) * 100 : 0
    };
  };

  // Lägg till ny habit
  const addHabit = () => {
    if (!newHabit.name || !newHabit.category) return;

    const category = HABIT_CATEGORIES.find(c => c.id === newHabit.category);
    
    const habit: Habit = {
      id: Date.now().toString(),
      name: newHabit.name,
      description: newHabit.description,
      category: newHabit.category,
      icon: category?.icon || '🎯',
      color: category?.color || 'bg-gray-100 text-gray-800',
      targetFrequency: newHabit.targetFrequency,
      difficulty: newHabit.difficulty,
      startDate: new Date(),
      isActive: true,
      completions: []
    };

    setHabits((prev: Habit[]) => [...prev, habit]);
    
    // Återställ formulär
    setNewHabit({
      name: '',
      description: '',
      category: '',
      targetFrequency: 7,
      difficulty: 'medium'
    });
    setShowAddHabit(false);
  };

  // Hämta smart nudge baserat på användardata
  const getSmartNudge = () => {
    const completedToday = habits.filter((habit: Habit) => 
      isHabitCompleted(habit, selectedDate)
    ).length;
    
    const totalHabits = habits.filter((h: Habit) => h.isActive).length;
    
    if (completedToday === 0 && totalHabits > 0) {
      return {
        title: "Kom igång idag! 🌱",
        message: "Börja med den enklaste vanan - ofta är det bara att komma igång som är svårast.",
        type: "motivation"
      };
    }
    
    if (completedToday === totalHabits && totalHabits > 0) {
      return {
        title: "Fantastiskt! 🌟",
        message: "Du har slutfört alla dina matvanor idag. Känn stolthet över din prestation!",
        type: "celebration"
      };
    }
    
    if (completedToday > 0 && completedToday < totalHabits) {
      return {
        title: "Du är på rätt väg! 👍",
        message: `${completedToday} av ${totalHabits} klart. Fortsätt så här!`,
        type: "encouragement"
      };
    }

    return {
      title: "Tips för dagen 💡",
      message: "Små, konsekventa förändringar leder till stora resultat över tid.",
      type: "tip"
    };
  };

  const stats = getWeeklyStats();
  const smartNudge = getSmartNudge();
  const todaysHabits = habits.filter((h: Habit) => h.isActive);

  return (
    <InteractiveTemplate
      title="🥗 Matvanor Plus"
      subtitle="Vanetracker med smarta nudges"
    >
      <div className="space-y-6">
        
        {/* Veckostatistik */}
        <Card className="p-6 bg-gradient-to-r from-green-50 to-blue-50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.totalHabits}</div>
              <div className="text-sm text-gray-600">aktiva vanor</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.completedThisWeek}</div>
              <div className="text-sm text-gray-600">slutförda denna vecka</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.currentStreak}</div>
              <div className="text-sm text-gray-600">dagars streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl">
                {stats.completionRate >= 80 ? '🌟' : stats.completionRate >= 60 ? '👍' : '💪'}
              </div>
              <div className="text-sm text-gray-600">
                {Math.round(stats.completionRate)}% denna vecka
              </div>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Veckans framsteg</span>
              <span>{Math.round(stats.completionRate)}%</span>
            </div>
            <Progress value={stats.completionRate} className="h-3" />
          </div>
        </Card>

        {/* Smart nudge */}
        <Card className={`p-4 ${
          smartNudge.type === 'celebration' ? 'bg-gradient-to-r from-green-50 to-yellow-50 border-green-200' :
          smartNudge.type === 'motivation' ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200' :
          'bg-gradient-to-r from-orange-50 to-pink-50 border-orange-200'
        }`}>
          <div className="flex items-center gap-3">
            <Lightbulb className="w-6 h-6 text-orange-600" />
            <div>
              <h3 className="font-semibold text-gray-800">{smartNudge.title}</h3>
              <p className="text-sm text-gray-600">{smartNudge.message}</p>
            </div>
          </div>
        </Card>

        {/* Huvudinnehåll */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="today">Idag</TabsTrigger>
            <TabsTrigger value="habits">Mina vanor</TabsTrigger>
            <TabsTrigger value="progress">Framsteg</TabsTrigger>
            <TabsTrigger value="insights">Insikter</TabsTrigger>
          </TabsList>

          {/* Dagens vanor */}
          <TabsContent value="today" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Dagens matvanor</h3>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border rounded px-3 py-1"
              />
            </div>

            {todaysHabits.length === 0 ? (
              <Card className="p-8 text-center">
                <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Inga aktiva vanor</h3>
                <p className="text-gray-600 mb-4">
                  Lägg till din första matvana för att komma igång!
                </p>
                <Button onClick={() => setActiveTab('habits')}>
                  Lägg till vana
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {todaysHabits.map((habit: Habit) => {
                  const isCompleted = isHabitCompleted(habit, selectedDate);
                  const category = HABIT_CATEGORIES.find(c => c.id === habit.category);
                  
                  return (
                    <Card 
                      key={habit.id} 
                      className={`p-4 transition-all hover:shadow-md ${
                        isCompleted ? 'bg-green-50 border-green-200' : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => completeHabit(habit.id)}
                          className={`p-2 rounded-full ${
                            isCompleted 
                              ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                          }`}
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </Button>

                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">{habit.icon}</span>
                            <h4 className={`font-medium ${isCompleted ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                              {habit.name}
                            </h4>
                            <Badge className={habit.color} variant="outline">
                              {category?.name}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-2">
                            {habit.description}
                          </p>
                          
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>🎯 {habit.targetFrequency}x/vecka</span>
                            <span>
                              {habit.difficulty === 'easy' ? '🟢 Lätt' :
                               habit.difficulty === 'medium' ? '🟡 Medel' : '🔴 Svår'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Hantera vanor */}
          <TabsContent value="habits" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Mina matvanor</h3>
              <Button onClick={() => setShowAddHabit(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Ny vana
              </Button>
            </div>

            {/* Kategorier overview */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {HABIT_CATEGORIES.map((category: HabitCategory) => {
                const categoryHabits = habits.filter((h: Habit) => h.category === category.id && h.isActive);
                return (
                  <Card key={category.id} className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{category.icon}</span>
                      <div>
                        <h4 className="font-medium">{category.name}</h4>
                        <p className="text-xs text-gray-600">{categoryHabits.length} vanor</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{category.description}</p>
                  </Card>
                );
              })}
            </div>

            {/* Habit list */}
            <div className="space-y-3">
              {habits.filter((h: Habit) => h.isActive).map((habit: Habit) => {
                const category = HABIT_CATEGORIES.find(c => c.id === habit.category);
                const completionRate = habit.completions.filter(c => c.completed).length / Math.max(habit.completions.length, 1) * 100;
                
                return (
                  <Card key={habit.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{habit.icon}</span>
                        <div>
                          <h4 className="font-medium">{habit.name}</h4>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Badge className={habit.color} variant="outline">
                              {category?.name}
                            </Badge>
                            <span>🎯 {habit.targetFrequency}x/vecka</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{Math.round(completionRate)}%</div>
                        <div className="text-xs text-gray-500">slutförd</div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Lägg till ny vana */}
            {showAddHabit && (
              <Card className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Lägg till ny matvana</h3>
                  <Button variant="outline" onClick={() => setShowAddHabit(false)}>
                    Stäng
                  </Button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Vana</label>
                    <Input
                      placeholder="T.ex. Drick ett glas vatten på morgonen"
                      value={newHabit.name}
                      onChange={(e) => setNewHabit(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Beskrivning</label>
                    <Textarea
                      placeholder="Varför är denna vana viktig för dig?"
                      value={newHabit.description}
                      onChange={(e) => setNewHabit(prev => ({ ...prev, description: e.target.value }))}
                      rows={2}
                    />
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Kategori</label>
                      <Select 
                        value={newHabit.category} 
                        onValueChange={(value) => setNewHabit(prev => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Välj kategori" />
                        </SelectTrigger>
                        <SelectContent>
                          {HABIT_CATEGORIES.map((category: HabitCategory) => (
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

                    <div>
                      <label className="block text-sm font-medium mb-2">Frekvens per vecka</label>
                      <Select 
                        value={newHabit.targetFrequency.toString()} 
                        onValueChange={(value) => setNewHabit(prev => ({ ...prev, targetFrequency: parseInt(value) }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1x/vecka</SelectItem>
                          <SelectItem value="2">2x/vecka</SelectItem>
                          <SelectItem value="3">3x/vecka</SelectItem>
                          <SelectItem value="4">4x/vecka</SelectItem>
                          <SelectItem value="5">5x/vecka</SelectItem>
                          <SelectItem value="6">6x/vecka</SelectItem>
                          <SelectItem value="7">Dagligen</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Svårighetsgrad</label>
                      <Select 
                        value={newHabit.difficulty} 
                        onValueChange={(value) => setNewHabit(prev => ({ ...prev, difficulty: value as 'easy' | 'medium' | 'hard' }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">🟢 Lätt</SelectItem>
                          <SelectItem value="medium">🟡 Medel</SelectItem>
                          <SelectItem value="hard">🔴 Svår</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button 
                    onClick={addHabit}
                    className="w-full"
                    disabled={!newHabit.name || !newHabit.category}
                  >
                    Lägg till vana
                  </Button>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Framsteg */}
          <TabsContent value="progress" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Dina framsteg</h3>
              
              {habits.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Award className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Lägg till vanor för att se dina framsteg</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {habits.filter((h: Habit) => h.isActive).map((habit: Habit) => {
                    const totalCompletions = habit.completions.filter(c => c.completed).length;
                    const weeklyTarget = habit.targetFrequency;
                    const weeksActive = Math.max(1, Math.ceil((Date.now() - new Date(habit.startDate).getTime()) / (7 * 24 * 60 * 60 * 1000)));
                    const expectedTotal = weeklyTarget * weeksActive;
                    const completionRate = (totalCompletions / Math.max(expectedTotal, 1)) * 100;
                    
                    return (
                      <div key={habit.id} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{habit.icon}</span>
                            <span className="font-medium">{habit.name}</span>
                          </div>
                          <div className="text-sm text-gray-600">
                            {totalCompletions} av {expectedTotal} möjliga
                          </div>
                        </div>
                        <Progress value={Math.min(completionRate, 100)} className="h-2" />
                        <div className="text-xs text-gray-500">
                          {Math.round(completionRate)}% måluppfyllelse
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Insikter */}
          <TabsContent value="insights" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Personliga insikter</h3>
              
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Din starkaste kategori
                  </h4>
                  <p className="text-blue-700 text-sm">
                    Baserat på dina framsteg verkar du vara bäst på att hålla vanor inom kategorin "Vätskebalans". 
                    Fortsätt så här!
                  </p>
                </div>

                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h4 className="font-medium text-yellow-800 mb-2 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Förbättringsområde
                  </h4>
                  <p className="text-yellow-700 text-sm">
                    "Medveten måltid" verkar vara utmanande. Försök att börja med kortare sessioner på 5 minuter.
                  </p>
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2 flex items-center gap-2">
                    <Flame className="w-4 h-4" />
                    Streaktips
                  </h4>
                  <p className="text-green-700 text-sm">
                    Du har en bra rytm på måndagar och tisdagar. Fokusera extra på helgerna för att behålla momentumet.
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* ADHD-tips */}
        <Card className="p-6 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            ADHD-tips för matvanor
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-green-700 mb-2">🎯 Börja smått</h4>
              <p className="text-green-600">
                Välj enkla vanor först. "Drick ett glas vatten" är bättre än "Ät perfekt hela dagen".
              </p>
            </div>
            <div>
              <h4 className="font-medium text-green-700 mb-2">🔗 Kedja vanor</h4>
              <p className="text-green-600">
                Koppla nya vanor till befintliga rutiner. "Efter att jag borstat tänderna, dricker jag vatten".
              </p>
            </div>
            <div>
              <h4 className="font-medium text-green-700 mb-2">📱 Använd påminnelser</h4>
              <p className="text-green-600">
                ADHD-hjärnan glömmer lätt. Sätt larm och visuella cues för dina matvanor.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-green-700 mb-2">🎉 Fira framsteg</h4>
              <p className="text-green-600">
                Erkänn även små segrar. Din hjärna behöver dopamin för att fortsätta bygga vanor.
              </p>
            </div>
          </div>
        </Card>

      </div>
    </InteractiveTemplate>
  );
}