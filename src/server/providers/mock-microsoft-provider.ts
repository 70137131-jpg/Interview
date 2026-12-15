import { randomUUID } from "node:crypto";
import type { MailboxProvider, ProvisionMailboxInput, ProvisionResult } from "@/server/providers/provider";

export class MockMicrosoftProvider implements MailboxProvider {
  constructor(private readonly delayMs = 1_500, private readonly random = Math.random) {}

  async provisionMailbox(input: ProvisionMailboxInput): Promise<ProvisionResult> {
    await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    if (this.random() < 0.2) throw new Error("Microsoft mock provider failed this mailbox.");
    return { reference: `microsoft-${input.domain}-${input.sequence}-${randomUUID()}` };
  }
}
