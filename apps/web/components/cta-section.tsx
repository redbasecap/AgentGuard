import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

export function CTASection() {
  return (
    <section className="px-5 py-20">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-sm uppercase text-signal">Connector-ready</p>
          <h2 className="mt-3 max-w-4xl text-3xl font-semibold md:text-4xl">
            Bring GitHub, Slack, Jira and local CRM actions under one approval trail.
          </h2>
          <p className="mt-5 max-w-2xl leading-7 text-slate-400">
            Start with one high-risk workflow, prove the audit path, then expand governed tool access across every agent in production.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-lg bg-signal px-5 py-3 font-semibold text-ink transition hover:bg-cyan-300">
            Open AgentGuard <ArrowRight size={18} />
          </Link>
          <Link href="/policies" className="inline-flex items-center gap-2 rounded-lg border border-signal/40 px-5 py-3 font-semibold text-signal transition hover:bg-signal/10">
            Review policies <ShieldCheck size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
