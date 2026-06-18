import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { DEFAULT_ORGANIZATION, type ConnectorRecord, type ConnectorType } from "@agentguard/shared";
import { DemoStore } from "../demo-store.service.js";
import { ConnectorsService } from "./connectors.service.js";

@Controller("connectors")
export class ConnectorsController {
  constructor(
    private readonly connectors: ConnectorsService,
    private readonly store: DemoStore
  ) {}

  @Get()
  list() {
    return this.connectors.list();
  }

  @Post()
  create(@Body() body: { name: string; type: ConnectorType; organizationId?: string }) {
    const now = new Date().toISOString();
    const connector: ConnectorRecord = {
      id: this.store.nextId("connector"),
      organizationId: body.organizationId ?? DEFAULT_ORGANIZATION.id,
      name: body.name,
      type: body.type,
      status: "pending",
      createdAt: now,
      updatedAt: now
    };
    this.store.connectors.unshift(connector);
    return connector;
  }

  @Get(":id")
  find(@Param("id") id: string) {
    return this.connectors.find(id);
  }

  @Post(":id/test")
  test(@Param("id") id: string) {
    return this.connectors.test(id);
  }
}
