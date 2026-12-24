# Phase 2 — Maigha IAM Integration

Agent Factory is the first product connected to Maigha Unified IAM (`products/iam`). When `IAM_ISSUER` is set, every API route except `/health` and `/auth/*` requires an IAM access token and an IAM authorization decision.

## Configuration

| Variable | Default | Meaning |
|---|---|---|
| `IAM_ISSUER` | unset (legacy local mode) | IAM base URL, for example `http://127.0.0.1:4100`. Set it to enable IAM mode. |
| `IAM_AUDIENCE` | `maigha-agent-factory` | Required `aud` value in IAM access tokens. Mint tokens with `POST /api/v1/auth/token {"audience":"maigha-agent-factory"}`. |
| `IAM_JWKS_URL` | `${IAM_ISSUER}/api/v1/.well-known/jwks.json` | IAM signing keys. |
| `IAM_AUTHZ_URL` | `${IAM_ISSUER}/api/v1/authz/check` | Fresh permission check URL. |
| `IAM_TIMEOUT_MS` | `5000` | Timeout for IAM calls. A failed call denies the request (fail closed). |

Without `IAM_ISSUER`, Agent Factory keeps the original local API. Existing tests and the dashboard work unchanged in that mode.

## Request contract in IAM mode

Every request sends:

- `Authorization: Bearer <IAM access token>`
- `x-organization-id: <organization id>` (required)
- `x-workspace-id: <workspace id>` (optional, stored on new projects)
- `x-iam-project-id: <IAM project id>` on `POST /projects` (optional; used as the IAM authorization resource id for project-scoped roles)

For each request Agent Factory:
1. Verifies the RS256 token against the IAM JWKS document (issuer, audience, signature, expiry).
2. Resolves the Agent Factory project and checks that it belongs to the organization header. A project in another organization, or an agent in another organization, returns `403 cross_tenant_access_denied`.
3. Calls `POST /api/v1/authz/check` with the caller's token, the route permission, and the project or organization target. There is no decision cache; a revoked session or removed binding is denied on the next request.
4. Records denied requests in the organization audit log.

Errors: `401 authentication_required`, `401 iam_token_invalid`, `401 iam_token_expired`, `401 session_revoked`, `400 organization_context_required`, `403 permission_denied` (with `permission`, `reason`, `membershipStatus`), `403 cross_tenant_access_denied`, `503 iam_unavailable`.

## Route permissions

| Routes | Permission |
|---|---|
| `GET /projects*`, `/workspaces`, `/settings`, `/github/status`, `/github/repositories`, `GET /tasks/:id` | `projects:read` |
| `POST /projects`, `POST /projects/:id/tasks`, `PATCH /tasks/:id` | `projects:manage` |
| `POST /projects/:id/requirements` | `requirements:write` |
| `POST /projects/:id/tasks/:taskId/<architect|developer|qa|devops|run|docker build/start/health/logs>` | `agents:execute` |
| `POST .../staging`, `.../github/...`, `.../docker/push` | `workbench:manage` |
| `GET /agents*`, `/agent-runs*`, `/executions*`, `/usage*`, `/llm/status`, `GET /agents/:id/executions` | `agents:read` |
| `POST /agents` | `agents:create` |
| `PATCH /agents/:id` | `agents:configure` |
| `POST /agents/:id/execute`, `POST /llm/complete` | `agents:execute` |
| `GET /audit-events` | `audit:read` |
| `GET /workflows*` | `workflows:read` |
| `POST /workflows/queue` | `workflows:create` |
| `POST /workflows/:id/approve`, `/reject` | `workflows:approve` |
| other `POST /workflows*` | `workflows:execute` |

Project-scoped bindings (for example a developer scoped to one project) allow project routes for that project; organization routes such as the project list need an organization-scoped binding.

## Organization and project context

New columns: `projects.organization_id`, `projects.workspace_id`, `projects.iam_project_id`.

- `GET /projects` lists only projects that have the caller's `x-organization-id`.
- `POST /projects` stores the organization, workspace, and IAM project id from the headers and writes a `project.created` audit event.
- All project, task, workflow, agent, execution, usage, and workspace routes resolve the project through the caller's organization.

## Scoped agent identities and permissions

