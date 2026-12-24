# Maigha AI Agent Factory

Internal AI-powered software engineering platform. A requirement submitted in plain English is taken through architecture, development, testing, Docker build, container verification, and human approval before deployment.

The dashboard displays backend health, manages software projects stored in SQLite, shows isolated project workspaces, shows development task status, shows workflow progress, shows live workflow status, shows agent status, shows agent resource usage, shows queued workflow executions, shows concurrent workflow capacity, shows workflow recovery status, shows workflow execution history, shows workflow timeout status, shows workflow dependency status, shows workflow approval status, shows running workflow executions, shows one workflow record by id, shows workflow retry status, advances a selected workflow, shows the stage start time, shows whether a selected workflow requires human intervention, shows the retry count for a selected workflow, shows whether a selected workflow has timed out, shows whether a selected workflow is completed, shows whether a selected workflow is waiting for human approval, shows whether a selected workflow has been approved, shows whether a selected workflow has been rejected, shows whether approval is required for a selected workflow, shows whether a selected workflow has no approval decision, shows whether a selected workflow has a recorded approval decision, shows whether a selected workflow can advance, shows whether a selected workflow is blocked from advancing, shows the current state of a selected workflow, shows when a selected workflow was created, shows when a selected workflow was last updated, shows the project and task identifiers of a selected workflow, shows the workflow identifier of a selected task, shows the project identifier of a selected task, shows the task identifier of a selected task, shows the title of a selected task, shows the description of a selected task, shows the status of a selected task, shows when a selected task was created, shows when a selected task was last updated, shows whether a selected task has a workflow, shows the current workflow state of a selected task, shows the approval status of a selected task, shows whether a selected task is waiting for approval, shows whether a selected task has been approved, shows whether a selected task has been rejected, shows whether approval is required for a selected task, shows whether a selected task has no approval decision, shows whether a selected task has a recorded approval decision, shows whether a selected task can advance, shows whether a selected task is blocked from advancing, shows whether a selected task workflow has timed out, shows whether a selected task workflow is completed, shows whether a selected task workflow requires human intervention, shows the retry count of a selected task workflow, shows the stage start time of a selected task workflow, shows the workflow retry status of a selected task, shows the workflow timeout status of a selected task, shows the workflow dependency status of a selected task, advances a selected task workflow, retries a selected task workflow, recovers a selected task workflow, approves a selected task workflow, rejects a selected task workflow, executes a selected task workflow, queues a selected task workflow, creates a selected task workflow, creates and executes a selected task workflow, processes the next queued workflow, processes all queued workflows, shows whether any workflow is queued, shows whether any workflow queue item is running, shows whether any workflow queue item has completed, shows whether any workflow queue item has failed, shows the latest workflow queue item, shows the oldest workflow queue item, shows the workflow queue item count, shows whether the workflow queue is empty, shows the next queued workflow item, shows the running workflow queue item, shows the latest failed workflow queue error, shows the latest completed workflow queue result, shows workflow queue items in submission order, shows queued workflow queue items, shows completed workflow queue items, shows failed workflow queue items, shows running workflow queue items, shows one workflow queue item by id, shows workflow queue items for a selected project, shows workflow queue items for a selected task, shows workflow queue items for a selected workflow, shows the latest workflow queue item for a selected workflow, shows the oldest workflow queue item for a selected workflow, shows the workflow queue item count for a selected workflow, shows whether a selected workflow has no queue items, shows the next queued workflow item for a selected workflow, shows the running workflow queue item for a selected workflow, shows the latest failed workflow queue error for a selected workflow, shows the latest completed workflow queue result for a selected workflow, shows queued workflow queue items for a selected workflow, shows completed workflow queue items for a selected workflow, shows current tasks, shows agent logs, shows generated artifacts, shows QA test results, shows Docker image information, shows container health, shows container logs, shows Docker Compose start results, provides deployment approval controls, shows registry push status, shows staging deployment status, shows staging verification results, shows deployment history, shows GitHub connection status and the repository linked to a project, shows published feature branch and pull request status, operates workflow execution, and shows model provider configuration and execution limits, shows model usage and cost, shows agent performance metrics, and runs manual factory requests. The API can use a mock LLM provider or an OpenAI-compatible model endpoint, and it can link or create GitHub repositories for a project, publish generated work on a feature branch, open a pull request for that branch, push a built application image to a Docker registry, deploy an approved application to staging, verify the staging deployment, record deployment history, list isolated workspaces for multiple projects, execute workflows for multiple projects in parallel, track agent resource allocations, queue workflow executions, limit concurrent workflow execution, monitor model cost and token usage, report agent performance metrics, start a generated application with Docker Compose, orchestrate workflow execution with LangGraph.js, start generated workflow containers with Docker Compose, show Docker Compose start results, run manual factory requests, show deployment history, show staging deployment status, show staging verification results, show registry push status, show GitHub connection status with the repository linked to a project, show published feature branch and pull request status, show isolated project workspaces, show agent resource usage, show queued workflow executions, show concurrent workflow capacity, show workflow recovery status, show workflow execution history, show workflow timeout status, show workflow dependency status, show workflow approval status, show running workflow executions, show one workflow record by id, show workflow retry status, advance a selected workflow, show the stage start time, show whether a selected workflow requires human intervention, show the retry count for a selected workflow, show whether a selected workflow has timed out, show whether a selected workflow is completed, show whether a selected workflow is waiting for human approval, show whether a selected workflow has been approved, show whether a selected workflow has been rejected, show whether approval is required for a selected workflow, show whether a selected workflow has no approval decision, show whether a selected workflow has a recorded approval decision, show whether a selected workflow can advance, show whether a selected workflow is blocked from advancing, show the current state of a selected workflow, show when a selected workflow was created, show when a selected workflow was last updated, show the project and task identifiers of a selected workflow, show the workflow identifier of a selected task, show the project identifier of a selected task, show the task identifier of a selected task, show the title of a selected task, show the description of a selected task, show the status of a selected task, show when a selected task was created, show when a selected task was last updated, show whether a selected task has a workflow, show the current workflow state of a selected task, show the approval status of a selected task, show whether a selected task is waiting for approval, show whether a selected task has been approved, show whether a selected task has been rejected, and show whether approval is required for a selected task, and show whether a selected task has no approval decision, and show whether a selected task has a recorded approval decision, and show whether a selected task can advance, and show whether a selected task is blocked from advancing, and show whether a selected task workflow has timed out, and show whether a selected task workflow is completed, and show whether a selected task workflow requires human intervention, and show the retry count of a selected task workflow, and show the stage start time of a selected task workflow, and show the workflow retry status of a selected task, and show the workflow timeout status of a selected task, and show the workflow dependency status of a selected task, and advance a selected task workflow, and retry a selected task workflow, and recover a selected task workflow, and approve a selected task workflow, and reject a selected task workflow, and execute a selected task workflow, and queue a selected task workflow, and create a selected task workflow, and create and execute a selected task workflow, and process the next queued workflow, and process all queued workflows, and show whether any workflow is queued, and show whether any workflow queue item is running, and show whether any workflow queue item has completed, and show whether any workflow queue item has failed, and show the latest workflow queue item, and show the oldest workflow queue item, and show the workflow queue item count, and show whether the workflow queue is empty, and show the next queued workflow item, and show the running workflow queue item, and show the latest failed workflow queue error, and show the latest completed workflow queue result, and show workflow queue items in submission order, and show queued workflow queue items, and show completed workflow queue items, and show failed workflow queue items, and show running workflow queue items, and show one workflow queue item by id, and show workflow queue items for a selected project, and show workflow queue items for a selected task, and show workflow queue items for a selected workflow, and show the latest workflow queue item for a selected workflow, and show the oldest workflow queue item for a selected workflow, and show the workflow queue item count for a selected workflow, and show whether a selected workflow has no queue items, and show the next queued workflow item for a selected workflow, and show the running workflow queue item for a selected workflow, and show the latest failed workflow queue error for a selected workflow, and show the latest completed workflow queue result for a selected workflow, and show queued workflow queue items for a selected workflow, and show completed workflow queue items for a selected workflow.

