import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function SupabaseTest() {
  const [testResult, setTestResult] = useState<string>("");
  const [testing, setTesting] = useState(false);

  const testConnection = async () => {
    setTesting(true);
    try {
      console.log("Testing Supabase connection...");
      
      // Test basic connection
      const { data, error } = await supabase.auth.getSession();
      
      if (error) {
        setTestResult(`Anslutningsfel: ${error.message}`);
      } else {
        setTestResult("✅ Supabase-anslutning fungerar!");
      }
    } catch (error: any) {
      console.error("Connection test failed:", error);
      setTestResult(`Test misslyckades: ${error.message}`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div style={{
      padding: '1rem',
      background: '#f3f4f6',
      borderRadius: '8px',
      margin: '1rem 0'
    }}>
      <h3>Supabase-anslutningstest</h3>
      <button 
        onClick={testConnection}
        disabled={testing}
        style={{
          padding: '0.5rem 1rem',
          background: '#8b5cf6',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: testing ? 'not-allowed' : 'pointer'
        }}
      >
        {testing ? 'Testar...' : 'Testa anslutning'}
      </button>
      {testResult && (
        <div style={{ 
          marginTop: '1rem',
          padding: '1rem',
          background: testResult.includes('✅') ? '#d1fae5' : '#fee2e2',
          borderRadius: '4px',
          fontSize: '0.9rem'
        }}>
          {testResult}
        </div>
      )}
    </div>
  );
}