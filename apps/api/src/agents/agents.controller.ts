import { Controller, Get } from "@nestjs/common";
import { DemoStore } from "../demo-store.service.js";

@Controller("agents")
export class AgentsController {
  constructor(private readonly store: DemoStore) {}

  @Get()
  list() {
    return this.store.agents;
  }
}
