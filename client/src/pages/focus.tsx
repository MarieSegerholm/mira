import { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Play, Pause, RotateCcw, Settings, Target, Trophy, Zap, Star, Sparkles } from 'lucide-react';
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
  const [lastMilestoneTime, setLastMilestoneTime] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [totalSessions, setTotalSessions] = useState(0);
  
  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<Date | null>(null);
  const celebrationTimeoutRef = useRef<number | null>(null);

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
          
          // Check for 5-minute milestones during focus sessions
          const newTime = prev - 1;
          const elapsedMinutes = Math.floor((currentMinutes * 60 - newTime) / 60);
          const lastMilestone = Math.floor((currentMinutes * 60 - prev) / 60);
          
          if (currentSession === 'focus' && elapsedMinutes > 0 && elapsedMinutes % 5 === 0 && elapsedMinutes !== lastMilestone) {
            // Show mini-reward every 5 minutes
            const rewards = [
              "👏 Bra jobbat! 5 minuter fokus!",
              "🔥 Du är på gång! Fortsätt så!", 
              "⭐ Fantastisk koncentration!",
              "💪 Du klarar det här!",
              "🎯 Mitt i prick! Fokus på topp!"
            ];
            const reward = rewards[Math.floor(Math.random() * rewards.length)];
            
            toast({
              title: reward,
              description: `${elapsedMinutes} minuter genomförda! 🌟`,
              variant: "default"
            });
          }
          
          return newTime;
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

  // Check for achievements
  const checkAchievements = (newCount: number, newStreak: number) => {
    const newAchievements: string[] = [];
    
    // Session milestones
    if (newCount === 1 && !achievements.includes('first-session')) {
      newAchievements.push('first-session');
    }
    if (newCount === 5 && !achievements.includes('five-sessions')) {
      newAchievements.push('five-sessions');
    }
    if (newCount === 10 && !achievements.includes('ten-sessions')) {
      newAchievements.push('ten-sessions');
    }
    
    // Streak achievements
    if (newStreak === 3 && !achievements.includes('streak-3')) {
      newAchievements.push('streak-3');
    }
    if (newStreak === 5 && !achievements.includes('streak-5')) {
      newAchievements.push('streak-5');
    }
    
    if (newAchievements.length > 0) {
      setAchievements(prev => [...prev, ...newAchievements]);
      triggerCelebration();
      
      // Show achievement toast
      const achievementMessages = {
        'first-session': { title: '🎯 Första sessionen!', desc: 'Grattis till din första fokussession!' },
        'five-sessions': { title: '🔥 5 sessioner!', desc: 'Du bygger verkligen momentum!' },
        'ten-sessions': { title: '🏆 10 sessioner!', desc: 'Du är en riktig fokushjälte!' },
        'streak-3': { title: '⚡ 3 i rad!', desc: 'Vilken streak! Du är på gång!' },
        'streak-5': { title: '🌟 5 i rad!', desc: 'Otrolig koncentration! Du rullar på!' }
      };
      
      newAchievements.forEach(achievement => {
        const msg = achievementMessages[achievement as keyof typeof achievementMessages];
        if (msg) {
          toast({
            title: msg.title,
            description: msg.desc,
            variant: "default"
          });
        }
      });
    }
  };

  // Trigger celebration animation
  const triggerCelebration = () => {
    setShowCelebration(true);
    
    // Clear any existing celebration timeout
    if (celebrationTimeoutRef.current) {
      clearTimeout(celebrationTimeoutRef.current);
    }
    
    celebrationTimeoutRef.current = window.setTimeout(() => {
      setShowCelebration(false);
      celebrationTimeoutRef.current = null;
    }, 3000);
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

      if (currentSession === 'focus') {
        // Completed focus session
        const newCount = completedPomodoros + 1;
        const newStreak = streak + 1;
        const newTotal = totalSessions + 1;
        
        setCompletedPomodoros(newCount);
        setStreak(newStreak);
        setTotalSessions(newTotal);
        
        // Check for achievements
        checkAchievements(newCount, newStreak);
        
        // Trigger celebration for focus completion
        triggerCelebration();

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
            title: "🎉 Fantastisk fokussession klar!",
            description: `Du förtjänar en lång paus! Ta ett glas vatten och sträck dig 💧`,
            variant: "default"
          });
        } else {
          setCurrentSession('shortBreak');
          setTimeLeft(shortBreakMinutes * 60);
          toast({
            title: "🔥 Riktigt bra fokuserat!", 
            description: `Vila ögonen och andas djupt - du är grym! 🌟`,
            variant: "default"
          });
        }
      } else {
        // Completed break
        setCurrentSession('focus');
        setTimeLeft(focusMinutes * 60);
        const motivationMessages = [
          "Nu kör vi! Dags att fokusera igen! 💪",
          "Välvilad och redo? Visa vad du kan! 🚀",
          "Pausen är över - nu är det dags att glänsa! ✨",
          "Fokusläge: PÅ! Du klarar det här! 🎯"
        ];
        const message = motivationMessages[Math.floor(Math.random() * motivationMessages.length)];
        
        toast({
          title: "⚡ Återstart!",
          description: message,
          variant: "default"
        });
      }
    } catch (error) {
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
      if (celebrationTimeoutRef.current) {
        clearTimeout(celebrationTimeoutRef.current);
      }
    };
  }, []);

  // Update timer when session type changes (but not when pausing)
  useEffect(() => {
    setTimeLeft(currentMinutes * 60);
  }, [currentSession, focusMinutes, shortBreakMinutes, longBreakMinutes]);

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
              className="bg-[var(--card)] border-2 hover:bg-[var(--bg)]"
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

        {/* Celebration overlay */}
        {showCelebration && (
          <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
            <div className="text-8xl animate-bounce">🎉</div>
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 via-pink-400/20 to-purple-400/20 animate-pulse"></div>
          </div>
        )}

        {/* Achievement badges */}
        {achievements.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2 justify-center">
            {achievements.map((achievement, index) => (
              <Badge 
                key={achievement} 
                className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold px-3 py-1 shadow-lg animate-pulse"
              >
                {achievement === 'first-session' && '🎯 Första!'}
                {achievement === 'five-sessions' && '🔥 5 sessioner!'}
                {achievement === 'ten-sessions' && '🏆 10 sessioner!'}
                {achievement === 'streak-3' && '⚡ 3 i rad!'}
                {achievement === 'streak-5' && '🌟 5 i rad!'}
              </Badge>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Timer */}
          <div className="lg:col-span-2">
            <Card className="bg-[var(--card)] backdrop-blur-sm shadow-xl border border-blå-200 relative overflow-hidden">
              {/* Progress confetti effect */}
              {showCelebration && (
                <div className="absolute inset-0 z-10 pointer-events-none">
                  <div className="absolute top-4 left-4 text-2xl animate-bounce">✨</div>
                  <div className="absolute top-4 right-4 text-2xl animate-bounce delay-100">🎉</div>
                  <div className="absolute bottom-4 left-4 text-2xl animate-bounce delay-200">🔥</div>
                  <div className="absolute bottom-4 right-4 text-2xl animate-bounce delay-300">⭐</div>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md bg-gradient-to-br from-purple-500 to-pink-500 animate-pulse">
                    <Target className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-2xl text-gray-800 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    {getSessionTitle()}
                  </CardTitle>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>Pomodoro {completedPomodoros + 1} • {completedPomodoros} slutförda idag</div>
                  {streak > 0 && (
                    <div className="flex items-center justify-center gap-1">
                      <Zap className="w-4 h-4 text-orange-500" />
                      <span className="text-orange-600 font-semibold">{streak} i rad!</span>
                      <Zap className="w-4 h-4 text-orange-500" />
                    </div>
                  )}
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
                    className={`px-8 py-3 text-lg font-bold text-white shadow-lg transform transition-all duration-200 hover:scale-105 active:scale-95 ${
                      isRunning 
                        ? 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600' 
                        : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                    } border-0 rounded-full min-h-[56px]`}
                    data-testid="button-toggle-timer"
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-6 h-6 mr-2" />
                        Pausa
                      </>
                    ) : (
                      <>
                        <Play className="w-6 h-6 mr-2" />
                        Starta
                      </>
                    )}
                  </Button>
                  
                  <Button
                    onClick={resetTimer}
                    variant="outline"
                    size="lg"
                    className="px-6 py-3 border-2 border-purple-300 text-purple-600 hover:bg-purple-50 hover:border-purple-400 font-semibold transform transition-all duration-200 hover:scale-105 active:scale-95 rounded-full min-h-[56px]"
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
            <Card className="bg-[var(--card)] backdrop-blur-sm shadow-lg border border-lila-200">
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
                  
                  {/* Quick time buttons */}
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {[5, 10, 15, 25].map((minutes) => (
                      <button
                        key={minutes}
                        onClick={() => setFocusMinutes(minutes)}
                        disabled={isRunning}
                        className={`px-3 py-2 text-sm rounded-lg border transition-all ${
                          focusMinutes === minutes
                            ? 'bg-blå-500 text-white border-blå-500'
                            : 'bg-[var(--card)] text-[var(--muted-text)] border-gray-300 hover:bg-blå-50'
                        } ${isRunning ? 'opacity-50 cursor-not-allowed' : 'hover:border-blå-400'}`}
                        data-testid={`button-focus-${minutes}min`}
                      >
                        {minutes}m
                      </button>
                    ))}
                  </div>
                  
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={focusMinutes}
                    onChange={(e) => setFocusMinutes(parseInt(e.target.value) || 25)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blå-500 focus:border-transparent"
                    disabled={isRunning}
                    data-testid="input-focus-minutes"
                    placeholder="Eller ange egen tid..."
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

            {/* Achievements & Stats */}
            <Card className="bg-[var(--card)] backdrop-blur-sm shadow-lg border border-blå-200">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <CardTitle className="text-lg text-gray-800">Prestationer & Stats</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  
                  {/* Streak Display */}
                  {streak > 0 && (
                    <div className="bg-gradient-to-r from-orange-100 to-red-100 p-3 rounded-lg border border-orange-200">
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Sparkles className="w-5 h-5 text-orange-500" />
                        <span className="font-bold text-orange-700">Streak: {streak}</span>
                        <Sparkles className="w-5 h-5 text-orange-500" />
                      </div>
                      <div className="text-xs text-center text-orange-600">
                        Fokussessioner i rad!
                      </div>
                    </div>
                  )}
                  
                  {/* Daily Progress */}
                  <div className="bg-gradient-to-r from-blue-100 to-purple-100 p-3 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Target className="w-4 h-4 text-blue-600" />
                      <span className="font-semibold text-blue-700">Dagens Progress</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-blue-600">Slutförda:</span>
                        <span className="font-bold text-blue-700">{completedPomodoros} 🎯</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-600">Fokustid:</span>
                        <span className="font-bold text-blue-700">{completedPomodoros * focusMinutes} min ⏱️</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-600">Till lång paus:</span>
                        <span className="font-bold text-purple-700">
                          {pomodorosUntilLongBreak - (completedPomodoros % pomodorosUntilLongBreak)} 🏆
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Achievements Progress */}
                  <div className="bg-gradient-to-r from-yellow-100 to-orange-100 p-3 rounded-lg border border-yellow-200">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Star className="w-4 h-4 text-yellow-600" />
                      <span className="font-semibold text-yellow-700">Achievements</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-xs">
                      <div className={`p-1 rounded ${achievements.includes('first-session') ? 'bg-green-200 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                        🎯 Första
                      </div>
                      <div className={`p-1 rounded ${achievements.includes('five-sessions') ? 'bg-green-200 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                        🔥 5 sess
                      </div>
                      <div className={`p-1 rounded ${achievements.includes('streak-3') ? 'bg-green-200 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                        ⚡ 3 rad
                      </div>
                      <div className={`p-1 rounded ${achievements.includes('ten-sessions') ? 'bg-green-200 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                        🏆 10 sess
                      </div>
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