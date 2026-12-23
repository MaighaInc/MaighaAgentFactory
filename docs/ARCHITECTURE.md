# Architecture

Maigha AI Agent Factory is a modular monolith. One Node.js process serves the REST API, runs the agents, stores factory state, and controls Docker. A separate React dashboard talks to that API. Cursor is a development tool and is not part of the runtime.

## Runtime shape

| Process | Bind | Role |
|---|---|---|
| API | `127.0.0.1:3800` | REST API, agent execution, persistence, Docker control |
| Dashboard | `127.0.0.1:3801` | Operator interface. Vite proxies `/api` to the API |
| Generated application | `127.0.0.1:3802` | Default host port for a generated application container |
| Local registry verification | `127.0.0.1:3803` | Host port used when a local Docker registry is verified |
| Staging deployment | `127.0.0.1:3804` | Default host port for an approved staging container |

`API_HOST`, `API_PORT`, `GENERATED_APP_PORT`, and `STAGING_APP_PORT` can override the API and application ports. Concurrent generated applications and containers receive a separate host port when the preferred port is busy.

The API uses the Node.js built-in HTTP server. Configuration is loaded from environment variables. Application logs are structured JSON written by the factory logger.

## Modules

| Area | Location | Responsibility |
|---|---|---|
| Startup | `src/index.ts` | Load configuration, open the store, and start the API |
| Configuration | `src/config.ts` | Validate environment values and supply defaults |
| HTTP API | `src/server.ts` | Route requests, validate input, and call the owning module |
| Health | `src/health.ts` | Report API health |
| Persistence | `src/projects/store.ts` | Store projects, tasks, runs, workflows, and operational records in SQLite |
| Workspaces | `src/projects/workspace.ts` | Keep generated files inside `data/workspaces/<projectId>/<taskId>` |
| Workspace Git | `src/projects/workspace-git.ts` | Initialize each generated workspace and commit on `feature/generated-application` |
| LLM access | `src/llm/` | Provide mock and OpenAI-compatible completions, record token usage, and enforce the model cost budget |
| Agents | `src/agents/` | Architect, Developer, QA, and DevOps behavior, plus resource and performance views |
| Workflow | `src/workflow/` | Own workflow state, LangGraph execution, recovery, approval, queueing, and concurrency |
| Docker | `src/projects/docker-build.ts` and the related Docker modules | Build, start, inspect, and record generated application containers, including Docker Compose start |
| GitHub | `src/github/` | Report status, link or create repositories, publish branches, and open pull requests |
| Authentication | `src/auth/` | Start OIDC login with PKCE, check ID tokens with provider signing keys, keep login sessions in API memory, and map role claims to API permissions |
| Settings | `src/settings.ts` | Report model configuration and execution limits without secrets |
| Dashboard | `apps/dashboard/` | Show health, projects, tasks, isolated workspaces, workflow progress, queued workflow executions, concurrent workflow capacity, workflow recovery status, workflow execution history, workflow timeout status, workflow dependency status, workflow approval status, running workflow executions, workflow records, workflow retry status, workflow advance, workflow stage start, workflow human intervention, workflow retry count, workflow timed out, workflow completed, workflow waiting approval, workflow approved, workflow rejected, workflow approval required, workflow no approval decision, workflow recorded approval decision, workflow can advance, workflow blocked advance, workflow current state, workflow created time, workflow last updated, workflow identifiers, workflow identifier, project identifier, task identifier, task title, task description, task status, task created time, task last updated, task workflow presence, task workflow state, task approval status, task waiting for approval, task approved, task rejected, task approval required, task no approval decision, task recorded approval decision, task can advance, task blocked advance, task workflow timed out, task workflow completed, task workflow human intervention, task workflow retry count, task workflow stage start, task workflow retry status, task workflow timeout status, task workflow dependency status, task workflow advance, task workflow retry, task workflow recovery, task workflow approval, task workflow rejection, task workflow execution, task workflow queue, task workflow creation, task workflow creation and execution, next queued workflow processing, all queued workflow processing, queued workflow presence, running workflow queue status, completed workflow queue status, failed workflow queue status, latest workflow queue item, oldest workflow queue item, workflow queue item count, workflow queue empty status, next queued workflow item, running workflow queue item, latest failed workflow queue error, latest completed workflow queue result, workflow queue submission order, queued workflow queue items, completed workflow queue items, failed workflow queue items, running workflow queue items, workflow queue item by id, project workflow queue items, task workflow queue items, selected workflow queue items, latest selected workflow queue item, oldest selected workflow queue item, selected workflow queue item count, selected workflow queue empty status, next queued selected workflow item, running selected workflow queue item, latest failed selected workflow queue error, latest completed selected workflow queue result, selected workflow queued items, selected workflow completed items, agents, agent resources, logs, artifacts, tests, images, Compose starts, approvals, GitHub repository status, published branches, pull requests, usage, settings, agent performance, and manual requests |

