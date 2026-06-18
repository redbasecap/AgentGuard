import { Controller, Get, NotFoundException, Param } from "@nestjs/common";
import { DemoStore } from "../demo-store.service.js";

@Controller("audit-logs")
export class AuditLogsController {
  constructor(private readonly store: DemoStore) {}

  @Get()
  list() {
    return this.store.auditLogs;
  }

  @Get(":id")
  find(@Param("id") id: string) {
    const log = this.store.auditLogs.find((candidate) => candidate.id === id);
    if (!log) throw new NotFoundException("Audit log not found");
    return log;
  }
}
