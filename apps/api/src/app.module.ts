import { Module } from "@nestjs/common";
import { AgentsModule } from "./agents/agents.module.js";
import { ApprovalsModule } from "./approvals/approvals.module.js";
import { AuditLogsModule } from "./audit-logs/audit-logs.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { ConnectorsModule } from "./connectors/connectors.module.js";
import { GithubModule } from "./github/github.module.js";
import { LocalConnectorModule } from "./local-connector/local-connector.module.js";
import { McpModule } from "./mcp/mcp.module.js";
import { OrganizationsModule } from "./organizations/organizations.module.js";
import { PoliciesModule } from "./policies/policies.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { RiskModule } from "./risk/risk.module.js";
import { SlackModule } from "./slack/slack.module.js";
import { ToolCallsModule } from "./tool-calls/tool-calls.module.js";
import { DemoStoreModule } from "./demo-store.module.js";

@Module({
  imports: [
    DemoStoreModule,
    AuthModule,
    OrganizationsModule,
    AgentsModule,
    ToolCallsModule,
    PoliciesModule,
    RiskModule,
    ApprovalsModule,
    AuditLogsModule,
    ConnectorsModule,
    GithubModule,
    SlackModule,
    McpModule,
    LocalConnectorModule,
    PrismaModule
  ]
})
export class AppModule {}
