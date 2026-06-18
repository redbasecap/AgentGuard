import { Controller, Get } from "@nestjs/common";
import { DemoStore } from "../demo-store.service.js";

@Controller("organizations")
export class OrganizationsController {
  constructor(private readonly store: DemoStore) {}

  @Get()
  list() {
    return this.store.organizations;
  }
}