New table `agents` (provisioned agents per organization). The four standard agents (`architect`, `developer`, `qa`, `devops`) are created on first `GET /agents` for an organization; they can use any project in the organization until an administrator narrows their scope.

| Endpoint | Purpose |
|---|---|
| `GET /agents` | List provisioned agents for the organization (seeds defaults on first use) |
| `POST /agents` | Provision an agent: `name`, `agentType`, optional `description`, `permissions`, `allowedProjectIds`, `serviceIdentityId` |
| `GET /agents/:id` | Get one agent |
| `PATCH /agents/:id` | Configure `name`, `description`, `permissions`, `allowedProjectIds`, `serviceIdentityId`, `status` (`active` or `disabled`) |
| `POST /agents/:id/execute` | Execute the agent on a project: `{projectId, taskId?, title?, description?, input?}` |
| `GET /agents/:id/executions` | Execution history for the agent in the organization |
| `GET /executions`, `GET /executions/:id` | Organization execution history; one execution by run id or execution id |

Agent permission set: `project:read`, `llm:invoke`, `workspace:write`, `process:run`, `docker:build`. Defaults per type:

- architect: `project:read`, `llm:invoke`, `workspace:write`
- developer, qa: the architect set plus `process:run`
- devops: the developer set plus `docker:build`

Before any model call, execution checks:
1. Caller permission `agents:execute` on the project (IAM).
2. Agent belongs to the caller's organization.
3. Agent is `active`.
4. Agent `allowedProjectIds` is `null` (all organization projects) or includes the project → else `403 agent_scope_denied`.
5. Agent permissions include every permission its type needs → else `403 agent_permission_denied`.
6. Prerequisite runs exist for developer, qa, and devops agents → else `409 dependency_run_missing`.

`POST /agents/:id/execute` runs the real agent (architecture, developer, QA, or DevOps) with the configured LLM provider and mock by default. The task is created when `taskId` is absent. Successful runs write workspace files.

## Execution identity and history

`agent_runs` gains: `execution_id`, `workflow_id`, `organization_id`, `workspace_id`, `agent_type`, `initiating_user_id`, `service_identity_id`, `granted_permissions_json`.

Each execution record stores: agent id and type, execution id, workflow id (null for direct runs), organization, workspace, project, task, initiating user, service identity, granted permissions, status, result (artifacts, architecture, token and cost fields from the provider), and timestamps.

Workflow executions: workflow creation uses the IAM user as `submittedBy`; each stage run stores the workflow id, project organization and workspace, initiating user, and `grantedPermissions: ["workflow:execute"]`.

## Audit events

Table `audit_events` (organization scoped). Recorded actions: `project.created`, `agent.created`, `agent.configured`, `agent.execution.started`, `agent.execution.completed`, plus denied requests (`agents:*`, `projects:*`, and other route permissions) with detail `reason` (`agent_scope_denied`, `agent_permission_denied`, `no_binding`, `scope_mismatch`, `cross_tenant`, `agent_disabled`). A cross-tenant denial is recorded in the caller's organization audit log.

`GET /audit-events?limit=100` returns the caller's organization events (limit up to 500); needs `audit:read`.

## Tenant isolation approach and limits

- Agent Factory keeps SQLite. PostgreSQL RLS is not used here; tenant isolation is enforced in the application layer (organization filter on every resolved project and every organization list) and tested by `src/iam/phase2.test.ts`.
- `POST /workflows/queue/process` returns `403 workflow_queue_processing_unavailable` in IAM mode because the queue worker is process wide. Use `POST /workflows/:id/execute`.
- Aggregate counters that are process wide (completed agent resource counts, workflow concurrency numbers) do not carry tenant data. Project-scoped data in performance, resources, usage, workspaces, queue, recovery, and running executions is filtered by organization.
- Moving Agent Factory to PostgreSQL with RLS is a Phase 6+ data migration item; see `E:\mpee\docs\ARCHITECTURE_DECISIONS\0002-agent-factory-iam-integration.md`.

## Tests and demo

- `npm run test:phase2` — IAM adapter, context, provisioning, scoped execution, denials, audit, history, workflow identity, legacy mode (uses a fake IAM test double with real RS256 JWKS).
- `node scripts/phase2-demo.mjs` — live 10-step scenario against the real IAM + Keycloak stack.
- `docs/PHASE2_TEST_FROM_SCRATCH.md` — full from-scratch procedure.
