import { DEFAULT_ORGANIZATION, type ConnectorRecord } from "@agentguard/shared";
import { NotFoundException } from "@nestjs/common";
import { describe, expect, it } from "vitest";
import { DemoStore } from "../demo-store.service.js";
import { ConnectorsService } from "./connectors.service.js";

function createService() {
  const store = new DemoStore();
  return {
    service: new ConnectorsService(store),
    store
  };
}

describe("ConnectorsService", () => {
  it("lists and finds configured connectors", () => {
    const { service, store } = createService();

    expect(service.list()).toBe(store.connectors);
    expect(service.list()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "connector_github", type: "github", status: "connected" }),
        expect.objectContaining({ id: "connector_slack", type: "slack", status: "connected" }),
        expect.objectContaining({ id: "connector_local_crm", type: "local_crm", status: "pending" })
      ])
    );
    expect(service.find("connector_github")).toMatchObject({
      id: "connector_github",
      name: "GitHub",
      type: "github"
    });
    expect(() => service.find("missing_connector")).toThrow(NotFoundException);
  });

  it("tests connector health from stored status", () => {
    const { service, store } = createService();
    const errorConnector: ConnectorRecord = {
      id: "connector_error",
      organizationId: DEFAULT_ORGANIZATION.id,
      name: "Broken connector",
      type: "custom",
      status: "error",
      createdAt: "2026-06-18T08:00:00.000Z",
      updatedAt: "2026-06-18T08:00:00.000Z"
    };
    store.connectors.unshift(errorConnector);

    expect(service.test("connector_github")).toMatchObject({
      connectorId: "connector_github",
      status: "ok",
      checkedAt: expect.any(String)
    });
    expect(service.test("connector_error")).toMatchObject({
      connectorId: "connector_error",
      status: "failed",
      checkedAt: expect.any(String)
    });
  });

  it("executes CRM customer search with masked customer email", () => {
    const { service } = createService();

    expect(
      service.execute({
        organizationId: DEFAULT_ORGANIZATION.id,
        toolName: "crm.search_customer",
        targetSystem: "local_crm",
        payload: { query: "Max Muster" }
      })
    ).toEqual({
      customers: [
        {
          id: "cus_123",
          name: "Max Muster",
          email: "m***@example.com"
        }
      ]
    });
  });

  it("executes GitHub tools with a mocked pull request response", () => {
    const { service } = createService();

    expect(
      service.execute({
        organizationId: DEFAULT_ORGANIZATION.id,
        toolName: "github.merge_pull_request",
        targetSystem: "github",
        payload: { repo: "moonlink/app", pullNumber: 42 }
      })
    ).toEqual({
      mocked: true,
      toolName: "github.merge_pull_request",
      targetSystem: "github",
      prUrl: "https://github.com/moonlink/app/pull/42"
    });
  });

  it("executes Slack sends with channel selection and redacted payload", () => {
    const { service } = createService();

    expect(
      service.execute({
        organizationId: DEFAULT_ORGANIZATION.id,
        toolName: "slack.send_message",
        targetSystem: "slack",
        payload: {
          channel: "#support",
          text: "Follow up with max@example.com about customer_123",
          customerId: "cus_123"
        }
      })
    ).toEqual({
      delivered: true,
      channel: "#support",
      payload: {
        channel: "#support",
        text: "Follow up with m***@example.com about [redacted-customer-id]",
        customerId: "[redacted-customer-id]"
      }
    });
  });
});
