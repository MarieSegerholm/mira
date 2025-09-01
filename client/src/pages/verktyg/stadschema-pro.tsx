import React, { useState, useEffect } from 'react';
import { InteractiveTemplate, useLocalStorage } from '@/components/InteractiveTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Clock, Home, Calendar, Star, RotateCcw } from 'lucide-react';

interface CleaningTask {
  id: string;
  name: string;
  room: string;
  frequency: 'daglig' | 'veckovis' | 'månadsvis' | 'säsongsvis';
  estimatedMinutes: number;
  completed: boolean;
  lastCompleted?: Date;
  priority: 'låg' | 'medel' | 'hög';
  description: string;
}

interface Room {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface WeeklyStats {
  totalTasks: number;
  completedTasks: number;
  totalMinutes: number;
  completedMinutes: number;
  streak: number;
}

const DEFAULT_ROOMS: Room[] = [
  { id: 'kok', name: 'Kök', icon: '🍽️', color: 'bg-yellow-100 text-yellow-800' },
  { id: 'vardagsrum', name: 'Vardagsrum', icon: '🛋️', color: 'bg-blue-100 text-blue-800' },
  { id: 'sovrum', name: 'Sovrum', icon: '🛏️', color: 'bg-purple-100 text-purple-800' },
  { id: 'badrum', name: 'Badrum', icon: '🚿', color: 'bg-green-100 text-green-800' },
  { id: 'hall', name: 'Hall', icon: '🚪', color: 'bg-gray-100 text-gray-800' },
  { id: 'forrad', name: 'Förråd', icon: '📦', color: 'bg-orange-100 text-orange-800' }
];

const DEFAULT_TASKS: CleaningTask[] = [
  // Dagliga uppgifter
  { id: '1', name: 'Diska', room: 'kok', frequency: 'daglig', estimatedMinutes: 15, completed: false, priority: 'hög', description: 'Tvätta disk, torka av diskbänk' },
  { id: '2', name: 'Bädda sängen', room: 'sovrum', frequency: 'daglig', estimatedMinutes: 2, completed: false, priority: 'medel', description: 'Ordna kuddar och täcke' },
  { id: '3', name: 'Sortera post', room: 'hall', frequency: 'daglig', estimatedMinutes: 5, completed: false, priority: 'medel', description: 'Kasta skräppost, sortera viktigt' },
  
  // Veckoupgifter
  { id: '4', name: 'Dammsuga vardagsrum', room: 'vardagsrum', frequency: 'veckovis', estimatedMinutes: 20, completed: false, priority: 'hög', description: 'Dammsug golv och under möbler' },
  { id: '5', name: 'Städa badrum grundligt', room: 'badrum', frequency: 'veckovis', estimatedMinutes: 30, completed: false, priority: 'hög', description: 'Skrubba toalett, dusch, handfat' },
  { id: '6', name: 'Moppa köksgolv', room: 'kok', frequency: 'veckovis', estimatedMinutes: 15, completed: false, priority: 'medel', description: 'Torka och moppa hela golvet' },
  { id: '7', name: 'Rensa kylskåp', room: 'kok', frequency: 'veckovis', estimatedMinutes: 10, completed: false, priority: 'medel', description: 'Kasta gammalt, torka hyllor' },
  
  // Månadsuppgifter
  { id: '8', name: 'Damma alla ytor', room: 'vardagsrum', frequency: 'månadsvis', estimatedMinutes: 25, completed: false, priority: 'medel', description: 'Hyllor, TV-bänk, fönsterkarmar' },
  { id: '9', name: 'Organisera garderob', room: 'sovrum', frequency: 'månadsvis', estimatedMinutes: 45, completed: false, priority: 'låg', description: 'Sortera kläder, donera gamla' },
  { id: '10', name: 'Rensa förråd', room: 'forrad', frequency: 'månadsvis', estimatedMinutes: 60, completed: false, priority: 'låg', description: 'Organisera, kasta onödigt' }
];

export default function StadschemaPro() {
  const [tasks, setTasks] = useLocalStorage('mira-cleaning-tasks', DEFAULT_TASKS);
  const [rooms, setRooms] = useLocalStorage('mira-cleaning-rooms', DEFAULT_ROOMS);
  const [selectedRoom, setSelectedRoom] = useState<string>('alla');
  const [selectedFrequency, setSelectedFrequency] = useState<string>('alla');
  const [showCompleted, setShowCompleted] = useState<boolean>(false);
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats>({ totalTasks: 0, completedTasks: 0, totalMinutes: 0, completedMinutes: 0, streak: 0 });

  // Beräkna statistik
  useEffect(() => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    
    const thisWeekTasks = tasks.filter(task => {
      if (!task.lastCompleted) return task.frequency === 'daglig';
      const lastCompleted = new Date(task.lastCompleted);
      return lastCompleted >= weekStart;
    });

    const completedThisWeek = thisWeekTasks.filter(task => task.completed);
    
    setWeeklyStats({
      totalTasks: thisWeekTasks.length,
      completedTasks: completedThisWeek.length,
      totalMinutes: thisWeekTasks.reduce((sum, task) => sum + task.estimatedMinutes, 0),
      completedMinutes: completedThisWeek.reduce((sum, task) => sum + task.estimatedMinutes, 0),
      streak: calculateStreak()
    });
  }, [tasks]);

