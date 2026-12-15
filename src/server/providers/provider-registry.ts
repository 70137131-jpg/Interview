import type { Provider } from "@/generated/prisma/client";
import { MockGoogleProvider } from "@/server/providers/mock-google-provider";
import { MockMicrosoftProvider } from "@/server/providers/mock-microsoft-provider";
import type { MailboxProvider } from "@/server/providers/provider";

const providers: Record<Provider, MailboxProvider> = {
  GOOGLE: new MockGoogleProvider(),
  MICROSOFT: new MockMicrosoftProvider(),
};

export function providerFor(provider: Provider): MailboxProvider {
  return providers[provider];
}