## Current position

Milestone 12 is complete. Milestone 13 is complete: TASK 13.1 adds the OIDC/BFF login flow with PKCE and a session cookie. TASK 13.2 requires a valid session on every API route except `/health` when OIDC login is configured. TASK 13.3 adds the five roles from the OIDC roles claim and enforces them in the API. TASK 13.4 stops the user who created a workflow from approving it. TASK 13.5 records the actor, role, request ID, source IP, and reason in approval history. TASK 13.6 records the actor and request ID in workflow and deployment history. TASK 13.7 adds CSRF tokens for state-changing requests, strict CORS for the dashboard origin, session expiry handling, and protected logout. TASK 13.8 adds dashboard sign-in, sign-out, and role-aware controls. TASK 13.9 updates the security model and architecture documents, including the rebuilt architecture design PDF and Hello World tutorial PDF. Without OIDC login, the API stays open on loopback. The Settings page shows model provider configuration and execution limits. The API stops new model calls when estimated spend reaches `LLM_COST_BUDGET_USD`. The dashboard shows model usage and cost, and the Agents page shows agent performance metrics. The DevOps Agent generates `docker-compose.yml` for each generated application. The API can start that application with Docker Compose on a local host port. The Docker page shows container health, container logs, and Docker Compose start results for a selected project task. The Manual page runs factory operations by hand. The Deployments page shows deployment history, registry push status, staging deployment status, and staging verification results for a selected project and task. The GitHub page shows connection status, the repository linked to a project, and published feature branch and pull request status for a selected project task. The Projects page shows isolated generated workspaces for each project and across projects. The Agents page shows resource usage for each registered agent. The Workflows page shows queued workflow executions and can queue or process workflows. The same page shows concurrent workflow capacity, including the maximum, running count, available slots, and workflows currently using capacity. It also shows workflow recovery status and can recover a selected workflow. The same page shows workflow execution history for a selected task, including recorded events and selected event details. It also shows workflow timeout status for a selected task, including whether the current stage is within the timeout or timed out. The same page shows workflow dependency status for a selected task, including the current state, the state it depends on, and the next state. It also shows workflow approval status for a selected task, including whether approval is pending, approved, or rejected. The same page shows running workflow executions, including the current state, project, and task. It also shows one workflow record by id, including the stored state, project, task, retries, and approval. The same page shows workflow retry status, including the retry count, remaining retries, and whether another retry is allowed, and can retry the selected workflow. It also advances a selected workflow to the next state when that move is allowed. The same page shows the stage start time for a selected workflow, including how long the current stage has been running. It also shows whether a selected workflow requires human intervention, including the reason when intervention is required. The same page shows the retry count for a selected workflow, including the retry limit and whether the count is unused, in use, or at the limit. It also shows whether a selected workflow has timed out, including the current state and whether human intervention is required. The same page shows whether a selected workflow is completed, including the current state and approval status. It also shows whether a selected workflow is waiting for human approval, including the current state and approval decision. The same page shows whether a selected workflow has been approved, including the current state and approval decision. It also shows whether a selected workflow has been rejected, including the current state and approval decision. The same page shows whether approval is required for a selected workflow, including the current state and approval decision. It also shows whether a selected workflow has no approval decision, including the current state and approval status. The same page shows whether a selected workflow has a recorded approval decision, including the current state and approval status. It also shows whether a selected workflow can advance, including the current state, next state, and reason. The same page shows whether a selected workflow is blocked from advancing, including the current state, next state, and reason. It also shows the current state of a selected workflow, including the step, approval status, and update time. The same page shows when a selected workflow was created, including the current state, update time, and approval status. It also shows when a selected workflow was last updated, including the current state, created time, and approval status. The same page shows the project and task identifiers of a selected workflow, including the current state and approval status. It also shows the workflow identifier of a selected task, including the current state and approval status. The same page shows the project identifier of a selected task, including the current state and approval status. It also shows the task identifier of a selected task, including the current state and approval status. The same page shows the title of a selected task, including the task status, current state, and approval status. It also shows the description of a selected task, including the task status, current state, and approval status. The same page shows the status of a selected task, including the current state and approval status. It also shows when a selected task was created, including the updated time, task status, current state, and approval status. The same page shows when a selected task was last updated, including the created time, task status, current state, and approval status. It also shows whether a selected task has a workflow, including the task status, current state, and approval status. The same page shows the current workflow state of a selected task, including the step, task status, and approval status. It also shows the approval status of a selected task, including the task status and current state. The same page shows whether a selected task is waiting for approval, including the approval status, task status, and current state. It also shows whether a selected task has been approved, including the approval status, task status, and current state. The same page shows whether a selected task has been rejected, including the approval status, task status, and current state. It also shows whether approval is required for a selected task, shows whether a selected task has no approval decision, shows whether a selected task has a recorded approval decision, shows whether a selected task can advance, shows whether a selected task is blocked from advancing, and shows whether a selected task workflow has timed out, and shows whether a selected task workflow is completed, and shows whether a selected task workflow requires human intervention, and shows the retry count of a selected task workflow, and shows the stage start time of a selected task workflow, and shows the workflow retry status of a selected task, and shows the workflow timeout status of a selected task, and shows the workflow dependency status of a selected task, and advances a selected task workflow, and retries a selected task workflow, and recovers a selected task workflow, and approves a selected task workflow, and rejects a selected task workflow, and executes a selected task workflow, and queues a selected task workflow, and creates a selected task workflow, and creates and executes a selected task workflow, and processes the next queued workflow, and processes all queued workflows, and shows whether any workflow is queued, and shows whether any workflow queue item is running, and shows whether any workflow queue item has completed, and shows whether any workflow queue item has failed, and shows the latest workflow queue item, and shows the oldest workflow queue item, and shows the workflow queue item count, and shows whether the workflow queue is empty, and shows the next queued workflow item, and shows the running workflow queue item, and shows the latest failed workflow queue error, and shows the latest completed workflow queue result, shows workflow queue items in submission order, shows queued workflow queue items, shows completed workflow queue items, shows failed workflow queue items, shows running workflow queue items, shows one workflow queue item by id, shows workflow queue items for a selected project, shows workflow queue items for a selected task, shows workflow queue items for a selected workflow, shows the latest workflow queue item for a selected workflow, shows the oldest workflow queue item for a selected workflow, shows the workflow queue item count for a selected workflow, shows whether a selected workflow has no queue items, shows the next queued workflow item for a selected workflow, shows the running workflow queue item for a selected workflow, shows the latest failed workflow queue error for a selected workflow, shows the latest completed workflow queue result for a selected workflow, shows queued workflow queue items for a selected workflow, shows completed workflow queue items for a selected workflow, including the approval status, task status, and current state. The dashboard shows live workflow status. Workflow execution runs through LangGraph.js. Workflow container verification starts the generated application with Docker Compose when `docker-compose.yml` is present. The architecture and supporting documents describe the implemented platform. The API reports GitHub status, lists repositories for the configured owner, links an existing repository to a project, creates a private repository for a project, publishes generated work to `feature/<taskId>` on the linked repository, opens a pull request from that branch into the repository default branch, pushes a built application image to a Docker registry, deploys an approved application to staging, verifies that the staging deployment is running and serves Hello Maigha AI Factory, records deployment history for registry pushes, staging deployments, and verification results, lists isolated workspaces for each project and across projects, executes workflows for multiple projects in parallel, tracks agent resource allocations while agents run, queues workflow executions for processing in submission order, limits concurrent workflow execution, monitors model cost and token usage, and reports agent performance metrics.

