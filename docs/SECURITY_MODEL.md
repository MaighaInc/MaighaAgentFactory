# Security model

The factory keeps generated work isolated, keeps secrets outside source code, and requires human approval before staging deployment. Agents return results to the orchestrator. Privileged operations are performed by backend services.

## Workspace isolation

Each project task has an isolated workspace at `<workspaceRoot>/<projectId>/<taskId>`. The default root is `data/workspaces`.

Project ids and task ids used in workspace paths must match letters, digits, and hyphens. The resolved workspace path must stay inside the workspace root.

Generated file paths must be relative. Absolute paths, drive paths, empty segments, `.`, and `..` are rejected. A generated file is written only when its resolved path stays inside the task workspace.

`GET /projects/:id/workspaces` returns only that project's workspaces. `GET /workspaces` lists workspaces across projects without mixing their files.

## Filesystem access

Agents do not receive unrestricted host filesystem access. Generated source and Docker files are written by the backend into the task workspace after path validation.

Workspace reads return files from that workspace. Paths outside the workspace are rejected.

## Command execution

Shell and process execution is performed by backend services through fixed commands.

- Generated application runs start the workspace application through the backend.
- Git operations run `git` with argument lists in the workspace directory.
- Docker operations run `docker` with argument lists for build, start, Compose start, inspect, logs, push, and staging.

Request bodies are limited to 32,768 bytes.

## Docker limits

Generated application containers and staging containers start with:

| Limit | Value |
|---|---|
| Memory | `256m` |
| CPUs | `0.5` |
| Process limit | `64` |
| Published address | `127.0.0.1` |

Container names are derived from validated task ids. Docker build, start, Compose start, health, logs, registry push, and staging are backend operations. Compose start publishes the generated application on `127.0.0.1`.

## Secrets

Secrets are read from environment variables and stay outside source code. `.env` and `.env.*` are ignored by Git, except `.env.example`.

| Secret | Handling |
|---|---|
| `LLM_API_KEY` | Used for OpenAI-compatible requests. `GET /llm/status` reports `apiKeyConfigured` and does not return the key |
| `GITHUB_TOKEN` or `GH_TOKEN` | Used for GitHub API and Git remote operations. `GET /github/status` reports `tokenConfigured` and does not return the token |
| `DOCKER_REGISTRY_PASSWORD` | Used when a registry push needs credentials. It is not returned by status endpoints |

Git remote errors redact the token from command output. Published branch records store the remote URL without the token.

Agent prompts receive project, task, architecture, and generated file content. They do not receive production credentials.

## Model cost budget

Model calls stop when total estimated model cost reaches `LLM_COST_BUDGET_USD`. The default is `10.00` USD and the value must be greater than 0. Before each completion, the monitored provider sums the estimated cost stored in `llm_usage_events`. When the total is at or above the budget, the provider is not called and the API returns 429 `llm_budget_exceeded`. The block applies to direct completions and agent runs across all projects. Calls already in progress can still finish, so total estimated cost can pass the budget by the cost of those calls. Raise `LLM_COST_BUDGET_USD` and restart the API to allow more spending. The budget uses estimated cost, not provider billing data.

## Git

Generated work is committed locally on `feature/generated-application`. Publication to a linked repository uses `feature/<taskId>`. A remote branch that does not start with `feature/` is rejected.

A created GitHub repository is private unless `private` is set to false.

## Approval and deployment

A workflow enters `HUMAN_APPROVAL` with approval status `pending`. Advance stays blocked until the workflow is approved. Rejection keeps deployment blocked.

`POST /projects/:id/tasks/:taskId/deploy/staging` requires the workflow approval status to be `approved`. An unapproved request returns `approval_required`.

Agents do not deploy to production. Staging deployment, verification, and history are backend operations after approval.

## Audit trail

Workflow history records create, advance, approval request, approval, rejection, retry, retry limit, timeout, and recovery events. Approval and rejection events record the actor subject, actor email, actor role, request ID, source IP, and the optional decision reason. The decision reason is limited to 500 characters. Other workflow events and deployment history events record the actor subject, actor email, actor role, request ID, and source IP when an HTTP request causes them.

Deployment history records registry pushes, staging deployments, and deployment verification results.

Agent runs store status, artifacts, errors, duration, and model usage. Model usage events record token counts and estimated cost without storing API keys.

## Authentication

TASK 13.1 adds an OIDC/BFF login flow. TASK 13.2 requires a valid session on every API route except `GET /health` when OIDC login is configured.

