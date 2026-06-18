import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgentGuard | Audit-ready execution control for AI agents",
  description:
    "AgentGuard sits between AI agents and business systems. Every action is scored, approved, blocked or logged before execution."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
