import Link from "next/link";
import type { SessionUser } from "@/server/auth/session";
import { SignOutButton } from "@/components/sign-out-button";

export function AppHeader({ user, active }: { user: SessionUser; active: "orders" | "admin" }) {
  return (
    <header className="topbar">
      <Link className="brand" href={user.role === "ADMIN" ? "/admin/orders" : "/orders"}>
        <span className="brand-mark" aria-hidden="true">W</span>
        <span>Warmbox<span style={{ color: "var(--forest)", fontWeight: 400 }}> / ops</span></span>
      </Link>
      <nav className="nav" aria-label="Main navigation">
        {user.role === "CUSTOMER" ? (
          <Link className={active === "orders" ? "active" : ""} href="/orders">My orders</Link>
        ) : (
          <Link className={active === "admin" ? "active" : ""} href="/admin/orders">All orders</Link>
        )}
      </nav>
      <div className="account"><strong>{user.name}</strong><SignOutButton /></div>
    </header>
  );
}
