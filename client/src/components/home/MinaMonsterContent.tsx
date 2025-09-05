export default function MinaMonsterContent() {
  const patterns = [
    { time: "Tisdagar kl 10-12", type: "Högsta produktivitet", confidence: 92, icon: "🚀" },
    { time: "Efter lunch", type: "Lägre energi", confidence: 87, icon: "😴" },
    { time: "Kreativitet på kvällen", type: "Bäst efter 19:00", confidence: 78, icon: "🎨" },
    { time: "Måndagsmorgnar", type: "Behöver extra tid", confidence: 85, icon: "⏰" },
    { time: "Fredag eftermiddag", type: "Svårt med fokus", confidence: 73, icon: "🌤️" }
  ];

  const cyclePatterns = [
    { phase: "Follikulär fas", trait: "Högre energi & kreativitet", days: "Dag 6-13", color: "text-fokus-green" },
    { phase: "Ägglossning", trait: "Social & kommunikativ", days: "Dag 14-16", color: "text-fokus-yellow" },
    { phase: "Lutealfas", trait: "Bra för planering", days: "Dag 17-28", color: "text-fokus-purple" },
    { phase: "Mens", trait: "Vila & reflektion", days: "Dag 1-5", color: "text-fokus-pink" }
  ];

  return (
    <div className="space-y-8">
      <section className="text-center py-8">
        <h2 className="text-3xl font-bold mb-4">📊 Mina mönster</h2>
        <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
          Upptäckta mönster baserat på din aktivitet och feedback
        </p>
      </section>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Productivity Patterns */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 text-fokus-blue">⏰ Dina tidsmönster</h3>
          <div className="space-y-3">
            {patterns.map((pattern, i) => (
              <div key={i} className="glass-card p-3 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{pattern.icon}</span>
                    <div>
                      <div className="font-medium">{pattern.time}</div>
                      <div className="text-sm opacity-70">{pattern.type}</div>
                    </div>
                  </div>
                  <div className="text-sm text-fokus-yellow">{pattern.confidence}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cycle Patterns */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 text-fokus-pink">🌸 Cykelmönster</h3>
          <div className="space-y-3">
            {cyclePatterns.map((pattern, i) => (
              <div key={i} className="glass-card p-3 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className={`font-medium ${pattern.color}`}>{pattern.phase}</div>
                    <div className="text-sm opacity-70">{pattern.trait}</div>
                    <div className="text-xs opacity-60 mt-1">{pattern.days}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4 text-fokus-purple">🔮 Prediktioner för nästa vecka</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="text-center glass-card p-4 rounded-lg">
            <div className="text-sm opacity-70 mb-1">Måndag</div>
            <div className="text-2xl mb-1">⚡</div>
            <div className="text-sm font-medium">Hög energi fm</div>
          </div>
          <div className="text-center glass-card p-4 rounded-lg">
            <div className="text-sm opacity-70 mb-1">Onsdag</div>
            <div className="text-2xl mb-1">🎯</div>
            <div className="text-sm font-medium">Bästa fokusdag</div>
          </div>
          <div className="text-center glass-card p-4 rounded-lg">
            <div className="text-sm opacity-70 mb-1">Fredag</div>
            <div className="text-2xl mb-1">💡</div>
            <div className="text-sm font-medium">Kreativ eftermiddag</div>
          </div>
        </div>
      </div>
    </div>
  );
}