import { Injectable, NotFoundException } from "@nestjs/common";
import type { ToolCallInput } from "@agentguard/shared";
import { redactPii } from "@agentguard/policy-engine";
import { DemoStore } from "../demo-store.service.js";

@Injectable()
export class ConnectorsService {
  constructor(private readonly store: DemoStore) {}

  list() {
    return this.store.connectors;
  }

  find(id: string) {
    const connector = this.store.connectors.find((candidate) => candidate.id === id);
    if (!connector) throw new NotFoundException("Connector not found");
    return connector;
  }

  test(id: string) {
    const connector = this.find(id);
    return {
      connectorId: connector.id,
      status: connector.status === "error" ? "failed" : "ok",
      checkedAt: new Date().toISOString()
    };
  }

  execute(input: ToolCallInput) {
    if (input.toolName === "crm.search_customer") {
      return {
        customers: [
          {
            id: "cus_123",
            name: "Max Muster",
            email: "m***@example.com"
          }
        ]
      };
    }

    if (input.toolName === "crm.update_customer_note") {
      return {
        updated: true,
        customerId: String(input.payload?.customerId ?? "unknown")
      };
    }

    if (input.toolName.startsWith("github.")) {
      return {
        mocked: true,
        toolName: input.toolName,
        targetSystem: "github",
        prUrl: "https://github.com/moonlink/app/pull/42"
      };
    }

    if (input.toolName === "slack.send_message") {
      return {
        delivered: true,
        channel: String(input.payload?.channel ?? "#agentguard-demo"),
        payload: redactPii(input.payload ?? {})
      };
    }

    return {
      mocked: true,
      toolName: input.toolName,
      payload: redactPii(input.payload ?? {})
    };
  }
}
