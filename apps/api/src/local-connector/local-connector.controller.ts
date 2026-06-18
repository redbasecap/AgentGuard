import { Controller, Get, Post } from "@nestjs/common";

@Controller("local-connector")
export class LocalConnectorController {
  @Get("tasks")
  tasks() {
    return [
      {
        id: "task_crm_health",
        toolName: "crm.search_customer",
        payload: { query: "demo" },
        status: "ready"
      }
    ];
  }

  @Post("heartbeat")
  heartbeat() {
    return {
      status: "ok",
      mode: "outbound-runner",
      checkedAt: new Date().toISOString()
    };
  }
}
