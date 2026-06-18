# AgentGuard MVP

Audit-ready execution control for AI agents.

AgentGuard is a B2B SaaS control plane between AI agents and business systems such as GitHub, Slack, Jira and local CRMs. Agents call AgentGuard tools instead of holding direct third-party tokens. Every action is scored, checked against policy, approved, blocked or logged before execution.

## Monorepo

```text
apps/
  web/                 Next.js landing page and dashboard
  api/                 NestJS API with MCP-compatible tool routes
  connector-runner/    Local CRM connector runner demo
packages/
  shared/              Shared types, defaults and seed constants
  policy-engine/       Risk scoring, YAML policy evaluation, redaction
  sdk/                 Minimal connector SDK
```

## Local Setup

```bash
pnpm install
cp .env.example .env
docker compose up -d
pnpm --filter api prisma generate
pnpm --filter api prisma migrate dev
pnpm --filter api prisma db seed
```

Run the apps:

```bash
pnpm --filter api dev
pnpm --filter web dev
pnpm --filter connector-runner dev
```

Open:

- Web: http://localhost:3000
- API: http://localhost:3001/api
- Swagger: http://localhost:3001/api/docs

## Demo Flow

1. Open the landing page.
2. Open `/dashboard` to see seed metrics and recent tool calls.
3. Open `/tool-calls` to inspect GitHub and CRM actions.
4. Open `/approvals` and approve or reject an auth-code change.
5. Open `/policies` to inspect the YAML policy.
6. Send a tool call to the API:

```bash
curl -X POST http://localhost:3001/api/tool-calls \
  -H "content-type: application/json" \
  -d '{
    "agentId": "agent_claude",
    "toolName": "github.create_pull_request",
    "targetSystem": "github",
    "files": ["src/auth/login.ts"],
    "payload": {
      "repo": "moonlink/app",
      "title": "Fix login validation bug"
    }
  }'
```

Expected response:

```json
{
  "status": "approval_required",
  "decision": "approval_required",
  "riskScore": 6
}
```

Secret blocking example:

```bash
curl -X POST http://localhost:3001/api/mcp/tools/github.create_pull_request \
  -H "content-type: application/json" \
  -d '{"files":[{"path":".env","content":"GITHUB_TOKEN=ghp_example"}]}'
```

## API Surface

- `POST /api/tool-calls`
- `GET /api/tool-calls`
- `GET /api/tool-calls/:id`
- `POST /api/mcp/tools/:toolName`
- `GET /api/approvals`
- `GET /api/approvals/:id`
- `POST /api/approvals/:id/approve`
- `POST /api/approvals/:id/reject`
- `GET /api/policies`
- `POST /api/policies`
- `PUT /api/policies/:id`
- `DELETE /api/policies/:id`
- `GET /api/connectors`
- `POST /api/connectors`
- `GET /api/connectors/:id`
- `POST /api/connectors/:id/test`
- `GET /api/audit-logs`
- `GET /api/audit-logs/:id`

## Risk Decisions

- `0-3`: allow
- `4-10`: approval required
- `>10`: block

Policies override fallback risk decisions with this priority:

1. `block`
2. `approval_required`
3. `allow`

## MVP Boundaries

Built:

- Landing page
- Dashboard and app routes
- Mock login endpoint
- Organization, agents, connectors, policies, approvals, tool calls and audit logs
- MCP-compatible tool endpoint
- Risk scoring
- YAML policy engine
- Slack approval mock
- Local connector runner demo
- Prisma schema and seed
- Docker Compose for PostgreSQL and Redis

Not included:

- Billing
- Full SSO/SAML
- Production multi-tenant permission model
- Real GitHub/Slack OAuth installation flow
- On-prem installer
