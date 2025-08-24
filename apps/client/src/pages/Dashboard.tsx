import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Dashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProfile();
  }, []);

  const getProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setProfile({
          email: session.user.email,
          id: session.user.id,
          created_at: session.user.created_at
        });
      }
    } catch (error: any) {
      console.error('Error loading profile:', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "2rem", textAlign: 'center' }}>
        <div>Laddar profil...</div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: "2rem", 
      maxWidth: "600px", 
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
        <h1 style={{ color: '#8b5cf6', marginBottom: '2rem' }}>Din Profil</h1>
        
        {profile && (
          <div>
            <div style={{ 
              background: 'linear-gradient(135deg, #f0f9ff 0%, #fef3ff 100%)',
              padding: '1.5rem',
              borderRadius: '8px',
              marginBottom: '1rem',
              border: '2px solid #c084fc'
            }}>
              <p style={{ margin: '0.5rem 0', fontSize: '1.1rem' }}>
                <strong>Email:</strong> {profile.email}
              </p>
              <p style={{ margin: '0.5rem 0', color: '#6b7280' }}>
                <strong>Medlem sedan:</strong> {new Date(profile.created_at).toLocaleDateString('sv-SE')}
              </p>
            </div>
            
            <div style={{
              background: 'linear-gradient(135deg, #ddd6fe 0%, #f3e8ff 100%)',
              padding: '1.5rem',
              borderRadius: '8px',
              border: '1px solid #c084fc'
            }}>
              <h3 style={{ color: '#6b21a8', marginBottom: '1rem' }}>Välkommen till Mira!</h3>
              <p style={{ lineHeight: '1.6', color: '#374151' }}>
                Din personliga ADHD-coach är här för att stödja dig. 
                Använd quizet för att få skräddarsydda råd och coaching.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}