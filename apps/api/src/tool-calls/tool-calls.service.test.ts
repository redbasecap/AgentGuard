import { DEFAULT_ORGANIZATION } from "@agentguard/shared";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApprovalsService } from "../approvals/approvals.service.js";
import { ConnectorsService } from "../connectors/connectors.service.js";
import { DemoStore } from "../demo-store.service.js";
import { PoliciesService } from "../policies/policies.service.js";
import { RiskService } from "../risk/risk.service.js";
import type { SlackApprovalService } from "../slack/slack-approval.service.js";
import { ToolCallsService } from "./tool-calls.service.js";

function createService() {
  const store = new DemoStore();
  const risk = new RiskService();
  const policies = new PoliciesService(store);
  const approvals = new ApprovalsService(store);
  const connectors = new ConnectorsService(store);
  const slack = {
    sendApprovalRequest: vi.fn()
  } as unknown as SlackApprovalService;

  return {
    approvals,
    connectors,
    policies,
    risk,
    service: new ToolCallsService(store, risk, policies, approvals, connectors, slack),
    slack,
    store
  };
}

describe("ToolCallsService", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("handle", () => {
    it("executes low-risk docs changes immediately", () => {
      const { service, slack, store } = createService();
      const auditLogCount = store.auditLogs.length;
      const toolCallCount = store.toolCalls.length;

      const response = service.handle({
        organizationId: DEFAULT_ORGANIZATION.id,
        agentId: "agent_cursor",
        toolName: "github.create_pull_request",
        targetSystem: "github",
        files: ["README.md"],
        payload: { repo: "moonlink/app", title: "Refresh docs" }
      });

      expect(response).toMatchObject({
        status: "executed",
        decision: "allow",
        riskScore: 1,
        result: {
          mocked: true,
          toolName: "github.create_pull_request",
          targetSystem: "github",
          prUrl: "https://github.com/moonlink/app/pull/42"
        }
      });
      expect(response.policyMatches).toEqual([
        expect.objectContaining({ name: "Allow docs changes", action: "allow" })
      ]);
      expect(response.approvalId).toBeUndefined();

      const storedToolCall = store.toolCalls[0];
      expect(store.toolCalls).toHaveLength(toolCallCount + 1);
      expect(storedToolCall).toMatchObject({
        id: response.toolCallId,
        status: "executed",
        decision: "allow",
        outputJson: response.result
      });
      expect(storedToolCall?.executedAt).toEqual(expect.any(String));
      expect(store.auditLogs).toHaveLength(auditLogCount + 2);
      expect(store.auditLogs[0]).toMatchObject({
        toolCallId: response.toolCallId,
        action: "connector_executed",
        afterJson: response.result
      });
      expect(store.auditLogs[1]).toMatchObject({
        toolCallId: response.toolCallId,
        action: "tool_call_received",
        metadata: expect.objectContaining({ decision: "allow", riskScore: 1 })
      });
      expect(slack.sendApprovalRequest).not.toHaveBeenCalled();
    });

    it("creates an approval and sends Slack notification for auth changes", () => {
      const { service, slack, store } = createService();
      const approvalCount = store.approvals.length;
      const auditLogCount = store.auditLogs.length;

      const response = service.handle({
        organizationId: DEFAULT_ORGANIZATION.id,
        agentId: "agent_claude",
        toolName: "github.create_pull_request",
        targetSystem: "github",
        files: ["src/auth/login.ts"],
        payload: { repo: "moonlink/app", title: "Harden login" }
      });

      expect(response).toMatchObject({
        status: "approval_required",
        decision: "approval_required",
        riskScore: 6,
        policyMatches: [expect.objectContaining({ name: "Require approval for auth changes" })]
      });
      expect(response.result).toBeUndefined();
      expect(response.approvalId).toEqual(expect.any(String));
      expect(store.approvals).toHaveLength(approvalCount + 1);
      expect(store.approvals[0]).toMatchObject({
        id: response.approvalId,
        organizationId: DEFAULT_ORGANIZATION.id,
        toolCallId: response.toolCallId,
        status: "pending",
        requestedBy: "agent_claude"
      });
      expect(store.toolCalls[0]).toMatchObject({
        id: response.toolCallId,
        status: "approval_required",
        decision: "approval_required"
      });
      expect(store.toolCalls[0]?.outputJson).toBeUndefined();
      expect(store.auditLogs).toHaveLength(auditLogCount + 1);
      expect(store.auditLogs[0]).toMatchObject({
        toolCallId: response.toolCallId,
        action: "tool_call_received",
        metadata: expect.objectContaining({ decision: "approval_required", riskScore: 6 })
      });
      expect(slack.sendApprovalRequest).toHaveBeenCalledTimes(1);
      expect(slack.sendApprovalRequest).toHaveBeenCalledWith(store.approvals[0], store.toolCalls[0]);
    });

    it("blocks secret-like payloads without approval or connector execution", () => {
      const { service, slack, store } = createService();
      const approvalCount = store.approvals.length;
      const auditLogCount = store.auditLogs.length;

      const response = service.handle({
        organizationId: DEFAULT_ORGANIZATION.id,
        agentId: "agent_cursor",
        toolName: "github.create_pull_request",
        targetSystem: "github",
        files: ["src/config.ts"],
        payload: { token: "ghp_example" }
      });

      expect(response).toMatchObject({
        status: "blocked",
        decision: "block",
        riskScore: 10,
        policyMatches: [expect.objectContaining({ name: "Block secrets", action: "block" })]
      });
      expect(response.result).toBeUndefined();
      expect(response.approvalId).toBeUndefined();
      expect(store.approvals).toHaveLength(approvalCount);
      expect(store.toolCalls[0]).toMatchObject({
        id: response.toolCallId,
        status: "blocked",
        decision: "block"
      });
      expect(store.toolCalls[0]?.outputJson).toBeUndefined();
      expect(store.auditLogs).toHaveLength(auditLogCount + 1);
      expect(store.auditLogs[0]).toMatchObject({
        toolCallId: response.toolCallId,
        action: "tool_call_received",
        metadata: expect.objectContaining({ decision: "block", riskScore: 10 })
      });
      expect(slack.sendApprovalRequest).not.toHaveBeenCalled();
    });

    it("blocks delete actions by policy", () => {
      const { service, slack, store } = createService();
      const approvalCount = store.approvals.length;

      const response = service.handle({
        organizationId: DEFAULT_ORGANIZATION.id,
        agentId: "agent_support_crm",
        toolName: "crm.delete_customer",
        targetSystem: "local_crm",
        payload: { customerId: "cus_123" }
      });

      expect(response).toMatchObject({
        status: "blocked",
        decision: "block",
        riskScore: 10,
        policyMatches: [expect.objectContaining({ name: "Block customer deletion", action: "block" })]
      });
      expect(response.result).toBeUndefined();
      expect(response.approvalId).toBeUndefined();
      expect(store.approvals).toHaveLength(approvalCount);
      expect(store.toolCalls[0]).toMatchObject({
        id: response.toolCallId,
        toolName: "crm.delete_customer",
        status: "blocked",
        decision: "block"
      });
      expect(slack.sendApprovalRequest).not.toHaveBeenCalled();
    });

    it("executes low-risk Slack messages using the fallback risk decision", () => {
      const { service, slack, store } = createService();

      const response = service.handle({
        organizationId: DEFAULT_ORGANIZATION.id,
        agentId: "agent_cursor",
        toolName: "slack.send_message",
        targetSystem: "slack",
        payload: { channel: "#agentguard-demo", text: "Build finished" }
      });

      expect(response).toMatchObject({
        status: "executed",
        decision: "allow",
        riskScore: 2,
        policyMatches: [expect.objectContaining({ name: "Risk score fallback", action: "allow" })],
        result: {
          delivered: true,
          channel: "#agentguard-demo",
          payload: { channel: "#agentguard-demo", text: "Build finished" }
        }
      });
      expect(store.toolCalls[0]).toMatchObject({
        id: response.toolCallId,
        toolName: "slack.send_message",
        targetSystem: "slack",
        status: "executed",
        outputJson: response.result
      });
      expect(store.auditLogs[0]).toMatchObject({
        toolCallId: response.toolCallId,
        action: "connector_executed",
        afterJson: response.result
      });
      expect(slack.sendApprovalRequest).not.toHaveBeenCalled();
    });
  });
});