See:

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — runtime shape, modules, and system boundaries
- [docs/TECHNOLOGY_DECISIONS.md](docs/TECHNOLOGY_DECISIONS.md) — chosen technologies and the reasons for them
- [docs/AGENT_SPECIFICATIONS.md](docs/AGENT_SPECIFICATIONS.md) — registered agents, inputs, outputs, and limits
- [docs/WORKFLOW_DESIGN.md](docs/WORKFLOW_DESIGN.md) — workflow states, execution, approval, and recovery
- [docs/SECURITY_MODEL.md](docs/SECURITY_MODEL.md) — isolation, secrets, approval, and deployment limits
- [docs/PHASE2_IAM_INTEGRATION.md](docs/PHASE2_IAM_INTEGRATION.md) — Maigha IAM mode: bearer tokens, organization and project context, scoped agents, execution history, and audit
- [docs/PHASE2_TEST_FROM_SCRATCH.md](docs/PHASE2_TEST_FROM_SCRATCH.md) — Phase 2 test steps from scratch
- [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) — startup, configuration, API errors, Docker, and GitHub checks
- [docs/CHANGELOG.md](docs/CHANGELOG.md) — platform changes recorded for the current version
- [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) — milestone roadmap and task sequence
- [docs/CURRENT_STATUS.md](docs/CURRENT_STATUS.md) — what is done, what is next, and open issues
- [docs/TASK_HISTORY.md](docs/TASK_HISTORY.md) — completed task log
- [docs/HELLO_WORLD_TUTORIAL.md](docs/HELLO_WORLD_TUTORIAL.md) ([PDF](docs/HELLO_WORLD_TUTORIAL.pdf)) — beginner step-by-step guide to build, test, approve, deploy, and verify the Hello World application

