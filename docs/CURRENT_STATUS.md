# Current status

Last updated: 2026-12-23

## Position

| Item | Value |
|---|---|
| Milestone | 14 — Cost guardrail (complete) |
| Last completed task | 14.1 — Add a cost budget cap that stops model calls when estimated spend reaches a limit |
| Next task | None — Milestone 14 is complete |
| Milestone 11 complete | Yes |
| Milestone 12 complete | Yes |
| Milestone 13 complete | Yes |
| Milestone 14 complete | Yes |
| Milestone 0 complete | Yes |
| Milestone 1 complete | Yes |
| Milestone 2 complete | Yes |
| Milestone 3 complete | Yes |
| Milestone 4 complete | Yes |
| Milestone 5 complete | Yes |
| Milestone 6 complete | Yes |
| Milestone 7 complete | Yes |
| Milestone 8 complete | Yes |
| Milestone 9 complete | Yes |
| Milestone 10 complete | Yes |
| Application runnable | Yes. API on `127.0.0.1:3800`, dashboard on `127.0.0.1:3801`, generated applications on `127.0.0.1:3802`. Local Docker registry verification uses `127.0.0.1:3803`. Staging deployments use `127.0.0.1:3804` |
| Health endpoint | `GET /health` |
| Auth API | `GET /auth/session`, `GET /auth/login`, `GET /auth/callback`, `POST /auth/logout` |
| Settings API | `GET /settings` |
| Agent API | `GET /agents`, `GET /agents/:id`, `GET /agents/resources`, `GET /agents/:id/resources`, `GET /agents/:id/usage`, `GET /agents/performance`, `GET /agents/:id/performance` |
| Usage API | `GET /usage`, `GET /usage/events`, `GET /projects/:id/usage`, `GET /projects/:id/tasks/:taskId/usage` |
| Workflow API | `POST /projects/:id/tasks/:taskId/workflow`, `GET /projects/:id/tasks/:taskId/workflow`, `GET /workflows/:id`, `GET /workflows/:id/dependencies`, `POST /workflows/:id/advance`, `POST /workflows/:id/retry`, `GET /workflows/:id/timeout`, `GET /workflows/:id/history`, `GET /workflows/recovery`, `GET /workflows/:id/recovery`, `POST /workflows/:id/recover`, `GET /workflows/:id/approval`, `POST /workflows/:id/approve`, `POST /workflows/:id/reject`, `POST /workflows/:id/execute`, `POST /workflows/execute`, `GET /workflows/executions`, `POST /workflows/queue`, `GET /workflows/queue`, `GET /workflows/queue/:id`, `POST /workflows/queue/process`, `GET /workflows/concurrency` |
| Project API | `POST /projects`, `GET /projects`, `GET /projects/:id`, `GET /projects/:id/workspaces`, `GET /workspaces`, `GET /projects/:id/performance`, `GET /projects/:id/tasks/:taskId/performance` |
| Task API | `GET /projects/:id/tasks`, `POST /projects/:id/tasks`, `PATCH /tasks/:id` |
| Requirement API | `POST /projects/:id/requirements` |
| LLM API | `GET /llm/status`, `POST /llm/complete` |
| Architect API | `POST /projects/:id/tasks/:taskId/architect`, `GET /projects/:id/tasks/:taskId/architect`, `GET /agent-runs/:id` |
| Developer API | `POST /projects/:id/tasks/:taskId/developer`, `GET /projects/:id/tasks/:taskId/workspace`, `POST /projects/:id/tasks/:taskId/run` |
| QA API | `POST /projects/:id/tasks/:taskId/qa`, `GET /projects/:id/tasks/:taskId/qa`, `POST /projects/:id/tasks/:taskId/qa/execute`, `GET /projects/:id/tasks/:taskId/qa/execute`, `POST /projects/:id/tasks/:taskId/qa/report`, `GET /projects/:id/tasks/:taskId/qa/report`, `POST /projects/:id/tasks/:taskId/qa/defects`, `GET /projects/:id/tasks/:taskId/qa/defects`, `POST /projects/:id/tasks/:taskId/qa/repair`, `GET /projects/:id/tasks/:taskId/qa/repair` |
| DevOps API | `POST /projects/:id/tasks/:taskId/devops`, `GET /projects/:id/tasks/:taskId/devops`, `POST /projects/:id/tasks/:taskId/docker/build`, `GET /projects/:id/tasks/:taskId/docker/build`, `POST /projects/:id/tasks/:taskId/docker/start`, `GET /projects/:id/tasks/:taskId/docker/start`, `POST /projects/:id/tasks/:taskId/docker/compose/start`, `GET /projects/:id/tasks/:taskId/docker/compose/start`, `POST /projects/:id/tasks/:taskId/docker/health`, `GET /projects/:id/tasks/:taskId/docker/health`, `POST /projects/:id/tasks/:taskId/docker/logs`, `GET /projects/:id/tasks/:taskId/docker/logs`, `POST /projects/:id/tasks/:taskId/docker/push`, `GET /projects/:id/tasks/:taskId/docker/push` |
| GitHub API | `GET /github/status`, `GET /github/repositories`, `POST /projects/:id/github`, `GET /projects/:id/github`, `POST /projects/:id/github/create`, `POST /projects/:id/tasks/:taskId/github/branch`, `GET /projects/:id/tasks/:taskId/github/branch`, `POST /projects/:id/tasks/:taskId/github/pull-request`, `GET /projects/:id/tasks/:taskId/github/pull-request` |
| Deployment API | `POST /projects/:id/tasks/:taskId/deploy/staging`, `GET /projects/:id/tasks/:taskId/deploy/staging`, `POST /projects/:id/tasks/:taskId/deploy/staging/verify`, `GET /projects/:id/tasks/:taskId/deploy/staging/verify`, `GET /projects/:id/tasks/:taskId/deploy/history`, `GET /projects/:id/deploy/history` |
| LLM provider | `mock` by default. `openai-compatible` uses `LLM_BASE_URL`, `LLM_MODEL`, and `LLM_API_KEY`. `LLM_MAX_TOKENS` (optional) sets the `max_tokens` output limit in each model request; when it is unset, the provider default applies. `LLM_COST_BUDGET_USD` defaults to 10.00 and stops new model calls with 429 `llm_budget_exceeded` when total estimated spend reaches the budget. `/usage` reports `costBudgetUsd`, `budgetReached`, and `remainingBudgetUsd`; `/settings` and `/llm/status` report `costBudgetUsd` |
| OIDC login | Not configured by default. `OIDC_ISSUER` and `OIDC_CLIENT_ID` enable login. `OIDC_CLIENT_SECRET`, `OIDC_REDIRECT_URI`, `OIDC_SCOPES`, `OIDC_ROLES_CLAIM`, `OIDC_SESSION_TTL_MS`, and `DASHBOARD_URL` are optional. When login is configured, every route except `GET /health` and the `/auth/...` routes requires a valid session. Roles come from the `OIDC_ROLES_CLAIM` claim (default `roles`) and are enforced in the API. A workflow records the signed-in submitter, and the submitter cannot approve it when `APPROVAL_SEPARATION_OF_DUTIES` is `true` (the default). Approval and rejection history events record the actor, role, request ID, source IP, and reason. Workflow and deployment history events record the actor, role, request ID, and source IP. State-changing requests while signed in need the session CSRF token in `x-csrf-token`. CORS headers go only to the origin of `DASHBOARD_URL`. Expired sessions get 401 and the cookie is cleared. The dashboard shows a sign-in gate when signed out, shows the user, roles, allowed actions, session end time, and a Sign out button, sends the CSRF token on state-changing requests, and shows action controls only when the role has the needed permission |
| Persistence | SQLite at `data/factory.sqlite` by default. Generated code is written under `data/workspaces/<projectId>/<taskId>` and committed on `feature/generated-application`. Docker files are written to the same workspace and committed there. Workflow state, workflow submitter, history, project GitHub repository links, published feature branch records, pull request records, Docker registry push records, staging deployment records, deployment verification records, deployment history, agent resource allocations, queued workflow executions, and model usage events are stored in the same database |
| Dashboard | Displays backend health, manages projects, shows isolated project workspaces, shows development task status, shows workflow progress, shows live workflow status, shows agent status, shows agent resource usage, shows queued workflow executions, shows concurrent workflow capacity, shows workflow recovery status, shows workflow execution history, shows workflow timeout status, shows workflow dependency status, shows workflow approval status, shows running workflow executions, shows one workflow record by id, shows workflow retry status, advances a selected workflow, shows the stage start time, shows whether a selected workflow requires human intervention, shows the retry count for a selected workflow, shows whether a selected workflow has timed out, shows whether a selected workflow is completed, shows whether a selected workflow is waiting for human approval, shows whether a selected workflow has been approved, shows whether a selected workflow has been rejected, shows whether approval is required for a selected workflow, shows whether a selected workflow has no approval decision, shows whether a selected workflow has a recorded approval decision, shows whether a selected workflow can advance, shows whether a selected workflow is blocked from advancing, shows the current state of a selected workflow, shows when a selected workflow was created, shows when a selected workflow was last updated, shows the project and task identifiers of a selected workflow, shows the workflow identifier of a selected task, shows the project identifier of a selected task, shows the task identifier of a selected task, shows the title of a selected task, shows the description of a selected task, shows the status of a selected task, shows when a selected task was created, shows when a selected task was last updated, shows whether a selected task has a workflow, shows the current workflow state of a selected task, shows the approval status of a selected task, shows whether a selected task is waiting for approval, shows whether a selected task has been approved, shows whether a selected task has been rejected, shows whether approval is required for a selected task, shows whether a selected task has no approval decision, shows whether a selected task has a recorded approval decision, shows whether a selected task can advance, shows whether a selected task is blocked from advancing, shows whether a selected task workflow has timed out, shows whether a selected task workflow is completed, shows whether a selected task workflow requires human intervention, shows the retry count of a selected task workflow, shows the stage start time of a selected task workflow, shows the workflow retry status of a selected task, shows the workflow timeout status of a selected task, shows the workflow dependency status of a selected task, advances a selected task workflow, retries a selected task workflow, recovers a selected task workflow, approves a selected task workflow, rejects a selected task workflow, executes a selected task workflow, queues a selected task workflow, creates a selected task workflow, creates and executes a selected task workflow, processes the next queued workflow, processes all queued workflows, shows whether any workflow is queued, shows whether any workflow queue item is running, shows whether any workflow queue item has completed, shows whether any workflow queue item has failed, shows the latest workflow queue item, shows the oldest workflow queue item, shows the workflow queue item count, shows whether the workflow queue is empty, shows the next queued workflow item, shows the running workflow queue item, shows the latest failed workflow queue error, shows the latest completed workflow queue result, shows workflow queue items in submission order, shows queued workflow queue items, shows completed workflow queue items, shows failed workflow queue items, shows running workflow queue items, shows one workflow queue item by id, shows workflow queue items for a selected project, shows workflow queue items for a selected task, shows workflow queue items for a selected workflow, shows the latest workflow queue item for a selected workflow, shows the oldest workflow queue item for a selected workflow, shows the workflow queue item count for a selected workflow, shows whether a selected workflow has no queue items, shows the next queued workflow item for a selected workflow, shows the running workflow queue item for a selected workflow, shows the latest failed workflow queue error for a selected workflow, shows the latest completed workflow queue result for a selected workflow, shows queued workflow queue items for a selected workflow, shows completed workflow queue items for a selected workflow, shows current tasks, shows agent logs, shows generated artifacts, shows QA test results, shows Docker image information, shows container health, shows container logs, shows Docker Compose start results, provides deployment approval controls, shows registry push status, shows staging deployment status, shows staging verification results, shows deployment history, shows GitHub connection status and the repository linked to a project, shows published feature branch and pull request status, operates workflow execution, shows model provider configuration and execution limits, shows model usage and cost, shows agent performance metrics, and runs manual factory requests |
| Git branch | `main` |
| Remote | `origin` → `https://github.com/MaighaInc/MaighaAgentFactory.git` |
| Visibility | Public |

