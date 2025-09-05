import { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Clock, Star, Battery, AlertCircle, CheckCircle2, Download, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useDateWeekday } from '@/hooks/useDateWeekday';
import { useEnterNavigation } from '@/hooks/useEnterNavigation';

interface TimeBlock {
  id: string;
  time: string;
  task: string;
  energy: 'låg' | 'medel' | 'hög';
  priority: 'låg' | 'medel' | 'hög';
  completed: boolean;
}

const ENERGY_COLORS = {
  'låg': 'bg-red-100 text-red-800 border-red-200',
  'medel': 'bg-yellow-100 text-yellow-800 border-yellow-200', 
  'hög': 'bg-green-100 text-green-800 border-green-200'
};

const PRIORITY_COLORS = {
  'låg': 'bg-gray-100 text-gray-800 border-gray-200',
  'medel': 'bg-blue-100 text-blue-800 border-blue-200',
  'hög': 'bg-purple-100 text-purple-800 border-purple-200'
};

export default function InteraktivDagplanner() {
  const { toast } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const { date, weekday, updateDate } = useDateWeekday();
  const [mainGoal, setMainGoal] = useState('');
  const [energyLevel, setEnergyLevel] = useState<'låg' | 'medel' | 'hög'>('medel');

  // Enable Enter navigation for the form
  useEnterNavigation(containerRef);
  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>([
    { id: '1', time: '07:00', task: '', energy: 'låg', priority: 'medel', completed: false },
    { id: '2', time: '08:00', task: '', energy: 'låg', priority: 'medel', completed: false },
    { id: '3', time: '09:00', task: '', energy: 'medel', priority: 'medel', completed: false },
    { id: '4', time: '10:00', task: '', energy: 'hög', priority: 'medel', completed: false },
    { id: '5', time: '11:00', task: '', energy: 'hög', priority: 'medel', completed: false },
    { id: '6', time: '12:00', task: 'Lunch', energy: 'medel', priority: 'låg', completed: false },
    { id: '7', time: '13:00', task: '', energy: 'medel', priority: 'medel', completed: false },
    { id: '8', time: '14:00', task: '', energy: 'medel', priority: 'medel', completed: false },
    { id: '9', time: '15:00', task: '', energy: 'medel', priority: 'medel', completed: false },
    { id: '10', time: '16:00', task: '', energy: 'låg', priority: 'medel', completed: false },
    { id: '11', time: '17:00', task: '', energy: 'låg', priority: 'medel', completed: false },
    { id: '12', time: '18:00', task: 'Middag', energy: 'låg', priority: 'låg', completed: false },
    { id: '13', time: '19:00', task: '', energy: 'låg', priority: 'låg', completed: false },
    { id: '14', time: '20:00', task: '', energy: 'låg', priority: 'låg', completed: false }
  ]);

  // Load saved data on mount
  useEffect(() => {
    const savedData = localStorage.getItem(`dagplanner-${date}`);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setMainGoal(parsed.mainGoal || '');
        setEnergyLevel(parsed.energyLevel || 'medel');
        setTimeBlocks(parsed.timeBlocks || timeBlocks);
      } catch (e) {
        console.log('Could not load saved planner data');
      }
    }
  }, [date]);

  const updateTimeBlock = (id: string, field: keyof TimeBlock, value: any) => {
    setTimeBlocks(prev => prev.map(block => 
      block.id === id ? { ...block, [field]: value } : block
    ));
  };

  const toggleCompleted = (id: string) => {
    setTimeBlocks(prev => prev.map(block => 
      block.id === id ? { ...block, completed: !block.completed } : block
    ));
  };

  const savePlanner = () => {
    const dataToSave = {
      mainGoal,
      energyLevel,
      timeBlocks,
      savedAt: new Date().toISOString()
    };
    
    localStorage.setItem(`dagplanner-${date}`, JSON.stringify(dataToSave));
    toast({
      title: "Dagplanner sparad! 💾",
      description: `Din plan för ${new Date(date).toLocaleDateString('sv-SE')} är nu sparad.`
    });
  };

  const exportToPDF = () => {
    // Basic print functionality
    const printContent = `
      <html>
        <head>
          <title>Dagplanner - ${new Date(date).toLocaleDateString('sv-SE')}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .goal { font-size: 18px; font-weight: bold; margin: 20px 0; }
            .schedule { width: 100%; border-collapse: collapse; }
            .schedule th, .schedule td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            .schedule th { background-color: #f2f2f2; }
            .completed { text-decoration: line-through; opacity: 0.6; }
            .priority-hög { background-color: #e6f3ff; }
            .priority-medel { background-color: #fff3e6; }
            .energy-hög { border-left: 4px solid #22c55e; }
            .energy-medel { border-left: 4px solid #eab308; }
            .energy-låg { border-left: 4px solid #ef4444; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🌟 ADHD Dagplanner</h1>
            <h2>${new Date(date).toLocaleDateString('sv-SE')}</h2>
            <div class="goal">Dagens huvudmål: ${mainGoal}</div>
            <div>Energinivå: ${energyLevel}</div>
          </div>
          <table class="schedule">
            <thead>
              <tr>
                <th>Tid</th>
                <th>Uppgift</th>
                <th>Energi</th>
                <th>Prioritet</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${timeBlocks.map(block => `
                <tr class="energy-${block.energy} priority-${block.priority}">
                  <td>${block.time}</td>
                  <td class="${block.completed ? 'completed' : ''}">${block.task || '-'}</td>
                  <td>${block.energy}</td>
                  <td>${block.priority}</td>
                  <td>${block.completed ? '✅' : '⏳'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;
    
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      newWindow.document.write(printContent);
      newWindow.document.close();
      newWindow.print();
    }
  };

  const completedTasks = timeBlocks.filter(block => block.completed).length;
  const totalTasks = timeBlocks.filter(block => block.task.trim()).length;

  return (
    <div ref={containerRef} className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/verktyg">
            <Button variant="outline" size="sm" className="bg-white/80">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka till verktyg
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              ✨ Interaktiv Dagplanner
            </h1>
            <p className="text-gray-600">ADHD-anpassad planering som sparar automatiskt</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Sidebar - Controls */}
          <div className="lg:col-span-1 space-y-6">
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  Dagens inställningar
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Datum</label>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => updateDate(e.target.value)}
                    className="w-full"
                    data-testid="input-date"
                  />
                  {weekday && (
                    <div className="mt-2 text-sm text-gray-600 font-medium">
                      📅 {weekday}
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Dagens huvudmål</label>
                  <Textarea
                    placeholder="Vad är det viktigaste du vill uppnå idag?"
                    value={mainGoal}
                    onChange={(e) => setMainGoal(e.target.value)}
                    className="resize-none h-20"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Min energinivå idag</label>
                  <div className="flex gap-2">
                    {(['låg', 'medel', 'hög'] as const).map((level) => (
                      <Button
                        key={level}
                        variant={energyLevel === level ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => setEnergyLevel(level)}
                        className={`flex-1 ${level === 'låg' ? 'hover:bg-red-50' : level === 'medel' ? 'hover:bg-yellow-50' : 'hover:bg-green-50'}`}
                      >
                        {level === 'låg' && <Battery className="w-4 h-4 mr-1" />}
                        {level === 'medel' && <Clock className="w-4 h-4 mr-1" />}
                        {level === 'hög' && <Star className="w-4 h-4 mr-1" />}
                        {level}
                      </Button>
                    ))}
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex gap-2">
                    <Button onClick={savePlanner} className="flex-1" size="sm">
                      <Save className="w-4 h-4 mr-1" />
                      Spara
                    </Button>
                    <Button onClick={exportToPDF} variant="outline" className="flex-1" size="sm">
                      <Download className="w-4 h-4 mr-1" />
                      PDF
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  Framsteg idag
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-1">
                    {completedTasks}/{totalTasks}
                  </div>
                  <div className="text-sm text-gray-600">uppgifter klara</div>
                  {totalTasks > 0 && (
                    <div className="mt-3">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all"
                          style={{ width: `${(completedTasks / totalTasks) * 100}%` }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {Math.round((completedTasks / totalTasks) * 100)}% färdigt
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

          </div>

          {/* Main Schedule */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-500" />
                    Tidsschema för {new Date(date).toLocaleDateString('sv-SE')}
                  </span>
                  <Badge variant="outline" className="hidden sm:flex">
                    ADHD-optimerad
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {timeBlocks.map((block) => (
                    <div
                      key={block.id}
                      className={`grid grid-cols-12 gap-3 p-3 rounded-lg border transition-all ${
                        block.completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      
                      {/* Time */}
                      <div className="col-span-2 flex items-center">
                        <span className="font-mono text-sm font-medium text-gray-700">
                          {block.time}
                        </span>
                      </div>
                      
                      {/* Task */}
                      <div className="col-span-5">
                        <Input
                          placeholder="Vad ska du göra?"
                          value={block.task}
                          onChange={(e) => updateTimeBlock(block.id, 'task', e.target.value)}
                          className={`border-0 shadow-none p-0 h-auto text-sm ${
                            block.completed ? 'line-through opacity-60' : ''
                          }`}
                        />
                      </div>
                      
                      {/* Energy */}
                      <div className="col-span-2">
                        <select
                          value={block.energy}
                          onChange={(e) => updateTimeBlock(block.id, 'energy', e.target.value)}
                          className={`w-full text-xs px-2 py-1 rounded border ${ENERGY_COLORS[block.energy]}`}
                        >
                          <option value="låg">🔋 Låg</option>
                          <option value="medel">⚡ Medel</option>
                          <option value="hög">🚀 Hög</option>
                        </select>
                      </div>
                      
                      {/* Priority */}
                      <div className="col-span-2">
                        <select
                          value={block.priority}
                          onChange={(e) => updateTimeBlock(block.id, 'priority', e.target.value)}
                          className={`w-full text-xs px-2 py-1 rounded border ${PRIORITY_COLORS[block.priority]}`}
                        >
                          <option value="låg">➖ Låg</option>
                          <option value="medel">📍 Medel</option>
                          <option value="hög">🔴 Hög</option>
                        </select>
                      </div>
                      
                      {/* Complete */}
                      <div className="col-span-1 flex items-center justify-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleCompleted(block.id)}
                          className={`w-8 h-8 p-0 ${
                            block.completed ? 'text-green-600 hover:text-green-700' : 'text-gray-400 hover:text-gray-600'
                          }`}
                        >
                          {block.completed ? <CheckCircle2 className="w-4 h-4" /> : <div className="w-4 h-4 border border-gray-300 rounded"></div>}
                        </Button>
                      </div>
                      
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm">
                      <div className="font-semibold text-blue-900 mb-1">ADHD-tips för planering:</div>
                      <ul className="text-blue-800 space-y-1 text-xs">
                        <li>• Schemalägg krävande uppgifter när din energi är som högst (ofta förmiddag)</li>
                        <li>• Lägg in pauser mellan intensiva aktiviteter</li>
                        <li>• Markera färdiga uppgifter för dopaminbelöning</li>
                        <li>• Spara planen så du kan se dina framsteg över tid</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}