## Location

`E:\mpee\products\agent-factory`

Public repository: https://github.com/MaighaInc/MaighaAgentFactory

## Run the API

```powershell
cd E:\mpee\products\agent-factory
npm install
npm run typecheck
npm run build
npm test
npm start
```

The API listens on `http://127.0.0.1:3800`.

```powershell
curl http://127.0.0.1:3800/health
```

Create a project:

```powershell
curl -Method POST http://127.0.0.1:3800/projects -ContentType "application/json" -Body '{"name":"Hello Factory","description":"Build a Hello World web application."}'
curl http://127.0.0.1:3800/projects
```

Projects are stored in `data/factory.sqlite` unless `DATABASE_PATH` is set.

Check the configured LLM provider and request a completion:

```powershell
curl http://127.0.0.1:3800/llm/status
curl -Method POST http://127.0.0.1:3800/llm/complete -ContentType "application/json" -Body '{"messages":[{"role":"user","content":"Design Hello Factory"}]}'
```

`LLM_PROVIDER` defaults to `mock`. Set `LLM_PROVIDER=openai-compatible` and `LLM_API_KEY` in a local `.env` file to call an OpenAI-compatible endpoint. `LLM_MODEL`, `LLM_BASE_URL`, and `LLM_TIMEOUT_MS` select the model, endpoint, and timeout. `LLM_MAX_TOKENS` is an optional output token limit; when it is unset, the request has no `max_tokens` field and the provider default applies. `LLM_COST_BUDGET_USD` defaults to 10.00 and stops new model calls when total estimated cost reaches that value. Status responses do not include the API key.

Submit a requirement for a project. This creates a task, runs the Architect Agent, and stores the architecture:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/requirements -ContentType "application/json" -Body '{"requirement":"Build a Hello World web application displaying Hello Maigha AI Factory."}'
```

Run the Architect Agent for an existing project task:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/architect
```

The response includes the stored run id, architecture documentation, acceptance criteria, `architecture.md`, `requirements.md`, and `acceptance-criteria.md`. A successful run writes those documents into the task workspace.

```powershell
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/architect
curl http://127.0.0.1:3800/agent-runs/RUN_ID
```

Run the Developer Agent after architecture exists for the task:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/developer
```

The response includes generated files such as `package.json` and `server.js`. Those files are stored with the agent run and written to `data/workspaces/PROJECT_ID/TASK_ID`, or to `WORKSPACE_ROOT` when that value is set. The workspace is a Git repository, and the generated source is committed on `feature/generated-application`.

```powershell
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/workspace
curl http://127.0.0.1:3800/projects/PROJECT_ID/workspaces
curl http://127.0.0.1:3800/workspaces
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/run
```

Each project keeps its generated task workspaces under its own project directory. The project listing returns that project's workspaces, and `GET /workspaces` returns the workspaces for every project. Each entry includes the project id, task id, workspace path, file count, and whether Git is initialized. A project with no generated workspace returns an empty list.

The run starts the generated application on `127.0.0.1:3802`, or on `GENERATED_APP_PORT` when that value is set, checks the response, and stops the process.

Create a QA test plan after the Developer Agent has generated files:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/qa
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/qa
```

The response includes the stored run id, test cases, `test-plan.json`, and `test-plan.md`. A successful plan writes those files into the task workspace.

Execute the stored test plan:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/qa/execute
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/qa/execute
```

Execution checks `package.json`, starts the generated application, records each case result, and stores `test-results.json`, `test-results.md`, and `test-report.json`. A successful execution writes those files into the task workspace.

Create a failure report from the latest QA execution:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/qa/report
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/qa/report
```

The report lists failed cases with expected and actual results, or records that no defects were found. It is stored as `failure-report.json`, `failure-report.md`, and `defect-report.md`. A successful report writes those files into the task workspace.

Return defects from the latest failure report to the Developer Agent:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/qa/defects
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/qa/defects
```

The Developer Agent repairs the generated files, writes them to the task workspace, and commits the repair on `feature/generated-application`.

Run controlled repair cycles:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/qa/repair
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/qa/repair
```

The cycle tests the application, repairs defects, and retests, with at most three automated repairs. The result is stored as `repair-cycles.json` and `repair-cycles.md`.

Create Docker files after the Developer Agent has generated the application:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/devops
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/devops
```

The response includes the stored run id, `Dockerfile`, and `.dockerignore`. These files are stored with the agent run and written to the task workspace, then committed on `feature/generated-application`.

Build the generated application image:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/build
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/build
```

The build tags the image as `maigha-factory-<taskId>:latest` and stores the image id and build log. It also stores `docker-build-report.json` and writes that report into the task workspace.

Start the generated application container:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/start
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/start
```

The container is named `maigha-factory-<taskId>`, publishes container port 3802 on `127.0.0.1`, and records whether it is running.

Start the generated application with Docker Compose:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/compose/start
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/compose/start
```

A generated `docker-compose.yml` is required. Compose builds the task workspace, publishes the application on `127.0.0.1` using an allocated host port, and records whether the application is running and serves Hello Maigha AI Factory. The generated Compose file is left unchanged.

Verify the generated application container health:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/health
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/health
```

The health check confirms the container is running and that the published application serves Hello Maigha AI Factory.

Capture Docker logs from the generated application container:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/logs
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/logs
```

The log capture stores the container output and the image tag.

Push a built application image to a Docker registry:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/push
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/docker/push
```

`DOCKER_REGISTRY` names the registry host. The pushed image is tagged `<registry>/maigha-factory-<taskId>:latest`. `DOCKER_REGISTRY_USERNAME` and `DOCKER_REGISTRY_PASSWORD` are used when the registry requires login. The stored record includes the registry, source image, registry image, image id, and digest, and it does not include the password.

Deploy an approved application to staging:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/staging
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/staging
```

