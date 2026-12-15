import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getSessionUser } from "@/server/auth/session";

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin/orders" : "/orders");

  return (
    <div className="login-stage">
      <div className="login-layout">
        <div className="login-story">
          <p className="eyebrow">Mailbox operations, in one place</p>
          <h1>Warm inboxes.<br /><span style={{ color: "var(--forest)" }}>Clear status.</span></h1>
          <p>Place mailbox orders, follow every provisioning step and keep a clear record of what happened.</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
