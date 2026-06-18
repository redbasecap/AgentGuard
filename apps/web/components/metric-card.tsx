import { formatNumber } from "../lib/utils";

export function MetricCard({ label, value, trend }: { label: string; value: number; trend: string }) {
  return (
    <div className="rounded-lg border border-line bg-panel/80 p-4 shadow-signal">
      <p className="text-sm text-slate-400">{label}</p>
      <div className="mt-4 flex items-end justify-between gap-3">
        <strong className="text-2xl font-semibold text-white">{typeof value === "number" && value % 1 === 0 ? formatNumber(value) : value}</strong>
        <span className="rounded-md border border-signal/30 bg-signal/10 px-2 py-1 text-xs font-medium text-signal">{trend}</span>
      </div>
    </div>
  );
}
