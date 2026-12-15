import type { Role } from "@/generated/prisma/client";
import { AppError } from "@/server/errors";
import { getSessionUser } from "@/server/auth/session";

export async function requireApiUser(role?: Role) {
  const user = await getSessionUser();
  if (!user) throw new AppError("UNAUTHORIZED", "Sign in to continue.", 401);
  if (role && user.role !== role) throw new AppError("FORBIDDEN", "You do not have access to this resource.", 403);
  return user;
}
