import "dotenv/config";
import { prisma } from "@/server/db";
import * as orders from "@/server/repositories/order-repository";
import { processClaimedOrder } from "@/server/worker/process-order";

async function run(): Promise<void> {
  let processed = 0;
  while (true) {
    const candidates = await orders.findPendingOrderIds();
    if (candidates.length === 0) break;

    let claimedInBatch = 0;
    for (const id of candidates) {
      const order = await orders.claimPendingOrder(id);
      if (!order) continue;
      claimedInBatch += 1;
      await processClaimedOrder(order);
      processed += 1;
      console.log(`Processed order ${order.id} (${order.provider})`);
    }
    // Another worker may have claimed the visible candidates between selection and claim.
    if (claimedInBatch === 0) break;
  }
  console.log(`Worker run complete. Orders processed: ${processed}`);
}

run()
  .catch((error: unknown) => {
    console.error("Worker failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
