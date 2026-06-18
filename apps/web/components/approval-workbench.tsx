"use client";

import { useMemo, useState } from "react";
import { Ban, Check, X } from "lucide-react";
import { approvals, toolCalls } from "../lib/demo-data";
import type { ApprovalStatus } from "@agentguard/shared";
import { RiskBadge } from "./risk-badge";
import { StatusBadge } from "./status-badge";

export function ApprovalWorkbench() {
  const [statusById, setStatusById] = useState<Record<string, ApprovalStatus>>({});
  const rows = useMemo(
    () =>
      approvals.map((approval) => ({
        approval,
        status: statusById[approval.id] ?? approval.status,
        toolCall: toolCalls.find((toolCall) => toolCall.id === approval.toolCallId)
      })),
    [statusById]
  );

  return (
    <div className="grid gap-4">
      {rows.map(({ approval, status, toolCall }) => (
        <article key={approval.id} className="rounded-lg border border-line bg-panel/80 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-md border border-warn/40 bg-warn/10 px-2 py-1 text-xs font-semibold text-warn">{status}</span>
                {toolCall ? <RiskBadge score={toolCall.riskScore} /> : null}
                {toolCall ? <StatusBadge status={toolCall.status} /> : null}
              </div>
              <h2 className="mt-4 text-lg font-semibold text-white">{toolCall?.toolName ?? "Unknown tool call"}</h2>
              <p className="mt-1 text-sm text-slate-400">Requested by {approval.requestedBy ?? "Agent"} for {toolCall?.targetSystem ?? "unknown system"}.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="inline-flex items-center gap-2 rounded-lg border border-approve/40 bg-approve/10 px-3 py-2 text-sm font-semibold text-approve transition hover:bg-approve/20"
                onClick={() => setStatusById((current) => ({ ...current, [approval.id]: "approved" }))}
              >
                <Check size={16} /> Approve
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm font-semibold text-danger transition hover:bg-danger/20"
                onClick={() => setStatusById((current) => ({ ...current, [approval.id]: "rejected" }))}
              >
                <X size={16} /> Reject
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-lg border border-slate-500/40 bg-white/[0.03] px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[0.08]"
                onClick={() => setStatusById((current) => ({ ...current, [approval.id]: "rejected" }))}
              >
                <Ban size={16} /> Block Permanently
              </button>
            </div>
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <div className="rounded-lg border border-line bg-ink/60 p-4">
              <p className="text-xs uppercase text-slate-500">Policy Match</p>
              <p className="mt-2 text-sm text-slate-200">{toolCall?.policyMatches[0]?.name ?? "Risk fallback"}</p>
            </div>
            <div className="rounded-lg border border-line bg-ink/60 p-4 lg:col-span-2">
              <p className="text-xs uppercase text-slate-500">Payload</p>
              <pre className="mt-2 overflow-x-auto font-mono text-xs text-slate-300">{JSON.stringify(toolCall?.payload ?? {}, null, 2)}</pre>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
