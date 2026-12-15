import { Prisma } from "@/generated/prisma/client";
import { assertTransition, type OrderStatus } from "@/server/domain/order-state";
import { AppError } from "@/server/errors";
import * as orders from "@/server/repositories/order-repository";
import { createOrderSchema } from "@/server/validation/orders";

export async function createCustomerOrder(userId: string, rawInput: unknown, idempotencyKey: string) {
  const input = createOrderSchema.parse(rawInput);
  const existing = await orders.findByIdempotencyKey(userId, idempotencyKey);
  if (existing) return { order: existing, reused: true };

  try {
    return { order: await orders.createOrder(userId, input, idempotencyKey), reused: false };
  } catch (error) {
    // Concurrent retries can race between the lookup and insert. The unique key is the final guard.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const raced = await orders.findByIdempotencyKey(userId, idempotencyKey);
      if (raced) return { order: raced, reused: true };
    }
    throw error;
  }
}

export async function listCustomerOrders(userId: string, page = 1, pageSize = 10) {
  return orders.findOrders({ userId, page, pageSize });
}

export async function listAdminOrders(input: {
  status?: "PENDING" | "PROVISIONING" | "ACTIVE" | "FAILED";
  provider?: "google" | "microsoft";
  page: number;
  pageSize: number;
}) {
  return orders.findOrders({
    ...input,
    provider: input.provider === "google" ? "GOOGLE" : input.provider === "microsoft" ? "MICROSOFT" : undefined,
  });
}

export async function getOrderDetail(id: string, userId?: string) {
  const order = await orders.findOrderDetail(id, userId);
  if (!order) throw new AppError("NOT_FOUND", "Order not found.", 404);
  return order;
}

export async function transitionOrder(
  id: string,
  toStatus: OrderStatus,
  actorId: string | null,
  note: string,
) {
  const current = await orders.readOrderStatus(id);
  if (!current) throw new AppError("NOT_FOUND", "Order not found.", 404);
  assertTransition(current.status, toStatus);
  const updated = await orders.transitionIfCurrent(id, current.status, toStatus, actorId, note);
  if (!updated) throw new AppError("STATE_CONFLICT", "The order changed while this action was in progress.", 409);
  return updated;
}

export async function retryFailedOrder(id: string, adminId: string) {
  return transitionOrder(id, "PENDING", adminId, "Retry requested by admin");
}
