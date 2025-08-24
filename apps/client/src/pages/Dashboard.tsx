import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function Dashboard() {
  const [me, setMe] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        location.href = "/login";
        return;
      }

      const r = await fetch("/api/me", {
        headers: { Authorization: `Bearer ${session.access_token}` }
      });

      if (!r.ok) {
        setErr(await r.text());
      } else {
        setMe(await r.json());
      }
    })();
  }, []);

  return (
    <div style={{ padding: "2rem", maxWidth: "600px", margin: "0 auto" }}>
      <h1>Dashboard</h1>
      {me && <pre>{JSON.stringify(me, null, 2)}</pre>}
      {err && <p style={{ color: "red" }}>{err}</p>}
      <button 
        onClick={() => supabase.auth.signOut().then(() => location.reload())}
        style={{ marginTop: "1rem", padding: "0.5rem 1rem" }}
      >
        Sign Out
      </button>
    </div>
  );
}