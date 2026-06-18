import { Injectable, NotFoundException } from "@nestjs/common";
import type { ApprovalRecord, ToolCallRecord } from "@agentguard/shared";
import { DemoStore } from "../demo-store.service.js";

@Injectable()
export class ApprovalsService {
  constructor(private readonly store: DemoStore) {}

  list() {
    return this.store.approvals;
  }

  find(id: string) {
    const approval = this.store.approvals.find((candidate) => candidate.id === id);
    if (!approval) throw new NotFoundException("Approval not found");
    return approval;
  }

  createForToolCall(toolCall: ToolCallRecord): ApprovalRecord {
    const approval: ApprovalRecord = {
      id: this.store.nextId("approval"),
      organizationId: toolCall.organizationId,
      toolCallId: toolCall.id,
      status: "pending",
      requestedBy: toolCall.agentId,
      createdAt: new Date().toISOString()
    };
    this.store.approvals.unshift(approval);
    return approval;
  }

  approve(id: string, approvedBy = "operator@moonlink-demo.ch") {
    const approval = this.find(id);
    approval.status = "approved";
    approval.approvedBy = approvedBy;
    approval.decidedAt = new Date().toISOString();

    const toolCall = this.store.toolCalls.find((candidate) => candidate.id === approval.toolCallId);
    if (toolCall) {
      toolCall.status = "approved";
      this.store.auditLogs.unshift({
        id: this.store.nextId("audit"),
        organizationId: toolCall.organizationId,
        toolCallId: toolCall.id,
        action: "approval_granted",
        metadata: { approvedBy },
        createdAt: approval.decidedAt
      });
    }

    return approval;
  }

  reject(id: string, rejectedReason = "Rejected by operator") {
    const approval = this.find(id);
    approval.status = "rejected";
    approval.rejectedReason = rejectedReason;
    approval.decidedAt = new Date().toISOString();

    const toolCall = this.store.toolCalls.find((candidate) => candidate.id === approval.toolCallId);
    if (toolCall) {
      toolCall.status = "rejected";
      this.store.auditLogs.unshift({
        id: this.store.nextId("audit"),
        organizationId: toolCall.organizationId,
        toolCallId: toolCall.id,
        action: "approval_rejected",
        metadata: { rejectedReason },
        createdAt: approval.decidedAt
      });
    }

    return approval;
  }
}
