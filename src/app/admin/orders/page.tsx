import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { RetryButton } from "@/components/retry-button";
import { StatusBadge } from "@/components/status-badge";
import { requirePageUser } from "@/server/auth/session";
import { listAdminOrders } from "@/server/services/order-service";
import { adminOrderQuerySchema } from "@/server/validation/orders";

type SearchParams = Record<string, string | string[] | undefined>;
function one(value: string | string[] | undefined) { return Array.isArray(value) ? value[0] : value; }

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requirePageUser("ADMIN");
  const params = await searchParams;
  const parsed = adminOrderQuerySchema.safeParse({
    status: one(params.status) || undefined,
    provider: one(params.provider) || undefined,
    page: one(params.page) || undefined,
    pageSize: one(params.pageSize) || undefined,
  });
  const query = parsed.success ? parsed.data : adminOrderQuerySchema.parse({});
  const result = await listAdminOrders(query);
  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));
  function pageHref(page: number) {
    const search = new URLSearchParams();
    if (query.status) search.set("status", query.status);
    if (query.provider) search.set("provider", query.provider);
    search.set("page", String(page));
    return `/admin/orders?${search.toString()}`;
  }

  return (
    <div className="shell">
      <AppHeader user={user} active="admin" />
      <main className="main">
        <div className="page-heading"><div><p className="eyebrow">Operations console</p><h1>All orders</h1><p className="subheading">Review provisioning activity across every customer.</p></div><div className="panel" style={{ padding: "12px 16px" }}><span className="muted">Total orders </span><strong>{result.total}</strong></div></div>
        <form className="filters" method="get">
          <label className="field filter-field">Status<select name="status" defaultValue={query.status ?? ""}><option value="">All statuses</option><option value="PENDING">Pending</option><option value="PROVISIONING">Provisioning</option><option value="ACTIVE">Active</option><option value="FAILED">Failed</option></select></label>
          <label className="field filter-field">Provider<select name="provider" defaultValue={query.provider ?? ""}><option value="">All providers</option><option value="google">Google Workspace</option><option value="microsoft">Microsoft 365</option></select></label>
          <div className="filter-actions"><button className="button" type="submit">Apply filters</button><Link className="button secondary" href="/admin/orders">Clear</Link></div>
        </form>
        <section className="panel">
          {result.orders.length === 0 ? <div className="empty"><div className="empty-icon">⌕</div><h2>No matching orders</h2><p>Try changing a filter to see more orders.</p></div> : <>
            <div className="table-wrap"><table>
              <thead><tr><th>Order</th><th>Customer</th><th>Domain</th><th>Provider</th><th>Count</th><th>Status</th><th>Created</th><th>Action</th></tr></thead>
              <tbody>{result.orders.map((order) => <tr key={order.id}>
                <td className="mono"><Link className="primary-link" href={`/orders/${order.id}`}>#{order.id.slice(-8).toUpperCase()}</Link></td>
                <td>{order.user.name}<div className="muted" style={{ fontSize: 11 }}>{order.user.email}</div></td>
                <td><Link className="primary-link" href={`/orders/${order.id}`}>{order.domain}</Link></td>
                <td>{order.provider === "GOOGLE" ? "Google" : "Microsoft"}</td><td>{order._count.mailboxes}</td><td><StatusBadge status={order.status} /></td>
                <td className="muted">{order.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</td>
                <td>{order.status === "FAILED" ? <RetryButton orderId={order.id} /> : <Link className="primary-link" href={`/orders/${order.id}`}>Details</Link>}</td>
              </tr>)}</tbody>
            </table></div>
            <div className="pagination"><span>Page {query.page} of {totalPages} · {result.total} result{result.total === 1 ? "" : "s"}</span><div className="pagination-links">{query.page > 1 && <Link className="button secondary small" href={pageHref(query.page - 1)}>Previous</Link>}{query.page < totalPages && <Link className="button secondary small" href={pageHref(query.page + 1)}>Next</Link>}</div></div>
          </>}
        </section>
      </main>
    </div>
  );
}
