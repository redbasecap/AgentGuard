import type { ToolCallStatus } from "@agentguard/shared";
import { cn } from "../lib/utils";

const statusStyles: Record<ToolCallStatus, string> = {
  received: "border-slate-500/40 bg-slate-500/10 text-slate-200",
  allowed: "border-approve/40 bg-approve/10 text-approve",
  approval_required: "border-warn/50 bg-warn/10 text-warn",
  approved: "border-approve/40 bg-approve/10 text-approve",
  rejected: "border-danger/40 bg-danger/10 text-danger",
  blocked: "border-danger/40 bg-danger/10 text-danger",
  executed: "border-signal/40 bg-signal/10 text-signal",
  failed: "border-danger/40 bg-danger/10 text-danger"
};

export function StatusBadge({ status, className }: { status: ToolCallStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-md border px-2 py-1 text-xs font-semibold", statusStyles[status], className)}>
      {status.replace("_", " ")}
    </span>
  );
}
