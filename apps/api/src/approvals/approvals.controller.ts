import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApprovalsService } from "./approvals.service.js";

@Controller("approvals")
export class ApprovalsController {
  constructor(private readonly approvals: ApprovalsService) {}

  @Get()
  list() {
    return this.approvals.list();
  }

  @Get(":id")
  find(@Param("id") id: string) {
    return this.approvals.find(id);
  }

  @Post(":id/approve")
  approve(@Param("id") id: string, @Body() body: { approvedBy?: string }) {
    return this.approvals.approve(id, body.approvedBy);
  }

  @Post(":id/reject")
  reject(@Param("id") id: string, @Body() body: { rejectedReason?: string }) {
    return this.approvals.reject(id, body.rejectedReason);
  }
}
