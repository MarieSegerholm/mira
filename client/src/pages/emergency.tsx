import { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Heart, Waves, Wind, Phone, MessageCircle } from 'lucide-react';

interface BreathingExercise {
  id: string;
  name: string;
  description: string;
  inhale: number;
  hold: number;
  exhale: number;
  cycles: number;
  icon: string;
}

const BREATHING_EXERCISES: BreathingExercise[] = [
  {
    id: 'box',
    name: '4-4-4-4 Låda',
    description: 'Grundläggande lugnande teknik',
    inhale: 4,
    hold: 4,
    exhale: 4,
    cycles: 8,
    icon: '📦'
  },
  {
    id: 'deep',
    name: '4-7-8 Djup andning',
    description: 'Kraftfull avslappningsteknik',
    inhale: 4,
    hold: 7,
    exhale: 8,
    cycles: 6,
    icon: '🌊'
  },
  {
    id: 'quick',
    name: '3-2-3 Snabb lättnad',
    description: 'För akut stress',
    inhale: 3,
    hold: 2,
    exhale: 3,
    cycles: 10,
    icon: '⚡'
  }
];

const GROUNDING_TECHNIQUES = [
  {
    title: '5-4-3-2-1 Teknik',
    steps: [
      '5 saker du kan se omkring dig',
      '4 saker du kan röra vid',
      '3 saker du kan höra',
      '2 saker du kan lukta',
      '1 sak du kan smaka'
    ],
    icon: '👁️'
  },
  {
    title: 'Kroppsskanning',
    steps: [
      'Sätt dig bekvämt',
      'Andas djupt 3 gånger',
      'Fokusera på dina fötter',
      'Gå sakta uppåt genom kroppen',
      'Notera spänningar utan att döma'
    ],
    icon: '🧘'
  },
  {
    title: 'Kall vatten-trick',
    steps: [
      'Håll händerna under kallt vatten',
      'Fokusera på temperaturen',
      'Räkna till 30 långsamt',
      'Andas djupt medan du gör det',
      'Upprepa vid behov'
    ],
    icon: '❄️'
  }
];

const EMERGENCY_CONTACTS = [
  {
    name: 'Akuttelefon',
    number: '112',
    description: 'Akut livsfara',
    color: 'bg-red-500', icon: '🚨'
  },
  {
    name: 'Mind Självmordslinjen',
    number: '90101',
    description: 'Självmordstankar',
    color: 'bg-orange-500', icon: '⚠️'
  },
  {
    name: 'Jourhavande Medmänniska',
    number: '08-702 16 80',
    description: 'Någon att prata med',
    color: 'bg-blue-500', icon: '🤝'
  },
  {
    name: 'BRIS Vuxentelefon',
    number: '077-150 50 50',
    description: 'Stöd för vuxna',
    color: 'bg-green-500', 
    icon: '🧘'
  }
];