Staging deployment requires human approval. It uses the pushed registry image when one exists, otherwise the built image. The staging container is named `maigha-factory-staging-<taskId>` and is published on `127.0.0.1`, using `STAGING_APP_PORT` or port 3804. A staging deployment writes `deployment-report.md` into the task workspace. Approved workflow deployment also writes that report.

Verify a staging deployment:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/staging/verify
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/staging/verify
```

Verification confirms the staging container is running and that the deployed application serves Hello Maigha AI Factory. A healthy result is stored with the container, host port, status code, response body, and greeting check.

Read deployment history:

```powershell
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/history
curl http://127.0.0.1:3800/projects/PROJECT_ID/deploy/history
```

History records registry pushes, staging deployments, and deployment verification results in the order they were stored. Each event has a status of `succeeded` or `failed`. A task or project with no deployment events returns an empty list.

List the registered workflow agents:

```powershell
curl http://127.0.0.1:3800/agents
curl http://127.0.0.1:3800/agents/architect
```

The registry lists the Architect, Developer, QA, and DevOps agents with their workflow stages.

Read agent resource usage:

```powershell
curl http://127.0.0.1:3800/agents/resources
curl http://127.0.0.1:3800/agents/architect/resources
```

Each agent reports whether it is idle or busy, how many allocations are active, how many allocations have completed, and the project and task currently using it. An unknown agent returns `not_found`.

Create and read workflow state for a project task:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/workflow
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/workflow
curl http://127.0.0.1:3800/workflows/WORKFLOW_ID
```

A new workflow starts in `TASK_CREATED` and remains available after restart.

Advance a workflow only to the next state:

```powershell
curl http://127.0.0.1:3800/workflows/WORKFLOW_ID/dependencies
curl -Method POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/advance
```

Each stage depends on the previous state. A skipped state returns `dependency_not_met`.

Retry the current workflow stage:

```powershell
curl -Method POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/retry
```

A workflow allows three retries. A further retry returns `retry_limit_reached` and requests human intervention. Advancing to the next state resets the retry count.

Check whether the current workflow stage has timed out:

```powershell
curl http://127.0.0.1:3800/workflows/WORKFLOW_ID/timeout
```

The default timeout is 300000 ms and can be changed with `WORKFLOW_TIMEOUT_MS`. A timed-out stage requests human intervention and rejects advance and retry with `workflow_timed_out`.

Read workflow execution history:

```powershell
curl http://127.0.0.1:3800/workflows/WORKFLOW_ID/history
```

History records create, advance, retry, retry-limit, timeout, and recovery events, and remains available after restart.

Recover a workflow from its stored state:

```powershell
curl http://127.0.0.1:3800/workflows/recovery
curl http://127.0.0.1:3800/workflows/WORKFLOW_ID/recovery
curl -Method POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/recover
```

Recovery resumes an unfinished workflow at its stored state. A timed-out stage or a stage stopped by the retry limit is restored so advance and retry can continue. A completed workflow returns `recovery_not_available`.

Record a human approval decision:

```powershell
curl http://127.0.0.1:3800/workflows/WORKFLOW_ID/approval
curl -Method POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/approve
curl -Method POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/reject
```

A workflow that reaches `HUMAN_APPROVAL` waits with approval status `pending`. Advance then returns `approval_required` until the workflow is approved. A rejection keeps deployment blocked. Approval and rejection are accepted only while the workflow is at `HUMAN_APPROVAL`.

Execute a complete software development workflow:

```powershell
curl -Method POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/execute
curl -Method POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/approve
curl -Method POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/execute
```

Execution runs architecture, development, testing, Docker build, and container verification, then waits at `HUMAN_APPROVAL`. After approval, execution continues through deployment and finishes in `COMPLETED`. The stages are orchestrated by a LangGraph state graph.

Execute workflows for multiple projects in parallel:

```powershell
curl -Method POST http://127.0.0.1:3800/workflows/execute
curl http://127.0.0.1:3800/workflows/executions
```

`POST /workflows/execute` accepts `{ "workflowIds": ["WORKFLOW_ID", "WORKFLOW_ID"] }` and runs those workflows at the same time. Concurrent generated applications use separate host ports. A workflow that is already executing returns `execution_in_progress`. `GET /workflows/executions` returns the workflow ids that are currently running.

Queue workflow executions:

```powershell
curl -Method POST http://127.0.0.1:3800/workflows/queue
curl http://127.0.0.1:3800/workflows/queue
curl -Method POST http://127.0.0.1:3800/workflows/queue/process
curl http://127.0.0.1:3800/workflows/queue/QUEUE_ITEM_ID
```

`POST /workflows/queue` accepts `{ "workflowId": "WORKFLOW_ID" }` or `{ "workflowIds": ["WORKFLOW_ID", "WORKFLOW_ID"] }` and stores the workflows as queued. `POST /workflows/queue/process` runs the next queued workflow. `{ "all": true }` runs the remaining queued workflows in submission order. A workflow that is already queued or running returns `queue_item_active`.

Limit concurrent workflow execution:

```powershell
curl http://127.0.0.1:3800/workflows/concurrency
```

`MAX_CONCURRENT_WORKFLOWS` defaults to 2 and accepts an integer from 1 to 32. `GET /workflows/concurrency` returns the limit, the number of running workflows, the available slots, and the running workflow ids. Starting work that would exceed the limit returns `concurrency_limit_reached`. A workflow that is already running still returns `execution_in_progress`. Queue processing that cannot start because the limit is reached leaves the item queued and returns `concurrency_limit_reached`.

Monitor model cost and token usage:

```powershell
curl http://127.0.0.1:3800/usage
curl http://127.0.0.1:3800/usage/events
curl http://127.0.0.1:3800/projects/PROJECT_ID/usage
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/usage
curl http://127.0.0.1:3800/agents/architect/usage
```

