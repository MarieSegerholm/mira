// 2-Minuters Start - Mikro-steg för att komma igång
import React, { useState, useEffect } from 'react';
import { InteractiveTemplate, useLocalStorage } from '@/components/InteractiveTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';

interface MicroStep {
  id: string;
  text: string;
  completed: boolean;
  timeEstimate: number; // sekunder
}

interface Task {
  id: string;
  title: string;
  description: string;
  microSteps: MicroStep[];
  completed: boolean;
  createdAt: Date;
}

export default function MikrostegTool() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('mira-microsteps', []);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState<MicroStep | null>(null);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timer > 0) {
      interval = setInterval(() => {
        setTimer(timer - 1);
      }, 1000);
    } else if (timer === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      // Timer slut - fira!
      if (currentStep) {
        completeStep(currentStep.id);
      }
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timer, currentStep]);

  // Automatisk uppgiftsuppdelning i 2-minuters steg
  const breakDownTask = (title: string, description: string): MicroStep[] => {
    const steps: MicroStep[] = [];
    const baseSteps = [
      'Förbered workspace/material',
      'Starta med första steget',
      'Genomför huvuddelen',
      'Avsluta och städa upp'
    ];

    // ADHD-anpassade mikro-steg baserat på uppgiftstyp
    if (title.toLowerCase().includes('städ') || title.toLowerCase().includes('rensa')) {
      return [
        { id: '1', text: 'Sätt på energisk musik', completed: false, timeEstimate: 30 },
        { id: '2', text: 'Välj ett litet område (1m²)', completed: false, timeEstimate: 60 },
        { id: '3', text: 'Städa bara det området', completed: false, timeEstimate: 120 },
        { id: '4', text: 'Fira genom att titta på resultatet!', completed: false, timeEstimate: 30 }
      ];
    } else if (title.toLowerCase().includes('mail') || title.toLowerCase().includes('mejl')) {
      return [
        { id: '1', text: 'Öppna mailprogrammet', completed: false, timeEstimate: 30 },
        { id: '2', text: 'Sortera bara de 5 senaste mailen', completed: false, timeEstimate: 120 },
        { id: '3', text: 'Svara på ett enkelt mail', completed: false, timeEstimate: 120 },
        { id: '4', text: 'Stäng mailprogrammet - klart!', completed: false, timeEstimate: 30 }
      ];
    } else if (title.toLowerCase().includes('träning') || title.toLowerCase().includes('motion')) {
      return [
        { id: '1', text: 'Ta på träningskläder', completed: false, timeEstimate: 60 },
        { id: '2', text: 'Gör 5 knäböj eller armhävningar', completed: false, timeEstimate: 60 },
        { id: '3', text: 'Välj: fortsätt 5 min till ELLER var nöjd', completed: false, timeEstimate: 120 },
        { id: '4', text: 'Fira att du började!', completed: false, timeEstimate: 30 }
      ];
    } else {
      // Generisk uppdelning
      return [
        { id: '1', text: 'Samla allt material du behöver', completed: false, timeEstimate: 120 },
        { id: '2', text: 'Gör den absolut minsta delen', completed: false, timeEstimate: 120 },
        { id: '3', text: 'Fortsätt bara 2 minuter till', completed: false, timeEstimate: 120 },
        { id: '4', text: 'Spara/dokumentera vad du gjort', completed: false, timeEstimate: 60 }
      ];
    }
  };

  const createTask = () => {
    if (!newTaskTitle.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim(),
      microSteps: breakDownTask(newTaskTitle.trim(), newTaskDesc.trim()),
      completed: false,
      createdAt: new Date()
    };

    setTasks([...tasks, newTask]);
    setActiveTask(newTask);
    setNewTaskTitle('');
    setNewTaskDesc('');
  };

  const startStep = (step: MicroStep) => {
    setCurrentStep(step);
    setTimer(step.timeEstimate);
    setIsTimerRunning(true);
  };

  const completeStep = (stepId: string) => {
    if (!activeTask) return;

    const updatedSteps = activeTask.microSteps.map(step =>
      step.id === stepId ? { ...step, completed: true } : step
    );

    const updatedTask = { ...activeTask, microSteps: updatedSteps };
    const allCompleted = updatedSteps.every(step => step.completed);
    if (allCompleted) {
      updatedTask.completed = true;
    }

    setActiveTask(updatedTask);
    setTasks(tasks.map(task => task.id === updatedTask.id ? updatedTask : task));
    setCurrentStep(null);
    setIsTimerRunning(false);
  };

  const stopTimer = () => {
    setIsTimerRunning(false);
    setCurrentStep(null);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const completedSteps = activeTask?.microSteps.filter(s => s.completed).length || 0;
  const totalSteps = activeTask?.microSteps.length || 0;
  const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

  return (
    <InteractiveTemplate 
      title="2-Minuters Start" 
      subtitle="Dela upp överväldigande uppgifter i små steg"
      icon="🚀"
      toolId="mikrosteg"
    >
      <div className="space-y-6">
        
        {!activeTask ? (
          // Skapa ny uppgift
          <Card className="p-6 bg-green-50 border-green-200">
            <h2 className="text-2xl font-bold text-green-800 mb-4">🎯 Vad vill du börja med?</h2>
            <p className="text-green-700 mb-6">Beskriv vad du fastnat på. Mira delar automatiskt upp det i små steg som bara tar 2 minuter vardera!</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-green-800 mb-2">Vad ska du göra?</label>
                <Input
                  placeholder="t.ex. Städa sovrummet, Svara på mail, Börja träna..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-green-800 mb-2">Mer detaljer (valfritt)</label>
                <Textarea
                  placeholder="Varför känns det jobbigt? Vad gör dig rädd?"
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  className="w-full h-20"
                />
              </div>
              
              <Button 
                onClick={createTask}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3"
                disabled={!newTaskTitle.trim()}
              >
                🚀 Dela upp i mikrosteg
              </Button>
            </div>

            {/* ADHD tips */}
            <div className="mt-6 bg-white p-4 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-2">💡 ADHD-tips:</h3>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• <strong>Bara börja</strong> - du bestämmer om du fortsätter</li>
                <li>• <strong>2 minuter känns hanterbart</strong> för alla</li>
                <li>• <strong>Fira varje steg</strong> - dopamin är viktig!</li>
              </ul>
            </div>
          </Card>

        ) : (
          // Aktiv uppgift
          <div className="space-y-6">
            
            {/* Progress header */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">{activeTask.title}</h2>
                <Button 
                  onClick={() => setActiveTask(null)}
                  variant="outline"
                  size="sm"
                >
                  ← Ny uppgift
                </Button>
              </div>
              
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>Framsteg</span>
                  <span>{completedSteps}/{totalSteps} steg klara</span>
                </div>
                <Progress value={progress} className="h-3" />
              </div>

              {activeTask.completed && (
                <div className="bg-green-100 border border-green-300 p-4 rounded-lg text-center">
                  <div className="text-4xl mb-2">🎉</div>
                  <h3 className="text-lg font-bold text-green-800">Fantastiskt jobbat!</h3>
                  <p className="text-green-700">Du har genomfört alla mikrosteg. Storartad insats! 💪</p>
                </div>
              )}
            </Card>

            {/* Timer */}
            {currentStep && (
              <Card className="p-6 bg-blue-50 border-blue-200">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-blue-800 mb-2">⏰ Pågår nu:</h3>
                  <p className="text-blue-700 mb-4">{currentStep.text}</p>
                  <div className="text-4xl font-bold text-blue-600 mb-4">
                    {formatTime(timer)}
                  </div>
                  <div className="flex gap-2 justify-center">
                    <Button onClick={() => completeStep(currentStep.id)} className="bg-green-600 hover:bg-green-700">
                      ✅ Klart nu!
                    </Button>
                    <Button onClick={stopTimer} variant="outline">
                      ⏸️ Pausa
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* Mikrosteg */}
            <div className="grid gap-4">
              {activeTask.microSteps.map((step, index) => (
                <Card 
                  key={step.id} 
                  className={`p-4 ${step.completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'} ${currentStep?.id === step.id ? 'ring-2 ring-blue-500' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${step.completed ? 'bg-green-500' : 'bg-gray-400'}`}>
                        {step.completed ? '✓' : index + 1}
                      </div>
                      <div>
                        <p className={`font-medium ${step.completed ? 'text-green-800 line-through' : 'text-gray-800'}`}>
                          {step.text}
                        </p>
                        <p className="text-sm text-gray-500">
                          ~{Math.ceil(step.timeEstimate / 60)} min
                        </p>
                      </div>
                    </div>
                    
                    {!step.completed && currentStep?.id !== step.id && (
                      <Button 
                        onClick={() => startStep(step)}
                        size="sm"
                        className="bg-blue-500 hover:bg-blue-600"
                      >
                        ▶️ Starta
                      </Button>
                    )}
                    
                    {step.completed && (
                      <div className="text-green-600 font-semibold">Klart! 🎉</div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

      </div>
    </InteractiveTemplate>
  );
}