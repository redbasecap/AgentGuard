import { cn } from "../lib/utils";

export function RiskBadge({ score }: { score: number }) {
  const tone =
    score >= 10
      ? "border-danger/40 bg-danger/10 text-danger"
      : score >= 4
        ? "border-warn/50 bg-warn/10 text-warn"
        : "border-approve/40 bg-approve/10 text-approve";

  return <span className={cn("inline-flex min-w-10 justify-center rounded-md border px-2 py-1 text-xs font-semibold", tone)}>{score}</span>;
}
