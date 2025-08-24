import { useState, useEffect } from "react";

interface Question {
  id: number;
  question: string;
  options: string[];
  type: string;
}

interface QuizResponse {
  message: string;
  coaching: boolean;
  suggestions: string[];
}

export default function Quiz() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<{[key: string]: number}>({});
  const [response, setResponse] = useState<QuizResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/quiz/questions")
      .then(res => res.json())
      .then(data => {
        setQuestions(data);
        setLoading(false);
      });
  }, []);

  const handleAnswer = (answerIndex: number) => {
    const question = questions[currentQuestion];
    setAnswers(prev => ({
      ...prev,
      [question.type]: answerIndex
    }));

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      // Submit quiz
      fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers })
      })
        .then(res => res.json())
        .then(setResponse);
    }
  };

  if (loading) return <div style={{ padding: "2rem" }}>Laddar quiz...</div>;

  if (response) {
    return (
      <div style={{ 
        padding: "2rem", 
        maxWidth: "700px", 
        margin: "0 auto",
        background: 'linear-gradient(135deg, #fefce8 0%, #fce7f3 100%)',
        minHeight: 'calc(100vh - 100px)',
        borderRadius: '16px'
      }}>
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ color: '#8b5cf6', marginBottom: '1rem' }}>Din Personliga Coach svarar:</h2>
          <div style={{ 
            background: "linear-gradient(135deg, #f0f9ff 0%, #fef3ff 100%)", 
            padding: "2rem", 
            borderRadius: "12px",
            marginBottom: "1.5rem",
            border: '2px solid #c084fc'
          }}>
            <p style={{ fontSize: '1.1rem', lineHeight: '1.6', color: '#374151' }}>{response.message}</p>
          </div>
          <h3 style={{ color: '#6b21a8', marginBottom: '1rem' }}>Förslag för dig:</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {response.suggestions.map((suggestion, i) => (
              <li key={i} style={{ 
                margin: "0.75rem 0",
                padding: '1rem',
                background: 'linear-gradient(135deg, #ddd6fe 0%, #f3e8ff 100%)',
                borderRadius: '8px',
                border: '1px solid #c084fc'
              }}>
                💡 {suggestion}
              </li>
            ))}
          </ul>
          <button 
            onClick={() => {
              setCurrentQuestion(0);
              setAnswers({});
              setResponse(null);
            }}
            style={{ 
              padding: "1rem 2rem",
              background: "linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              marginTop: "1.5rem",
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Gör quiz igen
          </button>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div style={{ 
      padding: "2rem", 
      maxWidth: "700px", 
      margin: "0 auto",
      background: 'linear-gradient(135deg, #fefce8 0%, #fce7f3 100%)',
      minHeight: 'calc(100vh - 100px)',
      borderRadius: '16px'
    }}>
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ 
          background: "#e5e7eb", 
          height: "6px", 
          borderRadius: "3px",
          marginBottom: "1rem"
        }}>
          <div 
            style={{ 
              background: "#3b82f6", 
              height: "100%", 
              width: `${((currentQuestion + 1) / questions.length) * 100}%`,
              borderRadius: "3px",
              transition: "width 0.3s"
            }}
          />
        </div>
        <p style={{ color: "#666", margin: 0 }}>
          Fråga {currentQuestion + 1} av {questions.length}
        </p>
      </div>

      <h2 style={{ marginBottom: "2rem" }}>{question.question}</h2>

      <div>
        {question.options.map((option, i) => (
          <button
            key={i}
            onClick={() => handleAnswer(i)}
            style={{
              display: "block",
              width: "100%",
              padding: "1rem",
              margin: "0.5rem 0",
              background: "white",
              border: "2px solid #e5e7eb",
              borderRadius: "8px",
              textAlign: "left",
              cursor: "pointer",
              fontSize: "1rem"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "#f3f4f6";
              e.currentTarget.style.borderColor = "#3b82f6";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = "white";
              e.currentTarget.style.borderColor = "#e5e7eb";
            }}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}