Each module owns its records and rules. The HTTP layer translates requests into those module calls and returns JSON.

## Request flow

1. The dashboard or an API client sends a request to the API.
2. When OIDC login is configured, the API checks the session cookie before routing. Every route except `GET /health` and the `/auth/...` routes returns 401 `authentication_required` without a valid session. It then checks the route permission against the roles in the session and returns 403 `role_required` when the role is not allowed.
3. The API validates the body and path identifiers.
4. The owning module reads or writes SQLite, the workspace, Git, GitHub, or Docker.
5. The API returns the stored result or a structured error.

A requirement submitted in plain English creates a task and can start the Architect Agent. Workflow execution then runs architecture, development, testing, Docker build, and container verification, and stops at human approval before deployment.

## Agents

The registered workflow agents are Architect, Developer, QA, and DevOps.

| Agent | Stage | Result |
|---|---|---|
| Architect | `ARCHITECTURE` | Architecture documentation, requirements, and acceptance criteria in `architecture.md`, `requirements.md`, and `acceptance-criteria.md` |
| Developer | `DEVELOPMENT` | Generated source files, package configuration, and defect repairs |
| QA | `TESTING` | Test plan, execution results, failure report, repair cycles, `test-plan.md`, `test-report.json`, and `defect-report.md` |
| DevOps | `DOCKER_BUILD` | Dockerfile, `.dockerignore`, `docker-compose.yml`, `docker-build-report.json`, and `deployment-report.md` |

Agent calls go through a provider-independent LLM interface. The default provider is `mock`. `openai-compatible` uses `LLM_BASE_URL`, `LLM_MODEL`, and `LLM_API_KEY`. Status responses do not include the API key. Before each call, the monitored provider sums stored estimated cost. When total spend reaches `LLM_COST_BUDGET_USD` (default 10.00 USD), the call stops with 429 `llm_budget_exceeded`.

Each agent run records task id, agent id, status, input references, output artifacts, errors, duration, and model usage when a model was called. Agent resource allocations mark an agent busy while work runs and are released when the work finishes.

## Workflow

The orchestrator owns workflow state. Agents return results to the orchestrator. Workflow execution runs through a LangGraph state graph with one node per stage and conditional routing from the stored workflow state.

```text
TASK_CREATED
→ ARCHITECTURE
→ DEVELOPMENT
→ TESTING
→ DOCKER_BUILD
→ CONTAINER_TEST
→ HUMAN_APPROVAL
→ DEPLOYMENT
→ COMPLETED
```

A workflow advances only to the next state. Retries are limited to three attempts, after which human intervention is required. A stage that exceeds `WORKFLOW_TIMEOUT_MS` is marked timed out. Recovery resumes an unfinished workflow from stored state, or restores a stage stopped by timeout or the retry limit. Deployment stays blocked until a human approves the workflow. Automated repair cycles stop after three attempts.

Workflow execution can run one workflow, run several workflows in parallel, or process queued workflows in submission order. `MAX_CONCURRENT_WORKFLOWS` limits how many workflows may run at once. The default limit is 2.

## Persistence

SQLite stores factory state at `data/factory.sqlite` unless `DATABASE_PATH` is set. The store uses `node:sqlite`.

Stored records include projects, tasks, agent runs, workflow state, workflow history, GitHub repository links, published branches, pull requests, registry pushes, staging deployments, deployment verification, deployment history, agent resource allocations, queued workflow executions, and model usage events.

Generated application files live outside SQLite, under the workspace root. The default root is `data/workspaces`.

## Workspaces and Git

Each project task has an isolated workspace at `<workspaceRoot>/<projectId>/<taskId>`. Workspace paths accept only safe identifiers, and generated file paths must stay inside that workspace.

The Developer Agent writes source files into the workspace. The DevOps Agent writes Docker files into the same workspace. Each workspace is its own Git repository. Generated work is committed locally on `feature/generated-application` with the identity Maigha Agent Factory / factory@local.

`GET /projects/:id/workspaces` lists one project's workspaces. `GET /workspaces` lists workspaces across projects.

## Docker and deployment

Docker operations are performed by the backend.

- A generated image is built from the task workspace.
- The application container is started with memory, CPU, and process limits, and published on a host port.
- A generated application can also be started with Docker Compose from its `docker-compose.yml`, published on `127.0.0.1` using an allocated host port.
- Workflow container verification starts the generated application with Docker Compose when `docker-compose.yml` is present, then checks health and captures logs from that Compose container.
- Health verification checks that the container serves Hello Maigha AI Factory.
- Container logs are captured with the image tag.
- A built image can be pushed to the configured Docker registry.
- After approval, the application can be deployed to a staging container.
- Staging verification records whether the deployment is running and healthy.
- Registry pushes, staging deployments, and verification results are stored as deployment history.

Production deployment is outside the agent workflow. Agents do not receive production credentials.

## GitHub

