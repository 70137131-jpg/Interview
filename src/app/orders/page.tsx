import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { StatusBadge } from "@/components/status-badge";
import { requirePageUser } from "@/server/auth/session";
import { listCustomerOrders } from "@/server/services/order-service";

export default async function CustomerOrdersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await requirePageUser("CUSTOMER");
  const params = await searchParams;
  const parsedPage = Number(params.page ?? "1");
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const result = await listCustomerOrders(user.id, page, 10);
  const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));

  return (
    <div className="shell">
      <AppHeader user={user} active="orders" />
      <main className="main">
        <div className="page-heading">
          <div><p className="eyebrow">Customer workspace</p><h1>Your orders</h1><p className="subheading">Track mailbox requests from queue to completion.</p></div>
          <Link className="button" href="/orders/new"><span aria-hidden="true">＋</span> New order</Link>
        </div>
        <section className="panel">
          {result.orders.length === 0 ? (
            <div className="empty"><div className="empty-icon">＋</div><h2>No orders yet</h2><p>Create your first mailbox order and follow each mailbox as it is provisioned.</p><Link className="button" href="/orders/new">Create an order</Link></div>
          ) : (
            <>
              <div className="table-wrap"><table>
                <thead><tr><th>Order</th><th>Domain</th><th>Provider</th><th>Mailboxes</th><th>Status</th><th>Created</th></tr></thead>
                <tbody>{result.orders.map((order) => <tr key={order.id}>
                  <td className="mono"><Link className="primary-link" href={`/orders/${order.id}`}>#{order.id.slice(-8).toUpperCase()}</Link></td>
                  <td><Link className="primary-link" href={`/orders/${order.id}`}>{order.domain}</Link></td>
                  <td>{order.provider === "GOOGLE" ? "Google Workspace" : "Microsoft 365"}</td>
                  <td>{order.mailboxCount}</td><td><StatusBadge status={order.status} /></td>
                  <td className="muted">{order.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                </tr>)}</tbody>
              </table></div>
              <div className="pagination"><span>{result.total} order{result.total === 1 ? "" : "s"}</span><div className="pagination-links">{page > 1 && <Link className="button secondary small" href={`/orders?page=${page - 1}`}>Previous</Link>}{page < totalPages && <Link className="button secondary small" href={`/orders?page=${page + 1}`}>Next</Link>}</div></div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
