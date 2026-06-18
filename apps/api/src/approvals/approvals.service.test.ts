import { DEFAULT_ORGANIZATION, type ToolCallRecord } from "@agentguard/shared";
import { describe, expect, it } from "vitest";
import { DemoStore } from "../demo-store.service.js";
import { ApprovalsService } from "./approvals.service.js";

function createService() {
  const store = new DemoStore();
  return {
    service: new ApprovalsService(store),
    store
  };
}

function toolCall(overrides: Partial<ToolCallRecord> = {}): ToolCallRecord {
  return {
    id: "tc_new",
    organizationId: DEFAULT_ORGANIZATION.id,
    agentId: "agent_cursor",
    toolName: "github.create_pull_request",
    targetSystem: "github",
    files: ["src/auth/login.ts"],
    payload: { repo: "moonlink/app" },
    riskScore: 6,
    status: "approval_required",
    decision: "approval_required",
    policyMatches: [],
    createdAt: "2026-06-18T08:00:00.000Z",
    ...overrides
  };
}

describe("ApprovalsService", () => {
  it("creates a pending approval for a tool call", () => {
    const { service, store } = createService();
    const approvalCount = store.approvals.length;
    const sourceToolCall = toolCall({ id: "tc_requires_approval", agentId: "agent_claude" });

    const approval = service.createForToolCall(sourceToolCall);

    expect(approval).toMatchObject({
      id: expect.stringMatching(/^approval_/),
      organizationId: DEFAULT_ORGANIZATION.id,
      toolCallId: "tc_requires_approval",
      status: "pending",
      requestedBy: "agent_claude",
      createdAt: expect.any(String)
    });
    expect(store.approvals).toHaveLength(approvalCount + 1);
    expect(store.approvals[0]).toBe(approval);
  });

  it("approves an existing approval and records the tool-call audit event", () => {
    const { service, store } = createService();
    const auditLogCount = store.auditLogs.length;

    const approval = service.approve("approval_auth", "security@moonlink-demo.ch");

    expect(approval).toMatchObject({
      id: "approval_auth",
      status: "approved",
      approvedBy: "security@moonlink-demo.ch",
      decidedAt: expect.any(String)
    });
    expect(store.toolCalls.find((candidate) => candidate.id === "tc_auth_approval")).toMatchObject({
      status: "approved"
    });
    expect(store.auditLogs).toHaveLength(auditLogCount + 1);
    expect(store.auditLogs[0]).toMatchObject({
      toolCallId: "tc_auth_approval",
      action: "approval_granted",
      metadata: { approvedBy: "security@moonlink-demo.ch" },
      createdAt: approval.decidedAt
    });
  });

  it("rejects an existing approval and records the tool-call audit event", () => {
    const { service, store } = createService();
    const auditLogCount = store.auditLogs.length;

    const approval = service.reject("approval_crm_note", "Customer write needs manual review");

    expect(approval).toMatchObject({
      id: "approval_crm_note",
      status: "rejected",
      rejectedReason: "Customer write needs manual review",
      decidedAt: expect.any(String)
    });
    expect(store.toolCalls.find((candidate) => candidate.id === "tc_crm_note_approval")).toMatchObject({
      status: "rejected"
    });
    expect(store.auditLogs).toHaveLength(auditLogCount + 1);
    expect(store.auditLogs[0]).toMatchObject({
      toolCallId: "tc_crm_note_approval",
      action: "approval_rejected",
      metadata: { rejectedReason: "Customer write needs manual review" },
      createdAt: approval.decidedAt
    });
  });
});
