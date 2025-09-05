export default function FokusContent() {
  return (
    <div className="space-y-8">
      <section className="text-center py-8">
        <h2 className="text-3xl font-bold mb-4">🎯 Fokussessioner</h2>
        <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto">
          Förbättra din koncentration med strukturerade fokussessioner och spåra dina framsteg
        </p>
      </section>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Quick Start */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 text-fokus-purple">⚡ Snabbstart</h3>
          <div className="space-y-4">
            <button className="w-full glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors text-left">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🏢</span>
                <div>
                  <div className="font-medium">Arbete (25 min)</div>
                  <div className="text-sm opacity-70">Pomodoro-teknik för arbetsuppgifter</div>
                </div>
              </div>
            </button>
            <button className="w-full glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors text-left">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📚</span>
                <div>
                  <div className="font-medium">Studier (45 min)</div>
                  <div className="text-sm opacity-70">Längre session för djupstudier</div>
                </div>
              </div>
            </button>
            <button className="w-full glass-card p-4 rounded-lg hover:bg-[var(--card)] hover:bg-opacity-10 transition-colors text-left">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🎨</span>
                <div>
                  <div className="font-medium">Kreativitet (30 min)</div>
                  <div className="text-sm opacity-70">Fri form för kreativa projekt</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Recent Sessions */}
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4 text-fokus-pink">📈 Senaste sessioner</h3>
          <div className="space-y-3">
            <div className="glass-card p-3 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">Arbete</div>
                  <div className="text-sm opacity-70">23 min av 25 min</div>
                </div>
                <div className="text-fokus-yellow">92%</div>
              </div>
            </div>
            <div className="glass-card p-3 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">Studier</div>
                  <div className="text-sm opacity-70">45 min av 45 min</div>
                </div>
                <div className="text-fokus-green">100%</div>
              </div>
            </div>
            <div className="glass-card p-3 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">Kreativitet</div>
                  <div className="text-sm opacity-70">28 min av 30 min</div>
                </div>
                <div className="text-fokus-yellow">93%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="text-xl font-semibold mb-4 text-fokus-blue">📊 Veckostatistik</h3>
        <div className="grid md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-purple">12</div>
            <div className="text-sm opacity-70">Sessioner</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-pink">8.5h</div>
            <div className="text-sm opacity-70">Total tid</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-yellow">94%</div>
            <div className="text-sm opacity-70">Slutförda</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-fokus-green">3</div>
            <div className="text-sm opacity-70">Streak dagar</div>
          </div>
        </div>
      </div>
    </div>
  );
}