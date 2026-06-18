import { Body, Controller, Delete, Get, Param, Post, Put } from "@nestjs/common";
import { DEFAULT_ORGANIZATION } from "@agentguard/shared";
import { PoliciesService } from "./policies.service.js";

@Controller("policies")
export class PoliciesController {
  constructor(private readonly policies: PoliciesService) {}

  @Get()
  list() {
    return this.policies.list();
  }

  @Post()
  create(@Body() body: { name: string; yaml: string; organizationId?: string }) {
    return this.policies.create({
      organizationId: body.organizationId ?? DEFAULT_ORGANIZATION.id,
      name: body.name,
      yaml: body.yaml
    });
  }

  @Put(":id")
  update(@Param("id") id: string, @Body() body: { name?: string; yaml?: string; enabled?: boolean }) {
    return this.policies.update(id, body);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.policies.remove(id);
  }
}
