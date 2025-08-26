import { useState, useEffect } from "react";
import { loadUserStats, saveUserStats } from "@/lib/memory";
import type { UserStats } from "@shared/schema";

export default function StreakBar() {
  const [stats, setStats] = useState<UserStats>({
    id: '',
    userId: '',
    streak: 0,
    xp: 240,
    level: 3,
    dailyChats: 2,
    lastActiveDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    const loadStats = async () => {
      const savedStats = await loadUserStats();
      if (savedStats) {
        setStats(savedStats);
      }
    };
    
    loadStats();
  }, []);

  const weekDays = ['M', 'T', 'O', 'T', 'F', 'L', 'S'];
  const colors = ['bg-fokus-pink', 'bg-fokus-purple', 'bg-fokus-blue', 'bg-fokus-yellow', 'bg-fokus-pink'];
  
  const progressPercent = ((stats.xp % 100) / 100) * 100;
  const nextLevelXP = Math.floor(stats.xp / 100 + 1) * 100;

  return (
    <section className="glass-card rounded-2xl p-6" data-testid="section-streak">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold flex items-center">
          <svg className="w-6 h-6 text-orange-500 mr-3" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
          </svg>
          Din streak
        </h2>
        <div className="text-right">
          <div className="text-3xl font-bold text-fokus-yellow" data-testid="text-streak-days">{stats.streak}</div>
          <div className="text-sm text-gray-300">dagar i rad</div>
        </div>
      </div>
      
      {/* XP Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span data-testid="text-level">Level {stats.level}</span>
          <span data-testid="text-xp">{stats.xp} / {nextLevelXP} XP</span>
        </div>
        <div className="bg-gray-700 rounded-full h-3 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-fokus-pink to-fokus-purple h-full rounded-full transition-all duration-500" 
            style={{ width: `${progressPercent}%` }}
            data-testid="progress-xp"
          ></div>
        </div>
      </div>

      {/* Weekly Streak Visualization */}
      <div className="flex justify-center space-x-2" data-testid="streak-visualization">
        {weekDays.map((day, index) => {
          const isCompleted = index < 5; // Mock completion for first 5 days
          const colorClass = isCompleted ? colors[index % colors.length] : 'bg-gray-600';
          
          return (
            <div key={`${day}-${index}`} className="flex flex-col items-center" data-testid={`day-${day}`}>
              <div className={`w-8 h-8 ${colorClass} rounded-full flex items-center justify-center mb-1`}>
                {isCompleted ? (
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                ) : (
                  <span className="text-xs">?</span>
                )}
              </div>
              <span className="text-xs">{day}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