## Completed

- TASK 0.1 inspected the workspace and development environment.
- TASK 0.2 created this project folder and the plan and status documents.
- TASK 0.3 initialized an independent Git repository on branch `main` and added `.gitignore`.
- The repository was published as public at `https://github.com/MaighaInc/MaighaAgentFactory`.
- TASK 0.4 added the TypeScript foundation, configuration loader, structured logger, and configuration tests.
- TASK 0.5 verified that the foundation installs, typechecks, builds, tests, and starts.
- TASK 1.1 added the Node.js API server and `GET /health`.
- TASK 1.2 added the React dashboard shell with basic navigation.
- TASK 1.3 connected the dashboard to backend health.
- TASK 2.1 added SQLite persistence and project create, list, and detail endpoints.
- TASK 2.2 added dashboard project creation, listing, and details.
- TASK 2.3 added development task creation, status updates, and dashboard task status display.
- TASK 3.1 added provider-independent LLM access and model configuration.
- TASK 3.2 created the Architect Agent and an endpoint that runs it for a project task.
- TASK 3.3 stored Architect Agent outputs and made them retrievable after restart.
- TASK 3.4 accepts a project requirement, creates a task, and stores generated architecture.
- TASK 4.1 created the Developer Agent, which reads stored architecture and generates source files and package configuration.
- TASK 4.2 saves generated code into an isolated workspace for each project task.
- TASK 4.3 initializes Git in each generated workspace and commits the generated source on a feature branch.
- TASK 4.4 runs the generated Hello World application and checks that it displays Hello Maigha AI Factory.
- TASK 5.1 created the QA Agent, which reads generated files and stores a test plan.
- TASK 5.2 executes the stored QA test plan against the generated application and stores the results.
- TASK 5.3 creates a QA failure report from stored execution results.
- TASK 5.4 returns QA defects to the Developer Agent, which repairs the generated files and commits them.
- TASK 5.5 runs controlled repair cycles, limited to three automated attempts, and repairs a basic application defect.
- TASK 6.1 created the DevOps Agent, which reads generated application files and stores a Dockerfile and `.dockerignore`.
- TASK 6.2 saves generated Docker files into the project workspace and commits them on `feature/generated-application`.
- TASK 6.3 builds a Docker image from the generated workspace and records the image tag and id.
- TASK 6.4 starts the generated application container and publishes it on the generated application port.
- TASK 6.5 verifies that the generated application container is running and serves Hello Maigha AI Factory.
- TASK 6.6 captures Docker logs from the generated application container and records the image tag with them.
- TASK 7.1 registers the Architect, Developer, QA, and DevOps agents as workflow participants.
- TASK 7.2 creates and stores workflow state for a project task, starting at `TASK_CREATED`.
- TASK 7.3 allows a workflow to advance only to the next state, so each stage depends on the previous one.
- TASK 7.4 records workflow retries, allows three retries, and then requests human intervention.
- TASK 7.5 marks a workflow stage as timed out after `WORKFLOW_TIMEOUT_MS` and blocks advance and retry.
- TASK 7.6 records workflow create, advance, retry, retry-limit, and timeout events and returns them as execution history.
- TASK 7.7 recovers a workflow from its stored state, and restores a stage stopped by timeout or the retry limit.
- TASK 7.8 holds a workflow at `HUMAN_APPROVAL` until a human approves it, and keeps deployment blocked after a rejection.
- TASK 7.9 executes a complete software development workflow through the orchestration engine, waiting for human approval before deployment.
- Milestone 7 acceptance passed: a complete software development workflow can execute through the orchestration engine.
- TASK 8.1 shows workflow progress on the dashboard, including the current state and completed stages.
- TASK 8.2 shows registered agents and the latest run status for a selected project task.
- TASK 8.3 shows unfinished development tasks across projects on the dashboard.
- TASK 8.4 shows stored agent logs for a selected project task.
- TASK 8.5 shows generated artifacts and their content for a selected project task.
- TASK 8.6 shows QA test results for a selected project task, including the latest overall result, each case, and earlier executions.
- TASK 8.7 shows Docker image information for a selected project task, including the latest build status, image tag, image id, build log, and earlier builds.
- TASK 8.8 shows deployment approval controls for a selected project task, including approve, reject, and continue after approval.
- TASK 8.9 operates workflow execution from the dashboard, including create and execute, execution steps, and continuation after approval.
- Milestone 8 acceptance passed: the complete agent workflow can be operated from the dashboard.
- TASK 9.1 integrates GitHub repositories by reporting status, listing repositories, linking an existing repository to a project, and creating a repository for a project.
- TASK 9.2 publishes generated work to the linked GitHub repository on `feature/<taskId>` and stores the branch, commit, and remote URL.
- TASK 9.3 opens a pull request from a published feature branch into the linked repository default branch and stores the pull request number, URL, state, head, base, and commit.
- TASK 9.4 pushes a built application image to the configured Docker registry and stores the registry, source image, registry image, image id, and digest.
- TASK 9.5 deploys an approved application to a staging container and stores the container, image, host port, and running state.
- TASK 9.6 verifies a staging deployment is running and serves Hello Maigha AI Factory, and stores the verification result.
- TASK 9.7 records registry pushes, staging deployments, and deployment verification results as deployment history.
- Milestone 9 acceptance passed: the platform can deliver a complete, tested application through an approval-controlled deployment workflow.
- TASK 10.1 lists isolated generated workspaces for each project and across projects.
- TASK 10.2 executes workflows for multiple projects in parallel.
- TASK 10.3 tracks agent resource allocations while agents run and reports idle, busy, and completed usage.
- TASK 10.4 queues workflow executions and processes them in submission order.
- TASK 10.5 limits concurrent workflow execution and rejects work that exceeds the configured limit.
- TASK 10.6 records model token usage and estimated cost for completions, projects, tasks, and agents.
- TASK 10.7 reports agent performance metrics for runs, duration, token usage, and estimated cost.
- Milestone 10 acceptance passed: Maigha Agent Factory can manage multiple software development projects.
- TASK 11.1 documents the runtime shape, modules, agents, workflow, persistence, workspaces, Docker, GitHub, monitoring, dashboard, and system boundaries.
- TASK 11.2 documents the chosen technologies and the reasons for them.
- TASK 11.3 documents the registered agents, their inputs, outputs, supporting steps, and limits.
- TASK 11.4 documents workflow states, execution, approval, retries, timeouts, recovery, queueing, and concurrency.
- TASK 11.5 documents workspace isolation, secret handling, container limits, approval, and the audit trail.
- TASK 11.6 documents startup, ports, configuration, common API errors, Docker, GitHub, and persistence checks.
- TASK 11.7 records the implemented platform changes for version 0.1.0.
- Milestone 11 acceptance passed: the architecture and supporting documents describe the implemented platform.
- TASK 12.1 shows model provider configuration and execution limits on the Settings page.
- TASK 12.2 shows model token usage and estimated cost on the dashboard.
- TASK 12.3 shows agent performance metrics on the Agents page.
- Milestone 12 acceptance passed: the dashboard shows model configuration, execution limits, model usage and cost, and agent performance.
- TASK 12.4 generates `docker-compose.yml` with the DevOps Agent and writes it into the task workspace.
- TASK 12.5 starts a generated application with Docker Compose on a local host port.
- TASK 12.6 shows stored container health for a selected project task on the Docker page.
- TASK 12.7 shows stored container logs for a selected project task on the Docker page.
- TASK 12.8 shows live workflow status on the Dashboard and Workflows pages.
- TASK 12.9 writes `architecture.md`, `requirements.md`, and `acceptance-criteria.md` for a successful Architect Agent run.
- TASK 12.10 writes `test-plan.md`, `test-report.json`, and `defect-report.md` for QA plan, execution, and defect reporting.
- TASK 12.11 writes `docker-build-report.json` and `deployment-report.md` for Docker builds and deployments.
- TASK 12.12 routes workflow execution through a LangGraph state graph while keeping the existing workflow behavior.
- TASK 12.13 starts generated workflow containers with Docker Compose when `docker-compose.yml` is present.
- TASK 12.14 shows stored Docker Compose start results on the Docker page and can start the selected application with Docker Compose.
- TASK 12.15 allows manual factory requests from the dashboard, including catalogued operations, all available reads, and custom local API requests.
- TASK 12.16 shows deployment history for a selected project and task on the Deployments page.
- TASK 12.17 shows staging deployment status on the Deployments page and can deploy the selected approved application to staging.
- TASK 12.18 shows staging verification results on the Deployments page and can verify the selected staging deployment.
- TASK 12.19 shows registry push status on the Deployments page and can push the selected built image.
- TASK 12.20 shows GitHub connection status and the repository linked to a project, and can link or create a repository for an unlinked project.
- TASK 12.21 shows published feature branch and pull request status on the GitHub page, and can publish a feature branch and open a pull request.
- TASK 12.22 shows isolated generated workspaces on the Projects page for each project and across projects.
- TASK 12.23 shows agent resource usage on the Agents page, including idle or busy status, active allocations, and completed usage.
- TASK 12.24 shows queued workflow executions on the Workflows page, and can queue or process workflows from the dashboard.
- TASK 12.25 shows concurrent workflow capacity on the Workflows page, including the maximum, running count, available slots, and workflows currently using capacity.
- TASK 12.26 shows workflow recovery status on the Workflows page, and can recover a selected workflow.
- TASK 12.27 shows workflow execution history on the Workflows page, including recorded events and selected event details.
- TASK 12.28 shows workflow timeout status on the Workflows page, including elapsed time, timeout, remaining time, and whether the current stage has timed out.
- TASK 12.29 shows workflow dependency status on the Workflows page, including the current state, the previous dependency, the next state, and whether the workflow can advance.
- TASK 12.30 shows workflow approval status on the Workflows page, including the current state, the approval decision, and whether approval is required.
- TASK 12.31 shows running workflow executions on the Workflows page, including the current state, project, and task.
- TASK 12.32 shows one workflow record by id on the Workflows page, including the stored state, project, task, retries, and approval.
- TASK 12.33 shows workflow retry status on the Workflows page, including the retry count, remaining retries, and whether another retry is allowed.
- TASK 12.34 advances a selected workflow from the Workflows page to the next state when that move is allowed.
- TASK 12.35 shows the stage start time for a selected workflow on the Workflows page, including how long the current stage has been running.
- TASK 12.36 shows whether a selected workflow requires human intervention on the Workflows page, including the reason when intervention is required.
- TASK 12.37 shows the retry count for a selected workflow on the Workflows page, including the retry limit and whether the count is unused, in use, or at the limit.
- TASK 12.38 shows whether a selected workflow has timed out on the Workflows page, including the current state and whether human intervention is required.
- TASK 12.39 shows whether a selected workflow is completed on the Workflows page, including the current state and approval status.
- TASK 12.40 shows whether a selected workflow is waiting for human approval on the Workflows page, including the current state and approval decision.
- TASK 12.41 shows whether a selected workflow has been approved on the Workflows page, including the current state and approval decision.
- TASK 12.42 shows whether a selected workflow has been rejected on the Workflows page, including the current state and approval decision.
- TASK 12.43 shows whether approval is required for a selected workflow on the Workflows page, including the current state and approval decision.
- TASK 12.44 shows whether a selected workflow has no approval decision on the Workflows page, including the current state and approval status.
- TASK 12.45 shows whether a selected workflow has a recorded approval decision on the Workflows page, including the current state and approval status.
- TASK 12.46 shows whether a selected workflow can advance on the Workflows page, including the current state, next state, and reason.
- TASK 12.47 shows whether a selected workflow is blocked from advancing on the Workflows page, including the current state, next state, and reason.
- TASK 12.48 shows the current state of a selected workflow on the Workflows page, including the step, approval status, and update time.
- TASK 12.49 shows when a selected workflow was created on the Workflows page, including the current state, update time, and approval status.
- TASK 12.50 shows when a selected workflow was last updated on the Workflows page, including the current state, created time, and approval status.
- TASK 12.51 shows the project and task identifiers of a selected workflow on the Workflows page, including the current state and approval status.
- TASK 12.52 shows the workflow identifier of a selected task on the Workflows page, including the current state and approval status.
- TASK 12.53 shows the project identifier of a selected task on the Workflows page, including the current state and approval status.
- TASK 12.54 shows the task identifier of a selected task on the Workflows page, including the current state and approval status.
- TASK 12.55 shows the title of a selected task on the Workflows page, including the task status, current state, and approval status.
- TASK 12.56 shows the description of a selected task on the Workflows page, including the task status, current state, and approval status.
- TASK 12.57 shows the status of a selected task on the Workflows page, including the current state and approval status.
- TASK 12.58 shows when a selected task was created on the Workflows page, including the updated time, task status, current state, and approval status.
- TASK 12.59 shows when a selected task was last updated on the Workflows page, including the created time, task status, current state, and approval status.
- TASK 12.60 shows whether a selected task has a workflow on the Workflows page, including the task status, current state, and approval status.
- TASK 12.61 shows the current workflow state of a selected task on the Workflows page, including the step, task status, and approval status.
- TASK 12.62 shows the approval status of a selected task on the Workflows page, including the task status and current state.
- TASK 12.63 shows whether a selected task is waiting for approval on the Workflows page, including the approval status, task status, and current state.
- TASK 12.64 shows whether a selected task has been approved on the Workflows page, including the approval status, task status, and current state.
- TASK 12.65 shows whether a selected task has been rejected on the Workflows page, including the approval status, task status, and current state.
- TASK 12.66 shows whether approval is required for a selected task on the Workflows page, including the approval status, task status, and current state.
- TASK 12.67 shows whether a selected task has no approval decision on the Workflows page, including the approval status, task status, and current state.
- TASK 12.68 shows whether a selected task has a recorded approval decision on the Workflows page, including the approval status, task status, and current state.
- TASK 12.69 shows whether a selected task can advance on the Workflows page, including the reason, next state, approval status, task status, and current state.
- TASK 12.70 shows whether a selected task is blocked from advancing on the Workflows page, including the reason, next state, approval status, task status, and current state.
- TASK 12.71 shows whether a selected task workflow has timed out on the Workflows page, including the timeout state, human intervention, elapsed time, timeout, stage start time, approval status, task status, and current state.
- TASK 12.72 shows whether a selected task workflow is completed on the Workflows page, including the completion state, human intervention, timed-out flag, approval status, task status, and current state.
- TASK 12.73 shows whether a selected task workflow requires human intervention on the Workflows page, including the reason, retry count, timed-out flag, approval status, task status, and current state.
- TASK 12.74 shows the retry count of a selected task workflow on the Workflows page, including the retry limit, used count, count status, approval status, task status, and current state.
- TASK 12.75 shows the stage start time of a selected task workflow on the Workflows page, including the elapsed time, created time, updated time, approval status, task status, and current state.
- TASK 12.76 shows the workflow retry status of a selected task on the Workflows page, including remaining retries, whether another retry is allowed, human intervention, timed-out flag, approval status, task status, and current state.
- TASK 12.77 shows the workflow timeout status of a selected task on the Workflows page, including whether the current stage is within the timeout or timed out, elapsed time, timeout, remaining time, human intervention, approval status, task status, and current state.
- TASK 12.78 shows the workflow dependency status of a selected task on the Workflows page, including the state it depends on, the next state, whether a next state exists, approval status, task status, and current state.
- TASK 12.79 advances a selected task workflow from the Workflows page when the next state is allowed, and shows whether that advance is ready, waiting for approval, timed out, or completed.
- TASK 12.80 retries a selected task workflow from the Workflows page when another retry is allowed, and shows the retry count, remaining retries, and whether another retry is allowed.
- TASK 12.81 recovers a selected task workflow from the Workflows page when recovery is available, and shows whether recovery can resume stored state, restore a stopped workflow, or is unavailable because the workflow is completed.
- TASK 12.82 approves a selected task workflow from the Workflows page when approval can be recorded, and shows whether approval is available, whether approval is required, and the current approval decision.
- TASK 12.83 rejects a selected task workflow from the Workflows page when rejection can be recorded, and shows whether rejection is available, whether approval is required, and the current approval decision.
- TASK 12.84 executes a selected task workflow from the Workflows page when execution is allowed, and shows whether execution is available, the execution reason, status, step count, and error.
- TASK 12.85 queues a selected task workflow from the Workflows page when the workflow is not already queued or running, and shows the queue status, result, and queue item.
- TASK 12.86 creates a selected task workflow from the Workflows page when the task does not already have a workflow, and shows whether creation is available and whether the task has a workflow.
- TASK 12.87 creates and executes a selected task workflow from the Workflows page when creation or execution is allowed, and shows the execution status, step count, and resulting state.
- TASK 12.88 processes the next queued workflow from the Workflows page when a queued workflow exists, and shows the queued count, next queue item, and processed result.
- TASK 12.89 processes all queued workflows from the Workflows page when a queued workflow exists, and shows the queued count, processed count, and last processed result.
- TASK 12.90 shows whether any workflow is queued on the Workflows page, including the queued count, running count, and next queued item.
- TASK 12.91 shows whether any workflow queue item is running on the Workflows page, including the running count, queued count, and running queue item.
- TASK 12.92 shows whether any workflow queue item has completed on the Workflows page, including the completed count, failed count, and latest completed queue item.
- TASK 12.93 shows whether any workflow queue item has failed on the Workflows page, including the failed count, completed count, and latest failed queue item.
- TASK 12.94 shows the latest workflow queue item on the Workflows page, including the item count, latest status, result, error, queue item, workflow, task, and project.
- TASK 12.95 shows the oldest workflow queue item on the Workflows page, including the item count, oldest status, result, error, queue item, workflow, task, and project.
- TASK 12.96 shows the workflow queue item count on the Workflows page, including the total, queued, running, completed, and failed counts.
- TASK 12.97 shows whether the workflow queue is empty on the Workflows page, including the queued, running, completed, and failed counts.
- TASK 12.98 shows the next queued workflow item on the Workflows page, including the queued count, next status, queue item, workflow, task, and project.
- TASK 12.99 shows the running workflow queue item on the Workflows page, including the running count, running status, queue item, workflow, task, and project.
- TASK 12.100 shows the latest failed workflow queue error on the Workflows page, including the failed count, error, queue item, workflow, task, and project.
- TASK 12.101 shows the latest completed workflow queue result on the Workflows page, including the completed count, result, queue item, workflow, task, and project.
- TASK 12.102 shows workflow queue items in submission order on the Workflows page, including the item count, first queue item, last queue item, and each item status.
- TASK 12.103 shows queued workflow queue items on the Workflows page, including the queued count, first queued item, last queued item, and each queued item.
- TASK 12.104 shows completed workflow queue items on the Workflows page, including the completed count, first completed item, last completed item, and each completed item.
- TASK 12.105 shows failed workflow queue items on the Workflows page, including the failed count, first failed item, last failed item, and each failed item.
- TASK 12.106 shows running workflow queue items on the Workflows page, including the running count, first running item, last running item, and each running item.
- TASK 12.107 shows one workflow queue item by id on the Workflows page, including the status, result, error, queue item, workflow, task, and project.
- TASK 12.108 shows workflow queue items for a selected project on the Workflows page, including the item count, queued, running, completed, and failed counts.
- TASK 12.109 shows workflow queue items for a selected task on the Workflows page, including the item count, queued, running, completed, and failed counts.
- TASK 12.110 shows workflow queue items for a selected workflow on the Workflows page, including the item count, queued, running, completed, and failed counts.
- TASK 12.111 shows the latest workflow queue item for a selected workflow on the Workflows page, including the status, result, error, and queue item.
- TASK 12.112 shows the oldest workflow queue item for a selected workflow on the Workflows page, including the status, result, error, and queue item.
- TASK 12.113 shows the workflow queue item count for a selected workflow on the Workflows page, including the queued, running, completed, and failed counts.
- TASK 12.114 shows whether a selected workflow has no queue items on the Workflows page, including the empty status and queued and running counts.
- TASK 12.115 shows the next queued workflow item for a selected workflow on the Workflows page, including the queued count, next status, queue item, workflow, task, and project.
- TASK 12.116 shows the running workflow queue item for a selected workflow on the Workflows page, including the running count, running status, queue item, workflow, task, and project.
- TASK 12.117 shows the latest failed workflow queue error for a selected workflow on the Workflows page, including the failed count, error, queue item, workflow, task, and project.
- TASK 12.118 shows the latest completed workflow queue result for a selected workflow on the Workflows page, including the completed count, result, queue item, workflow, task, and project.
- TASK 12.119 shows queued workflow queue items for a selected workflow on the Workflows page, including the queued count, first queued item, last queued item, and each queued item.
- TASK 12.120 shows completed workflow queue items for a selected workflow on the Workflows page, including the completed count, first completed item, last completed item, and each completed item.
- TASK 13.1 adds an OIDC/BFF login flow with PKCE, ID token validation, a state cookie, a session cookie, session lookup, and logout. API routes are not protected until TASK 13.2.
- TASK 13.2 requires a valid session on every API route except `/health` and the `/auth/...` routes when OIDC login is configured. A missing, unknown, or expired session returns 401 `authentication_required`. API routes stay open on loopback when OIDC login is not configured.
- TASK 13.3 adds the roles Viewer, Operator, Approver, Release manager, and Administrator from the OIDC roles claim and enforces read, operate, approve, release, and admin permissions in the API. A signed-in user without the permission gets 403 `role_required`.
- TASK 13.4 adds separation of duties for approval. A workflow records the subject of the signed-in user who created it as `submittedBy`. When `APPROVAL_SEPARATION_OF_DUTIES` is `true` (the default), that user cannot approve the workflow and gets 403 `separation_of_duties`. Rejection stays allowed.
- TASK 13.5 records the actor subject, actor email, actor role, request ID, source IP, and reason in approval history events. Every response includes an `x-request-id` header. Approval and rejection requests accept an optional reason with up to 500 characters. An invalid reason gets 400 `invalid_approval_reason`.
- TASK 13.6 records the actor subject, actor email, actor role, request ID, and source IP in workflow history events and deployment history events caused by a request.
- TASK 13.7 adds a session CSRF token, returned by `GET /auth/session` and required in `x-csrf-token` for state-changing requests while signed in (403 `csrf_token_invalid`). CORS headers go only to the origin of `DASHBOARD_URL`, and state-changing requests from other origins get 403 `origin_not_allowed`. Expired sessions return 401 `authentication_required` and clear the session cookie. Logout needs the CSRF token when a session exists.
- TASK 13.8 adds dashboard sign-in, sign-out, and role-aware controls. The dashboard loads `GET /api/auth/session`, shows a sign-in gate when login is configured and no session exists, shows the signed-in user, roles, allowed actions, session end time, and a Sign out button, sends the CSRF token on state-changing requests through `apiFetch`, and shows action controls only when the role has the needed permission.
- TASK 13.9 updates the security model and architecture documents. The architecture design document (v1.1) now describes OIDC/BFF sign-in, RBAC, separation of duties, audit actor fields, CSRF/CORS and dashboard controls as implemented, updates the security diagrams and rebuilds the HTML and PDF. The Hello World tutorial note and PDF are updated for optional OIDC sign-in.
- TASK 14.1 adds a model cost budget cap. `LLM_COST_BUDGET_USD` defaults to 10.00 USD and must be greater than 0. Before each model call, the monitored provider sums stored estimated cost across all usage events. When total spend reaches the budget, the call does not start and the API returns 429 `llm_budget_exceeded`. Direct completions and agent runs are blocked. `/usage` reports `costBudgetUsd`, `budgetReached`, and `remainingBudgetUsd`; `/settings` and `/llm/status` report `costBudgetUsd`.