Each model completion records input tokens, output tokens, total tokens, and an estimated cost. The mock provider estimates tokens from message and completion length. An OpenAI-compatible response uses reported token counts when they are present. `LLM_INPUT_COST_PER_MILLION` defaults to 0.15 and `LLM_OUTPUT_COST_PER_MILLION` defaults to 0.60. Agent calls are attributed to the project, task, and agent. A direct completion is recorded without that attribution. A missing project, task, or agent returns `not_found`.

Before each model call, the API sums the stored estimated cost across all usage events. When total spend reaches `LLM_COST_BUDGET_USD` (default 10.00 USD), the call does not start and returns 429 `llm_budget_exceeded`. `GET /usage` reports `costBudgetUsd`, `budgetReached`, and `remainingBudgetUsd`. `GET /settings` and `GET /llm/status` report `costBudgetUsd`. Raise `LLM_COST_BUDGET_USD` and restart the API to allow more spending.

Read agent performance metrics:

```powershell
curl http://127.0.0.1:3800/agents/performance
curl http://127.0.0.1:3800/agents/architect/performance
curl http://127.0.0.1:3800/projects/PROJECT_ID/performance
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/performance
```

Each registered agent reports run count, success and failure counts, success rate, total and average duration, project and task counts, token usage, estimated cost, and the latest run status. QA metrics include test execution, failure reports, and repair cycles. DevOps metrics include Docker build, start, health, and log capture. A missing project, task, or agent returns `not_found`.

Check GitHub access and manage project repositories:

```powershell
curl http://127.0.0.1:3800/github/status
curl http://127.0.0.1:3800/github/repositories
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/github -ContentType "application/json" -Body '{"owner":"MaighaInc","name":"MaighaAgentFactory"}'
curl http://127.0.0.1:3800/projects/PROJECT_ID/github
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/github/create -ContentType "application/json" -Body '{"name":"hello-factory","private":true}'
```

`GITHUB_TOKEN` or `GH_TOKEN` authenticates GitHub requests. `GITHUB_OWNER` defaults to `MaighaInc`, `GITHUB_API_URL` defaults to `https://api.github.com`, and `GITHUB_GIT_BASE_URL` defaults to `https://github.com`. Status responses do not include the token. A created repository is private unless `private` is set to false.

Publish generated work to a feature branch on the linked repository:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/github/branch
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/github/branch
```

The local workspace stays on `feature/generated-application`. The remote branch is `feature/<taskId>`, and the stored record includes the branch name, commit, and remote URL. The token is not stored in the remote URL.

Open a pull request for a published feature branch:

```powershell
curl -Method POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/github/pull-request
curl http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/github/pull-request
```

The feature branch is based on the repository default branch before the pull request is opened. The stored record includes the pull request number, title, URL, state, head, base, and commit. A second request returns the stored pull request. Docker registry support is left for a later task.

## OIDC login

The API has a Backend-for-Frontend (BFF) login flow with OpenID Connect. The browser receives only an opaque session cookie. Provider tokens stay on the server.

Set `OIDC_ISSUER` and `OIDC_CLIENT_ID` together to enable login. `OIDC_CLIENT_SECRET` is optional for a public PKCE client. `OIDC_REDIRECT_URI` defaults to `http://127.0.0.1:3801/api/auth/callback` and `DASHBOARD_URL` defaults to `http://127.0.0.1:3801`. `OIDC_SCOPES` defaults to `openid profile email`. `OIDC_SESSION_TTL_MS` defaults to 28800000 (8 hours).

| Route | Purpose |
|---|---|
| `GET /auth/login` | Start login. The API redirects to the provider with PKCE S256, state, and nonce, and sets a short-lived state cookie. |
| `GET /auth/callback` | Check state and the state cookie, exchange the code with the PKCE verifier, check the ID token, set the session cookie, and redirect to the dashboard. |
| `GET /auth/session` | Report whether login is configured, whether the caller is signed in, the user claims, the CSRF token, and the session expiry. |
| `POST /auth/logout` | End the session and clear the session cookie. When signed in, send the CSRF token. |

The session cookie is `maf_session`. It is `HttpOnly`, `SameSite=Lax`, and `Path=/`. It adds `Secure` when the redirect URI uses HTTPS.

When signed in, `GET /auth/session` also returns a `csrfToken`. Every state-changing request (`POST`, `PATCH`, `DELETE`) while signed in must send that value in the `x-csrf-token` header. A missing or wrong token returns 403 `csrf_token_invalid`. The logout route also needs the token when a session exists.

The API sends CORS headers only for the origin of `DASHBOARD_URL`. A request from another origin that changes state returns 403 `origin_not_allowed`. Preflight `OPTIONS` requests from another origin also return 403. A `GET` request from another origin gets no CORS headers.

A session ends at `expiresAt`, based on `OIDC_SESSION_TTL_MS`. The API then stops accepting the session cookie, returns 401 `authentication_required`, and clears the cookie.

Without `OIDC_ISSUER` and `OIDC_CLIENT_ID`, `GET /auth/session` reports `configured: false` and `GET /auth/login` returns `auth_not_configured`.

When `OIDC_ISSUER` and `OIDC_CLIENT_ID` are set, every API route except `GET /health` and the four `/auth/...` routes requires a valid session cookie. A missing, unknown, or expired session returns 401 `authentication_required` before routing. Without OIDC login, the API stays open on `127.0.0.1` as in the local baseline.

Roles come from the ID token claim named by `OIDC_ROLES_CLAIM`. The default claim name is `roles`. The claim can be a list or a space- or comma-separated string. Accepted values are `viewer`, `operator`, `approver`, `release_manager` (also `release-manager`), and `administrator` (also `admin`). Other values are ignored. Roles are checked in the API before routing, and a missing role returns 403 `role_required`.

