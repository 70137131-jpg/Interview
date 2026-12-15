"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function RetryButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function retry() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/retry`, { method: "POST" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message ?? "Retry failed.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Retry failed.");
    } finally {
      setBusy(false);
    }
  }

  return <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><button className="button secondary small" onClick={retry} disabled={busy}>{busy ? "Retrying…" : "Retry"}</button>{error && <span className="error-text" role="alert">{error}</span>}</span>;
}
