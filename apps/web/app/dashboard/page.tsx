import { ArchitectureFlow } from "../../components/architecture-flow";
import { AppShell } from "../../components/app-shell";
import { MetricCard } from "../../components/metric-card";
import { RiskChart } from "../../components/risk-chart";
import { ToolCallTable } from "../../components/tool-call-table";
import { metrics, toolCalls } from "../../lib/demo-data";

export default function DashboardPage() {
  return (
    <AppShell title="Dashboard" eyebrow="Execution Control">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <RiskChart />
        <div>
          <h2 className="mb-4 font-semibold text-white">Control Plane</h2>
          <ArchitectureFlow />
        </div>
      </div>
      <div className="mt-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-semibold text-white">Recent Tool Calls</h2>
            <p className="text-sm text-slate-400">Seeded demo calls across GitHub and local CRM.</p>
          </div>
        </div>
        <ToolCallTable rows={toolCalls.slice(0, 5)} />
      </div>
    </AppShell>
  );
}
