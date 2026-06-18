import { Injectable } from "@nestjs/common";
import { explainRisk } from "@agentguard/policy-engine";
import type { ToolCallInput } from "@agentguard/shared";

@Injectable()
export class RiskService {
  calculate(input: ToolCallInput) {
    return explainRisk(input);
  }
}
