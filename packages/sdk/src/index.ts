import { z } from "zod";

export type ToolRisk = "low" | "medium" | "high";

export interface ToolDefinition<TInput extends z.ZodTypeAny = z.ZodTypeAny, TResult = unknown> {
  name: string;
  risk: ToolRisk;
  approvalRequired?: boolean;
  schema: TInput;
  handler: (input: z.infer<TInput>) => Promise<TResult> | TResult;
}

type AnyToolDefinition = Omit<ToolDefinition<z.ZodTypeAny, unknown>, "handler"> & {
  handler: (input: unknown) => Promise<unknown> | unknown;
};

export interface ConnectorDefinition {
  name: string;
  tools: AnyToolDefinition[];
}

export function tool<TInput extends z.ZodTypeAny, TResult>(definition: ToolDefinition<TInput, TResult>) {
  return definition as ToolDefinition<TInput, TResult> & AnyToolDefinition;
}

export function createConnector(definition: ConnectorDefinition) {
  const tools = new Map(definition.tools.map((entry) => [entry.name, entry]));

  return {
    name: definition.name,
    tools: definition.tools.map(({ name, risk, approvalRequired }) => ({ name, risk, approvalRequired: Boolean(approvalRequired) })),
    async execute(toolName: string, payload: unknown) {
      const selected = tools.get(toolName);
      if (!selected) {
        throw new Error(`Unknown connector tool: ${toolName}`);
      }

      const parsed = selected.schema.parse(payload);
      return selected.handler(parsed);
    }
  };
}

export { z };
