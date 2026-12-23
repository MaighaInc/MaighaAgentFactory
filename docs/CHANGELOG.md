# Changelog

All notable platform changes are recorded here. The current package version is `0.1.0`.

## 0.1.0 — 2026-12-10

The first documented platform version. It accepts a plain-English requirement and can take that work through architecture, development, testing, Docker build, container verification, human approval, and approval-controlled staging deployment.

### Foundation

- Created the TypeScript project with strict mode, configuration loading, and structured JSON logs.
- Added the Node.js API on `127.0.0.1:3800` with `GET /health`.
- Added the React and Vite dashboard on `127.0.0.1:3801`, including backend health.

### Project management

- Persisted software projects and development tasks in SQLite.
- Managed projects, project details, development tasks, and task status from the dashboard.

### Agents

- Added provider-independent model access with a default `mock` provider and an `openai-compatible` provider.
- Added the Architect Agent, which produces architecture documentation and acceptance criteria and stores the result.
- Accepted a project requirement, created a task, and generated stored architecture.
- Added the Developer Agent, which generates source files and package configuration.
- Saved generated code in an isolated workspace for each project task and committed it on `feature/generated-application`.
- Ran the generated Hello World application and checked that it displays Hello Maigha AI Factory.
- Added the QA Agent, test plan execution, failure reports, defect return to the Developer Agent, and controlled repair cycles limited to three automated attempts.
- Added the DevOps Agent, which generates a Dockerfile and `.dockerignore`.
- Saved generated Docker files in the project workspace, built the application image, started the container, verified container health, and captured container logs.

### Orchestration

- Registered the Architect, Developer, QA, and DevOps agents as workflow participants.
- Stored workflow state starting at `TASK_CREATED` and allowed advance only to the next state.
- Limited workflow retries to three attempts, then required human intervention.
- Marked a stage timed out after `WORKFLOW_TIMEOUT_MS` and blocked advance and retry.
- Recorded workflow execution history and recovered unfinished workflows from stored state.
- Held deployment at `HUMAN_APPROVAL` until a human approved the workflow.
- Executed a complete software development workflow through the orchestration engine, waiting for human approval before deployment.

### Dashboard integration

- Showed workflow progress, agent status, current tasks, agent logs, generated artifacts, QA test results, Docker image information, and deployment approval controls.
- Operated workflow execution from the dashboard, including continuation after approval.

### GitHub and deployment

- Reported GitHub status, listed repositories, linked an existing repository, and created a private repository for a project.
- Published generated work to `feature/<taskId>` and opened a pull request into the linked repository default branch.
- Pushed a built application image to the configured Docker registry.
- Deployed an approved application to staging on `127.0.0.1:3804`, verified that the deployment serves Hello Maigha AI Factory, and recorded deployment history.

### Multiple projects

- Listed isolated workspaces for each project and across projects.
- Executed workflows for multiple projects in parallel.
- Tracked agent resource allocations while agents run.
- Queued workflow executions and processed them in submission order.
- Limited concurrent workflow execution with `MAX_CONCURRENT_WORKFLOWS`, default 2.
- Recorded model token usage and estimated cost.
- Reported agent performance metrics for runs, duration, token usage, and estimated cost.
- Added a model cost budget cap. `LLM_COST_BUDGET_USD` defaults to 10.00 USD. Before each model call, the API sums stored estimated cost; when total spend reaches the cap, the call does not start and returns 429 `llm_budget_exceeded`. `GET /usage` reports `costBudgetUsd`, `budgetReached`, and `remainingBudgetUsd`; `GET /settings` and `GET /llm/status` report `costBudgetUsd`.

### Documentation

- Documented architecture, technology decisions, agent specifications, workflow design, the security model, and troubleshooting.
- Recorded this changelog for the implemented platform.

### Operator settings

