import { Injectable } from "@nestjs/common";
import type { ApprovalRecord, ToolCallRecord } from "@agentguard/shared";

@Injectable()
export class SlackApprovalService {
  sendApprovalRequest(approval: ApprovalRecord, toolCall: ToolCallRecord) {
    console.log(`Approval requested: AI-Agent wants to run ${toolCall.toolName}`);
    console.log(`Risk Score: ${toolCall.riskScore}`);
    console.log(`Approve URL: /approvals/${approval.id}`);
    console.log(`Reject URL: /approvals/${approval.id}`);
  }
}
