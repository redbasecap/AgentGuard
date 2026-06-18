import { ArrowDown, Bot, Building2, Cable, CheckCheck, Gauge, ShieldCheck } from "lucide-react";

const nodes = [
  { label: "AI Agent", icon: Bot, tone: "text-signal" },
  { label: "MCP Gateway", icon: Cable, tone: "text-signal" },
  { label: "Policy Engine", icon: ShieldCheck, tone: "text-approve" },
  { label: "Approval Layer", icon: CheckCheck, tone: "text-warn" },
  { label: "Connectors", icon: Gauge, tone: "text-signal" },
  { label: "Business Systems", icon: Building2, tone: "text-approve" }
];

export function ArchitectureFlow() {
  return (
    <div className="rounded-lg border border-line bg-panel/70 p-4">
      <div className="grid gap-3 md:grid-cols-6">
        {nodes.map((node, index) => {
          const Icon = node.icon;
          return (
            <div key={node.label} className="flex items-center gap-3 md:flex-col md:items-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line bg-white/[0.04]">
                <Icon className={node.tone} size={22} />
              </div>
              <div className="flex flex-1 items-center gap-3 md:block">
                <p className="font-semibold text-white">{node.label}</p>
                {index < nodes.length - 1 ? <ArrowDown className="ml-auto text-slate-500 md:mt-4 md:rotate-[-90deg]" size={18} /> : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
