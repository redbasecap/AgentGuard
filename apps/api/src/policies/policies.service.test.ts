import { DEFAULT_ORGANIZATION, DEFAULT_POLICY_YAML } from "@agentguard/shared";
import { NotFoundException } from "@nestjs/common";
import { describe, expect, it } from "vitest";
import { DemoStore } from "../demo-store.service.js";
import { PoliciesService } from "./policies.service.js";

function createService() {
  const store = new DemoStore();
  return {
    service: new PoliciesService(store),
    store
  };
}

describe("PoliciesService", () => {
  it("lists policies from the demo store", () => {
    const { service, store } = createService();

    expect(service.list()).toBe(store.policies);
    expect(service.list()).toEqual([
      expect.objectContaining({
        id: "policy_default",
        name: "Moonlink default execution policy",
        enabled: true
      })
    ]);
  });

  it("evaluates the default policy for allow, approval, block, and fallback decisions", () => {
    const { service } = createService();

    expect(
      service.evaluate(
        {
          organizationId: DEFAULT_ORGANIZATION.id,
          toolName: "github.create_pull_request",
          targetSystem: "github",
          files: ["README.md"],
          payload: { title: "Docs" }
        },
        1
      )
    ).toMatchObject({
      decision: "allow",
      matches: [expect.objectContaining({ name: "Allow docs changes", action: "allow" })]
    });

    expect(
      service.evaluate(
        {
          organizationId: DEFAULT_ORGANIZATION.id,
          toolName: "github.create_pull_request",
          targetSystem: "github",
          files: ["src/auth/login.ts"]
        },
        6
      )
    ).toMatchObject({
      decision: "approval_required",
      matches: [expect.objectContaining({ name: "Require approval for auth changes" })]
    });

    expect(
      service.evaluate(
        {
          organizationId: DEFAULT_ORGANIZATION.id,
          toolName: "github.create_pull_request",
          targetSystem: "github",
          payload: { token: "ghp_example" }
        },
        10
      )
    ).toMatchObject({
      decision: "block",
      matches: [expect.objectContaining({ name: "Block secrets" })]
    });

    expect(
      service.evaluate(
        {
          organizationId: DEFAULT_ORGANIZATION.id,
          toolName: "slack.send_message",
          targetSystem: "slack",
          payload: { channel: "#agentguard-demo", text: "Build finished" }
        },
        2
      )
    ).toMatchObject({
      decision: "allow",
      matches: [expect.objectContaining({ name: "Risk score fallback", action: "allow" })]
    });
  });

  it("creates enabled policies at the front of the store", () => {
    const { service, store } = createService();
    const policyCount = store.policies.length;

    const policy = service.create({
      organizationId: DEFAULT_ORGANIZATION.id,
      name: "Block deploys",
      yaml: DEFAULT_POLICY_YAML
    });

    expect(policy).toMatchObject({
      id: expect.stringMatching(/^policy_/),
      organizationId: DEFAULT_ORGANIZATION.id,
      name: "Block deploys",
      yaml: DEFAULT_POLICY_YAML,
      enabled: true,
      createdAt: expect.any(String),
      updatedAt: expect.any(String)
    });
    expect(store.policies).toHaveLength(policyCount + 1);
    expect(store.policies[0]).toBe(policy);
  });

  it("updates mutable policy fields", () => {
    const { service, store } = createService();

    const policy = service.update("policy_default", {
      name: "Moonlink tightened policy",
      enabled: false,
      yaml: "rules: []"
    });

    expect(policy).toMatchObject({
      id: "policy_default",
      name: "Moonlink tightened policy",
      enabled: false,
      yaml: "rules: []",
      updatedAt: expect.any(String)
    });
    expect(store.policies.find((candidate) => candidate.id === "policy_default")).toBe(policy);
  });

  it("removes policies and reports missing records", () => {
    const { service, store } = createService();

    expect(service.remove("policy_default")).toEqual({ deleted: true });
    expect(store.policies.some((policy) => policy.id === "policy_default")).toBe(false);
    expect(() => service.remove("policy_default")).toThrow(NotFoundException);
    expect(() => service.update("missing_policy", { enabled: false })).toThrow(NotFoundException);
  });
});
