import { Cable, CheckCircle2, Clock, ServerCog } from "lucide-react";
import { AppShell } from "../../components/app-shell";
import { connectors } from "../../lib/demo-data";

const statusIcon = {
  connected: CheckCircle2,
  pending: Clock,
  disconnected: Cable,
  error: ServerCog
};

export default function ConnectorsPage() {
  return (
    <AppShell title="Connectors" eyebrow="Execution Layer">
      <div className="grid gap-4 md:grid-cols-3">
        {connectors.map((connector) => {
          const Icon = statusIcon[connector.status];
          return (
            <article key={connector.id} className="rounded-lg border border-line bg-panel/80 p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-signal/30 bg-signal/10">
                  <Icon className="text-signal" size={22} />
                </div>
                <span className="rounded-md border border-line px-2 py-1 text-xs text-slate-300">{connector.status}</span>
              </div>
              <h2 className="mt-5 font-semibold text-white">{connector.name}</h2>
              <p className="mt-2 text-sm text-slate-400">{connector.type.replace("_", " ")}</p>
              <pre className="mt-5 overflow-x-auto rounded-lg border border-line bg-ink p-3 font-mono text-xs text-slate-300">
                {JSON.stringify(connector.configJson ?? {}, null, 2)}
              </pre>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}
