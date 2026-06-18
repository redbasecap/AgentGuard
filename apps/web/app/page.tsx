import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Ban,
  Cable,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileClock,
  Gauge,
  LockKeyhole,
  ShieldCheck,
  TerminalSquare
} from "lucide-react";
import { ArchitectureFlow } from "../components/architecture-flow";

const risks = [
  "AI agents hold direct API tokens",
  "No audit log for tool calls",
  "Risky actions run before approval",
  "No cost or usage control",
  "Read/write permissions are blurred",
  "Local CRMs are hard to connect safely"
];

const solutions = [
  "MCP Gateway",
  "Policy Engine",
  "Risk Scoring",
  "Approval Layer",
  "Audit Logs",
  "Local Connector Runner",
  "Secret Detection",
  "PII Redaction",
  "Rollback Hooks",
  "Connector SDK"
];

const useCases = [
  ["AI Coding Control", "AI may create pull requests, but production deploys need approval."],
  ["CRM Agent Safety", "AI can search customers, but destructive CRM actions are blocked."],
  ["Slack Governance", "AI can draft messages, while risky content enters review."],
  ["Jira Automation", "Ticket changes are checked, scored and logged."],
  ["Local System Access", "Internal systems connect through an outbound runner."]
];

const pricing = [
  ["Dev", "CHF 299 / month", "Small software teams"],
  ["Team", "CHF 1'490 / month", "SMBs and product teams"],
  ["Business", "CHF 4'900 / month", "Larger companies"],
  ["Enterprise", "from CHF 48'000 / year", "Regulated enterprises"],
  ["On-Prem", "from CHF 120'000 / year", "Government, banks, hospitals"]
];

