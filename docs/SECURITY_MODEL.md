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

## Git

Generated work is committed locally on `feature/generated-application`. Publication to a linked repository uses `feature/<taskId>`. A remote branch that does not start with `feature/` is rejected.

A created GitHub repository is private unless `private` is set to false.

## Approval and deployment

A workflow enters `HUMAN_APPROVAL` with approval status `pending`. Advance stays blocked until the workflow is approved. Rejection keeps deployment blocked.

`POST /projects/:id/tasks/:taskId/deploy/staging` requires the workflow approval status to be `approved`. An unapproved request returns `approval_required`.

Agents do not deploy to production. Staging deployment, verification, and history are backend operations after approval.

## Audit trail

Workflow history records create, advance, approval request, approval, rejection, retry, retry limit, timeout, and recovery events.

Deployment history records registry pushes, staging deployments, and deployment verification results.

Agent runs store status, artifacts, errors, duration, and model usage. Model usage events record token counts and estimated cost without storing API keys.

## Authentication

TASK 13.1 adds an OIDC/BFF login flow. It does not protect the API routes yet; TASK 13.2 adds route authentication.

- `GET /auth/login` redirects to the configured OpenID Connect provider with the authorization code flow, PKCE S256, a one-time state value, and a nonce.
- A short-lived `maf_auth_state` cookie binds the login to the browser. `GET /auth/callback` rejects a missing or different state cookie, an unknown state, an expired state, and a reused state with `invalid_auth`.
- The code is exchanged at the provider token endpoint with the stored PKCE verifier. `OIDC_CLIENT_SECRET` stays on the server.
- The ID token signature is checked with the provider signing keys. The issuer, audience, expiry, subject, and nonce are checked. Only RS256, RS384, RS512, ES256, ES384, and ES512 are accepted; `none` and other algorithms are rejected.
- The browser receives an opaque `maf_session` cookie with `HttpOnly`, `SameSite=Lax`, and `Path=/`. The cookie adds `Secure` when the redirect URI uses HTTPS. Provider tokens are not sent to the browser.
- Sessions are kept in API memory. A restart ends all sessions. `POST /auth/logout` removes the session and clears the cookie.

## Network binding

The API listens on `127.0.0.1` by default. The dashboard listens on `127.0.0.1:3801`. Generated application and staging containers publish ports on `127.0.0.1`.

## Out of scope

The current platform does not enforce authentication on API routes yet. The login flow is added by TASK 13.1; route authentication, roles, and actor audit follow in Milestone 13. The platform does not include Kubernetes isolation or production deployment controls beyond the staging approval gate.