  const calculateStreak = () => {
    // Enkel streak-beräkning baserat på dagliga uppgifter
    const dailyTasks = tasks.filter(task => task.frequency === 'daglig');
    const today = new Date();
    let streak = 0;
    
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      
      const dayCompleted = dailyTasks.every(task => {
        if (!task.lastCompleted) return false;
        const lastCompleted = new Date(task.lastCompleted);
        return lastCompleted.toDateString() === checkDate.toDateString();
      });
      
      if (dayCompleted) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const toggleTask = (taskId: string) => {
    setTasks((prevTasks: CleaningTask[]) => 
      prevTasks.map((task: CleaningTask) => 
        task.id === taskId 
          ? { 
              ...task, 
              completed: !task.completed, 
              lastCompleted: !task.completed ? new Date() : task.lastCompleted 
            }
          : task
      )
    );
  };

  const resetWeeklyTasks = () => {
    setTasks((prevTasks: CleaningTask[]) => 
      prevTasks.map((task: CleaningTask) => 
        task.frequency === 'veckovis' || task.frequency === 'daglig'
          ? { ...task, completed: false }
          : task
      )
    );
  };

  const filteredTasks = tasks.filter(task => {
    if (selectedRoom !== 'alla' && task.room !== selectedRoom) return false;
    if (selectedFrequency !== 'alla' && task.frequency !== selectedFrequency) return false;
    if (!showCompleted && task.completed) return false;
    return true;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'hög': return 'bg-red-100 text-red-800 border-red-200';
      case 'medel': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'låg': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getFrequencyIcon = (frequency: string) => {
    switch (frequency) {
      case 'daglig': return '☀️';
      case 'veckovis': return '📅';
      case 'månadsvis': return '🗓️';
      case 'säsongsvis': return '🌱';
      default: return '📋';
    }
  };

  return (
    <InteractiveTemplate
      title="🧹 Städschema Pro"
      subtitle="Veckovy + årsöversikt med återkommande uppgifter"
    >
      <div className="space-y-6">
        
        {/* Veckostatistik */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{weeklyStats.completedTasks}</div>
              <div className="text-sm text-gray-600">av {weeklyStats.totalTasks} uppgifter</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{weeklyStats.completedMinutes}</div>
              <div className="text-sm text-gray-600">av {weeklyStats.totalMinutes} min</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{weeklyStats.streak}</div>
              <div className="text-sm text-gray-600">dagars streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl">
                {weeklyStats.totalTasks > 0 && (weeklyStats.completedTasks / weeklyStats.totalTasks) >= 0.8 ? '🌟' : 
                 weeklyStats.totalTasks > 0 && (weeklyStats.completedTasks / weeklyStats.totalTasks) >= 0.5 ? '👍' : '💪'}
              </div>
              <div className="text-sm text-gray-600">denna vecka</div>
            </div>
          </div>
          
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Veckans framsteg</span>
              <span>{Math.round((weeklyStats.completedTasks / Math.max(weeklyStats.totalTasks, 1)) * 100)}%</span>
            </div>
            <Progress 
              value={(weeklyStats.completedTasks / Math.max(weeklyStats.totalTasks, 1)) * 100} 
              className="h-3"
            />
          </div>
        </Card>

        {/* Filter och kontroller */}
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-4">
            <Select value={selectedRoom} onValueChange={setSelectedRoom}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Välj rum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="alla">Alla rum</SelectItem>
                {rooms.map(room => (
                  <SelectItem key={room.id} value={room.id}>
                    {room.icon} {room.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedFrequency} onValueChange={setSelectedFrequency}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Frekvens" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="alla">Alla frekvenser</SelectItem>
                <SelectItem value="daglig">☀️ Daglig</SelectItem>
                <SelectItem value="veckovis">📅 Veckovis</SelectItem>
                <SelectItem value="månadsvis">🗓️ Månadsvis</SelectItem>
                <SelectItem value="säsongsvis">🌱 Säsongsvis</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2">
              <Switch 
                checked={showCompleted} 
                onCheckedChange={setShowCompleted}
                id="show-completed"
              />
              <label htmlFor="show-completed" className="text-sm text-gray-600">
                Visa klara
              </label>
            </div>
          </div>

          <Button 
            onClick={resetWeeklyTasks}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Nollställ vecka
          </Button>
        </div>

        {/* Rumsvy */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {rooms.map(room => {
            const roomTasks = tasks.filter(task => task.room === room.id);
            const completedTasks = roomTasks.filter(task => task.completed);
            const completionRate = roomTasks.length > 0 ? (completedTasks.length / roomTasks.length) * 100 : 0;
            
            return (
              <Card 
                key={room.id}
                className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                  selectedRoom === room.id ? 'ring-2 ring-blue-500' : ''
                }`}
                onClick={() => setSelectedRoom(selectedRoom === room.id ? 'alla' : room.id)}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">{room.icon}</div>
                  <div className="font-medium text-sm">{room.name}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {completedTasks.length}/{roomTasks.length} klart
                  </div>
                  <Progress value={completionRate} className="h-1 mt-2" />
                </div>
              </Card>
            );
          })}
        </div>

        {/* Uppgiftslista */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Uppgifter ({filteredTasks.length})
          </h3>
          
          {filteredTasks.length === 0 ? (
            <Card className="p-8 text-center">
              <div className="text-4xl mb-4">🎉</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Alla uppgifter klara!
              </h3>
              <p className="text-gray-600">
                Bra jobbat! Du har slutfört alla uppgifter för denna kategori.
              </p>
            </Card>
          ) : (
            <div className="grid gap-3">
              {filteredTasks.map(task => {
                const room = rooms.find(r => r.id === task.room);
                return (
                  <Card 
                    key={task.id} 
                    className={`p-4 transition-all hover:shadow-md ${
                      task.completed ? 'bg-green-50 border-green-200' : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleTask(task.id)}
                        className={`p-2 rounded-full ${
                          task.completed 
                            ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                        }`}
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </Button>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className={`font-medium ${task.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                            {task.name}
                          </h4>
                          <Badge className={getPriorityColor(task.priority)} variant="outline">
                            {task.priority}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            {room?.icon} {room?.name}
                          </span>
                          <span className="flex items-center gap-1">
                            {getFrequencyIcon(task.frequency)} {task.frequency}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {task.estimatedMinutes} min
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-500 mt-1">
                          {task.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* ADHD-tips */}
        <Card className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <h3 className="text-lg font-semibold text-purple-800 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5" />
            ADHD-tips för städning
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-purple-700 mb-2">🎯 Börja smått</h4>
              <p className="text-purple-600">
                Välj bara 1-2 uppgifter per dag. Bättre att göra lite konsekvent än mycket sällan.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-purple-700 mb-2">⏰ Använd timer</h4>
              <p className="text-purple-600">
                Sätt en timer för varje uppgift. Det gör städningen mindre skrämmande.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-purple-700 mb-2">🎵 Sätt på musik</h4>
              <p className="text-purple-600">
                Energisk musik gör städningen roligare och hjälper dig hålla fokus.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-purple-700 mb-2">🎉 Fira framsteg</h4>
              <p className="text-purple-600">
                Belöna dig själv när du slutfört uppgifter. Du förtjänar det!
              </p>
            </div>
          </div>
        </Card>

      </div>
    </InteractiveTemplate>
  );
}