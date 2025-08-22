import { alertBox } from '@/lib/uiPrompt';

export default function EmergencyKit() {
  const exercises = [
    {
      id: '5-4-3-2-1',
      icon: '👁️',
      title: '5-4-3-2-1 Tekniken',
      description: 'Namnge 5 saker du ser, 4 du kan röra, 3 du hör, 2 du luktar, 1 du smakar',
      color: 'text-fokus-blue'
    },
    {
      id: 'box-breathing',
      icon: '🫁',
      title: 'Boxandning',
      description: 'Andas in 4 sek, håll kvar 4 sek, andas ut 4 sek, vänta 4 sek',
      color: 'text-fokus-purple'
    },
    {
      id: 'body-scan',
      icon: '✋',
      title: 'Kroppskanning',
      description: 'Krama och släpp varje muskel från tårna upp till huvudet',
      color: 'text-fokus-pink'
    },
    {
      id: 'cold-stimulation',
      icon: '❄️',
      title: 'Kall stimulering',
      description: 'Håll en isbit eller stänk kallt vatten i ansiktet',
      color: 'text-fokus-yellow'
    }
  ];

  const handleExerciseClick = async (exerciseId: string) => {
    // Here you would implement guided exercise functionality
    console.log(`Opening exercise: ${exerciseId}`);
    
    // Show accessible alert dialog
    const exercise = exercises.find(ex => ex.id === exerciseId);
    if (exercise) {
      await alertBox({
        title: "Miras Cykelkalender",
        message: `Påbörjar: ${exercise.title}\n\n${exercise.description}\n\nFölj instruktionerna och andas lugnt.`,
        okLabel: "OK"
      });
    }
  };

  return (
    <section className="glass-card rounded-2xl p-6" data-testid="section-emergency-kit">
      <h2 className="text-2xl font-semibold mb-6 flex items-center">
        <svg className="w-6 h-6 text-red-400 mr-3" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19 8l-4 4h3c0 3.31-2.69 6-6 6-1.01 0-1.97-.25-2.8-.7L8.4 18.1c1.15.55 2.44.9 3.6.9 4.42 0 8-3.58 8-8h3l-4-4zM6 12c0-3.31 2.69-6 6-6 1.01 0 1.97.25 2.8.7l.85-.85C14.5 5.3 13.26 5 12 5c-4.42 0-8 3.58-8 8H1l4 4 4-4H6z"/>
        </svg>
        Akutkit - Snabba grounding-övningar
      </h2>
      
      <div className="grid md:grid-cols-2 gap-4">
        {exercises.map((exercise) => (
          <div
            key={exercise.id}
            onClick={() => handleExerciseClick(exercise.id)}
            className="glass-card p-4 rounded-xl hover:bg-white hover:bg-opacity-10 transition-all cursor-pointer"
            data-testid={`exercise-${exercise.id}`}
          >
            <h3 className="font-semibold mb-2 flex items-center">
              <span className="text-2xl mr-3" role="img" aria-label={exercise.title}>
                {exercise.icon}
              </span>
              <span className={exercise.color}>{exercise.title}</span>
            </h3>
            <p className="text-sm text-gray-300">
              {exercise.description}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Crisis Contacts */}
      <div className="mt-6 pt-6 border-t border-white border-opacity-20">
        <h3 className="text-lg font-semibold mb-4 text-red-400">Akuta situationer</h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="text-center">
            <div className="text-lg font-bold text-white">112</div>
            <div className="text-gray-300">Akut nödsituation</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-white">90101</div>
            <div className="text-gray-300">Mind Självmordslinjen</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-white">mind.se</div>
            <div className="text-gray-300">Chatta online</div>
          </div>
        </div>
      </div>
    </section>
  );
}
