import { AppShell } from "../../components/app-shell";
import { policyYaml } from "../../lib/demo-data";

export default function PoliciesPage() {
  return (
    <AppShell title="Policies" eyebrow="Policy Engine">
      <div className="grid gap-6 xl:grid-cols-[0.7fr_1.3fr]">
        <section className="rounded-lg border border-line bg-panel/80 p-5">
          <h2 className="font-semibold text-white">Decision Priority</h2>
          <ol className="mt-5 grid gap-3 text-sm text-slate-300">
            <li className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-danger">1. block</li>
            <li className="rounded-lg border border-warn/30 bg-warn/10 p-3 text-warn">2. approval_required</li>
            <li className="rounded-lg border border-approve/30 bg-approve/10 p-3 text-approve">3. allow</li>
          </ol>
          <p className="mt-5 text-sm leading-6 text-slate-400">When no policy matches, the risk score fallback selects allow, approval_required or block.</p>
        </section>
        <section className="rounded-lg border border-line bg-panel/80 p-5">
          <h2 className="font-semibold text-white">YAML Policy Editor</h2>
          <textarea
            className="mt-4 min-h-[520px] w-full resize-y rounded-lg border border-line bg-ink p-4 font-mono text-sm leading-6 text-slate-200 outline-none focus:border-signal"
            defaultValue={policyYaml}
            spellCheck={false}
          />
        </section>
      </div>
    </AppShell>
  );
}
