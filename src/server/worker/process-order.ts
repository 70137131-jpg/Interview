import type { Order } from "@/generated/prisma/client";
import * as orders from "@/server/repositories/order-repository";
import { transitionOrder } from "@/server/services/order-service";
import { providerFor } from "@/server/providers/provider-registry";

export async function processClaimedOrder(
  order: Order & { mailboxes: Array<{ id: string; sequence: number }> },
): Promise<void> {
  const provider = providerFor(order.provider);
  let failed = false;

  for (const mailbox of order.mailboxes) {
    try {
      const result = await provider.provisionMailbox({ domain: order.domain, sequence: mailbox.sequence });
      await orders.setMailboxResult(mailbox.id, "ACTIVE", null, result.reference);
    } catch (error) {
      failed = true;
      const safeMessage = error instanceof Error ? error.message : "Provider request failed.";
      await orders.setMailboxResult(mailbox.id, "FAILED", safeMessage.slice(0, 300));
    }
  }

  const target = failed ? "FAILED" : "ACTIVE";
  await transitionOrder(order.id, target, null, `Provisioning completed with status ${target}`);
}
