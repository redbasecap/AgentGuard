import { Prisma, PrismaClient } from "@prisma/client";
import { DEFAULT_ORGANIZATION, DEFAULT_POLICY_YAML, DEMO_AGENTS, DEMO_CONNECTORS } from "@agentguard/shared";

const prisma = new PrismaClient();

async function main() {
  await prisma.organization.upsert({
    where: { slug: DEFAULT_ORGANIZATION.slug },
    update: {},
    create: {
      id: DEFAULT_ORGANIZATION.id,
      name: DEFAULT_ORGANIZATION.name,
      slug: DEFAULT_ORGANIZATION.slug
    }
  });

  for (const agent of DEMO_AGENTS) {
    await prisma.agent.upsert({
      where: { id: agent.id },
      update: {},
      create: agent
    });
  }

  await prisma.policy.upsert({
    where: { id: "policy_default" },
    update: { yaml: DEFAULT_POLICY_YAML, enabled: true },
    create: {
      id: "policy_default",
      organizationId: DEFAULT_ORGANIZATION.id,
      name: "Moonlink default execution policy",
      yaml: DEFAULT_POLICY_YAML,
      enabled: true
    }
  });

  for (const connector of DEMO_CONNECTORS) {
    await prisma.connector.upsert({
      where: { id: connector.id },
      update: {
        status: connector.status,
        configJson: (connector.configJson ?? {}) as Prisma.InputJsonValue
      },
      create: {
        id: connector.id,
        organizationId: connector.organizationId,
        name: connector.name,
        type: connector.type,
        status: connector.status,
        configJson: (connector.configJson ?? {}) as Prisma.InputJsonValue
      }
    });
  }

  const samples = [
    {
      id: "tc_readme_allowed",
      agentId: "agent_cursor",
      toolName: "github.create_pull_request",
      targetSystem: "github",
      inputJson: { files: ["README.md"], title: "Update README" },
      outputJson: { prUrl: "https://github.com/moonlink/app/pull/42", mocked: true },
      riskScore: 1,
      status: "executed" as const,
      decision: "allow" as const,
      policyMatches: [{ name: "Allow docs changes", action: "allow" }],
      executedAt: new Date()
    },
    {
      id: "tc_auth_approval",
      agentId: "agent_claude",
      toolName: "github.create_pull_request",
      targetSystem: "github",
      inputJson: { files: ["src/auth/login.ts"], title: "Fix login validation" },
      riskScore: 6,
      status: "approval_required" as const,
      decision: "approval_required" as const,
      policyMatches: [{ name: "Require approval for auth changes", action: "approval_required" }]
    },
    {
      id: "tc_secret_blocked",
      agentId: "agent_cursor",
      toolName: "github.create_pull_request",
      targetSystem: "github",
      inputJson: { files: [".env"], token: "redacted" },
      riskScore: 20,
      status: "blocked" as const,
      decision: "block" as const,
      policyMatches: [{ name: "Block secrets", action: "block" }]
    }
  ];

  for (const sample of samples) {
    await prisma.toolCall.upsert({
      where: { id: sample.id },
      update: {},
      create: {
        organizationId: DEFAULT_ORGANIZATION.id,
        ...sample,
        inputJson: sample.inputJson as Prisma.InputJsonValue,
        outputJson: sample.outputJson as Prisma.InputJsonValue | undefined,
        policyMatches: sample.policyMatches as Prisma.InputJsonValue
      }
    });
  }

  await prisma.approval.upsert({
    where: { toolCallId: "tc_auth_approval" },
    update: {},
    create: {
      id: "approval_auth",
      organizationId: DEFAULT_ORGANIZATION.id,
      toolCallId: "tc_auth_approval",
      status: "pending",
      requestedBy: "Claude Code Agent"
    }
  });

  for (const sample of samples) {
    await prisma.auditLog.upsert({
      where: { id: `audit_${sample.id}` },
      update: {},
      create: {
        id: `audit_${sample.id}`,
        organizationId: DEFAULT_ORGANIZATION.id,
        toolCallId: sample.id,
        action: "tool_call_received",
        metadata: { riskScore: sample.riskScore, decision: sample.decision } as Prisma.InputJsonValue
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
