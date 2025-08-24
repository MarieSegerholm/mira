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
      <div style={{ padding: "2rem", maxWidth: "600px", margin: "0 auto" }}>
        <h2>Din Personliga Coach svarar:</h2>
        <div style={{ 
          background: "#f0f9ff", 
          padding: "1.5rem", 
          borderRadius: "8px",
          marginBottom: "1rem"
        }}>
          <p>{response.message}</p>
        </div>
        <h3>Förslag för dig:</h3>
        <ul>
          {response.suggestions.map((suggestion, i) => (
            <li key={i} style={{ margin: "0.5rem 0" }}>{suggestion}</li>
          ))}
        </ul>
        <button 
          onClick={() => {
            setCurrentQuestion(0);
            setAnswers({});
            setResponse(null);
          }}
          style={{ 
            padding: "0.75rem 1.5rem",
            background: "#3b82f6",
            color: "white",
            border: "none",
            borderRadius: "6px",
            marginTop: "1rem"
          }}
        >
          Gör quiz igen
        </button>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div style={{ padding: "2rem", maxWidth: "600px", margin: "0 auto" }}>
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