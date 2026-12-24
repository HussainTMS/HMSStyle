"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { browserClient, isSupabaseConfigured } from "@/lib/supabase";

/** Shows a login form until the owner is signed in, then renders children. */
export default function AdminGate({ children }: { children: (session: Session) => React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) { setLoading(false); return; }
    const db = browserClient();
    db.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    const { data: sub } = db.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured) {
    return <div className="notice err" style={{ marginTop: 40 }}>The admin area isn&apos;t connected to the database yet.</div>;
  }
  if (loading) return <p className="empty">Loading…</p>;
  if (session) return <>{children(session)}</>;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError("");
    const f = new FormData(e.currentTarget);
    const { error } = await browserClient().auth.signInWithPassword({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    if (error) setError("Wrong email or password.");
    setBusy(false);
  }

  return (
    <div className="narrow" style={{ maxWidth: 420, marginTop: 64 }}>
      <form className="panel" onSubmit={onSubmit}>
        <h2>Admin login</h2>
        <p className="hint">For the artist only.</p>
        {error && <div className="notice err">{error}</div>}
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="username" /></div>
        <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" /></div>
        <button className="btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