- `GET /auth/login` redirects to the configured OpenID Connect provider with the authorization code flow, PKCE S256, a one-time state value, and a nonce.
- A short-lived `maf_auth_state` cookie binds the login to the browser. `GET /auth/callback` rejects a missing or different state cookie, an unknown state, an expired state, and a reused state with `invalid_auth`.
- The code is exchanged at the provider token endpoint with the stored PKCE verifier. `OIDC_CLIENT_SECRET` stays on the server.
- The ID token signature is checked with the provider signing keys. The issuer, audience, expiry, subject, and nonce are checked. Only RS256, RS384, RS512, ES256, ES384, and ES512 are accepted; `none` and other algorithms are rejected.
- The browser receives an opaque `maf_session` cookie with `HttpOnly`, `SameSite=Lax`, and `Path=/`. The cookie adds `Secure` when the redirect URI uses HTTPS. Provider tokens are not sent to the browser.
- Sessions are kept in API memory. A restart ends all sessions. Each session expires at `expiresAt`, based on `OIDC_SESSION_TTL_MS`. An expired session is rejected with 401 `authentication_required` and the session cookie is cleared. `GET /auth/session` returns the session `csrfToken` and uses `Cache-Control: no-store`.
- Every state-changing request while signed in must send the session CSRF token in the `x-csrf-token` header. A missing or wrong token returns 403 `csrf_token_invalid`. This includes `POST /auth/logout` when a session exists.
- CORS headers are sent only for the origin of `DASHBOARD_URL`: `Access-Control-Allow-Origin` echoes that origin, `Access-Control-Allow-Credentials` is `true`, and `Vary: Origin` is set. A state-changing request from another origin returns 403 `origin_not_allowed`. A preflight `OPTIONS` request from another origin also returns 403. No wildcard origin is used.
- `POST /auth/logout` removes the server-side session and clears the `maf_session` cookie. The old cookie then gets 401 `authentication_required`.
- The dashboard loads `GET /api/auth/session`. When OIDC login is configured and the caller is signed out, the dashboard shows a sign-in gate with a link to `GET /auth/login` and hides the dashboard panels. When signed in, the dashboard shows the user name, email, roles, allowed actions, and session end time, and has a Sign out button that calls `POST /auth/logout` with the CSRF token.
- Dashboard API requests use same-origin credentials, and `apiFetch` sends the `x-csrf-token` header on state-changing requests. Action controls in Projects, Deployments, Manual requests, and the workflow action panels are shown only when the signed-in role has the needed permission. The API still enforces every route permission, so a hidden control is a usability control, not the access control.
- When OIDC login is configured, every route except `GET /health` and the `/auth/...` routes requires a valid session. A missing, unknown, or expired session returns 401 `authentication_required` before routing. Without OIDC login, the API stays open on `127.0.0.1` as in the local baseline.
- Roles are read from the ID token claim named by `OIDC_ROLES_CLAIM`, which defaults to `roles`. Unknown role values are ignored. Roles are stored in the server-side session and are not accepted from a request body or header.
- The API checks role permissions before routing. A signed-in user whose roles do not allow the route receives 403 `role_required`. A signed-in user with no accepted role is denied every API route except `GET /health` and the `/auth/...` routes.
- Permissions: Viewer can read. Operator can read, run agents and workflows, and queue, retry, or recover. Approver can read and approve or reject. Release manager can read, approve or reject, and deploy or verify staging. Administrator can use every route, including linking or creating a GitHub repository.
- A workflow records the subject of the signed-in user who created it as `submittedBy`. When `APPROVAL_SEPARATION_OF_DUTIES` is `true` (the default), the submitter cannot approve the workflow and receives 403 `separation_of_duties`. Rejection stays allowed. Without OIDC login, there is no approver identity, so the check does not apply.
- Every response includes an `x-request-id` header. A valid incoming `x-request-id` value is reused; otherwise the API generates one. Approval and rejection history events record `actorSubject`, `actorEmail`, `actorRole`, `requestId`, `sourceIp`, and `reason`. Workflow history events caused by a request (created, advanced, approval requested, retried, timed out, recovered) and deployment history events (registry pushed, staging deployed, deployment verified) record `actorSubject`, `actorEmail`, `actorRole`, `requestId`, and `sourceIp`. Without OIDC login, `actorSubject` and `actorRole` are `local`.

## Network binding

The API listens on `127.0.0.1` by default. The dashboard listens on `127.0.0.1:3801`. Generated application and staging containers publish ports on `127.0.0.1`.

## Out of scope

Milestone 13 is complete. The architecture design document (Section 8) and software references describe the implemented sign-in, role, audit, CSRF/CORS and dashboard controls. When OIDC login is not configured, API routes stay open on loopback. The platform does not include Kubernetes isolation or production deployment controls beyond the staging approval gate.
