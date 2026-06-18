import { agents } from "../lib/demo-data";
import type { ToolCallRecord } from "@agentguard/shared";
import { RiskBadge } from "./risk-badge";
import { StatusBadge } from "./status-badge";

export function ToolCallTable({ rows }: { rows: ToolCallRecord[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-panel/80">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] border-collapse text-left text-sm">
          <thead className="border-b border-line bg-white/[0.03] text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Agent</th>
              <th className="px-4 py-3">Tool</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Risk</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Decision</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line/70 last:border-0">
                <td className="px-4 py-4 font-mono text-xs text-slate-400">{new Date(row.createdAt).toLocaleTimeString("en-GB")}</td>
                <td className="px-4 py-4 text-slate-200">{agents.find((agent) => agent.id === row.agentId)?.name ?? "Unknown"}</td>
                <td className="px-4 py-4 font-mono text-xs text-white">{row.toolName}</td>
                <td className="px-4 py-4 text-slate-300">{row.targetSystem}</td>
                <td className="px-4 py-4">
                  <RiskBadge score={row.riskScore} />
                </td>
                <td className="px-4 py-4">
                  <StatusBadge status={row.status} />
                </td>
                <td className="px-4 py-4 text-slate-300">{row.decision.replace("_", " ")}</td>
                <td className="px-4 py-4 text-slate-400">{row.policyMatches[0]?.name ?? "Risk fallback"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
