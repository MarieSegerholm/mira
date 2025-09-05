import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: string;
}

interface QuizQuestionProps {
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  selectedAnswer: number | null;
  onAnswerSelect: (answerIndex: number) => void;
  onNext: () => void;
  answerFeedback: string | null;
}

export default function QuizQuestionComponent({
  question,
  questionIndex,
  totalQuestions,
  selectedAnswer,
  onAnswerSelect,
  onNext,
  answerFeedback
}: QuizQuestionProps) {
  return (
    <Card className="w-full max-w-3xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-xl border-0">
      <CardContent className="p-6 sm:p-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-blå-600 dark:text-blå-400 bg-blå-100 dark:bg-blå-900/30 px-3 py-1 rounded-full">
              Fråga {questionIndex + 1} av {totalQuestions}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
              {question.category}
            </span>
          </div>
          
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6 leading-relaxed">
            {question.question}
          </h2>
        </div>

        <div className="space-y-3 mb-8">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => onAnswerSelect(index)}
              disabled={selectedAnswer !== null}
              className={`w-full p-4 text-left rounded-xl border-2 transition-all duration-200 ${
                selectedAnswer === index
                  ? selectedAnswer === question.correctAnswer
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                    : 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'
                  : selectedAnswer !== null && index === question.correctAnswer
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                  : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 hover:border-blå-300 hover:bg-blå-50 dark:hover:bg-blå-900/20 text-gray-700 dark:text-gray-300'
              }`}
              data-testid={`option-${index}`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-medium ${
                  selectedAnswer === index
                    ? selectedAnswer === question.correctAnswer
                      ? 'border-green-500 bg-green-500 text-white'
                      : 'border-red-500 bg-red-500 text-white'
                    : selectedAnswer !== null && index === question.correctAnswer
                    ? 'border-green-500 bg-green-500 text-white'
                    : 'border-gray-300 dark:border-gray-500 text-gray-600 dark:text-gray-400'
                }`}>
                  {String.fromCharCode(65 + index)}
                </div>
                <span className="flex-1">{option}</span>
                {selectedAnswer !== null && index === question.correctAnswer && (
                  <span className="text-green-500">✓</span>
                )}
                {selectedAnswer === index && selectedAnswer !== question.correctAnswer && (
                  <span className="text-red-500">✗</span>
                )}
              </div>
            </button>
          ))}
        </div>

        {answerFeedback && (
          <div className="mb-6 p-4 bg-blå-100 dark:bg-blå-900/30 rounded-xl">
            <p className="text-blå-800 dark:text-blå-200 font-medium text-center">
              {answerFeedback}
            </p>
          </div>
        )}

        {selectedAnswer !== null && (
          <div className="mb-6 p-4 bg-gray-100 dark:bg-gray-700/50 rounded-xl">
            <p className="text-gray-700 dark:text-gray-300 text-sm">
              <strong>Förklaring:</strong> {question.explanation}
            </p>
          </div>
        )}

        <div className="flex justify-center">
          <Button
            onClick={onNext}
            disabled={selectedAnswer === null}
            className="bg-blå-500 hover:bg-blå-600 text-white px-8 py-2 text-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="button-next-question"
          >
            {questionIndex === totalQuestions - 1 ? 'Avsluta Quiz' : 'Nästa Fråga'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}