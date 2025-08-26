// Smarta Rutiner - Morgon/kväll med timer och påminnelser
import React, { useState, useEffect } from 'react';
import { InteractiveTemplate, useLocalStorage } from '@/components/InteractiveTemplate';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';

interface RoutineStep {
  id: string;
  text: string;
  timeMinutes: number;
  completed: boolean;
  optional: boolean;
}

interface Routine {
  id: string;
  name: string;
  type: 'morgon' | 'kväll' | 'custom';
  steps: RoutineStep[];
  totalTime: number;
  streak: number;
  lastCompleted?: Date;
}

export default function RutinerTool() {
  const [routines, setRoutines] = useLocalStorage<Routine[]>('mira-routines', []);
  const [activeRoutine, setActiveRoutine] = useState<Routine | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [newRoutineName, setNewRoutineName] = useState('');

  // Fördefinierade rutiner
  const DEFAULT_ROUTINES: Routine[] = [
    {
      id: 'morgon-quick',
      name: '⚡ Snabb morgon (15 min)',
      type: 'morgon',
      totalTime: 15,
      streak: 0,
      steps: [
        { id: '1', text: 'Klä på dig', timeMinutes: 3, completed: false, optional: false },
        { id: '2', text: 'Borsta tänder', timeMinutes: 2, completed: false, optional: false },
        { id: '3', text: 'Drick ett glas vatten', timeMinutes: 1, completed: false, optional: false },
        { id: '4', text: 'Ät frukost', timeMinutes: 7, completed: false, optional: false },
        { id: '5', text: 'Kolla vädret för dagen', timeMinutes: 1, completed: false, optional: true },
        { id: '6', text: 'Packa väska/lunch', timeMinutes: 3, completed: false, optional: true }
      ]
    },
    {
      id: 'morgon-full',
      name: '🌅 Fullständig morgon (30 min)',
      type: 'morgon',
      totalTime: 30,
      streak: 0,
      steps: [
        { id: '1', text: 'Vakna sakta, sträck dig', timeMinutes: 2, completed: false, optional: false },
        { id: '2', text: 'Drick vatten', timeMinutes: 1, completed: false, optional: false },
        { id: '3', text: 'Morgonhygien (tänder, ansikte)', timeMinutes: 5, completed: false, optional: false },
        { id: '4', text: 'Klä på dig för dagen', timeMinutes: 5, completed: false, optional: false },
        { id: '5', text: 'Gör en näringsrik frukost', timeMinutes: 10, completed: false, optional: false },
        { id: '6', text: 'Planera dagen (3 prioriteter)', timeMinutes: 3, completed: false, optional: false },
        { id: '7', text: 'Packa för dagen', timeMinutes: 3, completed: false, optional: false },
        { id: '8', text: 'Meditation/andning', timeMinutes: 5, completed: false, optional: true }
      ]
    },
    {
      id: 'kväll-wind-down',
      name: '🌙 Avkoppling (20 min)',
      type: 'kväll',
      totalTime: 20,
      streak: 0,
      steps: [
        { id: '1', text: 'Stäng av skärmar', timeMinutes: 1, completed: false, optional: false },
        { id: '2', text: 'Duscha eller tvätta ansiktet', timeMinutes: 8, completed: false, optional: false },
        { id: '3', text: 'Borsta tänder', timeMinutes: 2, completed: false, optional: false },
        { id: '4', text: 'Sätt fram kläder för imorgon', timeMinutes: 2, completed: false, optional: false },
        { id: '5', text: 'Reflektion: 3 bra saker idag', timeMinutes: 3, completed: false, optional: true },
        { id: '6', text: 'Läsa bok eller lugn musik', timeMinutes: 10, completed: false, optional: true }
      ]
    }
  ];

  // Ladda default rutiner om inga finns
  useEffect(() => {
    if (routines.length === 0) {
      setRoutines(DEFAULT_ROUTINES);
    }
  }, []);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timer > 0) {
      interval = setInterval(() => {
        setTimer(timer - 1);
      }, 1000);
    } else if (timer === 0 && isRunning) {
      setIsRunning(false);
      moveToNextStep();
    }
    return () => clearInterval(interval);
  }, [isRunning, timer]);

  const startRoutine = (routine: Routine) => {
    // Reset rutin
    const resetRoutine = {
      ...routine,
      steps: routine.steps.map(step => ({ ...step, completed: false }))
    };
    setActiveRoutine(resetRoutine);
    setCurrentStepIndex(0);
    setTimer(resetRoutine.steps[0].timeMinutes * 60);
    setIsRunning(true);
  };

  const moveToNextStep = () => {
    if (!activeRoutine) return;

    // Markera nuvarande steg som klart
    const updatedSteps = [...activeRoutine.steps];
    updatedSteps[currentStepIndex].completed = true;

    // Kolla om vi är klara
    if (currentStepIndex >= activeRoutine.steps.length - 1) {
      completeRoutine(updatedSteps);
      return;
    }

    // Gå till nästa steg
    const nextIndex = currentStepIndex + 1;
    setCurrentStepIndex(nextIndex);
    setTimer(activeRoutine.steps[nextIndex].timeMinutes * 60);
    setActiveRoutine({ ...activeRoutine, steps: updatedSteps });
    setIsRunning(true);
  };

  const completeRoutine = (finalSteps: RoutineStep[]) => {
    if (!activeRoutine) return;

    const completedRoutine = {
      ...activeRoutine,
      steps: finalSteps,
      streak: activeRoutine.streak + 1,
      lastCompleted: new Date()
    };

    // Uppdatera i sparade rutiner
    setRoutines(routines.map(r => r.id === completedRoutine.id ? completedRoutine : r));
    setActiveRoutine(completedRoutine);
    setIsRunning(false);
  };

  const skipStep = () => {
    moveToNextStep();
  };

  const pauseTimer = () => {
    setIsRunning(!isRunning);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentStep = activeRoutine?.steps[currentStepIndex];
  const completedSteps = activeRoutine?.steps.filter(s => s.completed).length || 0;
  const totalSteps = activeRoutine?.steps.length || 0;
  const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;
  const isCompleted = completedSteps === totalSteps;

  return (
    <InteractiveTemplate 
      title="Smarta Rutiner" 
      subtitle="Morgon/kväll med automatiska timers"
      icon="⏰"
      toolId="rutiner"
    >
      <div className="space-y-6">

        {!activeRoutine ? (
          // Välj rutin
          <div className="space-y-6">
            <Card className="p-6 bg-purple-50 border-purple-200">
              <h2 className="text-2xl font-bold text-purple-800 mb-4">⏰ Välj en rutin att följa</h2>
              <p className="text-purple-700 mb-6">ADHD-anpassade rutiner med automatiska timers som hjälper dig hålla fokus och tempo.</p>
            </Card>

            {/* Fördefinierade rutiner */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {routines.map((routine) => (
                <Card key={routine.id} className="p-4 hover:shadow-lg transition-all duration-300 group cursor-pointer">
                  <div className="mb-4">
                    <h3 className="font-bold text-lg text-gray-800">{routine.name}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-2">
                      <span>⏱️ {routine.totalTime} min</span>
                      <span>🔥 {routine.streak} streak</span>
                      <span>📝 {routine.steps.length} steg</span>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    {routine.steps.slice(0, 3).map((step, index) => (
                      <div key={step.id} className="text-sm text-gray-600 flex items-center gap-2">
                        <span className="w-4 h-4 bg-gray-200 rounded-full text-xs flex items-center justify-center">
                          {index + 1}
                        </span>
                        {step.text}
                      </div>
                    ))}
                    {routine.steps.length > 3 && (
                      <div className="text-xs text-gray-500">...och {routine.steps.length - 3} steg till</div>
                    )}
                  </div>

                  <Button 
                    onClick={() => startRoutine(routine)}
                    className="w-full bg-purple-600 hover:bg-purple-700"
                  >
                    ▶️ Starta rutin
                  </Button>
                </Card>
              ))}
            </div>

            {/* ADHD-tips */}
            <Card className="p-6 bg-blue-50 border-blue-200">
              <h3 className="font-semibold text-blue-800 mb-4">🧠 Varför rutiner hjälper ADHD:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <h4 className="font-semibold text-blue-700 mb-2">✅ Minskar beslutströtthet</h4>
                  <p className="text-blue-600">Ingen energi går åt till att bestämma vad som ska göras</p>
                </div>
                <div>
                  <h4 className="font-semibold text-blue-700 mb-2">⏰ Hjälper med tidsblindhet</h4>
                  <p className="text-blue-600">Timers visar exakt hur lång tid varje aktivitet tar</p>
                </div>
                <div>
                  <h4 className="font-semibold text-blue-700 mb-2">🎯 Skapar struktur</h4>
                  <p className="text-blue-600">Förutsägbara rutiner minskar stress och kaos</p>
                </div>
                <div>
                  <h4 className="font-semibold text-blue-700 mb-2">🔥 Bygger momentum</h4>
                  <p className="text-blue-600">Streaks och framsteg ger dopamin-boost</p>
                </div>
              </div>
            </Card>
          </div>

        ) : (
          // Aktiv rutin
          <div className="space-y-6">
            
            {/* Header */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800">{activeRoutine.name}</h2>
                <Button 
                  onClick={() => setActiveRoutine(null)}
                  variant="outline"
                  size="sm"
                >
                  ← Välj annan rutin
                </Button>
              </div>
              
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>Framsteg</span>
                  <span>{completedSteps}/{totalSteps} steg klara</span>
                </div>
                <Progress value={progress} className="h-3" />
              </div>

              {isCompleted && (
                <div className="bg-green-100 border border-green-300 p-4 rounded-lg text-center">
                  <div className="text-4xl mb-2">🎉</div>
                  <h3 className="text-lg font-bold text-green-800">Rutin genomförd!</h3>
                  <p className="text-green-700">Streak: {activeRoutine.streak} dagar i rad! 🔥</p>
                </div>
              )}
            </Card>

            {/* Aktuellt steg med timer */}
            {currentStep && !isCompleted && (
              <Card className="p-6 bg-yellow-50 border-yellow-200">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                    Steg {currentStepIndex + 1} av {totalSteps}
                  </h3>
                  <p className="text-xl text-yellow-700 mb-4">{currentStep.text}</p>
                  
                  <div className="text-5xl font-bold text-yellow-600 mb-6">
                    {formatTime(timer)}
                  </div>
                  
                  <div className="flex gap-2 justify-center flex-wrap">
                    <Button 
                      onClick={moveToNextStep}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      ✅ Klart - Nästa steg
                    </Button>
                    <Button 
                      onClick={pauseTimer}
                      variant="outline"
                    >
                      {isRunning ? '⏸️ Pausa' : '▶️ Fortsätt'}
                    </Button>
                    {currentStep.optional && (
                      <Button 
                        onClick={skipStep}
                        variant="outline"
                        className="text-gray-600"
                      >
                        ⏭️ Hoppa över
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )}

            {/* Alla steg */}
            <div className="grid gap-3">
              {activeRoutine.steps.map((step, index) => (
                <Card 
                  key={step.id} 
                  className={`p-4 ${
                    step.completed ? 'bg-green-50 border-green-200' : 
                    index === currentStepIndex ? 'bg-yellow-50 border-yellow-300 ring-2 ring-yellow-400' : 
                    'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                        step.completed ? 'bg-green-500' : 
                        index === currentStepIndex ? 'bg-yellow-500' : 
                        'bg-gray-400'
                      }`}>
                        {step.completed ? '✓' : index + 1}
                      </div>
                      <div>
                        <p className={`font-medium ${step.completed ? 'text-green-800 line-through' : 'text-gray-800'}`}>
                          {step.text}
                        </p>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <span>⏱️ {step.timeMinutes} min</span>
                          {step.optional && <span className="text-blue-500">💡 Valfritt</span>}
                        </div>
                      </div>
                    </div>
                    
                    {step.completed && (
                      <div className="text-green-600 font-semibold">Klart! ✅</div>
                    )}
                    
                    {index === currentStepIndex && !step.completed && (
                      <div className="text-yellow-600 font-semibold animate-pulse">Pågår...</div>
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