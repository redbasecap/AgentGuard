import { describe, expect, it } from "vitest";
import { DEFAULT_ORGANIZATION, DEFAULT_POLICY_YAML } from "@agentguard/shared";
import { evaluatePolicies } from "./policy";

describe("policy evaluation", () => {
  it("prioritizes block decisions", () => {
    const result = evaluatePolicies(
      {
        organizationId: DEFAULT_ORGANIZATION.id,
        toolName: "crm.delete_customer",
        targetSystem: "local_crm",
        payload: { customerId: "cus_123" }
      },
      10,
      DEFAULT_POLICY_YAML
    );

    expect(result.decision).toBe("block");
    expect(result.matches[0]?.name).toBe("Block customer deletion");
  });

  it("falls back to risk score when no rule matches", () => {
    const result = evaluatePolicies(
      {
        organizationId: DEFAULT_ORGANIZATION.id,
        toolName: "jira.move_ticket",
        targetSystem: "jira",
        payload: { ticket: "AG-1" }
      },
      3,
      DEFAULT_POLICY_YAML
    );

    expect(result.decision).toBe("allow");
    expect(result.matches[0]?.name).toBe("Risk score fallback");
  });
});
