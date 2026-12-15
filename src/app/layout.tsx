import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Warmbox | Mailbox orders",
  description: "Order and track pre-warmed mailbox provisioning.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
