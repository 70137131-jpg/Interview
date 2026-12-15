import { Prisma, type OrderStatus, type Provider } from "@/generated/prisma/client";
import { prisma } from "@/server/db";
import type { CreateOrderInput } from "@/server/validation/orders";

export type OrderFilters = {
  status?: OrderStatus;
  provider?: Provider;
  userId?: string;
  page: number;
  pageSize: number;
};

export async function findByIdempotencyKey(userId: string, idempotencyKey: string) {
  return prisma.order.findUnique({
    where: { userId_idempotencyKey: { userId, idempotencyKey } },
    include: { mailboxes: { orderBy: { sequence: "asc" } } },
  });
}

export async function createOrder(userId: string, input: CreateOrderInput, idempotencyKey: string) {
  return prisma.order.create({
    data: {
      userId,
      domain: input.domain,
      provider: input.provider === "google" ? "GOOGLE" : "MICROSOFT",
      mailboxCount: input.mailboxCount,
      idempotencyKey,
      mailboxes: {
        create: Array.from({ length: input.mailboxCount }, (_, index) => ({
          sequence: index + 1,
          label: `Mailbox ${String(index + 1).padStart(2, "0")}`,
        })),
      },
      auditEvents: { create: { toStatus: "PENDING", note: "Order created" } },
    },
    include: { mailboxes: { orderBy: { sequence: "asc" } } },
  });
}

export async function findOrders(filters: OrderFilters) {
  const where: Prisma.OrderWhereInput = {
    ...(filters.userId ? { userId: filters.userId } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.provider ? { provider: filters.provider } : {}),
  };
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
      include: {
        user: { select: { id: true, email: true, name: true } },
        _count: { select: { mailboxes: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);
  return { orders, total, page: filters.page, pageSize: filters.pageSize };
}

export async function findOrderDetail(id: string, userId?: string) {
  return prisma.order.findFirst({
    where: { id, ...(userId ? { userId } : {}) },
    include: {
      user: { select: { id: true, email: true, name: true } },
      mailboxes: { orderBy: { sequence: "asc" } },
      auditEvents: { orderBy: { createdAt: "asc" }, include: { actor: { select: { email: true, name: true } } } },
    },
  });
}

export async function findPendingOrderIds(take = 25) {
  const pending = await prisma.order.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    take,
    select: { id: true },
  });
  return pending.map((order) => order.id);
}

/** Atomic compare-and-set: only one worker can claim a PENDING order. */
export async function claimPendingOrder(id: string) {
  return prisma.$transaction(async (tx) => {
    const claimed = await tx.order.updateMany({
      where: { id, status: "PENDING" },
      data: { status: "PROVISIONING", startedAt: new Date(), finishedAt: null },
    });
    if (claimed.count !== 1) return null;
    await tx.auditEvent.create({
      data: { orderId: id, fromStatus: "PENDING", toStatus: "PROVISIONING", note: "Claimed by provisioning worker" },
    });
    return tx.order.findUnique({ where: { id }, include: { mailboxes: { orderBy: { sequence: "asc" } } } });
  });
}

export async function setMailboxResult(
  mailboxId: string,
  status: "ACTIVE" | "FAILED",
  error: string | null,
  providerReference: string | null = null,
) {
  return prisma.mailbox.update({ where: { id: mailboxId }, data: { status, error, providerReference } });
}

export async function transitionIfCurrent(
  id: string,
  fromStatus: OrderStatus,
  toStatus: OrderStatus,
  actorId: string | null,
  note: string,
) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: { id, status: fromStatus },
      data: {
        status: toStatus,
        ...(toStatus === "PENDING" ? { startedAt: null, finishedAt: null } : {}),
        ...(toStatus === "PROVISIONING" ? { startedAt: new Date(), finishedAt: null } : {}),
        ...(["ACTIVE", "FAILED"].includes(toStatus) ? { finishedAt: new Date() } : {}),
      },
    });
    if (updated.count !== 1) return null;
    if (toStatus === "PENDING") {
      await tx.mailbox.updateMany({
        where: { orderId: id },
        data: { status: "PENDING", providerReference: null, error: null },
      });
    }
    await tx.auditEvent.create({ data: { orderId: id, actorId, fromStatus, toStatus, note } });
    return tx.order.findUnique({ where: { id } });
  });
}

export async function readOrderStatus(id: string) {
  return prisma.order.findUnique({ where: { id }, select: { status: true } });
}
