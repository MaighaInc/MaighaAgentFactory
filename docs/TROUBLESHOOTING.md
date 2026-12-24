# Troubleshooting

Use this guide when the factory does not start, a request is rejected, or a generated application does not run.

## Startup

Install dependencies and build before starting the API:

```powershell
cd E:\mpee\products\agent-factory
npm install
npm run build
npm start
```

The API listens on `http://127.0.0.1:3800` by default. Confirm it is running:

```powershell
curl http://127.0.0.1:3800/health
```

A healthy response has status `ok`.

Start the dashboard in a second window:

```powershell
cd E:\mpee\products\agent-factory
npm run dev:dashboard
```

Open `http://127.0.0.1:3801`. The dashboard needs the API to be running, because Vite proxies `/api` to port 3800.

If startup fails, read the structured error line printed by the process. Invalid configuration stops startup before the API listens.

## Ports

| Service | Default | Setting |
|---|---|---|
| API | 3800 | `API_PORT` |
| Dashboard | 3801 | Fixed for the dashboard server |
| Generated application | 3802 | `GENERATED_APP_PORT` |
| Local registry verification | 3803 | Used when a local registry is verified |
| Staging deployment | 3804 | `STAGING_APP_PORT` |

If a port is already in use, stop the process that holds it, or set a free API, generated application, or staging port. The dashboard port is fixed at 3801.

When port 3802 is busy, a generated application container receives a separate host port.

## Configuration

Copy `.env.example` to `.env` only when local overrides are needed. Do not commit `.env`.

| Setting | Valid value |
|---|---|
| `LOG_LEVEL` | `debug`, `info`, `warn`, or `error` |
| `API_PORT`, `GENERATED_APP_PORT`, `STAGING_APP_PORT` | Integer from 1 to 65535 |
| `WORKFLOW_TIMEOUT_MS` | Integer from 1 to 3600000 |
| `MAX_CONCURRENT_WORKFLOWS` | Integer from 1 to 32 |
| `LLM_PROVIDER` | `mock` or `openai-compatible` |
| `LLM_TIMEOUT_MS` | Integer from 1000 to 120000 |
| `LLM_MAX_TOKENS` | Optional integer from 1 to 131072. Leave unset for the provider default |
| `LLM_INPUT_COST_PER_MILLION` | Number greater than or equal to 0 |
| `LLM_OUTPUT_COST_PER_MILLION` | Number greater than or equal to 0 |
| `LLM_COST_BUDGET_USD` | Number greater than 0. Default 10.00 |
| `LLM_BASE_URL` | HTTP or HTTPS URL |
| `GITHUB_OWNER` | GitHub account or organization name |
| `OIDC_ISSUER` | HTTP or HTTPS URL. Set together with `OIDC_CLIENT_ID` |
| `OIDC_REDIRECT_URI`, `DASHBOARD_URL` | HTTP or HTTPS URL |
| `OIDC_SCOPES` | Space-separated scopes that include `openid` |
| `OIDC_ROLES_CLAIM` | Claim name such as `roles` or `groups` |
| `OIDC_SESSION_TTL_MS` | Integer from 60000 to 604800000 |
| `APPROVAL_SEPARATION_OF_DUTIES` | `true` or `false` |
| `DOCKER_REGISTRY` | Registry host, optional port, and optional path |

An invalid value throws during configuration load. Correct the value and start the API again.

## Model calls

`LLM_PROVIDER` defaults to `mock`. The mock provider works without an API key.

To call an OpenAI-compatible endpoint, set `LLM_PROVIDER=openai-compatible` and `LLM_API_KEY` in the local environment. `GET /llm/status` reports whether a key is configured. A missing key returns `llm_unavailable`.

A failed model request returns `llm_failed`. Check `LLM_BASE_URL`, `LLM_MODEL`, and `LLM_TIMEOUT_MS`.

