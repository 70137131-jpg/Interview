import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { CreateOrderForm } from "@/components/create-order-form";
import { requirePageUser } from "@/server/auth/session";

export default async function NewOrderPage() {
  const user = await requirePageUser("CUSTOMER");
  return (
    <div className="shell">
      <AppHeader user={user} active="orders" />
      <main className="main"><Link className="back-link" href="/orders">← Back to orders</Link><CreateOrderForm /></main>
    </div>
  );
}
