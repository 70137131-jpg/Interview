import { sessionCookie } from "@/server/auth/session";

export async function POST() {
  const response = Response.json({ ok: true });
  response.headers.append("Set-Cookie", `${sessionCookie.name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
  return response;
}