## In progress

None.

## Next

Milestone 12 is complete. Milestone 13 is complete. Milestone 14 is complete. TASK 14.1 is complete. No Milestone 14 task is open.

A real model call still needs an LLM API key. The default mock provider does not.

Commit messages use the task number and describe what the commit contains, for example `TASK 12.80: Retry a selected task workflow from the dashboard`.

## Environment recorded on 2026-12-10

| Item | Result |
|---|---|
| Host | MaighaWin11Dev |
| OS | Windows 10.0.22631 |
| Node.js | v22.13.0 |
| npm | 11.14.1 |
| Git | 2.43.0.windows.1 |
| Cursor | 3.33.34 |
| Docker | 29.9.1, Docker Desktop |
| Docker Compose | v5.6.0 |
| WSL | Default version 2 |

## Open issues

| ID | Issue | Status |
|---|---|---|
| ENV-001 | No process-level LLM API key is set. Required before a real model call. The mock provider works without a key. | Open, deferred |
| ENV-005 | The GitHub login can create repositories but cannot delete them because the token lacks the `delete_repo` scope. Private repository `MaighaInc/maigha-factory-task-91-verify` remains from TASK 9.1 verification. It holds the TASK 9.2 feature branch `feature/1bcb90b9-c0a1-450c-9b75-3d542ea3ac6a`, the TASK 9.3 feature branch `feature/88544538-a163-449c-8512-aa7eade0d1d8`, the TASK 9.7 feature branch `feature/7cda376c-e606-4105-82b3-60b25fcac321`, the TASK 12.21 feature branch `feature/6537b40e-da58-42b9-835f-a126b7a5281a`, closed pull request 1, closed pull request 2, and closed pull request 3. | Open |
| ENV-002 | API port 3800, dashboard port 3801, generated application port 3802, local Docker registry port 3803, and staging application port 3804 are assigned. Recorded in `E:\MaiGit\docs\LOCAL_PORT_MAPPING.md`. | Resolved |
| ENV-003 | Six unused Docker volumes from earlier local projects remain, about 291 MB. Images were removed on request. | Open, optional cleanup |
| ENV-004 | Node.js reports that `node:sqlite` is experimental. The current create, list, detail, task, architect output, and reopen checks passed on Node v22.13.0. | Open, watch |
| DOC-001 | The architecture, technology decisions, agent specifications, workflow design, security model, troubleshooting, and changelog documents are written. | Resolved |

