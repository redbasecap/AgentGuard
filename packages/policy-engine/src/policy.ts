import { parse } from "yaml";
import type { Decision, PolicyMatch, ToolCallInput } from "@agentguard/shared";
import { containsSecret, decisionFromRiskScore } from "./risk.js";

interface PolicyRule {
  name: string;
  when?: {
    contains_secret?: boolean;
    files_match?: string[];
    tool_name?: string;
    tool_name_prefix?: string;
  };
  action: Decision;
}

interface PolicyDocument {
  rules?: PolicyRule[];
}

export interface PolicyEvaluation {
  decision: Decision;
  matches: PolicyMatch[];
}

const ACTION_WEIGHT: Record<Decision, number> = {
  allow: 1,
  approval_required: 2,
  block: 3
};

export function evaluatePolicies(input: ToolCallInput, riskScore: number, policyYaml: string): PolicyEvaluation {
  const document = parse(policyYaml) as PolicyDocument | null;
  const rules = document?.rules ?? [];
  const matches = rules.filter((rule) => ruleMatches(rule, input)).map(toMatch);

  if (matches.length === 0) {
    return {
      decision: decisionFromRiskScore(riskScore),
      matches: [
        {
          name: "Risk score fallback",
          action: decisionFromRiskScore(riskScore),
          reason: `No policy matched; risk score ${riskScore} selected the decision`
        }
      ]
    };
  }

  const decision = matches.reduce<Decision>(
    (strongest, match) => (ACTION_WEIGHT[match.action] > ACTION_WEIGHT[strongest] ? match.action : strongest),
    "allow"
  );

  return { decision, matches };
}

function ruleMatches(rule: PolicyRule, input: ToolCallInput): boolean {
  const when = rule.when ?? {};

  if (when.contains_secret === true && !containsSecret(input.payload)) {
    return false;
  }

  if (when.tool_name && input.toolName !== when.tool_name) {
    return false;
  }

  if (when.tool_name_prefix && !input.toolName.startsWith(when.tool_name_prefix)) {
    return false;
  }

  if (when.files_match?.length) {
    const files = input.files ?? [];
    if (!files.some((file) => when.files_match?.some((pattern) => matchGlob(file, pattern)))) {
      return false;
    }
  }

  return true;
}

function toMatch(rule: PolicyRule): PolicyMatch {
  return {
    name: rule.name,
    action: rule.action,
    reason: describeRule(rule)
  };
}

function describeRule(rule: PolicyRule): string {
  const when = rule.when ?? {};
  if (when.contains_secret) return "Secret-like payload content matched";
  if (when.tool_name) return `Tool name matched ${when.tool_name}`;
  if (when.tool_name_prefix) return `Tool prefix matched ${when.tool_name_prefix}`;
  if (when.files_match?.length) return `File path matched ${when.files_match.join(", ")}`;
  return "Policy condition matched";
}

function matchGlob(value: string, pattern: string): boolean {
  return globToRegExp(pattern).test(value);
}

function globToRegExp(pattern: string): RegExp {
  let source = "^";

  for (let index = 0; index < pattern.length; index += 1) {
    const char = pattern[index];
    if (char === "*") {
      if (pattern[index + 1] === "*") {
        if (pattern[index + 2] === "/") {
          source += "(?:.*/)?";
          index += 2;
        } else {
          source += ".*";
          index += 1;
        }
      } else {
        source += "[^/]*";
      }
      continue;
    }

    source += escapeRegex(char);
  }

  return new RegExp(`${source}$`);
}

function escapeRegex(value: string): string {
  return value.replace(/[|\\{}()[\]^$+?.]/g, "\\$&");
}
