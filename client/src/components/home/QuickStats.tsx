export default function QuickStats() {
  return (
    <section className="grid md:grid-cols-3 gap-4" data-testid="section-stats">
      <div className="glass-card rounded-xl p-6 text-center" data-testid="card-total-chats">
        <div className="text-3xl font-bold text-fokus-pink" data-testid="text-total-chats">127</div>
        <div className="text-sm opacity-70">Coaching-samtal</div>
      </div>
      <div className="glass-card rounded-xl p-6 text-center" data-testid="card-streak-record">
        <div className="text-3xl font-bold text-fokus-purple" data-testid="text-streak-record">23</div>
        <div className="text-sm opacity-70">Dagar streak rekord</div>
      </div>
      <div className="glass-card rounded-xl p-6 text-center" data-testid="card-current-level">
        <div className="text-3xl font-bold text-fokus-yellow" data-testid="text-current-level">Level 3</div>
        <div className="text-sm opacity-70">Din nuvarande nivå</div>
      </div>
    </section>
  );
}