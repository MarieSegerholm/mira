import { useState } from "react";
import Quiz from "./pages/Quiz";
import SimpleLogin from "./pages/SimpleLogin.js";

export default function App() {
  const [user, setUser] = useState<string | null>(localStorage.getItem('currentUser'));
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'quiz'>('quiz');

  if (!user) return <SimpleLogin onLogin={setUser} />;

  return (
    <div>
      <nav style={{ 
        padding: "1rem", 
        borderBottom: "1px solid #e5e7eb",
        background: "linear-gradient(135deg, #fce7f3 0%, #e0e7ff 100%)" 
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <button 
              onClick={() => setCurrentPage('quiz')}
              style={{
                marginRight: "1rem",
                padding: "0.75rem 1.5rem",
                background: currentPage === 'quiz' ? '#8b5cf6' : 'transparent',
                color: currentPage === 'quiz' ? 'white' : '#6b21a8',
                border: '2px solid #8b5cf6',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              ADHD Quiz
            </button>
          </div>
          <div style={{ color: '#6b21a8', fontWeight: '600' }}>
            Hej {user}! 
            <button 
              onClick={() => {
                localStorage.removeItem('currentUser');
                setUser(null);
              }}
              style={{
                marginLeft: '1rem',
                padding: '0.5rem 1rem',
                background: 'transparent',
                color: '#6b21a8',
                border: '1px solid #8b5cf6',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Logga ut
            </button>
          </div>
        </div>
      </nav>
      <Quiz />
    </div>
  );
}