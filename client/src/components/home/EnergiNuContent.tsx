import { useState } from 'react';

export default function EnergiNuContent() {
  const [energyLevel, setEnergyLevel] = useState<number | null>(null);
  const [showAdvice, setShowAdvice] = useState(false);

  const handleEnergySelect = (level: number) => {
    setEnergyLevel(level);
    setShowAdvice(true);
  };

  const getEnergyAdvice = (level: number) => {
    if (level <= 2) {
      return {
        message: "Din energi är låg just nu - det är helt okej!",
        tips: [
          "Ta en 5-minuters paus och andas djupt",
          "Drick ett glas vatten",
          "Gör något enkelt och belönande först",
          "Skippa svåra uppgifter tills energin kommer tillbaka"
        ],
        color: "text-fokus-pink"
      };
    } else if (level === 3) {
      return {
        message: "Du har lagom energi - perfekt för stabilt arbete",
        tips: [
          "Fokusera på rutinuppgifter",
          "Ta regelbundna små pauser",
          "Håll jämn takt utan att stressa",
          "Gör klart saker du redan börjat"
        ],
        color: "text-fokus-yellow"
      };
    } else {
      return {
        message: "Wow, din energi är på topp! Använd den smart",
        tips: [
          "Tackla den svåraste uppgiften nu",
          "Starta nya kreativa projekt",
          "Gör saker som kräver djup fokus",
          "Men glöm inte pauser för att behålla energin"
        ],
        color: "text-fokus-green"
      };
    }
  };

  return (
    <div className="space-y-8">
      <section className="text-center py-8">
        <h2 className="text-3xl font-bold mb-4">⚡ Energi nu</h2>
        <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
          Snabb check-in: Hur känns din energi just nu?
        </p>
      </section>

      {!showAdvice ? (
        <div className="glass-card rounded-xl p-8">
          <h3 className="text-xl font-semibold mb-6 text-center">Klicka på din energinivå:</h3>
          <div className="flex justify-center gap-4 flex-wrap">
            {[1, 2, 3, 4, 5].map((level) => (
              <button
                key={level}
                onClick={() => handleEnergySelect(level)}
                className="w-20 h-20 rounded-xl glass-card hover:bg-[var(--card)] hover:bg-opacity-20 transition-all flex flex-col items-center justify-center"
                data-testid={`button-energy-${level}`}
              >
                <span className="text-2xl mb-1">
                  {level === 1 && '😴'}
                  {level === 2 && '😔'}
                  {level === 3 && '😐'}
                  {level === 4 && '😊'}
                  {level === 5 && '🚀'}
                </span>
                <span className="text-sm">{level}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="glass-card rounded-xl p-8">
          {energyLevel && (
            <div>
              <div className={`text-2xl font-bold mb-4 ${getEnergyAdvice(energyLevel).color}`}>
                {getEnergyAdvice(energyLevel).message}
              </div>
              <div className="space-y-3">
                <h4 className="font-semibold">Miras tips för dig just nu:</h4>
                <ul className="space-y-2">
                  {getEnergyAdvice(energyLevel).tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-fokus-purple">✓</span>
                      <span className="opacity-90">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                onClick={() => {
                  setShowAdvice(false);
                  setEnergyLevel(null);
                }}
                className="mt-6 bg-fokus-purple text-white px-6 py-2 rounded-lg hover:bg-purple-600 transition-colors"
              >
                Gör en ny check-in
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}