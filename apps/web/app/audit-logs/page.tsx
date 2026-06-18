import { AppShell } from "../../components/app-shell";
import { auditLogs } from "../../lib/demo-data";

export default function AuditLogsPage() {
  return (
    <AppShell title="Audit Logs" eyebrow="Immutable Trail">
      <div className="overflow-hidden rounded-lg border border-line bg-panel/80">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead className="border-b border-line bg-white/[0.03] text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Tool Call</th>
              <th className="px-4 py-3">Metadata</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log) => (
              <tr key={log.id} className="border-b border-line/70 last:border-0">
                <td className="px-4 py-4 font-mono text-xs text-slate-400">{new Date(log.createdAt).toLocaleString("en-GB")}</td>
                <td className="px-4 py-4 text-white">{log.action}</td>
                <td className="px-4 py-4 font-mono text-xs text-slate-300">{log.toolCallId}</td>
                <td className="px-4 py-4">
                  <pre className="max-w-xl overflow-x-auto font-mono text-xs text-slate-400">{JSON.stringify(log.metadata ?? {}, null, 2)}</pre>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
