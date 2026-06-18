import { Module } from "@nestjs/common";
import { ApprovalsModule } from "../approvals/approvals.module.js";
import { ConnectorsModule } from "../connectors/connectors.module.js";
import { PoliciesModule } from "../policies/policies.module.js";
import { RiskModule } from "../risk/risk.module.js";
import { SlackModule } from "../slack/slack.module.js";
import { ToolCallsController } from "./tool-calls.controller.js";
import { ToolCallsService } from "./tool-calls.service.js";

@Module({
  imports: [ApprovalsModule, ConnectorsModule, PoliciesModule, RiskModule, SlackModule],
  controllers: [ToolCallsController],
  providers: [ToolCallsService],
  exports: [ToolCallsService]
})
export class ToolCallsModule {}
