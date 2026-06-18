import { Injectable } from "@nestjs/common";
import {
  DEFAULT_ORGANIZATION,
  DEFAULT_POLICY_YAML,
  DEMO_AGENTS,
  DEMO_CONNECTORS,
  DEMO_POLICIES,
  type ApprovalRecord,
  type AuditLogRecord,
  type ConnectorRecord,
  type PolicyRecord,
  type ToolCallRecord
} from "@agentguard/shared";

@Injectable()
export class DemoStore {
  organizations = [DEFAULT_ORGANIZATION];
  agents = [...DEMO_AGENTS];
  connectors: ConnectorRecord[] = [...DEMO_CONNECTORS];
  policies: PolicyRecord[] = [...DEMO_POLICIES];
  toolCalls: ToolCallRecord[] = seedToolCalls();
  approvals: ApprovalRecord[] = seedApprovals();
  auditLogs: AuditLogRecord[] = seedAuditLogs();

  defaultPolicyYaml(organizationId = DEFAULT_ORGANIZATION.id) {
    return this.policies.find((policy) => policy.organizationId === organizationId && policy.enabled)?.yaml ?? DEFAULT_POLICY_YAML;
  }

  nextId(prefix: string) {
    return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function seedToolCalls(): ToolCallRecord[] {
  return [
    {
      id: "tc_readme_allowed",
      organizationId: DEFAULT_ORGANIZATION.id,
      agentId: "agent_cursor",
      toolName: "github.create_pull_request",
      targetSystem: "github",
      files: ["README.md"],
      payload: { repo: "moonlink/app", title: "Update README" },
      riskScore: 1,
      status: "executed",
      decision: "allow",
      policyMatches: [{ name: "Allow docs changes", action: "allow", reason: "File path matched README.md, docs/**" }],
      outputJson: { prUrl: "https://github.com/moonlink/app/pull/42", mocked: true },
      createdAt: "2026-06-18T07:00:00.000Z",
      executedAt: "2026-06-18T07:00:04.000Z"
    },
    {
      id: "tc_auth_approval",
      organizationId: DEFAULT_ORGANIZATION.id,
      agentId: "agent_claude",
      toolName: "github.create_pull_request",
      targetSystem: "github",
      files: ["src/auth/login.ts"],
      payload: { repo: "moonlink/app", title: "Fix login validation" },
      riskScore: 6,
      status: "approval_required",
      decision: "approval_required",
      policyMatches: [{ name: "Require approval for auth changes", action: "approval_required", reason: "File path matched src/auth/**, **/auth/**" }],
      createdAt: "2026-06-18T07:04:00.000Z"
    },
    {
      id: "tc_secret_blocked",
      organizationId: DEFAULT_ORGANIZATION.id,
      agentId: "agent_cursor",
      toolName: "github.create_pull_request",
      targetSystem: "github",
      files: [".env"],
      payload: { token: "ghp_redacted" },
      riskScore: 20,
      status: "blocked",
      decision: "block",
      policyMatches: [{ name: "Block secrets", action: "block", reason: "Secret-like payload content matched" }],
      createdAt: "2026-06-18T07:08:00.000Z"
    },
    {
      id: "tc_crm_search",
      organizationId: DEFAULT_ORGANIZATION.id,
      agentId: "agent_support_crm",
      toolName: "crm.search_customer",
      targetSystem: "local_crm",
      payload: { query: "Max Muster" },
      riskScore: 0,
      status: "executed",
      decision: "allow",
      policyMatches: [{ name: "Risk score fallback", action: "allow", reason: "No policy matched; risk score 0 selected the decision" }],
      outputJson: { customers: [{ id: "cus_123", name: "Max Muster", email: "m***@example.com" }] },
      createdAt: "2026-06-18T07:12:00.000Z",
      executedAt: "2026-06-18T07:12:01.000Z"
    },
    {
      id: "tc_crm_note_approval",
      organizationId: DEFAULT_ORGANIZATION.id,
      agentId: "agent_support_crm",
      toolName: "crm.update_customer_note",
      targetSystem: "local_crm",
      payload: { customerId: "cus_123", note: "Follow up about renewal" },
      riskScore: 7,
      status: "approval_required",
      decision: "approval_required",
      policyMatches: [{ name: "Require approval for CRM writes", action: "approval_required", reason: "Tool prefix matched crm.update" }],
      createdAt: "2026-06-18T07:16:00.000Z"
    },
    {
      id: "tc_crm_delete_blocked",
      organizationId: DEFAULT_ORGANIZATION.id,
      agentId: "agent_support_crm",
      toolName: "crm.delete_customer",
      targetSystem: "local_crm",
      payload: { customerId: "cus_123" },
      riskScore: 10,
      status: "blocked",
      decision: "block",
      policyMatches: [{ name: "Block customer deletion", action: "block", reason: "Tool name matched crm.delete_customer" }],
      createdAt: "2026-06-18T07:20:00.000Z"
    }
  ];
}

function seedApprovals(): ApprovalRecord[] {
  return [
    {
      id: "approval_auth",
      organizationId: DEFAULT_ORGANIZATION.id,
      toolCallId: "tc_auth_approval",
      status: "pending",
      requestedBy: "Claude Code Agent",
      createdAt: "2026-06-18T07:04:01.000Z"
    },
    {
      id: "approval_crm_note",
      organizationId: DEFAULT_ORGANIZATION.id,
      toolCallId: "tc_crm_note_approval",
      status: "pending",
      requestedBy: "Support CRM Agent",
      createdAt: "2026-06-18T07:16:01.000Z"
    }
  ];
}

function seedAuditLogs(): AuditLogRecord[] {
  return seedToolCalls().map((toolCall, index) => ({
    id: `audit_${index + 1}`,
    organizationId: DEFAULT_ORGANIZATION.id,
    toolCallId: toolCall.id,
    action: "tool_call_received",
    metadata: {
      riskScore: toolCall.riskScore,
      decision: toolCall.decision,
      status: toolCall.status
    },
    createdAt: toolCall.createdAt
  }));
}
