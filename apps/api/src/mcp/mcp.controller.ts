import { Body, Controller, Param, Post } from "@nestjs/common";
import { DEFAULT_ORGANIZATION } from "@agentguard/shared";
import { ToolCallsService } from "../tool-calls/tool-calls.service.js";

@Controller("mcp")
export class McpController {
  constructor(private readonly toolCalls: ToolCallsService) {}

  @Post("tools/:toolName")
  runTool(@Param("toolName") toolName: string, @Body() payload: Record<string, unknown>) {
    return this.toolCalls.handle({
      organizationId: String(payload.organizationId ?? DEFAULT_ORGANIZATION.id),
      agentId: typeof payload.agentId === "string" ? payload.agentId : undefined,
      toolName,
      targetSystem: inferTargetSystem(toolName),
      files: inferFiles(payload),
      payload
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

function inferFiles(payload: Record<string, unknown>) {
  const files = payload.files;
  if (!Array.isArray(files)) return [];
  return files
    .map((file) => {
      if (typeof file === "string") return file;
      if (file && typeof file === "object" && "path" in file) return String(file.path);
      return undefined;
    })
    .filter((file): file is string => Boolean(file));
}