- Added `GET /settings` and a Settings page that shows model provider configuration and execution limits without secrets.
- Added dashboard views for model token usage and estimated cost.
- Added agent performance metrics to the Agents page.
- Generated `docker-compose.yml` with the DevOps Agent for each generated application.
- Started a generated application with Docker Compose on a local host port.
- Showed stored container health checks on the Docker page.
- Showed stored container logs on the Docker page.
- Showed live workflow status on the Dashboard and Workflows pages.
- Wrote named architecture documents `architecture.md`, `requirements.md`, and `acceptance-criteria.md`.
- Wrote named QA documents `test-plan.md`, `test-report.json`, and `defect-report.md`.
- Wrote named DevOps documents `docker-build-report.json` and `deployment-report.md`.
- Introduced LangGraph.js for workflow orchestration. Execution routes stage nodes through a state graph while keeping the existing workflow behavior.
- Started generated workflow containers with Docker Compose when `docker-compose.yml` is present.
- Showed stored Docker Compose start results on the Docker page and allowed a manual Compose start for the selected task.
- Allowed manual factory requests from the dashboard, including catalogued operations, all available reads, and custom local API requests.
- Showed deployment history for a selected project and task on the Deployments page.
- Showed staging deployment status on the Deployments page and allowed deploying the selected approved application to staging.
- Showed staging verification results on the Deployments page and allowed verifying the selected staging deployment.
- Showed registry push status on the Deployments page and allowed pushing the selected built image.
- Showed GitHub connection status and the repository linked to a project, and allowed linking or creating a repository for an unlinked project.
- Showed published feature branch and pull request status on the GitHub page, and allowed publishing a feature branch and opening a pull request.
- Showed isolated generated workspaces on the Projects page for each project and across projects.
- Showed agent resource usage on the Agents page, including idle or busy status, active allocations, and completed usage.
- Showed queued workflow executions on the Workflows page, and allowed queueing or processing workflows from the dashboard.
- Showed concurrent workflow capacity on the Workflows page, including the maximum, running count, available slots, and workflows currently using capacity.
- Showed workflow recovery status on the Workflows page, and allowed recovering a selected workflow.
- Showed workflow execution history on the Workflows page, including recorded events and selected event details.
- Showed workflow timeout status on the Workflows page, including elapsed time, timeout, and whether the current stage has timed out.
- Showed workflow dependency status on the Workflows page, including the current state, the previous dependency, and the next state.
- Showed workflow approval status on the Workflows page, including the current state, the approval decision, and whether approval is required.
- Showed running workflow executions on the Workflows page, including the current state, project, and task.
- Showed one workflow record by id on the Workflows page, including the stored state, project, task, retries, and approval.
- Showed workflow retry status on the Workflows page, including the retry count, remaining retries, and whether another retry is allowed.
- Advanced a selected workflow from the Workflows page to the next state when that move is allowed.
- Showed the stage start time for a selected workflow on the Workflows page, including how long the current stage has been running.
- Showed whether a selected workflow requires human intervention on the Workflows page, including the reason when intervention is required.
- Showed the retry count for a selected workflow on the Workflows page, including the retry limit and whether the count is unused, in use, or at the limit.
- Showed whether a selected workflow has timed out on the Workflows page, including the current state and whether human intervention is required.
- Showed whether a selected workflow is completed on the Workflows page, including the current state and approval status.
- Showed whether a selected workflow is waiting for human approval on the Workflows page, including the current state and approval decision.
- Showed whether a selected workflow has been approved on the Workflows page, including the current state and approval decision.
- Showed whether a selected workflow has been rejected on the Workflows page, including the current state and approval decision.
- Showed whether approval is required for a selected workflow on the Workflows page, including the current state and approval decision.
- Showed whether a selected workflow has no approval decision on the Workflows page, including the current state and approval status.
- Showed whether a selected workflow has a recorded approval decision on the Workflows page, including the current state and approval status.
- Showed whether a selected workflow can advance on the Workflows page, including the current state, next state, and reason.
- Showed whether a selected workflow is blocked from advancing on the Workflows page, including the current state, next state, and reason.
- Showed the current state of a selected workflow on the Workflows page, including the step, approval status, and update time.
- Showed when a selected workflow was created on the Workflows page, including the current state, update time, and approval status.
- Showed when a selected workflow was last updated on the Workflows page, including the current state, created time, and approval status.
- Showed the project and task identifiers of a selected workflow on the Workflows page, including the current state and approval status.
- Showed the workflow identifier of a selected task on the Workflows page, including the current state and approval status.
- Showed the project identifier of a selected task on the Workflows page, including the current state and approval status.
- Showed the task identifier of a selected task on the Workflows page, including the current state and approval status.
- Showed the title of a selected task on the Workflows page, including the task status, current state, and approval status.
- Showed the description of a selected task on the Workflows page, including the task status, current state, and approval status.
- Showed the status of a selected task on the Workflows page, including the current state and approval status.
- Showed when a selected task was created on the Workflows page, including the updated time, task status, current state, and approval status.
- Showed when a selected task was last updated on the Workflows page, including the created time, task status, current state, and approval status.
- Showed whether a selected task has a workflow on the Workflows page, including the task status, current state, and approval status.
- Showed the current workflow state of a selected task on the Workflows page, including the step, task status, and approval status.
- Showed the approval status of a selected task on the Workflows page, including the task status and current state.
- Showed whether a selected task is waiting for approval on the Workflows page, including the approval status, task status, and current state.
- Showed whether a selected task has been approved on the Workflows page, including the approval status, task status, and current state.
- Showed whether a selected task has been rejected on the Workflows page, including the approval status, task status, and current state.
- Showed whether approval is required for a selected task on the Workflows page, including the approval status, task status, and current state.
- Showed whether a selected task has no approval decision on the Workflows page, including the approval status, task status, and current state.
- Showed whether a selected task has a recorded approval decision on the Workflows page, including the approval status, task status, and current state.
- Showed whether a selected task can advance on the Workflows page, including the reason, next state, approval status, task status, and current state.
- Showed whether a selected task is blocked from advancing on the Workflows page, including the reason, next state, approval status, task status, and current state.
- Showed whether a selected task workflow has timed out on the Workflows page, including the timeout state, human intervention, elapsed time, timeout, stage start time, approval status, task status, and current state.
- Showed whether a selected task workflow is completed on the Workflows page, including the completion state, human intervention, timed-out flag, approval status, task status, and current state.
- Showed whether a selected task workflow requires human intervention on the Workflows page, including the reason, retry count, timed-out flag, approval status, task status, and current state.
- Showed the retry count of a selected task workflow on the Workflows page, including the retry limit, used count, count status, approval status, task status, and current state.
- Showed the stage start time of a selected task workflow on the Workflows page, including the elapsed time, created time, updated time, approval status, task status, and current state.
- Showed the workflow retry status of a selected task on the Workflows page, including remaining retries, whether another retry is allowed, human intervention, timed-out flag, approval status, task status, and current state.
- Showed the workflow timeout status of a selected task on the Workflows page, including whether the current stage is within the timeout or timed out, elapsed time, timeout, remaining time, human intervention, approval status, task status, and current state.
- Showed the workflow dependency status of a selected task on the Workflows page, including the state it depends on, the next state, whether a next state exists, approval status, task status, and current state.
- Advanced a selected task workflow from the Workflows page when the next state is allowed, and showed whether that advance is ready, waiting for approval, timed out, or completed.
- Retried a selected task workflow from the Workflows page when another retry is allowed, and showed the retry count, remaining retries, and whether another retry is allowed.
- Recovered a selected task workflow from the Workflows page when recovery is available, and showed whether recovery can resume stored state, restore a stopped workflow, or is unavailable because the workflow is completed.
- Approved a selected task workflow from the Workflows page when approval can be recorded, and showed whether approval is available, whether approval is required, and the current approval decision.
- Rejected a selected task workflow from the Workflows page when rejection can be recorded, and showed whether rejection is available, whether approval is required, and the current approval decision.
- Executed a selected task workflow from the Workflows page when execution is allowed, and showed whether execution is available, the execution reason, status, step count, and error.
- Queued a selected task workflow from the Workflows page when the workflow is not already queued or running, and showed the queue status, result, and queue item.
- Created a selected task workflow from the Workflows page when the task does not already have a workflow, and showed whether creation is available and whether the task has a workflow.
- Created and executed a selected task workflow from the Workflows page when creation or execution is allowed, and showed the execution status, step count, and resulting state.
- Processed the next queued workflow from the Workflows page when a queued workflow exists, and showed the queued count, next queue item, and processed result.
- Processed all queued workflows from the Workflows page when a queued workflow exists, and showed the queued count, processed count, and last processed result.
- Showed whether any workflow is queued on the Workflows page, including the queued count, running count, and next queued item.
- Showed whether any workflow queue item is running on the Workflows page, including the running count, queued count, and running queue item.
- Showed whether any workflow queue item has completed on the Workflows page, including the completed count, failed count, and latest completed queue item.
- Showed whether any workflow queue item has failed on the Workflows page, including the failed count, completed count, and latest failed queue item.
- Showed the latest workflow queue item on the Workflows page, including the item count, latest status, result, error, queue item, workflow, task, and project.
- Showed the oldest workflow queue item on the Workflows page, including the item count, oldest status, result, error, queue item, workflow, task, and project.
- Showed the workflow queue item count on the Workflows page, including the total, queued, running, completed, and failed counts.
- Showed whether the workflow queue is empty on the Workflows page, including the queued, running, completed, and failed counts.
- Showed the next queued workflow item on the Workflows page, including the queued count, next status, queue item, workflow, task, and project.
- Showed the running workflow queue item on the Workflows page, including the running count, running status, queue item, workflow, task, and project.
- Showed the latest failed workflow queue error on the Workflows page, including the failed count, error, queue item, workflow, task, and project.
- Showed the latest completed workflow queue result on the Workflows page, including the completed count, result, queue item, workflow, task, and project.
- Showed workflow queue items in submission order on the Workflows page, including the item count, first queue item, last queue item, and each item status.
- Showed queued workflow queue items on the Workflows page, including the queued count, first queued item, last queued item, and each queued item.
- Showed completed workflow queue items on the Workflows page, including the completed count, first completed item, last completed item, and each completed item.
- Showed failed workflow queue items on the Workflows page, including the failed count, first failed item, last failed item, and each failed item.
- Showed running workflow queue items on the Workflows page, including the running count, first running item, last running item, and each running item.
- Showed one workflow queue item by id on the Workflows page, including the status, result, error, queue item, workflow, task, and project.
- Showed workflow queue items for a selected project on the Workflows page, including the item count, queued, running, completed, and failed counts.
- Showed workflow queue items for a selected task on the Workflows page, including the item count, queued, running, completed, and failed counts.
- Showed workflow queue items for a selected workflow on the Workflows page, including the item count, queued, running, completed, and failed counts.
- Showed the latest workflow queue item for a selected workflow on the Workflows page, including the status, result, error, and queue item.
- Showed the oldest workflow queue item for a selected workflow on the Workflows page, including the status, result, error, and queue item.
- Showed the workflow queue item count for a selected workflow on the Workflows page, including the queued, running, completed, and failed counts.
- Showed whether a selected workflow has no queue items on the Workflows page, including the empty status and queued and running counts.
- Showed the next queued workflow item for a selected workflow on the Workflows page, including the queued count, next status, queue item, workflow, task, and project.
- Showed the running workflow queue item for a selected workflow on the Workflows page, including the running count, running status, queue item, workflow, task, and project.
- Showed the latest failed workflow queue error for a selected workflow on the Workflows page, including the failed count, error, queue item, workflow, task, and project.
- Showed the latest completed workflow queue result for a selected workflow on the Workflows page, including the completed count, result, queue item, workflow, task, and project.
- Showed queued workflow queue items for a selected workflow on the Workflows page, including the queued count, first queued item, last queued item, and each queued item.
- Showed completed workflow queue items for a selected workflow on the Workflows page, including the completed count, first completed item, last completed item, and each completed item.

