"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message ?? "Unable to sign in.");
      router.replace(body.user.role === "ADMIN" ? "/admin/orders" : "/orders");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel login-card">
      <p className="eyebrow">Secure workspace</p>
      <h2 style={{ marginBottom: 22 }}>Sign in</h2>
      <form className="form-grid" onSubmit={submit}>
        <label className="field">Email<input name="email" type="email" autoComplete="username" required placeholder="you@company.com" /></label>
        <label className="field">Password<input name="password" type="password" autoComplete="current-password" required /></label>
        {error && <div className="notice error" role="alert">{error}</div>}
        <button className="button" type="submit" disabled={busy}>{busy ? "Signing in…" : "Continue to workspace"}</button>
      </form>
      <div className="demo-accounts">
        <strong>Seeded demo accounts</strong>
        <div>Customer: <code>customer@warmbox.test</code> / <code>Customer123!</code></div>
        <div>Admin: <code>admin@warmbox.test</code> / <code>Admin123!</code></div>
      </div>
    </section>
  );
}
