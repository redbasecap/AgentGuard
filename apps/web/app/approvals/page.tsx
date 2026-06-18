import { ApprovalWorkbench } from "../../components/approval-workbench";
import { AppShell } from "../../components/app-shell";

export default function ApprovalsPage() {
  return (
    <AppShell title="Approvals" eyebrow="Human Review">
      <ApprovalWorkbench />
    </AppShell>
  );
}
