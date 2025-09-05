export default function HeroSection() {
  return (
    <section className="text-center py-12" data-testid="section-hero">
      <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
        Mira din personliga<br />
        <span className="text-fokus-yellow">ADHD-coach</span><br />
        som förstår dig
      </h1>
      <p className="text-xl opacity-80 mb-8 max-w-2xl mx-auto new-theme-enabled:text-[var(--text-xl)] new-theme-enabled:text-[var(--color-muted)]">
        Få personlig vägledning, spåra dina framsteg och upptäck strategier som fungerar för dig. Mira är här för att stötta dig varje dag.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <button 
          className="bg-fokus-yellow text-gray-900 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-yellow-300 transition-colors w-full sm:w-auto"
          data-testid="button-start-trial"
          onClick={() => window.location.href = '/signup'}
        >
          Starta gratis provperiod
        </button>
        <button 
          className="bg-fokus-pink text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-pink-500 transition-colors w-full sm:w-auto"
          data-testid="button-login"
          onClick={() => window.location.href = '/login'}
        >
          Logga in
        </button>
        <button 
          className="glass-card px-8 py-4 rounded-xl font-semibold text-lg hover:bg-[var(--card)] hover:bg-opacity-20 transition-all w-full sm:w-auto"
          data-testid="button-how-it-works"
        >
          Se hur det fungerar
        </button>
      </div>
    </section>
  );
}