## Outstanding defects

None.

## How to review this project

Start the API:

```powershell
cd E:\mpee\products\agent-factory
npm install
npm run build
npm start
```

Execute a complete software development workflow:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/workflow
curl -Method POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/execute
curl -Method POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/approve
curl -Method POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/execute
```

Execution runs architecture, development, testing, Docker build, and container verification, then waits at `HUMAN_APPROVAL`. After approval, execution continues through deployment and finishes in `COMPLETED`. The stages are orchestrated by a LangGraph state graph.

Check GitHub repository integration:

```powershell
curl http://127.0.0.1:3800/github/status
curl http://127.0.0.1:3800/github/repositories
curl http://127.0.0.1:3800/projects/PROJECT_ID/github
```

Set `GITHUB_TOKEN` before these checks. The status response does not include the token.

Publish generated work to a feature branch:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/github/branch
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/github/branch
```

The project must already be linked to a repository, and the task must have a generated workspace. The remote branch is `feature/<taskId>`.

Open a pull request for a published feature branch:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/github/pull-request
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/github/pull-request
```

The feature branch must already be published. The pull request targets the linked repository default branch.

Push a built application image to a Docker registry:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/push
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/push
```

Set `DOCKER_REGISTRY` before the push. A successful image build is required first.

Start a generated application with Docker Compose:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/compose/start
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/compose/start
```

A generated `docker-compose.yml` is required. Compose publishes the application on `127.0.0.1` using an allocated host port.

Deploy an approved application to staging:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/staging
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/staging
```

