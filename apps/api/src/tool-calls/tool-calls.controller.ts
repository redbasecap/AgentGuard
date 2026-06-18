import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { DEFAULT_ORGANIZATION, type ToolCallInput } from "@agentguard/shared";
import { ToolCallsService } from "./tool-calls.service.js";

@Controller("tool-calls")
export class ToolCallsController {
  constructor(private readonly toolCalls: ToolCallsService) {}

  @Get()
  list() {
    return this.toolCalls.list();
  }

  @Get(":id")
  find(@Param("id") id: string) {
    return this.toolCalls.find(id);
  }

  @Post()
  create(@Body() body: Partial<ToolCallInput>) {
    return this.toolCalls.handle({
      organizationId: body.organizationId ?? DEFAULT_ORGANIZATION.id,
      agentId: body.agentId,
      toolName: body.toolName ?? "github.create_pull_request",
      targetSystem: body.targetSystem ?? inferTargetSystem(body.toolName ?? "github.create_pull_request"),
      files: body.files,
      payload: body.payload ?? {}
    });
  }
}

function inferTargetSystem(toolName: string) {
  if (toolName.startsWith("github.")) return "github";
  if (toolName.startsWith("slack.")) return "slack";
  if (toolName.startsWith("jira.")) return "jira";
  if (toolName.startsWith("crm.")) return "local_crm";
  return "custom";
}
