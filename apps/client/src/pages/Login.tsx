import React, { useState } from "react";
import { supabase } from "../lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const signUp = async () => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) alert(error.message);
    else await signIn();
  };

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert(error.message);
    else location.href = "/";
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "400px", margin: "0 auto" }}>
      <h1>Login</h1>
      <div style={{ marginBottom: "1rem" }}>
        <input 
          type="email"
          placeholder="Email"
          value={email} 
          onChange={e => setEmail(e.target.value)}
          style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem" }}
        />
        <input 
          type="password"
          placeholder="Password"
          value={password} 
          onChange={e => setPassword(e.target.value)}
          style={{ width: "100%", padding: "0.5rem" }}
        />
      </div>
      <button onClick={signIn} style={{ marginRight: "1rem", padding: "0.5rem 1rem" }}>
        Login
      </button>
      <button onClick={signUp} style={{ padding: "0.5rem 1rem" }}>
        Sign up
      </button>
    </div>
  );
}