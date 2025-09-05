export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: string;
}

export interface QuizResult {
  questionId: string;
  selectedAnswer: number;
  correct: boolean;
  timeSpent: number;
}

export const loadQuizQuestions = async (): Promise<QuizQuestion[]> => {
  try {
    // Import the quiz questions from the JSON file
    const response = await fetch('/src/data/quiz-questions.json');
    if (!response.ok) {
      throw new Error('Failed to load quiz questions');
    }
    const allQuestions = await response.json();
    
    // Get recently used questions from localStorage to avoid repetition
    const recentQuestions = JSON.parse(localStorage.getItem('quiz-recent-questions') || '[]');
    
    // Filter out recently used questions (last 20 questions used)
    const availableQuestions = allQuestions.filter((q: QuizQuestion) => !recentQuestions.includes(q.id));
    
    // If we don't have enough unused questions, reset the recent list
    const questionsToSelectFrom = availableQuestions.length < 5 ? allQuestions : availableQuestions;
    
    // Randomly select 5 questions from different categories when possible
    const categories = ['grundkunskap', 'diagnos', 'behandling', 'neurobiologi', 'vardagsliv'];
    const selectedQuestions: QuizQuestion[] = [];
    
    // Try to get one question from each category first
    categories.forEach(category => {
      const categoryQuestions = questionsToSelectFrom.filter((q: QuizQuestion) => q.category === category);
      if (categoryQuestions.length > 0 && selectedQuestions.length < 5) {
        const randomQuestion = categoryQuestions[Math.floor(Math.random() * categoryQuestions.length)];
        selectedQuestions.push(randomQuestion);
      }
    });
    
    // If we still need more questions, fill up randomly
    while (selectedQuestions.length < 5) {
      const remaining = questionsToSelectFrom.filter((q: QuizQuestion) => !selectedQuestions.find(sq => sq.id === q.id));
      if (remaining.length === 0) break;
      
      const randomQuestion = remaining[Math.floor(Math.random() * remaining.length)];
      selectedQuestions.push(randomQuestion);
    }
    
    // Shuffle the selected questions and their options
    const shuffledQuestions = selectedQuestions
      .sort(() => Math.random() - 0.5)
      .map(question => ({
        ...question,
        options: [...question.options].sort(() => Math.random() - 0.5)
      }))
      .map((question, index) => ({
        ...question,
        id: (index + 1).toString() // Renumber for display
      }));

    return shuffledQuestions;
  } catch (error) {
    console.error('Error loading quiz questions:', error);
    // Return fallback questions if loading fails
    return [
      {
        id: '1',
        question: 'Vad kännetecknar ADHD primärt?',
        options: [
          'Enbart hyperaktivitet',
          'Uppmärksamhetsproblem, hyperaktivitet och impulsivitet',
          'Endast inlärningssvårigheter',
          'Social fobi'
        ],
        correctAnswer: 1,
        explanation: 'ADHD kännetecknas av tre huvudsymptom: uppmärksamhetsproblem, hyperaktivitet och impulsivitet. Alla tre behöver inte alltid vara närvarande.',
        category: 'grundkunskap'
      }
    ];
  }
};

export const saveQuizResults = async (results: QuizResult[], questions: QuizQuestion[], startTime: Date) => {
  const totalTime = new Date().getTime() - startTime.getTime();
  const score = results.filter(r => r.correct).length;

  // Update recent questions list to avoid repetition
  const usedQuestionIds = questions.map(q => q.id);
  const recentQuestions = JSON.parse(localStorage.getItem('quiz-recent-questions') || '[]');
  const updatedRecent = [...usedQuestionIds, ...recentQuestions].slice(0, 20); // Keep last 20 questions
  localStorage.setItem('quiz-recent-questions', JSON.stringify(updatedRecent));

  // Always save to localStorage as fallback
  const quizData = {
    score,
    totalQuestions: questions.length,
    totalTime,
    results,
    completedAt: new Date().toISOString()
  };
  
  localStorage.setItem('quiz-results', JSON.stringify(quizData));
  
  // Try to save to database if available
  try {
    // Dynamic import to handle potential Supabase errors
    const { supabase } = await import('@/lib/supabase').catch(() => ({ supabase: null }));
    
    if (supabase) {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        await supabase
          .from('quiz_results')
          .insert([{
            user_id: user.id,
            score,
            total_questions: questions.length,
            total_time: totalTime,
            results: results
          }]);
      }
    }
  } catch (error) {
    // Silently fail if database save doesn't work
    console.warn('Failed to save quiz results to database:', error);
  }
};