export default function LandingPage() {
  return (
    <main className="bg-ink text-white">
      <section className="relative min-h-[92vh] overflow-hidden border-b border-line">
        <Image
          src="/images/agentguard-control-room.png"
          alt="AgentGuard execution control room"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />
        <div className="relative z-10 mx-auto flex min-h-[92vh] max-w-7xl flex-col px-5 py-6">
          <nav className="flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-signal/50 bg-signal/10">
                <ShieldCheck className="text-signal" size={22} />
              </span>
              <span className="font-semibold">AgentGuard</span>
            </Link>
            <div className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
              <a href="#architecture">Architecture</a>
              <a href="#pricing">Pricing</a>
              <Link href="/dashboard">Dashboard</Link>
            </div>
          </nav>

          <div className="flex flex-1 items-center py-16">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg border border-signal/30 bg-signal/10 px-3 py-2 text-sm text-signal">
                <LockKeyhole size={16} />
                Audit-ready execution control for AI agents.
              </div>
              <h1 className="mt-8 max-w-4xl text-balance text-5xl font-semibold leading-[1.02] text-white md:text-7xl">
                Control every AI agent action before it touches your business systems.
              </h1>
              <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-300">
                AgentGuard sits between AI agents and tools like GitHub, Slack, Jira and local CRMs. Every action is scored, approved, blocked or logged before execution.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-lg bg-signal px-5 py-3 font-semibold text-ink transition hover:bg-cyan-300">
                  Book demo <ArrowRight size={18} />
                </Link>
                <a href="#architecture" className="inline-flex items-center gap-2 rounded-lg border border-slate-500/50 bg-white/[0.04] px-5 py-3 font-semibold text-white transition hover:bg-white/[0.08]">
                  View architecture
                </a>
              </div>
              <p className="mt-6 text-sm text-slate-400">Built for engineering teams, regulated companies and AI-first operations.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-[#071018] px-5 py-20">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm uppercase text-danger">Problem</p>
            <h2 className="mt-3 text-3xl font-semibold">Agents are getting execution rights before companies get controls.</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {risks.map((risk) => (
              <div key={risk} className="flex items-start gap-3 rounded-lg border border-line bg-panel/70 p-4">
                <Ban className="mt-0.5 shrink-0 text-danger" size={18} />
                <span className="text-slate-300">{risk}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line px-5 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-sm uppercase text-approve">Solution</p>
            <h2 className="mt-3 text-3xl font-semibold">Let AI agents work. Never let them act unsupervised.</h2>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {solutions.map((solution) => (
              <div key={solution} className="rounded-lg border border-line bg-panel/80 p-4">
                <CheckCircle2 className="text-approve" size={19} />
                <p className="mt-3 font-semibold">{solution}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="architecture" className="border-b border-line bg-[#071018] px-5 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm uppercase text-signal">Architecture</p>
              <h2 className="mt-3 text-3xl font-semibold">A control plane between agents and the systems they touch.</h2>
            </div>
            <Link href="/tool-calls" className="inline-flex items-center gap-2 rounded-lg border border-signal/40 px-4 py-3 font-semibold text-signal">
              Open demo flow <ArrowRight size={17} />
            </Link>
          </div>
          <ArchitectureFlow />
        </div>
      </section>

      <section className="border-b border-line px-5 py-20">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-5">
          {useCases.map(([title, description], index) => (
            <article key={title} className="rounded-lg border border-line bg-panel/80 p-5">
              <span className="font-mono text-sm text-signal">0{index + 1}</span>
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-b border-line bg-[#071018] px-5 py-20">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-3">
          {[
            [TerminalSquare, "Demo Flow", "Create a GitHub pull request, trigger risk score 6, approve it, and audit the result."],
            [Gauge, "Risk Engine", "Secrets, production deploys, customer data and destructive actions raise the decision threshold."],
            [Cable, "Connector Layer", "GitHub, Slack, Jira and local CRMs connect through governed tools, not direct agent tokens."]
          ].map(([Icon, title, description]) => {
            const TypedIcon = Icon as typeof TerminalSquare;
            return (
              <article key={String(title)} className="rounded-lg border border-line bg-panel/80 p-6">
                <TypedIcon className="text-signal" size={24} />
                <h3 className="mt-5 text-xl font-semibold">{String(title)}</h3>
                <p className="mt-3 leading-7 text-slate-400">{String(description)}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="pricing" className="border-b border-line px-5 py-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm uppercase text-warn">Pricing</p>
          <h2 className="mt-3 text-3xl font-semibold">Start with engineering control, scale to regulated operations.</h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-5">
            {pricing.map(([plan, price, audience]) => (
              <article key={plan} className="rounded-lg border border-line bg-panel/80 p-5">
                <h3 className="font-semibold">{plan}</h3>
                <p className="mt-4 text-2xl font-semibold text-white">{price}</p>
                <p className="mt-4 text-sm text-slate-400">{audience}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-[#071018] px-5 py-20">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2">
          <div>
            <p className="text-sm uppercase text-approve">Security</p>
            <h2 className="mt-3 text-3xl font-semibold">No direct third-party tokens for AI agents.</h2>
            <p className="mt-5 leading-7 text-slate-400">
              Credentials stay in governed connectors. AgentGuard records every tool call, redacts sensitive data, detects secrets, blocks destructive actions and preserves immutable audit history.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              [FileClock, "Audit logs"],
              [ClipboardCheck, "Approvals"],
              [Database, "Local runner"],
              [ShieldCheck, "Policy gates"]
            ].map(([Icon, label]) => {
              const TypedIcon = Icon as typeof FileClock;
              return (
                <div key={String(label)} className="rounded-lg border border-line bg-panel/80 p-5">
                  <TypedIcon className="text-approve" size={22} />
                  <p className="mt-4 font-semibold">{String(label)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="px-5 py-20">
        <div className="mx-auto max-w-7xl rounded-lg border border-signal/30 bg-signal/10 p-8 md:p-12">
          <div className="max-w-3xl">
            <p className="text-sm uppercase text-signal">Connector-ready</p>
            <h2 className="mt-3 text-3xl font-semibold">Bring GitHub, Slack, Jira and local CRM actions under one approval trail.</h2>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-lg bg-signal px-5 py-3 font-semibold text-ink transition hover:bg-cyan-300">
                Open AgentGuard <ArrowRight size={18} />
              </Link>
              <Link href="/policies" className="inline-flex items-center gap-2 rounded-lg border border-signal/40 px-5 py-3 font-semibold text-signal">
                Review policies
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
