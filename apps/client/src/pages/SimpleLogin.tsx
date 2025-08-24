import { useState } from "react";

interface SimpleLoginProps {
  onLogin: (username: string) => void;
}

export default function SimpleLogin({ onLogin }: SimpleLoginProps) {
  const [name, setName] = useState("");

  const handleLogin = () => {
    if (name.trim()) {
      localStorage.setItem('currentUser', name);
      onLogin(name);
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
        
        <div style={{ marginBottom: '2rem' }}>
          <input
            type="text"
            placeholder="Skriv ditt namn"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
            style={{
              width: '100%',
              padding: '1rem',
              fontSize: '1.1rem',
              border: '2px solid #e5e7eb',
              borderRadius: '8px',
              marginBottom: '1rem',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
          />
        </div>
        
        <button
          onClick={handleLogin}
          disabled={!name.trim()}
          style={{
            width: '100%',
            padding: '1rem',
            fontSize: '1.1rem',
            fontWeight: '600',
            background: name.trim() ? 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)' : '#d1d5db',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: name.trim() ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s'
          }}
        >
          Kom igång
        </button>
        
        <p style={{
          color: '#9ca3af',
          fontSize: '0.9rem',
          marginTop: '1.5rem'
        }}>
          Ingen registrering behövs - bara skriv ditt namn
        </p>
      </div>
    </div>
  );
}