import type { Decision, ToolCallInput } from "@agentguard/shared";

export interface RiskResult {
  score: number;
  factors: string[];
  decision: Decision;
}

const SECRET_PATTERN =
  /\b(?:api[_-]?key|secret|token|password|private[_-]?key)\b|(?:ghp_[A-Z0-9_]+|sk[_-][A-Z0-9_-]+|AKIA[A-Z0-9]+|xoxb-[A-Z0-9-]+)/i;
const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const DANGEROUS_FILE_PATTERN = /(?:^|\/)(?:\.env(?:$|[.-])|id_rsa$)|\.(?:pem|key)$/i;

export function containsSecret(payload: unknown): boolean {
  return SECRET_PATTERN.test(JSON.stringify(payload ?? {}));
}

export function containsCustomerData(payload: unknown): boolean {
  return EMAIL_PATTERN.test(JSON.stringify(payload ?? {}));
}

export function containsDangerousFile(files: string[] | undefined): boolean {
  return (files ?? []).some((file) => DANGEROUS_FILE_PATTERN.test(file));
}

export function calculateRiskScore(input: Pick<ToolCallInput, "toolName" | "files" | "payload">): number {
  let score = 0;

  for (const file of input.files ?? []) {
    if (file.startsWith("docs/") || file === "README.md") score += 1;
    if (file === "package.json") score += 4;
    if (file.includes("auth")) score += 6;
    if (file.includes("payment")) score += 8;
    if (file.startsWith("terraform/")) score += 9;
    if (file.includes(".github/workflows/deploy.yml")) score += 10;
    if (file.startsWith("k8s/production/")) score += 10;
  }

  if (containsDangerousFile(input.files)) score += 10;
  if (input.toolName.includes("delete")) score += 10;
  if (input.toolName.includes("deploy")) score += 10;
  if (input.toolName.includes("slack.send_message")) score += 2;
  if (input.toolName.includes("jira.")) score += 3;
  if (containsSecret(input.payload)) score += 10;
  if (containsCustomerData(input.payload)) score += 7;

  return Math.min(score, 20);
}

export function decisionFromRiskScore(score: number): Decision {
  if (score > 10) return "block";
  if (score >= 4) return "approval_required";
  return "allow";
}

export function explainRisk(input: ToolCallInput): RiskResult {
  const factors: string[] = [];
  const payload = input.payload ?? {};

  for (const file of input.files ?? []) {
    if (file.startsWith("docs/") || file === "README.md") factors.push("documentation change");
    if (file === "package.json") factors.push("package manifest change");
    if (file.includes("auth")) factors.push("auth code change");
    if (file.includes("payment")) factors.push("payment code change");
    if (file.startsWith("terraform/")) factors.push("terraform change");
    if (containsDangerousFile([file])) factors.push("dangerous credential file change");
    if (file.includes(".github/workflows/deploy.yml")) factors.push("production deployment workflow");
    if (file.startsWith("k8s/production/")) factors.push("production infrastructure change");
  }

  if (input.toolName.includes("delete")) factors.push("delete action");
  if (input.toolName.includes("deploy")) factors.push("deploy action");
  if (input.toolName.includes("slack.send_message")) factors.push("internal Slack message");
  if (input.toolName.includes("jira.")) factors.push("Jira ticket update");
  if (containsSecret(payload)) factors.push("secret-like value detected");
  if (containsCustomerData(payload)) factors.push("customer data detected");

  const score = calculateRiskScore(input);
  return {
    score,
    factors: [...new Set(factors)],
    decision: decisionFromRiskScore(score)
  };
}
