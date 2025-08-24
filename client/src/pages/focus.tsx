import { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, Play, Pause, RotateCcw, Settings, Target } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { saveFocusSession, loadUserStats, saveUserStats } from '@/lib/memory';

interface FocusSession {
  duration: number;
  completed: boolean;
  type: 'focus' | 'break';
  startTime: Date;
}

export default function FocusPage() {
  const { toast } = useToast();
  
  // Timer settings (in minutes)
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [shortBreakMinutes, setShortBreakMinutes] = useState(5);
  const [longBreakMinutes, setLongBreakMinutes] = useState(15);
  const [pomodorosUntilLongBreak, setPomodorosUntilLongBreak] = useState(4);
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState(focusMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [currentSession, setCurrentSession] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  
  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<Date | null>(null);

  const currentMinutes = currentSession === 'focus' ? focusMinutes : 
                        currentSession === 'shortBreak' ? shortBreakMinutes : longBreakMinutes;
  const progress = ((currentMinutes * 60 - timeLeft) / (currentMinutes * 60)) * 100;

  // Start/Stop timer
  const toggleTimer = () => {
    if (isRunning) {
      // Pause
      setIsRunning(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    } else {
      // Start
      setIsRunning(true);
      startTimeRef.current = new Date();
      
      intervalRef.current = window.setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            // Timer finished
            setIsRunning(false);
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  // Reset timer
  const resetTimer = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setTimeLeft(currentMinutes * 60);
    startTimeRef.current = null;
  };

  // Handle session completion
  const handleSessionComplete = async () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const session: FocusSession = {
      duration: currentMinutes,
      completed: true,
      type: currentSession === 'focus' ? 'focus' : 'break',
      startTime: startTimeRef.current || new Date()
    };

    try {
      // Save session to database
      await saveFocusSession(session);
      console.log('📡 Focus session saved to database');

      if (currentSession === 'focus') {
        // Completed focus session
        const newCount = completedPomodoros + 1;
        setCompletedPomodoros(newCount);

        // Update user stats
        const stats = await loadUserStats();
        if (stats) {
          stats.xp += 25; // Award more XP for focus sessions
          if (stats.xp >= (stats.level * 100)) {
            stats.level += 1;
            toast({
              title: "Level Up! 🎉",
              description: `Du är nu level ${stats.level}!`,
              variant: "default"
            });
          }
          await saveUserStats(stats);
        }

        // Determine next session type
        if (newCount % pomodorosUntilLongBreak === 0) {
          setCurrentSession('longBreak');
          setTimeLeft(longBreakMinutes * 60);
          toast({
            title: "Fokussession klar! 🎯",
            description: `Dags för en lång paus (${longBreakMinutes} min)`,
            variant: "default"
          });
        } else {
          setCurrentSession('shortBreak');
          setTimeLeft(shortBreakMinutes * 60);
          toast({
            title: "Fokussession klar! 🎯", 
            description: `Dags för en kort paus (${shortBreakMinutes} min)`,
            variant: "default"
          });
        }
      } else {
        // Completed break
        setCurrentSession('focus');
        setTimeLeft(focusMinutes * 60);
        toast({
          title: "Pausen är över! ⚡",
          description: `Dags att fokusera igen (${focusMinutes} min)`,
          variant: "default"
        });
      }
    } catch (error) {
      console.error('📡 Failed to save focus session:', error);
      toast({
        title: "Kunde inte spara session",
        description: "Sessionen slutfördes men sparades inte",
        variant: "destructive"
      });
    }
  };

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Update timer when session type changes
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(currentMinutes * 60);
    }
  }, [currentSession, focusMinutes, shortBreakMinutes, longBreakMinutes, isRunning]);

  const getSessionTitle = () => {
    switch (currentSession) {
      case 'focus':
        return 'Fokustid';
      case 'shortBreak':
        return 'Kort paus';
      case 'longBreak':
        return 'Lång paus';
      default:
        return 'Fokussession';
    }
  };

  const getSessionColor = () => {
    switch (currentSession) {
      case 'focus':
        return '#8B5CF6'; // Focus Purple
      case 'shortBreak':
        return '#10B981'; // Tools Green
      case 'longBreak':
        return '#06B6D4'; // Cycle Teal
      default:
        return '#8B5CF6'; // Focus Purple
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rosa-50 via-lila-50 to-blå-50 accent-focus">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/dashboard">
            <Button 
              variant="outline" 
              size="sm"
              className="bg-white/80 border-2 hover:bg-white/95"
              style={{ borderColor: '#8B5CF6' }}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tillbaka
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 icon-bg rounded-lg flex items-center justify-center text-white">
              <Target className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold accent-text">
              Fokussession
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Timer */}
          <div className="lg:col-span-2">
            <Card className="bg-white/95 backdrop-blur-sm shadow-xl border border-blå-200">
              <CardHeader className="text-center pb-4">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <div className={`w-12 h-12 bg-gradient-to-r ${getSessionColor()} rounded-xl flex items-center justify-center text-white shadow-md`}>
                    <Target className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-2xl text-gray-800">{getSessionTitle()}</CardTitle>
                </div>
                <div className="text-sm text-gray-600">
                  Pomodoro {completedPomodoros + 1} • {completedPomodoros} slutförda idag
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                
                {/* Timer Display */}
                <div className="text-center">
                  <div className="text-6xl md:text-8xl font-mono font-bold bg-gradient-to-r from-blå-600 to-lila-600 bg-clip-text text-transparent mb-4">
                    {formatTime(timeLeft)}
                  </div>
                  <Progress 
                    value={progress} 
                    className="h-3 mb-6"
                    data-testid="timer-progress"
                  />
                </div>

                {/* Timer Controls */}
                <div className="flex items-center justify-center gap-4">
                  <Button
                    onClick={toggleTimer}
                    size="lg"
                    className={`px-8 py-3 text-lg bg-gradient-to-r ${getSessionColor()} hover:opacity-90 text-white shadow-md`}
                    data-testid="button-toggle-timer"
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-5 h-5 mr-2" />
                        Pausa
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 mr-2" />
                        Starta
                      </>
                    )}
                  </Button>
                  
                  <Button
                    onClick={resetTimer}
                    variant="outline"
                    size="lg"
                    className="px-6 py-3 border-blå-200 text-blå-600 hover:bg-blå-50"
                    data-testid="button-reset-timer"
                  >
                    <RotateCcw className="w-5 h-5 mr-2" />
                    Återställ
                  </Button>
                </div>

                {/* Session Info */}
                <div className="bg-gradient-to-r from-blå-50 to-lila-50 rounded-xl p-4 border border-blå-200">
                  <div className="text-center">
                    <p className="text-gray-700 mb-2">
                      {currentSession === 'focus' 
                        ? "Fokusera på en uppgift i taget. Ta bort alla distraktioner."
                        : "Vila dina ögon och sträck dig. Du förtjänar en paus!"
                      }
                    </p>
                    <div className="text-sm text-gray-600">
                      Nästa: {currentSession === 'focus' 
                        ? (completedPomodoros + 1) % pomodorosUntilLongBreak === 0 
                          ? `Lång paus (${longBreakMinutes} min)`
                          : `Kort paus (${shortBreakMinutes} min)`
                        : `Fokussession (${focusMinutes} min)`
                      }
                    </div>
                  </div>
                </div>

              </CardContent>
            </Card>
          </div>

          {/* Settings & Stats */}
          <div className="space-y-6">
            
            {/* Settings */}
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-lila-200">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Settings className="w-5 h-5 text-lila-600" />
                  <CardTitle className="text-lg text-gray-800">Inställningar</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Fokustid (minuter)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={focusMinutes}
                    onChange={(e) => setFocusMinutes(parseInt(e.target.value) || 25)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blå-500 focus:border-transparent"
                    disabled={isRunning}
                    data-testid="input-focus-minutes"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Kort paus (minuter)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={shortBreakMinutes}
                    onChange={(e) => setShortBreakMinutes(parseInt(e.target.value) || 5)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blå-500 focus:border-transparent"
                    disabled={isRunning}
                    data-testid="input-short-break-minutes"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Lång paus (minuter)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={longBreakMinutes}
                    onChange={(e) => setLongBreakMinutes(parseInt(e.target.value) || 15)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blå-500 focus:border-transparent"
                    disabled={isRunning}
                    data-testid="input-long-break-minutes"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Pomodoros till lång paus
                  </label>
                  <input
                    type="number"
                    min="2"
                    max="8"
                    value={pomodorosUntilLongBreak}
                    onChange={(e) => setPomodorosUntilLongBreak(parseInt(e.target.value) || 4)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blå-500 focus:border-transparent"
                    disabled={isRunning}
                    data-testid="input-pomodoros-until-long-break"
                  />
                </div>

              </CardContent>
            </Card>

            {/* Today's Stats */}
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border border-blå-200">
              <CardHeader>
                <CardTitle className="text-lg text-gray-800">Dagens statistik</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Slutförda sessioner:</span>
                    <span className="font-semibold text-blå-600" data-testid="text-completed-sessions">
                      {completedPomodoros}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total fokustid:</span>
                    <span className="font-semibold text-blå-600" data-testid="text-total-focus-time">
                      {completedPomodoros * focusMinutes} min
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Nästa långa paus:</span>
                    <span className="font-semibold text-lila-600">
                      {pomodorosUntilLongBreak - (completedPomodoros % pomodorosUntilLongBreak)} till
                    </span>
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