`GITHUB_TOKEN` or `GH_TOKEN` authenticates GitHub requests. Status responses do not include the token. A project can link an existing repository or create a repository, which is private by default. Generated work can be published to `feature/<taskId>`, and a pull request can be opened from that branch into the repository default branch.

## Authentication

`GET /auth/login` starts an OpenID Connect authorization code flow with PKCE S256, a one-time state value, and a nonce. The API stores the pending code verifier, nonce, and state in memory, and sets a short-lived `maf_auth_state` cookie. `GET /auth/callback` checks the state against the pending record and the cookie, exchanges the code for an ID token at the provider token endpoint, checks the ID token signature and claims, creates an opaque session, sets the `maf_session` cookie, and redirects to `DASHBOARD_URL`. `GET /auth/session` reports the current session and its CSRF token. `POST /auth/logout` removes the session and clears the cookie.

Provider tokens are not sent to the browser. Sessions live in API memory, so a restart ends them. When OIDC login is configured, every route except `GET /health` and the `/auth/...` routes requires a valid session. Roles come from the ID token claim named by `OIDC_ROLES_CLAIM` (default `roles`) and map to read, operate, approve, release, and admin permissions. The API checks the route permission before routing. A workflow records the subject of the signed-in user who created it as `submittedBy`. With `APPROVAL_SEPARATION_OF_DUTIES` set to `true` (the default), that user cannot approve the workflow and receives 403 `separation_of_duties`. Every response includes an `x-request-id` header. Approval and rejection history events record `actorSubject`, `actorEmail`, `actorRole`, `requestId`, `sourceIp`, and `reason`. Workflow history events and deployment history events caused by an HTTP request record the actor, role, request ID, and source IP. When signed in, state-changing requests must send the session CSRF token in `x-csrf-token`, or they get 403 `csrf_token_invalid`. CORS headers go only to the origin of `DASHBOARD_URL`; other origins get 403 `origin_not_allowed` for state-changing requests. Expired sessions get 401 `authentication_required` and the session cookie is cleared. The dashboard loads `GET /api/auth/session`, shows a sign-in gate when login is configured and no session exists, sends the CSRF token on state-changing requests, shows the signed-in user, roles, allowed actions, and session end time, and has a Sign out button. Action controls in Projects, Deployments, Manual requests, and workflow action panels are shown only when the role has the needed permission. Without OIDC configuration, the API stays open on loopback as in the local baseline.

## Monitoring

Model completions record input tokens, output tokens, total tokens, and estimated cost. Totals are available for the factory, a project, a task, and an agent. The model cost budget `LLM_COST_BUDGET_USD` stops new model calls when total estimated spend reaches the configured limit. `GET /usage` reports `costBudgetUsd`, `budgetReached`, and `remainingBudgetUsd`.

Agent performance metrics summarize stored runs for each registered agent, including success rate, duration, token usage, and estimated cost. Metrics can be read for all agents, one agent, one project, or one task.

## Dashboard

The dashboard is a React and Vite application styled with Tailwind CSS. It displays backend health, manages projects, shows isolated project workspaces, shows development task status, workflow progress, live workflow status, agent status, agent resource usage, queued workflow executions, concurrent workflow capacity, workflow recovery status, workflow execution history, workflow timeout status, workflow dependency status, workflow approval status, running workflow executions, one workflow record by id, workflow retry status, workflow advance, workflow stage start, workflow human intervention, workflow retry count, workflow timed out, workflow completed, workflow waiting approval, workflow approved, workflow rejected, workflow approval required, workflow no approval decision, workflow recorded approval decision, workflow can advance, workflow blocked advance, workflow current state, workflow created time, workflow last updated, workflow identifiers, workflow identifier, project identifier, task identifier, task title, task description, task status, task created time, task last updated, task workflow presence, task workflow state, task approval status, task waiting for approval, task approved, task rejected, task approval required, task no approval decision, task recorded approval decision, task can advance, task blocked advance, task workflow timed out, task workflow completed, task workflow human intervention, task workflow retry count, task workflow stage start, task workflow retry status, task workflow timeout status, task workflow dependency status, task workflow advance, task workflow retry, task workflow recovery, task workflow approval, task workflow rejection, current tasks, agent logs, generated artifacts, QA test results, Docker image information, container health, container logs, Docker Compose start results, deployment approval controls, registry push status, staging deployment status, staging verification results, deployment history, GitHub connection status and the repository linked to a project, published feature branch and pull request status, workflow execution, model provider configuration with execution limits, model usage and cost, agent performance metrics, and manual factory requests.

The dashboard calls `/api/...` on port 3801. Vite forwards those requests to the API on port 3800.

## Boundaries

- Generated files stay inside the task workspace.
- Shell and Docker operations are performed by controlled backend services.
- Secrets stay in environment variables and are omitted from status responses.
- Human approval is required before staging deployment.
- The factory does not deploy directly to production.
- Kubernetes, microservices, Redis, and Kafka are outside this architecture.
