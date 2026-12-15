import { authenticate } from "@/server/services/auth-service";
import { createSession, sessionCookie } from "@/server/auth/session";
import { errorResponse } from "@/server/errors";

export async function POST(request: Request) {
  try {
    const user = await authenticate(await request.json());
    const token = await createSession(user);
    const response = Response.json({ user });
    response.headers.append(
      "Set-Cookie",
      `${sessionCookie.name}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sessionCookie.maxAge}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`,
    );
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
