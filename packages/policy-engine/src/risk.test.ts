import { describe, expect, it } from "vitest";
import { calculateRiskScore, decisionFromRiskScore } from "./risk";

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
});
