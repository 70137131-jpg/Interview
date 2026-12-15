"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function CreateOrderForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({ domain: form.get("domain"), provider: form.get("provider"), mailboxCount: form.get("mailboxCount") }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message ?? "Order could not be created.");
      setIdempotencyKey(crypto.randomUUID());
      router.push(`/orders/${body.order.id}`);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Order could not be created.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel form-panel">
      <p className="eyebrow">New provisioning request</p>
      <h2 style={{ marginBottom: 7 }}>Order mailboxes</h2>
      <p className="subheading" style={{ marginBottom: 25 }}>Your request is queued for the provisioning worker.</p>
      <form className="form-grid" onSubmit={submit}>
        <label className="field">Domain<input name="domain" type="text" required placeholder="example.com" autoComplete="off" /></label>
        <label className="field">Provider<select name="provider" defaultValue="google"><option value="google">Google Workspace</option><option value="microsoft">Microsoft 365</option></select></label>
        <label className="field">Mailbox count<input name="mailboxCount" type="number" min={1} max={50} defaultValue={5} required /><span className="form-hint">Choose between 1 and 50 mailboxes.</span></label>
        {error && <div className="notice error" role="alert">{error}</div>}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="button" type="submit" disabled={busy}>{busy ? "Creating order…" : "Create order"}</button>
          <button className="button secondary" type="button" onClick={() => router.push("/orders")}>Cancel</button>
        </div>
      </form>
    </section>
  );
}
