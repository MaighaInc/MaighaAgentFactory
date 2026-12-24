# Phase 2 — Test from Scratch

Product: Agent Factory (`products/MaighaAgentFactory`) integrated with Maigha IAM (`products/iam`).
This procedure starts from a clean machine state and proves the Phase 2 vertical slice.

## 0. Prerequisites

- Docker with Compose (for the IAM stack: PostgreSQL, Keycloak, IAM). Tested with Docker 29.9.1.
- Node.js 22 or later and npm. Tested with Node 22.13.0.
- Git Bash, curl.
- Free ports: `4100`, `8180`, `5433` (IAM stack) and `3800` (Agent Factory). If `3800` is busy, use `3805` and set `FACTORY_URL=http://127.0.0.1:3805` for the demo script.
- Existing Agent Factory tests use Docker for some workflow tests.

Commands run from the repository root (`E:\mpee` in Git Bash on Windows).

## 1. Clean start

```bash
cd products/iam && docker compose down -v --remove-orphans
cd /e/mpee/products/MaighaAgentFactory
rm -rf data/phase2-demo.sqlite data/phase2-demo.sqlite-* data/phase2-workspaces dist
```

## 2. Automated tests from scratch

Agent Factory tests use a fake IAM test double (real RS256 JWKS, real `authz/check` rules). The live IAM stack is only needed in section 3.

```bash
cd /e/mpee/products/MaighaAgentFactory
npm install
npm run typecheck            # exit 0
npm run build                # exit 0

# New Phase 2 suite (about 2 seconds)
npm run test:phase2          # expect 4 pass, 0 fail

# Existing suite must still pass (about 5 minutes; needs Docker)
npm test                     # expect 252 pass, 0 fail
```

What `test:phase2` covers:
1. IAM adapter: missing token, wrong audience, expired token, missing organization header, public health route.
2. Full vertical slice: org/project context, cross-tenant denial, agent provisioning and configuration, scoped execution as alice and bob, execution identity fields, workspace files, execution history, agent scope denial, IAM permission denial, cross-tenant agent denial, missing agent permission, disabled agent, audit records, revoked session.
3. Workflow creation submitter and workflow stage run identity.
4. Legacy mode without IAM configuration.

## 3. Live integration with the real IAM and Keycloak

### 3.1 Start IAM from scratch

```bash
cd /e/mpee/products/iam
docker compose up --build -d
# wait for iam "(healthy)"
docker compose ps
# wait for the Keycloak realm import (about 15 seconds)
for i in $(seq 1 20); do
  code=$(curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8180/realms/maigha/.well-known/openid-configuration)
  [ "$code" = "200" ] && break
  sleep 3
done
echo "Keycloak discovery: $code"      # 200
curl -fsS http://127.0.0.1:4100/ready # {"status":"ready","database":"ok"}
```

### 3.2 Start Agent Factory in IAM mode

```bash
cd /e/mpee/products/MaighaAgentFactory
npm install
npm run build
IAM_ISSUER=http://127.0.0.1:4100 \
IAM_AUDIENCE=maigha-agent-factory \
DATABASE_PATH=data/phase2-demo.sqlite \
WORKSPACE_ROOT=data/phase2-workspaces \
API_PORT=3800 \
LLM_PROVIDER=mock \
LOG_LEVEL=info \
npm start
```

Leave it running in this terminal. Open a second terminal for the checks.

### 3.3 Basic checks

```bash
cd /e/mpee/products/MaighaAgentFactory
curl -fsS http://127.0.0.1:3800/health        # 200, service maigha-agent-factory
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3800/projects   # 401 without a token
curl -s http://127.0.0.1:3800/auth/session    # {"configured":true,"mode":"iam",...}
```

### 3.4 Run the live 10-step demo

```bash
node scripts/phase2-demo.mjs                  # use FACTORY_URL=http://127.0.0.1:3805 if you changed the port
```

Expected: `PASS` on steps 1 to 10 and `RESULT: PASS`.

It logs in as alice and bob through the real Keycloak, mints product access tokens from IAM, and checks:
1. Agent Factory health and 401 without a token.
2. IAM organization, workspace, and two IAM projects.
3. Agent Factory projects store organization, workspace, and IAM project context.
4. Default agents seeded; scoped agent created with service identity `svc-release-architect`; configuration changed.
5. Bob accepts a developer invitation scoped to IAM project P1.
6. Bob executes the agent on P1: real run, execution record with identity fields.
7. Bob is denied on P2 by IAM (`permission_denied`); the agent scope denies P2 even for the owner (`agent_scope_denied`); missing agent permissions are denied (`agent_permission_denied`).
8. Execution history lists runs; one execution is retrievable by execution id with stored result.
9. Audit log has creation, configuration, execution, and denied records; bob cannot read the audit log.
10. After alice revokes bob in IAM, bob's next request returns `401 session_revoked`.

### 3.5 Manual inspection

After the demo, the script prints the organization and agent ids. With alice's token you can also check:

```bash
# From the demo output:
curl -s -H "authorization: Bearer <alice token>" -H "x-organization-id: <org id>" \
  http://127.0.0.1:3800/executions | head -c 600
```

Or open `data/phase2-demo.sqlite` with any SQLite tool: tables `agents`, `agent_runs` (identity columns), `audit_events`, `projects` (organization columns), `llm_usage_events` (tokens and cost per run).

## 4. Existing functionality preserved (legacy local mode)

```bash
cd /e/mpee/products/MaighaAgentFactory
# stop the IAM-mode server, then start without IAM variables (default port 3800)
npm start
```

```bash
curl -fsS http://127.0.0.1:3800/health           # 200
curl -s http://127.0.0.1:3800/agents | head -c 200   # static registered agents
curl -s -X POST http://127.0.0.1:3800/projects -H "content-type: application/json" \
  -d '{"name":"Legacy Project","description":"No IAM."}'   # 201, organizationId null
```

The existing 248 tests (now 252 with Phase 2) also prove existing capabilities still work.

## 5. Stop and clean

```bash
# stop Agent Factory (Ctrl+C in its terminal)
cd /e/mpee/products/MaighaAgentFactory
rm -rf data/phase2-demo.sqlite data/phase2-demo.sqlite-* data/phase2-workspaces
cd /e/mpee/products/iam && docker compose down -v --remove-orphans
```

## 6. Result table (observed on 2026-12-24)

| Check | Command | Expected | Actual | Result |
|---|---|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 | exit 0 | Pass |
| Build | `npm run build` | exit 0 | exit 0 | Pass |
| Phase 2 suite | `npm run test:phase2` | 4 pass, 0 fail | 4 pass, 0 fail | Pass |
| Existing suite (incl. Phase 2) | `npm test` | 252 pass, 0 fail | 252 pass, 0 fail | Pass |
| IAM stack | `docker compose up --build -d` | iam healthy, Keycloak discovery 200 | healthy, 200 | Pass |
| Agent Factory IAM mode | `npm start` with IAM env | `/health` 200, `/projects` without token 401 | 200 / 401 | Pass |
| Live 10-step demo | `node scripts/phase2-demo.mjs` | PASS steps 1-10 | PASS steps 1-10, `RESULT: PASS` | Pass |
| Legacy mode | no IAM env | open local API works | verified by test and curl | Pass |
| Dashboard UI | not changed in Phase 2 | — | not run in a browser | Not checked |
