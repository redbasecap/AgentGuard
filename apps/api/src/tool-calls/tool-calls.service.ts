import { Injectable, NotFoundException } from "@nestjs/common";
import type { ToolCallInput, ToolCallRecord, ToolCallResponse, ToolCallStatus } from "@agentguard/shared";
import { DEFAULT_ORGANIZATION } from "@agentguard/shared";
import { ApprovalsService } from "../approvals/approvals.service.js";
import { ConnectorsService } from "../connectors/connectors.service.js";
import { DemoStore } from "../demo-store.service.js";
import { PoliciesService } from "../policies/policies.service.js";
import { RiskService } from "../risk/risk.service.js";
import { SlackApprovalService } from "../slack/slack-approval.service.js";

@Injectable()
export class ToolCallsService {
  constructor(
    private readonly store: DemoStore,
    private readonly risk: RiskService,
    private readonly policies: PoliciesService,
    private readonly approvals: ApprovalsService,
    private readonly connectors: ConnectorsService,
    private readonly slack: SlackApprovalService
  ) {}

  list() {
    return this.store.toolCalls;
  }

  find(id: string) {
    const toolCall = this.store.toolCalls.find((candidate) => candidate.id === id);
    if (!toolCall) throw new NotFoundException("Tool call not found");
    return toolCall;
  }

  handle(input: ToolCallInput): ToolCallResponse {
    const normalized: ToolCallInput = {
      organizationId: input.organizationId ?? DEFAULT_ORGANIZATION.id,
      targetSystem: input.targetSystem,
      toolName: input.toolName,
      agentId: input.agentId,
      files: input.files ?? inferFiles(input.payload),
      payload: input.payload ?? {}
    };
    const risk = this.risk.calculate(normalized);
    const policyDecision = this.policies.evaluate(normalized, risk.score);
    const status = mapDecisionToStatus(policyDecision.decision);
    const now = new Date().toISOString();

    const toolCall: ToolCallRecord = {
      id: this.store.nextId("tc"),
      ...normalized,
      riskScore: risk.score,
      status,
      decision: policyDecision.decision,
      policyMatches: policyDecision.matches,
      createdAt: now
    };

    this.store.toolCalls.unshift(toolCall);
    this.store.auditLogs.unshift({
      id: this.store.nextId("audit"),
      organizationId: normalized.organizationId,
      toolCallId: toolCall.id,
      action: "tool_call_received",
      metadata: {
        riskScore: risk.score,
        riskFactors: risk.factors,
        decision: policyDecision.decision,
        matches: policyDecision.matches
      },
      createdAt: now
    });

    if (policyDecision.decision === "block") {
      return {
        status: "blocked",
        decision: "block",
        riskScore: risk.score,
        toolCallId: toolCall.id,
        policyMatches: policyDecision.matches
      };
    }

    if (policyDecision.decision === "approval_required") {
      const approval = this.approvals.createForToolCall(toolCall);
      this.slack.sendApprovalRequest(approval, toolCall);
      return {
        status: "approval_required",
        decision: "approval_required",
        riskScore: risk.score,
        toolCallId: toolCall.id,
        approvalId: approval.id,
        policyMatches: policyDecision.matches
      };
    }

    const result = this.connectors.execute(normalized);
    toolCall.status = "executed";
    toolCall.outputJson = result;
    toolCall.executedAt = new Date().toISOString();
    this.store.auditLogs.unshift({
      id: this.store.nextId("audit"),
      organizationId: normalized.organizationId,
      toolCallId: toolCall.id,
      action: "connector_executed",
      afterJson: result,
      createdAt: toolCall.executedAt
    });

    return {
      status: "executed",
      decision: "allow",
      riskScore: risk.score,
      toolCallId: toolCall.id,
      result,
      policyMatches: policyDecision.matches
    };
  }
}

function mapDecisionToStatus(decision: ToolCallResponse["decision"]): ToolCallStatus {
  if (decision === "allow") return "allowed";
  if (decision === "approval_required") return "approval_required";
  return "blocked";
}

function inferFiles(payload?: Record<string, unknown>) {
  const files = payload?.files;
  if (!Array.isArray(files)) return [];
  return files
    .map((file) => {
      if (typeof file === "string") return file;
      if (file && typeof file === "object" && "path" in file) return String(file.path);
      return undefined;
    })
    .filter((file): file is string => Boolean(file));
}
