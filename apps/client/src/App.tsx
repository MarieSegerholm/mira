import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import Quiz from "./pages/Quiz";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'quiz'>('quiz');

  useEffect(() => {
    console.log('App useEffect - checking auth state');
    
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      console.log('Initial session check:', { session, error });
      setSession(session);
      setLoading(false);
    }).catch((error) => {
      console.error('Session check failed:', error);
      setSession(null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state change:', { event, session });
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  console.log('App render:', { loading, session: !!session });
  
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #fce7f3 0%, #e0e7ff 50%, #ddd6fe 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ fontSize: '1.2rem', color: '#8b5cf6' }}>Laddar...</div>
        <div style={{ fontSize: '0.9rem', color: '#6b7280', marginTop: '1rem' }}>
          Kontrollerar inloggningsstatus...
        </div>
      </div>
    );
  }

  if (!session) {
    console.log('No session, showing Login');
    return <Login />;
  }
  
  console.log('Session found, showing main app');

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
              onClick={() => setCurrentPage('dashboard')}
              style={{
                marginRight: "1rem",
                padding: "0.75rem 1.5rem",
                background: currentPage === 'dashboard' ? '#8b5cf6' : 'transparent',
                color: currentPage === 'dashboard' ? 'white' : '#6b21a8',
                border: '2px solid #8b5cf6',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Profil
            </button>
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
            Hej {session.user.email}! 
            <button 
              onClick={() => supabase.auth.signOut()}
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
      {currentPage === 'dashboard' ? <Dashboard /> : <Quiz />}
    </div>
  );
}