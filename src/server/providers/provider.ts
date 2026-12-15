export type ProvisionMailboxInput = { domain: string; sequence: number };
export type ProvisionResult = { reference: string };

export interface MailboxProvider {
  provisionMailbox(input: ProvisionMailboxInput): Promise<ProvisionResult>;
}
