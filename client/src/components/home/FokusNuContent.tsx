import { useState, useEffect } from 'react';

export default function FokusNuContent() {
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [sessionType, setSessionType] = useState<'work' | 'break'>('work');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // Session complete
      if (sessionType === 'work') {
        setSessionType('break');
        setTimeLeft(5 * 60); // 5 minute break
      } else {
        setSessionType('work');
        setTimeLeft(25 * 60);
      }
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, sessionType]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8">
      <section className="text-center py-8">
        <h2 className="text-3xl font-bold mb-4">🎯 Fokus nu!</h2>
        <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
          Omedelbar hjälp för att hitta fokus - starta en session direkt
        </p>
      </section>

      <div className="glass-card rounded-xl p-8">
        <div className="text-center">
          <div className="text-6xl font-bold mb-4 font-mono">
            {formatTime(timeLeft)}
          </div>
          <div className="text-xl mb-6 opacity-80">
            {sessionType === 'work' ? '🎯 Fokustid' : '☕ Paus'}
          </div>
          
          <div className="flex gap-4 justify-center mb-8">
            <button
              onClick={() => setIsActive(!isActive)}
              className={`px-8 py-4 rounded-xl font-semibold text-lg transition-colors ${
                isActive 
                  ? 'bg-fokus-pink text-white hover:bg-pink-600' 
                  : 'bg-fokus-green text-white hover:bg-green-600'
              }`}
              data-testid="button-focus-toggle"
            >
              {isActive ? 'Pausa' : 'Starta'}
            </button>
            <button
              onClick={() => {
                setIsActive(false);
                setTimeLeft(25 * 60);
                setSessionType('work');
              }}
              className="glass-card px-8 py-4 rounded-xl font-semibold text-lg hover:bg-[var(--card)] hover:bg-opacity-20 transition-colors"
              data-testid="button-focus-reset"
            >
              Återställ
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <button
              onClick={() => {
                setTimeLeft(10 * 60);
                setSessionType('work');
                setIsActive(false);
              }}
              className="glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors"
            >
              <div className="font-semibold">Snabbfokus</div>
              <div className="text-sm opacity-70">10 minuter</div>
            </button>
            <button
              onClick={() => {
                setTimeLeft(25 * 60);
                setSessionType('work');
                setIsActive(false);
              }}
              className="glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors"
            >
              <div className="font-semibold">Pomodoro</div>
              <div className="text-sm opacity-70">25 minuter</div>
            </button>
            <button
              onClick={() => {
                setTimeLeft(45 * 60);
                setSessionType('work');
                setIsActive(false);
              }}
              className="glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors"
            >
              <div className="font-semibold">Djupfokus</div>
              <div className="text-sm opacity-70">45 minuter</div>
            </button>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4 text-fokus-purple">💡 Snabbtips för fokus</h3>
        <ul className="space-y-2">
          <li className="flex items-start gap-2">
            <span className="text-fokus-yellow">⭐</span>
            <span>Stäng av notifikationer innan du börjar</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-fokus-yellow">⭐</span>
            <span>Ha ett glas vatten nära till hands</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-fokus-yellow">⭐</span>
            <span>Skriv ner vad du ska fokusera på</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-fokus-yellow">⭐</span>
            <span>Ta en riktig paus när timern ringer</span>
          </li>
        </ul>
      </div>
    </div>
  );
}