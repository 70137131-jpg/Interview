import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { StatusBadge } from "@/components/status-badge";
import { requirePageUser } from "@/server/auth/session";
import { getOrderDetail } from "@/server/services/order-service";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser();
  const { id } = await params;
  let order;
  try {
    order = await getOrderDetail(id, user.role === "CUSTOMER" ? user.id : undefined);
  } catch {
    notFound();
  }

  return (
    <div className="shell">
      <AppHeader user={user} active={user.role === "ADMIN" ? "admin" : "orders"} />
      <main className="main">
        <Link className="back-link" href={user.role === "ADMIN" ? "/admin/orders" : "/orders"}>← Back to {user.role === "ADMIN" ? "all orders" : "your orders"}</Link>
        <div className="page-heading"><div><p className="eyebrow">Order detail · {order.provider === "GOOGLE" ? "Google Workspace" : "Microsoft 365"}</p><h1>{order.domain}</h1><p className="subheading">Order #{order.id.slice(-8).toUpperCase()} · {order.mailboxCount} mailboxes</p></div><StatusBadge status={order.status} /></div>
        <div className="detail-grid">
          <section className="panel section-panel">
            <div className="section-title"><h2>Mailbox status</h2><span className="muted">{order.mailboxes.filter((item) => item.status === "ACTIVE").length} / {order.mailboxCount} active</span></div>
            <div className="mailbox-list">{order.mailboxes.map((mailbox) => <div className="mailbox-row" key={mailbox.id}><div><strong>{mailbox.label}</strong>{mailbox.error && <div className="error-text">{mailbox.error}</div>}</div><StatusBadge status={mailbox.status === "ACTIVE" ? "ACTIVE" : mailbox.status === "FAILED" ? "FAILED" : order.status === "PROVISIONING" ? "PROVISIONING" : "PENDING"} /></div>)}</div>
          </section>
          <section className="panel section-panel">
            <div className="section-title"><h2>Activity log</h2></div>
            <div className="audit-list">{order.auditEvents.map((event) => <div className="audit-row" key={event.id}><span className="audit-dot" /><div className="audit-copy"><strong>{event.fromStatus ? `${event.fromStatus} → ${event.toStatus}` : event.toStatus}</strong><span>{event.note ?? "Status updated"}</span><span>{event.actor?.name ? `${event.actor.name} · ` : "System · "}{event.createdAt.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span></div></div>)}</div>
          </section>
        </div>
        {user.role === "ADMIN" && <p className="muted" style={{ marginTop: 16 }}>Customer: {order.user.name} · {order.user.email}</p>}
      </main>
    </div>
  );
}
