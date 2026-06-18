import { AppShell } from "../../components/app-shell";
import { ToolCallTable } from "../../components/tool-call-table";
import { toolCalls } from "../../lib/demo-data";

export default function ToolCallsPage() {
  return (
    <AppShell title="Tool Calls" eyebrow="MCP Gateway">
      <ToolCallTable rows={toolCalls} />
    </AppShell>
  );
}
