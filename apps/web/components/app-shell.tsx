import Link from "next/link";
import {
  Activity,
  Cable,
  ClipboardCheck,
  FileClock,
  Gauge,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  TerminalSquare
} from "lucide-react";
import { organization } from "../lib/demo-data";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tool-calls", label: "Tool Calls", icon: TerminalSquare },
  { href: "/approvals", label: "Approvals", icon: ClipboardCheck },
  { href: "/policies", label: "Policies", icon: ShieldCheck },
  { href: "/connectors", label: "Connectors", icon: Cable },
  { href: "/audit-logs", label: "Audit Logs", icon: FileClock },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function AppShell({ title, eyebrow, children }: { title: string; eyebrow?: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-panel/95 p-5 lg:block">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-signal/40 bg-signal/10">
            <ShieldCheck className="text-signal" size={20} />
          </span>
          <span>
            <strong className="block text-white">AgentGuard</strong>
            <span className="text-xs text-slate-500">{organization.name}</span>
          </span>
        </Link>
        <nav className="mt-10 grid gap-1">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-white/[0.04] hover:text-white"
              >
                <Icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <section className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-line bg-ink/85 px-5 py-4 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div>
              {eyebrow ? <p className="text-xs uppercase text-signal">{eyebrow}</p> : null}
              <h1 className="text-xl font-semibold text-white">{title}</h1>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-line bg-panel px-3 py-2 text-sm text-slate-300">
              <Activity className="text-approve" size={16} />
              Live demo mode
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-5 py-8">{children}</div>
      </section>
    </main>
  );
}
