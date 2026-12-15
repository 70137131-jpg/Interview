import { z } from "zod";

const domainPattern = /^(?=.{3,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export const createOrderSchema = z.object({
  domain: z.string().trim().toLowerCase().regex(domainPattern, "Enter a valid domain name."),
  provider: z.enum(["google", "microsoft"]),
  mailboxCount: z.coerce.number().int().min(1).max(50),
});

export const idempotencyKeySchema = z.string().uuid();

export const adminOrderQuerySchema = z.object({
  status: z.enum(["PENDING", "PROVISIONING", "ACTIVE", "FAILED"]).optional(),
  provider: z.enum(["google", "microsoft"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
