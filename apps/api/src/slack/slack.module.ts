import { Module } from "@nestjs/common";
import { SlackApprovalService } from "./slack-approval.service.js";

@Module({
  providers: [SlackApprovalService],
  exports: [SlackApprovalService]
})
export class SlackModule {}
