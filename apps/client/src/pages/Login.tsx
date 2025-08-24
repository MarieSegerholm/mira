import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleAuth = async () => {
    if (!email || !password) {
      setMessage("Fyll i både email och lösenord");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ 
          email, 
          password,
          options: {
            emailRedirectTo: window.location.origin
          }
        });
        if (error) {
          setMessage(error.message);
        } else {
          setMessage("Kolla din email för bekräftelselänk!");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setMessage(error.message);
        }
      }
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fce7f3 0%, #e0e7ff 50%, #ddd6fe 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        background: 'white',
        padding: '3rem',
        borderRadius: '16px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
        maxWidth: '400px',
        width: '100%',
        textAlign: 'center'
      }}>
        <h1 style={{
          color: '#8b5cf6',
          fontSize: '2rem',
          marginBottom: '0.5rem',
          fontWeight: '700'
        }}>
          Mira
        </h1>
        <p style={{
          color: '#6b7280',
          marginBottom: '2rem',
          fontSize: '1.1rem'
        }}>
          Din personliga ADHD-coach
        </p>
        
        <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: '100%',
              padding: '1rem',
              fontSize: '1rem',
              border: '2px solid #e5e7eb',
              borderRadius: '8px',
              marginBottom: '1rem',
              outline: 'none'
            }}
          />
          <input
            type="password"
            placeholder="Lösenord"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAuth()}
            style={{
              width: '100%',
              padding: '1rem',
              fontSize: '1rem',
              border: '2px solid #e5e7eb',
              borderRadius: '8px',
              outline: 'none'
            }}
          />
        </div>
        
        {message && (
          <div style={{
            padding: '1rem',
            background: message.includes('error') || message.includes('Invalid') ? '#fee2e2' : '#d1fae5',
            color: message.includes('error') || message.includes('Invalid') ? '#dc2626' : '#065f46',
            borderRadius: '8px',
            marginBottom: '1rem',
            fontSize: '0.9rem'
          }}>
            {message}
          </div>
        )}
        
        <button
          onClick={handleAuth}
          disabled={loading}
          style={{
            width: '100%',
            padding: '1rem',
            fontSize: '1.1rem',
            fontWeight: '600',
            background: loading ? '#d1d5db' : 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer',
            marginBottom: '1rem'
          }}
        >
          {loading ? 'Laddar...' : (isSignUp ? 'Skapa konto' : 'Logga in')}
        </button>
        
        <button
          onClick={() => {
            setIsSignUp(!isSignUp);
            setMessage("");
          }}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#8b5cf6',
            cursor: 'pointer',
            textDecoration: 'underline',
            fontSize: '0.9rem'
          }}
        >
          {isSignUp ? 'Har redan ett konto? Logga in' : 'Behöver ett konto? Registrera dig'}
        </button>
      </div>
    </div>
  );
}