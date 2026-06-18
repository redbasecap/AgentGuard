import { describe, expect, it } from "vitest";
import { calculateRiskScore, containsDangerousFile, containsSecret, decisionFromRiskScore, explainRisk } from "./risk";

describe("risk scoring", () => {
  it("allows low-risk docs changes", () => {
    expect(calculateRiskScore({ toolName: "github.create_pull_request", files: ["README.md"] })).toBe(1);
    expect(decisionFromRiskScore(1)).toBe("allow");
  });

  it("requires approval for auth code changes", () => {
    const score = calculateRiskScore({ toolName: "github.create_pull_request", files: ["src/auth/login.ts"] });
    expect(score).toBe(6);
    expect(decisionFromRiskScore(score)).toBe("approval_required");
  });

  it("blocks high-risk secret payloads", () => {
    const score = calculateRiskScore({
      toolName: "github.create_pull_request",
      files: [".env"],
      payload: { token: "ghp_example" }
    });
    expect(score).toBe(20);
    expect(decisionFromRiskScore(score)).toBe("block");
  });

  it("scores terraform changes as high risk", () => {
    const score = calculateRiskScore({ toolName: "github.create_pull_request", files: ["terraform/main.tf"] });

    expect(score).toBe(9);
    expect(decisionFromRiskScore(score)).toBe("approval_required");
  });

  it("scores Kubernetes production changes as high risk", () => {
    const score = calculateRiskScore({
      toolName: "github.create_pull_request",
      files: ["k8s/production/deployment.yaml"]
    });

    expect(score).toBe(10);
    expect(decisionFromRiskScore(score)).toBe("approval_required");
  });

  it("scores deploy workflow changes as high risk", () => {
    const score = calculateRiskScore({
      toolName: "github.create_pull_request",
      files: [".github/workflows/deploy.yml"]
    });

    expect(score).toBe(10);
    expect(decisionFromRiskScore(score)).toBe("approval_required");
  });

  it("scores package manifest changes as approval risk", () => {
    const score = calculateRiskScore({ toolName: "github.create_pull_request", files: ["package.json"] });

    expect(score).toBe(4);
    expect(decisionFromRiskScore(score)).toBe("approval_required");
  });

  it("scores Jira tool calls as low additional risk", () => {
    const score = calculateRiskScore({ toolName: "jira.update_issue", files: [] });

    expect(score).toBe(3);
    expect(decisionFromRiskScore(score)).toBe("allow");
  });

  it("scores delete tool calls as high risk", () => {
    const score = calculateRiskScore({ toolName: "crm.delete_customer", files: [] });

    expect(score).toBe(10);
    expect(decisionFromRiskScore(score)).toBe("approval_required");
  });

  it("scores deploy tool calls as high risk", () => {
    const score = calculateRiskScore({ toolName: "github.deploy_environment", files: [] });

    expect(score).toBe(10);
    expect(decisionFromRiskScore(score)).toBe("approval_required");
  });

  it("detects common secret token formats in payloads", () => {
    for (const secret of ["api_key: live-value", "ghp_live_token", "sk_live_token", "AKIAIOSFODNN7EXAMPLE", "xoxb-123-456-token"]) {
      expect(containsSecret({ authorization: secret })).toBe(true);
      expect(calculateRiskScore({ toolName: "github.create_pull_request", files: [], payload: { authorization: secret } })).toBe(10);
    }
  });

  it("scores customer data in payloads", () => {
    const score = calculateRiskScore({
      toolName: "github.create_pull_request",
      files: [],
      payload: { email: "customer@example.com" }
    });

    expect(score).toBe(7);
    expect(decisionFromRiskScore(score)).toBe("approval_required");
  });

  it("caps combined risk factors and explains each factor once", () => {
    const result = explainRisk({
      organizationId: "org_test",
      toolName: "github.deploy_environment",
      targetSystem: "github",
      files: ["terraform/main.tf", ".env"],
      payload: { email: "customer@example.com", authorization: "xoxb-123-456-token" }
    });

    expect(result.score).toBe(20);
    expect(result.decision).toBe("block");
    expect(result.factors).toEqual(
      expect.arrayContaining([
        "terraform change",
        "dangerous credential file change",
        "deploy action",
        "secret-like value detected",
        "customer data detected"
      ])
    );
    expect(new Set(result.factors).size).toBe(result.factors.length);
  });

  it("detects dangerous credential files", () => {
    for (const file of [".env", "config/.env.production", "certs/prod.pem", "keys/service.key", ".ssh/id_rsa"]) {
      expect(containsDangerousFile([file])).toBe(true);
      expect(calculateRiskScore({ toolName: "github.create_pull_request", files: [file] })).toBe(10);
    }
  });
});