- Added an OIDC/BFF login flow with PKCE at `GET /auth/login`, `GET /auth/callback`, `GET /auth/session`, and `POST /auth/logout`, with a state cookie and a `maf_session` cookie.
- Required a valid session on every API route except `GET /health` and the `/auth/...` routes when OIDC login is configured. Unauthenticated requests return 401 `authentication_required`.
- Added the roles Viewer, Operator, Approver, Release manager, and Administrator from the OIDC roles claim and enforced them in the API. A signed-in user without the route permission gets 403 `role_required`.
- Added separation of duties for approval. A workflow records the signed-in user who created it, and that user cannot approve the workflow when `APPROVAL_SEPARATION_OF_DUTIES` is `true` (the default). The API returns 403 `separation_of_duties`.
- Added approval history audit fields. Approval and rejection history events record the actor subject, actor email, actor role, request ID, source IP, and an optional reason. Every response includes an `x-request-id` header. An invalid reason returns 400 `invalid_approval_reason`.
- Added actor and request ID audit fields to workflow history events and deployment history events. Without login, the actor is `local`.
- Added CSRF protection, strict CORS, session expiry handling, and protected logout. Each session has a `csrfToken` returned by `GET /auth/session`; state-changing requests while signed in must send it in `x-csrf-token` or get 403 `csrf_token_invalid`. CORS headers go only to the origin of `DASHBOARD_URL`, and state-changing requests from other origins get 403 `origin_not_allowed`. Expired sessions get 401 `authentication_required` and the session cookie is cleared.
- Added dashboard sign-in, sign-out, and role-aware controls. The dashboard shows a sign-in gate when login is configured and no session exists, shows the user, roles, allowed actions, session end time, and a Sign out button, sends the CSRF token on state-changing requests, and shows action controls only when the role has the needed permission.
- Updated the security model and architecture documents. The architecture design document (v1.1) now describes OIDC/BFF sign-in, RBAC, separation of duties, audit actor fields, CSRF/CORS controls and dashboard sign-in as implemented, updates the related diagrams, and rebuilds the HTML and PDF. The Hello World tutorial note and PDF now describe optional OIDC sign-in.

### Current limits

- LangGraph.js orchestrates workflow execution. Workflow state, approval, retries, and recovery remain owned by the factory workflow engine.
- Workflow container verification starts the generated application with Docker Compose when `docker-compose.yml` is present. The Docker CLI start path remains available for an explicit container start.
- A real model call needs `LLM_API_KEY`. The mock provider works without a key.
- Agents do not deploy directly to production.
- Milestone 13 is complete. When OIDC login is not configured, API routes stay open on loopback. Sessions are kept in API memory and end when the API restarts.
- Model cost budget is checked before each model call and uses stored estimated cost. Calls already in progress can finish above the budget.
