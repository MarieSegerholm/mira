import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Quiz from "./pages/Quiz";

export default function App() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'quiz'>('dashboard');

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setAuthed(!!session);
    })();
  }, []);

  if (authed === null) return <div>Loading...</div>;
  
  if (!authed) return <Login />;

  return (
    <div>
      <nav style={{ 
        padding: "1rem", 
        borderBottom: "1px solid #e5e7eb",
        background: "#f8fafc" 
      }}>
        <button 
          onClick={() => setCurrentPage('dashboard')}
          style={{
            marginRight: "1rem",
            padding: "0.5rem 1rem",
            background: currentPage === 'dashboard' ? '#3b82f6' : 'transparent',
            color: currentPage === 'dashboard' ? 'white' : '#374151',
            border: '1px solid #d1d5db',
            borderRadius: '4px'
          }}
        >
          Dashboard
        </button>
        <button 
          onClick={() => setCurrentPage('quiz')}
          style={{
            padding: "0.5rem 1rem",
            background: currentPage === 'quiz' ? '#3b82f6' : 'transparent',
            color: currentPage === 'quiz' ? 'white' : '#374151',
            border: '1px solid #d1d5db',
            borderRadius: '4px'
          }}
        >
          ADHD Quiz
        </button>
      </nav>
      {currentPage === 'dashboard' ? <Dashboard /> : <Quiz />}
    </div>
  );
}