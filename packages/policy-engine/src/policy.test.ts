import { describe, expect, it } from "vitest";
import { DEFAULT_ORGANIZATION, DEFAULT_POLICY_YAML } from "@agentguard/shared";
import { evaluatePolicies } from "./policy";

describe("policy evaluation", () => {
  const baseInput = {
    organizationId: DEFAULT_ORGANIZATION.id,
    toolName: "github.create_pull_request",
    targetSystem: "github",
    payload: {}
  };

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

  it("matches docs glob patterns", () => {
    const result = evaluatePolicies(
      {
        ...baseInput,
        files: ["docs/security/review.md"]
      },
      1,
      DEFAULT_POLICY_YAML
    );

    expect(result.decision).toBe("allow");
    expect(result.matches).toContainEqual(expect.objectContaining({ name: "Allow docs changes", action: "allow" }));
  });

  it("matches src auth glob patterns", () => {
    const result = evaluatePolicies(
      {
        ...baseInput,
        files: ["src/auth/login.ts"]
      },
      6,
      DEFAULT_POLICY_YAML
    );

    expect(result.decision).toBe("approval_required");
    expect(result.matches).toContainEqual(
      expect.objectContaining({ name: "Require approval for auth changes", action: "approval_required" })
    );
  });

  it("matches nested auth glob patterns", () => {
    const result = evaluatePolicies(
      {
        ...baseInput,
        files: ["packages/api/auth/session.ts"]
      },
      6,
      DEFAULT_POLICY_YAML
    );

    expect(result.decision).toBe("approval_required");
    expect(result.matches).toContainEqual(
      expect.objectContaining({ name: "Require approval for auth changes", action: "approval_required" })
    );
  });

  it("matches exact dotfile patterns", () => {
    const result = evaluatePolicies(
      {
        ...baseInput,
        files: [".env"]
      },
      10,
      `rules:
        - name: Block env file edits
          when:
            files_match:
              - ".env"
          action: block`
    );

    expect(result.decision).toBe("block");
    expect(result.matches).toContainEqual(expect.objectContaining({ name: "Block env file edits", action: "block" }));
  });

  it("matches tool name prefixes", () => {
    const result = evaluatePolicies(
      {
        ...baseInput,
        toolName: "crm.update_customer",
        targetSystem: "local_crm"
      },
      3,
      DEFAULT_POLICY_YAML
    );

    expect(result.decision).toBe("approval_required");
    expect(result.matches).toContainEqual(
      expect.objectContaining({ name: "Require approval for CRM writes", action: "approval_required" })
    );
  });

  it("returns every matching rule", () => {
    const result = evaluatePolicies(
      {
        ...baseInput,
        files: ["docs/runbook.md"],
        payload: { token: "ghp_live_token" }
      },
      11,
      DEFAULT_POLICY_YAML
    );

    expect(result.decision).toBe("block");
    expect(result.matches.map((match) => match.name)).toEqual(
      expect.arrayContaining(["Block secrets", "Allow docs changes"])
    );
  });

  it("keeps block priority over approval-required matches", () => {
    const result = evaluatePolicies(
      {
        ...baseInput,
        files: ["src/auth/login.ts"],
        payload: { token: "xoxb-123-456-token" }
      },
      16,
      DEFAULT_POLICY_YAML
    );

    expect(result.decision).toBe("block");
    expect(result.matches.map((match) => match.action)).toEqual(expect.arrayContaining(["block", "approval_required"]));
  });

  it("allows through risk fallback when no policy matches and risk is low", () => {
    const result = evaluatePolicies(
      {
        ...baseInput,
        files: ["scripts/format.ts"]
      },
      1,
      `rules:
        - name: Block env file edits
          when:
            files_match:
              - ".env"
          action: block`
    );

    expect(result.decision).toBe("allow");
    expect(result.matches).toEqual([
      expect.objectContaining({
        name: "Risk score fallback",
        action: "allow"
      })
    ]);
  });
});