| Role | Read routes | Run agents, workflows, and tasks | Queue, retry, recover | Approve or reject | Staging deploy and verify | Link or create GitHub repository |
|---|---|---|---|---|---|---|
| Viewer | Yes | No | No | No | No | No |
| Operator | Yes | Yes | Yes | No | No | No |
| Approver | Yes | No | No | Yes | No | No |
| Release manager | Yes | No | No | Yes | Yes | No |
| Administrator | Yes | Yes | Yes | Yes | Yes | Yes |

A workflow records the subject of the signed-in user who created it as `submittedBy`. With `APPROVAL_SEPARATION_OF_DUTIES` set to `true` (the default), that user cannot approve the workflow when OIDC login is configured. The approval attempt returns 403 `separation_of_duties`. Rejection stays allowed.

Every API response includes an `x-request-id` header. The API keeps a valid incoming `x-request-id` value (1 to 128 characters from letters, digits, `.`, `_`, `:`, and `-`), or generates a new id. `POST /workflows/:id/approve` and `POST /workflows/:id/reject` accept an optional JSON body `{ "reason": "..." }` with up to 500 characters. An invalid reason returns 400 `invalid_approval_reason`. The approval or rejection history event records `actorSubject`, `actorEmail`, `actorRole`, `requestId`, `sourceIp`, and `reason`. Without OIDC login, `actorSubject` is `local` and `actorRole` is `local`.

Workflow history events caused by a request (created, advanced, approval requested, retried, timed out, recovered) and deployment history events (registry pushed, staging deployed, deployment verified) also record `actorSubject`, `actorEmail`, `actorRole`, `requestId`, and `sourceIp`. Automated workflow execution events have empty actor fields.

A signed-in user with no accepted role can read `/health` and `/auth/session`, but every other API route returns 403 `role_required`.

The dashboard calls `GET /api/auth/session` on load. When OIDC login is configured and no session exists, the dashboard shows a sign-in gate with a link to `/api/auth/login`. When signed in, the header shows the user, roles, allowed actions, and session end time, plus a Sign out button that calls `POST /api/auth/logout` with the CSRF token. All dashboard API requests use `credentials: "same-origin"`, and state-changing requests send the `x-csrf-token` header. Action controls in Projects, Deployments, Manual requests, and the workflow action panels are shown only when the role has the needed permission. Without OIDC login, the dashboard stays open on loopback as before.

## Run the dashboard

Start the API first, then in a second PowerShell window:

```powershell
cd E:\mpee\products\agent-factory
npm run typecheck:dashboard
npm run test:dashboard
npm run build:dashboard
npm run dev:dashboard
```

Open `http://127.0.0.1:3801`.

