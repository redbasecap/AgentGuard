export type Decision = "allow" | "approval_required" | "block";

export type ToolCallStatus =
  | "received"
  | "allowed"
  | "approval_required"
  | "approved"
  | "rejected"
  | "blocked"
  | "executed"
  | "failed";

export type ApprovalStatus = "pending" | "approved" | "rejected" | "expired";

export type ConnectorStatus = "connected" | "disconnected" | "error" | "pending";

export type ConnectorType =
  | "github"
  | "slack"
  | "jira"
  | "local_crm"
  | "database"
  | "custom";

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
}

export interface AgentSummary {
  id: string;
  organizationId: string;
  name: string;
  provider: string;
}

export interface ToolCallInput {
  organizationId: string;
  agentId?: string;
  toolName: string;
  targetSystem: string;
  files?: string[];
  payload?: Record<string, unknown>;
}

export interface ToolCallRecord extends ToolCallInput {
  id: string;
  riskScore: number;
  status: ToolCallStatus;
  decision: Decision;
  policyMatches: PolicyMatch[];
  outputJson?: Record<string, unknown>;
  createdAt: string;
  executedAt?: string;
}

export interface ApprovalRecord {
  id: string;
  organizationId: string;
  toolCallId: string;
  status: ApprovalStatus;
  requestedBy?: string;
  approvedBy?: string;
  rejectedReason?: string;
  createdAt: string;
  decidedAt?: string;
}

export interface ConnectorRecord {
  id: string;
  organizationId: string;
  name: string;
  type: ConnectorType;
  status: ConnectorStatus;
  configJson?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  id: string;
  organizationId: string;
  toolCallId?: string;
  action: string;
  beforeJson?: Record<string, unknown>;
  afterJson?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface PolicyRecord {
  id: string;
  organizationId: string;
  name: string;
  yaml: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PolicyMatch {
  name: string;
  action: Decision;
  reason: string;
}

export interface ToolCallResponse {
  status: ToolCallStatus;
  decision: Decision;
  riskScore: number;
  toolCallId: string;
  approvalId?: string;
  result?: Record<string, unknown>;
  policyMatches: PolicyMatch[];
}

export const DEFAULT_ORGANIZATION: OrganizationSummary = {
  id: "org_moonlink",
  name: "Moonlink Demo AG",
  slug: "moonlink-demo"
};

export const DEMO_AGENTS: AgentSummary[] = [
  {
    id: "agent_cursor",
    organizationId: DEFAULT_ORGANIZATION.id,
    name: "Cursor Agent",
    provider: "cursor"
  },
  {
    id: "agent_claude",
    organizationId: DEFAULT_ORGANIZATION.id,
    name: "Claude Code Agent",
    provider: "anthropic"
  },
  {
    id: "agent_support_crm",
    organizationId: DEFAULT_ORGANIZATION.id,
    name: "Support CRM Agent",
    provider: "internal"
  }
];

export const DEFAULT_POLICY_YAML = `rules:
  - name: Block secrets
    when:
      contains_secret: true
    action: block

  - name: Require approval for auth changes
    when:
      files_match:
        - "src/auth/**"
        - "**/auth/**"
    action: approval_required

  - name: Allow docs changes
    when:
      files_match:
        - "README.md"
        - "docs/**"
    action: allow

  - name: Block customer deletion
    when:
      tool_name: "crm.delete_customer"
    action: block

  - name: Require approval for CRM writes
    when:
      tool_name_prefix: "crm.update"
    action: approval_required`;

export const DEMO_POLICIES: PolicyRecord[] = [
  {
    id: "policy_default",
    organizationId: DEFAULT_ORGANIZATION.id,
    name: "Moonlink default execution policy",
    yaml: DEFAULT_POLICY_YAML,
    enabled: true,
    createdAt: "2026-06-18T07:00:00.000Z",
    updatedAt: "2026-06-18T07:00:00.000Z"
  }
];

export const DEMO_CONNECTORS: ConnectorRecord[] = [
  {
    id: "connector_github",
    organizationId: DEFAULT_ORGANIZATION.id,
    name: "GitHub",
    type: "github",
    status: "connected",
    configJson: { installation: "mocked", mode: "approval-safe" },
    createdAt: "2026-06-18T07:00:00.000Z",
    updatedAt: "2026-06-18T07:00:00.000Z"
  },
  {
    id: "connector_slack",
    organizationId: DEFAULT_ORGANIZATION.id,
    name: "Slack",
    type: "slack",
    status: "connected",
    configJson: { channel: "#agentguard-approvals", mode: "mock-webhook" },
    createdAt: "2026-06-18T07:00:00.000Z",
    updatedAt: "2026-06-18T07:00:00.000Z"
  },
  {
    id: "connector_local_crm",
    organizationId: DEFAULT_ORGANIZATION.id,
    name: "Local CRM",
    type: "local_crm",
    status: "pending",
    configJson: { runner: "outbound-polling", piiRedaction: true },
    createdAt: "2026-06-18T07:00:00.000Z",
    updatedAt: "2026-06-18T07:00:00.000Z"
  }
];