export default function EmergencyPage() {
  const [activeExercise, setActiveExercise] = useState<BreathingExercise | null>(null);
  const [exercisePhase, setExercisePhase] = useState<'inhale' | 'hold' | 'exhale' | 'pause'>('inhale');
  const [cycleCount, setCycleCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  // Start breathing exercise
  const startExercise = (exercise: BreathingExercise) => {
    setActiveExercise(exercise);
    setExercisePhase('inhale');
    setCycleCount(0);
    setTimeLeft(exercise.inhale);
    setIsRunning(true);
  };

  // Stop exercise
  const stopExercise = () => {
    setIsRunning(false);
    setActiveExercise(null);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // Exercise timer effect
  useEffect(() => {
    if (!isRunning || !activeExercise) return;

    intervalRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Move to next phase
          if (exercisePhase === 'inhale') {
            setExercisePhase('hold');
            return activeExercise.hold;
          } else if (exercisePhase === 'hold') {
            setExercisePhase('exhale');
            return activeExercise.exhale;
          } else if (exercisePhase === 'exhale') {
            // Complete cycle
            setCycleCount(prev => {
              const newCount = prev + 1;
              if (newCount >= activeExercise.cycles) {
                // Exercise complete
                setIsRunning(false);
                setActiveExercise(null);
                return 0;
              }
              return newCount;
            });
            
            setExercisePhase('pause');
            return 2; // 2 second pause between cycles
          } else {
            // pause -> inhale
            setExercisePhase('inhale');
            return activeExercise.inhale;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, exercisePhase, activeExercise]);

  const getPhaseText = () => {
    switch (exercisePhase) {
      case 'inhale':
        return 'Andas in';
      case 'hold':
        return 'Håll andan';
      case 'exhale':
        return 'Andas ut';
      case 'pause':
        return 'Vila';
      default:
        return '';
    }
  };

  const getPhaseColor = () => {
    switch (exercisePhase) {
      case 'inhale':
        return 'from-blå-400 to-blå-600';
      case 'hold':
        return 'from-lila-400 to-lila-600';
      case 'exhale':
        return 'from-rosa-400 to-rosa-600';
      case 'pause':
        return 'from-gray-400 to-gray-600';
      default:
        return 'from-blå-400 to-blå-600';
    }
  };

  const getCurrentProgress = () => {
    if (!activeExercise) return 0;
    const totalTime = exercisePhase === 'inhale' ? activeExercise.inhale :
                     exercisePhase === 'hold' ? activeExercise.hold :
                     exercisePhase === 'exhale' ? activeExercise.exhale : 2;
    return ((totalTime - timeLeft) / totalTime) * 100;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-rosa-50 to-orange-50 accent-emergency">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="bg-[var(--card)] border-2 hover:bg-[var(--bg)]"
              style={{ borderColor: '#EF4444' }}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 icon-bg rounded-lg flex items-center justify-center text-white">
              <Heart className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold accent-text">
              Akutkit
            </h1>
          </div>
        </div>

        {/* Active Breathing Exercise */}
        {activeExercise && (
          <Card className="mb-6 bg-[var(--card)] backdrop-blur-sm shadow-xl border border-red-200">
            <CardContent className="p-8">
              <div className="text-center space-y-6">
                
                <div className="flex items-center justify-center gap-3">
                  <span className="text-4xl">{activeExercise.icon}</span>
                  <h2 className="text-2xl font-bold text-gray-800">{activeExercise.name}</h2>
                </div>

                <div className={`w-32 h-32 mx-auto rounded-full bg-gradient-to-br ${getPhaseColor()} flex items-center justify-center text-white shadow-lg`}>
                  <div className="text-center">
                    <div className="text-3xl font-bold">{timeLeft}</div>
                    <div className="text-sm">{getPhaseText()}</div>
                  </div>
                </div>

                <Progress value={getCurrentProgress()} className="h-3" />

                <div className="flex items-center justify-center gap-6 text-lg text-gray-700">
                  <span>Cykel: {cycleCount + 1} / {activeExercise.cycles}</span>
                </div>

                <Button
                  onClick={stopExercise}
                  variant="outline"
                  className="border-red-200 text-red-600 hover:bg-red-50"
                  data-testid="button-stop-exercise"
                >
                  Stoppa övning
                </Button>

              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Breathing Exercises */}
          <div className="space-y-6">
            <Card className="bg-[var(--card)] backdrop-blur-sm shadow-lg border border-blå-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Waves className="w-6 h-6 text-blå-600" />
                  <CardTitle className="text-xl text-gray-800">Andningsövningar</CardTitle>
                </div>
                <p className="text-gray-600">Lugna ned dig med strukturerade andningstekniker</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {BREATHING_EXERCISES.map(exercise => (
                  <div key={exercise.id} className="p-4 border border-blå-200 rounded-lg hover:bg-blå-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xl">{exercise.icon}</span>
                          <h3 className="font-semibold text-gray-800">{exercise.name}</h3>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{exercise.description}</p>
                        <div className="text-xs text-gray-500">
                          In: {exercise.inhale}s • Håll: {exercise.hold}s • Ut: {exercise.exhale}s • {exercise.cycles} cykler
                        </div>
                      </div>
                      <Button
                        onClick={() => startExercise(exercise)}
                        disabled={isRunning}
                        size="sm"
                        className="bg-gradient-to-r from-blå-500 to-lila-500 hover:from-blå-600 hover:to-lila-600 text-white"
                        data-testid={`button-start-${exercise.id}`}
                      >
                        Starta
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Grounding Techniques */}
            <Card className="bg-[var(--card)] backdrop-blur-sm shadow-lg border border-lila-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Wind className="w-6 h-6 text-lila-600" />
                  <CardTitle className="text-xl text-gray-800">Grounding-tekniker</CardTitle>
                </div>
                <p className="text-gray-600">Återanslut till nuet och lugna ditt nervsystem</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {GROUNDING_TECHNIQUES.map((technique, index) => (
                  <div key={index} className="p-4 border border-lila-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xl">{technique.icon}</span>
                      <h3 className="font-semibold text-gray-800">{technique.title}</h3>
                    </div>
                    <ol className="space-y-1">
                      {technique.steps.map((step, stepIndex) => (
                        <li key={stepIndex} className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="w-5 h-5 bg-lila-100 text-lila-600 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 mt-0.5">
                            {stepIndex + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Emergency Contacts & Crisis Support */}
          <div className="space-y-6">
            
            {/* Emergency Contacts */}
            <Card className="bg-[var(--card)] backdrop-blur-sm shadow-lg border border-red-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Phone className="w-6 h-6 text-red-600" />
                  <CardTitle className="text-xl text-gray-800">Akutkontakter</CardTitle>
                </div>
                <p className="text-gray-600">Ring om du behöver omedelbar hjälp</p>
              </CardHeader>
              <CardContent className="space-y-3">
                {EMERGENCY_CONTACTS.map((contact, index) => (
                  <div key={index} className="p-4 border border-red-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">{contact.name}</h3>
                        <p className="text-sm text-gray-600 mb-1">{contact.description}</p>
                        <div className="text-lg font-mono font-bold text-gray-800">{contact.number}</div>
                      </div>
                      <Button
                        asChild
                        size="sm"
                        className={`${contact.color} hover:opacity-90 text-white min-h-[44px] flex items-center gap-2`}
                        data-testid={`button-call-${contact.name.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        <a href={`tel:${contact.number}`} className="flex items-center gap-2">
                          <span>{(contact as any).icon}</span>
                          <Phone className="w-4 h-4" />
                          Ring
                        </a>
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Crisis Text */}
            <Card className="bg-[var(--card)] backdrop-blur-sm shadow-lg border border-rosa-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Heart className="w-6 h-6 text-rosa-600" />
                  <CardTitle className="text-xl text-gray-800">Du är inte ensam</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-gradient-to-r from-rosa-50 to-lila-50 rounded-lg border border-rosa-200">
                  <p className="text-gray-700 mb-3">
                    <strong>Det här kommer att gå över.</strong> Du har klarat av svåra saker förut, 
                    och du kommer klara av det här också.
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Dina känslor är giltiga och naturliga</li>
                    <li>• Du förtjänar hjälp och stöd</li>
                    <li>• Det finns människor som bryr sig om dig</li>
                    <li>• Du har styrkor som kan hjälpa dig</li>
                  </ul>
                </div>

                {/* Quick Tips */}
                <div className="p-4 bg-gradient-to-r from-blå-50 to-lila-50 rounded-lg border border-blå-200">
                  <h4 className="font-semibold text-gray-800 mb-2">Snabba tips för akut stress:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Rör dina fötter på marken</li>
                    <li>• Håll en iskub i handen</li>
                    <li>• Räkna baklänges från 100</li>
                    <li>• Nämn 5 färger du ser omkring dig</li>
                    <li>• Ta 3 djupa andetag</li>
                  </ul>
                </div>

                <Button
                  asChild
                  className="w-full bg-gradient-to-r from-rosa-500 to-lila-500 hover:from-rosa-600 hover:to-lila-600 text-white"
                  data-testid="button-chat-support"
                >
                  <Link href="/chat">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Prata med Mira
                  </Link>
                </Button>

              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}