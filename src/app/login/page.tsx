"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [managerName, setManagerName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return setMessage("Add your Supabase values to .env.local first.");
    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { manager_name: managerName || "Manager" } } });
        if (error) throw error;
        setMessage(data.session ? "Account created. Redirecting…" : "Account created. Check your email to confirm it.");
        if (data.session) router.push("/squad");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/squad");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="auth-page"><Link className="brand auth-brand" href="/"><span className="brand-mark">B</span><span>Botola <b>Fantasy</b></span></Link><section className="card auth-card"><p className="eyebrow">Manager account</p><h1>{mode === "login" ? "Welcome back." : "Join Botola Fantasy."}</h1><p className="welcome-copy">{mode === "login" ? "Sign in to save your squad across devices." : "Create an account to keep your team and points history."}</p><form onSubmit={submit}>{mode === "signup" && <input aria-label="Manager name" placeholder="Manager name" value={managerName} onChange={(event) => setManagerName(event.target.value)} />}<input aria-label="Email address" type="email" required placeholder="Email address" value={email} onChange={(event) => setEmail(event.target.value)} /><input aria-label="Password" type="password" required minLength={6} placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} /><button type="submit" disabled={loading}>{loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button></form>{message && <p className="auth-message">{message}</p>}<button className="auth-switch" type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}>{mode === "login" ? "Need an account? Create one" : "Already have an account? Sign in"}</button></section></main>;
}
