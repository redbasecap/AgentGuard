import { Module } from "@nestjs/common";
import { ToolCallsModule } from "../tool-calls/tool-calls.module.js";
import { McpController } from "./mcp.controller.js";

@Module({
  imports: [ToolCallsModule],
  controllers: [McpController]
})
export class McpModule {}
