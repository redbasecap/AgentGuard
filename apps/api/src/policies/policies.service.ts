import { Injectable, NotFoundException } from "@nestjs/common";
import { evaluatePolicies } from "@agentguard/policy-engine";
import type { PolicyRecord, ToolCallInput } from "@agentguard/shared";
import { DemoStore } from "../demo-store.service.js";

@Injectable()
export class PoliciesService {
  constructor(private readonly store: DemoStore) {}

  list() {
    return this.store.policies;
  }

  evaluate(input: ToolCallInput, riskScore: number) {
    return evaluatePolicies(input, riskScore, this.store.defaultPolicyYaml(input.organizationId));
  }

  create(input: Pick<PolicyRecord, "name" | "yaml" | "organizationId">) {
    const now = new Date().toISOString();
    const policy: PolicyRecord = {
      id: this.store.nextId("policy"),
      enabled: true,
      createdAt: now,
      updatedAt: now,
      ...input
    };
    this.store.policies.unshift(policy);
    return policy;
  }

  update(id: string, input: Partial<Pick<PolicyRecord, "name" | "yaml" | "enabled">>) {
    const policy = this.store.policies.find((candidate) => candidate.id === id);
    if (!policy) throw new NotFoundException("Policy not found");
    Object.assign(policy, input, { updatedAt: new Date().toISOString() });
    return policy;
  }

  remove(id: string) {
    const before = this.store.policies.length;
    this.store.policies = this.store.policies.filter((policy) => policy.id !== id);
    if (before === this.store.policies.length) throw new NotFoundException("Policy not found");
    return { deleted: true };
  }
}