The workflow must be approved before staging deployment. The staging application listens on `127.0.0.1:3804` unless `STAGING_APP_PORT` is set.

Verify a staging deployment:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/staging/verify
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/staging/verify
```

A staging deployment must exist before verification. A healthy result confirms the container is running and serves Hello Maigha AI Factory.

Read deployment history:

```powershell
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/history
curl http://127.0.0.1:3800/projects/PROJECT_ID/deploy/history
```

History records registry pushes, staging deployments, and deployment verification results. A task or project with no deployment events returns an empty list.

List isolated workspaces for multiple projects:

```powershell
curl http://127.0.0.1:3800/projects/PROJECT_ID/workspaces
curl http://127.0.0.1:3800/workspaces
```

Each project listing returns only that project's generated task workspaces. `GET /workspaces` returns the workspaces for every project.

Execute workflows for multiple projects in parallel:

```powershell
curl -Method POST http://127.0.0.1:3800/workflows/execute
curl http://127.0.0.1:3800/workflows/executions
```

Send `{ "workflowIds": ["WORKFLOW_ID", "WORKFLOW_ID"] }` to run those workflows at the same time. Concurrent generated applications use separate host ports.

Read agent resource usage:

```powershell
curl http://127.0.0.1:3800/agents/resources
curl http://127.0.0.1:3800/agents/architect/resources
```

Each agent reports whether it is idle or busy, the active allocation count, the completed allocation count, and the project and task currently using it.

Queue workflow executions:

```powershell
curl -Method POST http://127.0.0.1:3800/workflows/queue
curl http://127.0.0.1:3800/workflows/queue
curl -Method POST http://127.0.0.1:3800/workflows/queue/process
```

Queued workflows stay queued until the queue is processed. Processing runs the next queued workflow, or the remaining queued workflows when `all` is true.

Read concurrent workflow capacity:

```powershell
curl http://127.0.0.1:3800/workflows/concurrency
```

`MAX_CONCURRENT_WORKFLOWS` defaults to 2. Starting work that would exceed the limit returns `concurrency_limit_reached`. Queue processing that cannot start because the limit is reached leaves the item queued.

Read model cost and token usage:

```powershell
curl http://127.0.0.1:3800/usage
curl http://127.0.0.1:3800/usage/events
curl http://127.0.0.1:3800/projects/PROJECT_ID/usage
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/usage
curl http://127.0.0.1:3800/agents/architect/usage
```

Each model completion records token counts and an estimated cost. Agent calls are attributed to the project, task, and agent.

Read agent performance metrics:

```powershell
curl http://127.0.0.1:3800/agents/performance
curl http://127.0.0.1:3800/agents/architect/performance
curl http://127.0.0.1:3800/projects/PROJECT_ID/performance
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/performance
```

Each registered agent reports run counts, success rate, duration, token usage, and estimated cost.

In a second PowerShell window:

```powershell
cd E:\mpee\products\agent-factory
npm run dev:dashboard
```

Open `http://127.0.0.1:3801` and review live workflow status and current tasks on Dashboard. Choose Projects, create or open a project, then create a development task and change its status. The same page lists isolated generated workspaces for each project and across projects. Choose Agents, select a project and task, and review each agent's latest run status, performance metrics, and resource usage. Choose Workflows, select the project and task, create or execute the workflow, and review live status, the current state, stage progress, execution steps, queued workflow executions, concurrent workflow capacity, workflow recovery status, workflow execution history, workflow timeout status, workflow dependency status, workflow approval status, running workflow executions, one workflow record by id, workflow retry status, workflow advance, the stage start time, whether a selected workflow requires human intervention, the retry count for a selected workflow, whether a selected workflow has timed out, whether a selected workflow is completed, whether a selected workflow is waiting for human approval, whether a selected workflow has been approved, whether a selected workflow has been rejected, whether approval is required for a selected workflow, whether a selected workflow has no approval decision, whether a selected workflow has a recorded approval decision, whether a selected workflow can advance, whether a selected workflow is blocked from advancing, the current state of a selected workflow, when a selected workflow was created, when a selected workflow was last updated, the project and task identifiers of a selected workflow, the workflow identifier of a selected task, the project identifier of a selected task, the task identifier of a selected task, the title of a selected task, the description of a selected task, the status of a selected task, when a selected task was created, when a selected task was last updated, whether a selected task has a workflow, the current workflow state of a selected task, the approval status of a selected task, whether a selected task is waiting for approval, whether a selected task has been approved, whether a selected task has been rejected, whether approval is required for a selected task, whether a selected task has no approval decision, whether a selected task has a recorded approval decision, whether a selected task can advance, whether a selected task is blocked from advancing, whether a selected task workflow has timed out, whether a selected task workflow is completed, and whether a selected task workflow requires human intervention, and the retry count of a selected task workflow, and the stage start time of a selected task workflow, and the workflow retry status of a selected task, and the workflow timeout status of a selected task, and the workflow dependency status of a selected task, and advance a selected task workflow, and retry a selected task workflow, and recover a selected task workflow, and approve a selected task workflow, and reject a selected task workflow, and execute a selected task workflow, and queue a selected task workflow, and create a selected task workflow, and create and execute a selected task workflow, and process the next queued workflow, and process all queued workflows, and show whether any workflow is queued, and show whether any workflow queue item is running, and show whether any workflow queue item has completed, and show whether any workflow queue item has failed, and show the latest workflow queue item, and show the oldest workflow queue item, and show the workflow queue item count, and show whether the workflow queue is empty, and show the next queued workflow item, and show the running workflow queue item, and show the latest failed workflow queue error, and show the latest completed workflow queue result, and show workflow queue items in submission order, and show queued workflow queue items, and show completed workflow queue items, and show failed workflow queue items, and show running workflow queue items, and show one workflow queue item by id, and show workflow queue items for a selected project, and show workflow queue items for a selected task, and show workflow queue items for a selected workflow, and show the latest workflow queue item for a selected workflow, and show the oldest workflow queue item for a selected workflow, and show the workflow queue item count for a selected workflow, and show whether a selected workflow has no queue items, and show the next queued workflow item for a selected workflow, and show the running workflow queue item for a selected workflow, and show the latest failed workflow queue error for a selected workflow, and show the latest completed workflow queue result for a selected workflow, and show queued workflow queue items for a selected workflow, and show completed workflow queue items for a selected workflow. Choose Logs, select a project and task, and review stored agent logs. Choose Artifacts, select a project and task, and review generated artifacts and their content. Choose Tests, select a project and task, and review QA test results. Choose Docker, select a project and task, and review Docker image information, container health, and container logs. Choose Deployments, select a project and task, and review or decide deployment approval, then review registry push status, staging deployment status, staging verification results, and deployment history. Choose GitHub to review connection status, the repository linked to a project, and published feature branch and pull request status. Choose Usage to review model token usage and estimated cost. Choose Settings to review model provider configuration and execution limits.

Public repository: https://github.com/MaighaInc/MaighaAgentFactory