Some providers cut off a long answer at a low default output limit. A multi-file answer (for example the Developer agent's JSON file list) can be cut off in this way. Set `LLM_MAX_TOKENS` to a value that the model allows, for example `32768`. The provider then sends `max_tokens` in each request. When `LLM_MAX_TOKENS` is unset, no `max_tokens` field is sent.

`LLM_COST_BUDGET_USD` defaults to 10.00. Before each model call, the API sums stored estimated cost across all usage events. When total spend reaches the budget, the call does not start and the API returns 429 `llm_budget_exceeded`. Raise `LLM_COST_BUDGET_USD` and restart the API to continue. `GET /usage` reports `costBudgetUsd`, `budgetReached`, and `remainingBudgetUsd`.

## Authentication

Login needs `OIDC_ISSUER` and `OIDC_CLIENT_ID` set together. Set `OIDC_CLIENT_SECRET` when the provider requires a confidential client. The redirect URI registered at the provider must match `OIDC_REDIRECT_URI`; the default goes through the dashboard proxy at `http://127.0.0.1:3801/api/auth/callback`.

A login starts at `GET /auth/login` and finishes at `GET /auth/callback`. A callback without the matching `maf_auth_state` cookie, or with an unknown, expired, or reused state, returns `invalid_auth`. Start again at `GET /auth/login`. A failed token exchange or ID token check returns `auth_failed`.

`GET /auth/session` reports `configured` and `authenticated`. Sessions are kept in API memory, so a restart signs everyone out. When OIDC login is configured, every API route except `GET /health` and the four `/auth/...` routes requires a valid session cookie. A missing, unknown, or expired session returns 401 `authentication_required`, and an expired session cookie is cleared. Without OIDC login, the API stays open on loopback. When signed in, `GET /auth/session` returns a `csrfToken`. Send it in the `x-csrf-token` header on every state-changing request, including logout. CORS headers are sent only for the origin of `DASHBOARD_URL`; requests from other origins that change state return 403 `origin_not_allowed`. In the dashboard, a sign-in gate appears when OIDC login is configured and no session exists. The Sign out button ends the session and returns to that gate. If an action control is missing, the signed-in role does not have the needed permission. Roles come from the claim named by `OIDC_ROLES_CLAIM` (default `roles`) and are enforced for every route that needs a session. A signed-in user whose role does not allow the route receives 403 `role_required`. A workflow records the subject of the signed-in user who created it. With `APPROVAL_SEPARATION_OF_DUTIES=true` (the default), that user cannot approve the workflow and receives 403 `separation_of_duties`. Use another account that has the approve permission, or set `APPROVAL_SEPARATION_OF_DUTIES=false` when two-person control is not needed.

Every API response includes `x-request-id`. Send your own `x-request-id` header to keep that id on workflow and deployment history events. Approval and rejection requests accept an optional JSON body `{ "reason": "..." }` with up to 500 characters. An invalid reason returns 400 `invalid_approval_reason`.

## Common API errors

| Error | Meaning | What to do |
|---|---|---|
| `not_found` | The project, task, workflow, agent, or stored record does not exist | Check the id and create the missing record first |
| `llm_budget_exceeded` | Estimated model spend reached `LLM_COST_BUDGET_USD` | Raise `LLM_COST_BUDGET_USD` and restart the API |
| `auth_not_configured` | OIDC login is not configured | Set `OIDC_ISSUER` and `OIDC_CLIENT_ID` together |
| `authentication_required` | The route needs a signed-in session | Sign in through `GET /auth/login`, then send the `maf_session` cookie. If the session expired, sign in again |
| `csrf_token_invalid` | The state-changing request has no valid CSRF token | Read `csrfToken` from `GET /auth/session` and send it in the `x-csrf-token` header |
| `origin_not_allowed` | The request `Origin` is not the origin of `DASHBOARD_URL` | Call the API from the dashboard origin, or correct `DASHBOARD_URL` |
| `role_required` | The signed-in user's role cannot use this route | Use an account with a role that matches the route, or ask an administrator to add the role to the identity provider claim |
| `separation_of_duties` | The signed-in user created the workflow and cannot approve it | Approve with a different account that has the approve permission |
| `invalid_approval_reason` | The approval reason is not text or is longer than 500 characters | Send an optional reason as text with 500 characters or fewer |
| `invalid_auth` | Login state is missing, unknown, expired, or rejected by the provider | Start login again at `GET /auth/login` |
| `auth_failed` | The provider request, token exchange, or ID token check failed | Check `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, and `OIDC_REDIRECT_URI`, then retry login |
| `invalid_project` | Project input is not valid | Send a project name |
| `invalid_task` | Task input is not valid | Send a task title, or a valid task status |
| `invalid_requirement` | Requirement input is not valid | Send a non-empty requirement |
| `architecture_required` | A later stage needs stored architecture | Run the Architect Agent or submit a requirement first |
| `development_required` | A later stage needs generated application files | Run the Developer Agent first |
| `test_plan_required` | QA execution needs a stored test plan | Run the QA Agent first |
| `test_results_required` | A failure report needs stored test results | Execute the QA test plan first |
| `failure_report_required` | Repair needs a stored failure report | Create the QA failure report first |
| `defects_required` | Repair needs returned defects | Use a failure report that contains defects |
| `dockerfile_required` | Docker build or Compose start needs a generated Dockerfile | Run the DevOps Agent first |
| `compose_required` | Docker Compose start needs a generated Compose file | Run the DevOps Agent first |
| `image_required` | A later Docker step needs a successful image build | Build the image first |
| `container_required` | Health or logs need a started container | Start the generated application container first |
| `approval_required` | Deployment or advance needs human approval | Approve the workflow at `HUMAN_APPROVAL` |
| `approval_not_pending` | Approval was requested outside `HUMAN_APPROVAL` | Wait until the workflow reaches `HUMAN_APPROVAL` |
| `workflow_timed_out` | The current stage exceeded `WORKFLOW_TIMEOUT_MS` | Recover the workflow, then continue |
| `retry_limit_reached` | Three retries were already used | Recover the workflow after human review |
| `dependency_not_met` | Advance skipped or reversed a state | Advance only to the next state |
| `execution_in_progress` | The workflow is already running | Wait for the current execution to finish |
| `concurrency_limit_reached` | Starting the work would exceed `MAX_CONCURRENT_WORKFLOWS` | Wait for a running workflow to finish, then retry or process the queue |
| `invalid_workflow_execution` | Parallel execution input is not valid | Send a non-empty list of unique workflow ids |
| `invalid_workflow_queue` | Queue input is not valid | Send one workflow id or a non-empty list of unique workflow ids |
| `queue_item_active` | The workflow is already queued or running | Wait for the queued item to finish before queueing it again |
| `queue_processing` | The queue is already processing | Wait for the current queue process to finish |
| `recovery_not_available` | The workflow cannot be recovered | Completed workflows are not recovered |
| `internal_error` | The API hit an unexpected failure | Read the API log and retry after correcting the cause |

## Docker

Docker Desktop must be running before image build, container start, Docker Compose start, health checks, logs, registry push, or staging deployment.

`POST /projects/:id/tasks/:taskId/docker/compose/start` requires a generated `docker-compose.yml`. A missing Compose file returns `compose_required`. A successful start publishes the application on `127.0.0.1` and checks that it serves Hello Maigha AI Factory.

A generated application container is named from the task id. If a previous verification container is still running, stop and remove it before starting the same task again.

Staging deployment requires approval. An unapproved request returns `approval_required`. Staging verification requires an existing staging deployment. A missing deployment returns `staging_deployment_required` or `staging_deployment_not_found`.

A registry push requires `DOCKER_REGISTRY` and a successful image build. A missing registry returns `registry_unavailable`. A missing push record returns `registry_push_not_found`.

## GitHub

Set `GITHUB_TOKEN` or `GH_TOKEN` before GitHub operations. A missing token returns `github_unavailable`.

Link or create a repository before publishing a branch. A project without a link returns `github_not_linked`. Publishing requires a generated workspace. A missing workspace returns `workspace_required`.

A pull request requires a published feature branch. A missing branch returns `branch_not_published`. A missing stored pull request returns `pull_request_not_found`.

Linking a project that already has a repository returns `github_already_linked`.

The current GitHub login can create repositories and cannot delete them, because the token lacks the `delete_repo` scope.

## Persistence

Factory state is stored in `data/factory.sqlite` unless `DATABASE_PATH` is set. Generated files are stored under `data/workspaces` unless `WORKSPACE_ROOT` is set.

Node.js reports that `node:sqlite` is experimental. The current create, list, and reopen checks passed on Node v22.13.0.

If stored state looks stale after a crash, restart the API. Agent allocations left active by a previous process are released when the store opens. Queue items left running return to queued when the store opens.

## Logs

The API writes structured JSON logs with time, level, message, and request method and path. Set `LOG_LEVEL=debug` when more detail is needed. The default level is `info`.
