import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/server/db";
import { createCustomerOrder } from "@/server/services/order-service";
import { randomUUID } from "node:crypto";

const email = "order-integration@warmbox.test";
let userId: string;
const orderIds: string[] = [];

describe("order creation integration", () => {
  beforeAll(async () => {
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, name: "Integration Customer", passwordHash: "unused", role: "CUSTOMER" },
    });
    userId = user.id;
  });

  afterAll(async () => {
    if (orderIds.length) await prisma.order.deleteMany({ where: { id: { in: orderIds } } });
    if (userId) await prisma.user.deleteMany({ where: { id: userId } });
    await prisma.$disconnect();
  });

  it("creates mailbox rows and returns the same order for an idempotent retry", async () => {
    const key = randomUUID();
    const first = await createCustomerOrder(userId, { domain: "example.test", provider: "google", mailboxCount: 3 }, key);
    orderIds.push(first.order.id);

    const replay = await createCustomerOrder(userId, { domain: "example.test", provider: "google", mailboxCount: 3 }, key);
    const stored = await prisma.order.findUniqueOrThrow({
      where: { id: first.order.id },
      include: { mailboxes: true, auditEvents: true },
    });

    expect(first.reused).toBe(false);
    expect(replay.reused).toBe(true);
    expect(replay.order.id).toBe(first.order.id);
    expect(stored.mailboxes).toHaveLength(3);
    expect(stored.auditEvents).toHaveLength(1);
    expect(stored.status).toBe("PENDING");
  });
});