Use Dashboard for backend health, live workflow status, and the current unfinished development tasks across projects. The live status updates automatically and lists running workflows. Use Projects to create a project, review the list, open project details, create development tasks, and update task status. The same page shows isolated generated workspaces across projects and for a selected project, including the workspace path, file count, Git state, and file names. Use Agents to review the registered agents, the latest run status for a selected project task, agent performance metrics, and agent resource usage, including idle or busy status, active allocations, and completed usage. Use Workflows to select a project task, create a workflow when one does not exist, execute the workflow, and view live status, the current state, stage progress, and execution steps. The selected workflow updates automatically while it runs. The same page shows queued workflow executions in submission order, with status, result, error, and timing details, and can queue the selected task workflow, process the next queued workflow, or process all queued workflows. It also shows concurrent workflow capacity, including the maximum, running count, available slots, capacity status, and workflow ids currently using capacity. The same page shows workflow recovery status, including workflows that need recovery, the recovery plan for a selected workflow, and the result of recovering that workflow. It also shows workflow execution history for a selected task, with recorded events in recorded order and details for a selected event. The same page shows workflow timeout status for a selected task, including elapsed time, timeout, remaining time, and whether human intervention is required. It also shows workflow dependency status for a selected task, including the current state, the previous dependency, the next state, and whether the workflow can advance. The same page shows workflow approval status for a selected task, including the current state, the approval decision, and whether approval is required. It also shows running workflow executions, including the current state, project, and task, and updates that list automatically. The same page shows one workflow record by id, including the stored state, project, task, retry count, and approval. It also shows workflow retry status for a selected task, including the retry count, remaining retries, and whether another retry is allowed, and can retry the selected workflow. The same page advances a selected workflow to the next state when that move is allowed. It also shows the stage start time for a selected workflow, including how long the current stage has been running. The same page shows whether a selected workflow requires human intervention, including the reason when intervention is required. It also shows the retry count for a selected workflow, including the retry limit and whether the count is unused, in use, or at the limit. The same page shows whether a selected workflow has timed out, including the current state and whether human intervention is required. It also shows whether a selected workflow is completed, including the current state and approval status. The same page shows whether a selected workflow is waiting for human approval, including the current state and approval decision. It also shows whether a selected workflow has been approved, including the current state and approval decision. The same page shows whether a selected workflow has been rejected, including the current state and approval decision. It also shows whether approval is required for a selected workflow, including the current state and approval decision. The same page shows whether a selected workflow has no approval decision, including the current state and approval status. It also shows whether a selected workflow has a recorded approval decision, including the current state and approval status. The same page shows whether a selected workflow can advance, including the current state, next state, and reason. It also shows whether a selected workflow is blocked from advancing, including the current state, next state, and reason. The same page shows the current state of a selected workflow, including the step, approval status, and update time. It also shows when a selected workflow was created, including the current state, update time, and approval status. The same page shows when a selected workflow was last updated, including the current state, created time, and approval status. It also shows the project and task identifiers of a selected workflow, including the current state and approval status. The same page shows the workflow identifier of a selected task, including the current state and approval status. It also shows the project identifier of a selected task, including the current state and approval status. The same page shows the task identifier of a selected task, including the current state and approval status. It also shows the title of a selected task, including the task status, current state, and approval status. The same page shows the description of a selected task, including the task status, current state, and approval status. It also shows the status of a selected task, including the current state and approval status. The same page shows when a selected task was created, including the updated time, task status, current state, and approval status. It also shows when a selected task was last updated, including the created time, task status, current state, and approval status. The same page shows whether a selected task has a workflow, including the task status, current state, and approval status. It also shows the current workflow state of a selected task, including the step, task status, and approval status. The same page shows the approval status of a selected task, including the task status and current state. It also shows whether a selected task is waiting for approval, including the approval status, task status, and current state. The same page shows whether a selected task has been approved, including the approval status, task status, and current state. It also shows whether a selected task has been rejected, including the approval status, task status, and current state. The same page shows whether approval is required for a selected task, shows whether a selected task has no approval decision, shows whether a selected task has a recorded approval decision, shows whether a selected task can advance, shows whether a selected task is blocked from advancing, and shows whether a selected task workflow has timed out, and shows whether a selected task workflow is completed, and shows whether a selected task workflow requires human intervention, and shows the retry count of a selected task workflow, and shows the stage start time of a selected task workflow, and shows the workflow retry status of a selected task, and shows the workflow timeout status of a selected task, and shows the workflow dependency status of a selected task, and advances a selected task workflow, and retries a selected task workflow, and recovers a selected task workflow, and approves a selected task workflow, and rejects a selected task workflow, and executes a selected task workflow, and queues a selected task workflow, and creates a selected task workflow, and creates and executes a selected task workflow, and processes the next queued workflow, and processes all queued workflows, and shows whether any workflow is queued, and shows whether any workflow queue item is running, and shows whether any workflow queue item has completed, and shows whether any workflow queue item has failed, and shows the latest workflow queue item, and shows the oldest workflow queue item, and shows the workflow queue item count, and shows whether the workflow queue is empty, and shows the next queued workflow item, and shows the running workflow queue item, and shows the latest failed workflow queue error, and shows the latest completed workflow queue result, shows workflow queue items in submission order, shows queued workflow queue items, shows completed workflow queue items, shows failed workflow queue items, shows running workflow queue items, shows one workflow queue item by id, shows workflow queue items for a selected project, shows workflow queue items for a selected task, shows workflow queue items for a selected workflow, shows the latest workflow queue item for a selected workflow, shows the oldest workflow queue item for a selected workflow, shows the workflow queue item count for a selected workflow, shows whether a selected workflow has no queue items, shows the next queued workflow item for a selected workflow, shows the running workflow queue item for a selected workflow, shows the latest failed workflow queue error for a selected workflow, shows the latest completed workflow queue result for a selected workflow, shows queued workflow queue items for a selected workflow, shows completed workflow queue items for a selected workflow, including the approval status, task status, and current state. Use Logs to select a project task and review stored agent logs. Use Artifacts to select a project task and review generated artifacts and their content. Use Tests to select a project task and review QA test results, including the latest overall result, each case, and earlier executions. Use Docker to select a project task and review Docker image information, including the latest build status, image tag, image id, build log, and earlier builds. The same page shows container health for a selected project task, including the latest status, health, container, host port, running state, HTTP status, greeting result, and earlier checks. It also shows container logs for a selected project task, including the latest status, container, image tag, startup result, captured logs, and earlier captures. Use Deployments to select a project task, review approval status, reject or approve deployment, and continue an approved deployment. Use GitHub to review connection status and the repository linked to a project, and to link or create a repository for an unlinked project. The same page shows published feature branch and pull request status for a selected project task, and can publish a feature branch or open a pull request. Use Usage to review model token usage, estimated cost, project usage, and recorded usage events. Use Settings to review the model provider, whether an API key is configured, and the current execution limits.

The dashboard requests `/api/health`, `/api/settings`, `/api/usage`, `/api/usage/events`, project usage routes, `/api/projects`, `/api/agents`, `/api/agents/performance`, agent performance routes, project performance routes, task performance routes, project task routes, task agent-run routes, task workspace routes, task workflow routes, workflow concurrency routes, running workflow routes, task QA execution routes, task Docker build routes, task Docker health routes, task Docker log routes, workflow approval routes, workflow execution routes, `/api/github/status`, project GitHub repository routes, and task GitHub branch and pull request routes, `/api/workspaces`, and project workspace routes, `/api/agents/resources`, agent resource routes, `/api/workflows/queue`, workflow queue item routes, workflow queue processing, `/api/workflows/concurrency`, `/api/workflows/recovery`, workflow recovery routes, workflow history routes, workflow timeout routes, workflow dependency routes, workflow approval routes, `/api/workflows/executions`, workflow record routes, workflow retry routes, workflow advance routes, workflow stage routes, workflow intervention routes, workflow retry count routes, workflow timed out routes, workflow completed routes, workflow waiting approval routes, workflow approved routes, workflow rejected routes, workflow approval required routes, workflow no approval decision routes, workflow recorded approval decision routes, workflow can advance routes, workflow blocked advance routes, workflow current state routes, workflow created time routes, workflow last updated routes, workflow identifier routes, selected-task workflow identifier routes, project identifier routes, task identifier routes, task title routes, task description routes, task status routes, and task created time routes, and task last updated routes, and task workflow presence routes, and task workflow state routes, which the Vite server proxies to the API on port 3800.

Copy `.env.example` to `.env` only when local overrides are needed. Do not commit `.env`.

## Working rule

One verified task at a time. The next task starts only after explicit confirmation.

Commit messages include the task number and a description of the change:

```text
TASK 12.11: Write named DevOps documents

Write `docker-build-report.json` and `deployment-report.md` for Docker builds and deployments.
```
