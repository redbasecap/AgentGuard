import { createConnector, tool, z } from "@agentguard/sdk";

const connector = createConnector({
  name: "local-crm",
  tools: [
    tool({
      name: "crm.search_customer",
      risk: "low",
      schema: z.object({
        query: z.string()
      }),
      handler: async ({ query }) => ({
        customers: [
          {
            id: "cus_123",
            name: "Max Muster",
            email: "m***@example.com",
            match: query
          }
        ]
      })
    }),
    tool({
      name: "crm.update_customer_note",
      risk: "medium",
      approvalRequired: true,
      schema: z.object({
        customerId: z.string(),
        note: z.string()
      }),
      handler: async ({ customerId }) => ({
        updated: true,
        customerId
      })
    }),
    tool({
      name: "crm.delete_customer",
      risk: "high",
      approvalRequired: true,
      schema: z.object({
        customerId: z.string()
      }),
      handler: async () => {
        throw new Error("crm.delete_customer is blocked by AgentGuard MVP policy");
      }
    })
  ]
});

async function main() {
  const apiUrl = process.env.AGENTGUARD_API_URL ?? "http://localhost:3001";
  const connectorToken = process.env.AGENTGUARD_CONNECTOR_TOKEN ?? "dev_connector_token";

  console.log(`AgentGuard connector runner: ${connector.name}`);
  console.log(`Outbound API: ${apiUrl}`);
  console.log(`Connector token loaded: ${connectorToken.length > 0}`);
  console.table(connector.tools);

  const result = await connector.execute("crm.search_customer", { query: "Max Muster" });
  console.log("Local CRM demo result:", result);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
