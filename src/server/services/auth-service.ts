import { compare } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/server/db";
import { AppError } from "@/server/errors";

const loginSchema = z.object({ email: z.string().trim().email().transform((value) => value.toLowerCase()), password: z.string().min(1) });

export async function authenticate(rawInput: unknown) {
  const input = loginSchema.parse(rawInput);
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !(await compare(input.password, user.passwordHash))) {
    throw new AppError("INVALID_CREDENTIALS", "Email or password is incorrect.", 401);
  }
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}
