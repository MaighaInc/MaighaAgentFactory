# Implementation plan

Build one small, working piece at a time. Each task is explained, implemented, run, verified, documented, and then stopped until confirmation.

A milestone is complete only when its acceptance criteria pass.

## Milestone 0 — Environment and project foundation

Acceptance: a clean, working project foundation.

| Task | Name | Status |
|---|---|---|
| 0.1 | Inspect workspace and Windows development environment | Done |
| 0.2 | Create the project folder and documentation for plan and status tracking | Done |
| 0.3 | Initialize the Git repository | Done |
| 0.4 | Scaffold the TypeScript project foundation | Done |
| 0.5 | Verify that the initial application starts | Done |

Milestone 0 acceptance passed: the project foundation installs, typechecks, builds, tests, and starts.

## Milestone 1 — Basic dashboard and API

Acceptance: a working dashboard displaying backend health.

| Task | Name | Status |
|---|---|---|
| 1.1 | Create the Node.js backend health endpoint | Done |
| 1.2 | Create the React dashboard shell | Done |
| 1.3 | Connect the dashboard to backend health | Done |

Milestone 1 acceptance passed: the dashboard displays backend health.

Planned work: React dashboard, Node.js backend, REST API, health endpoint, basic navigation, dashboard connected to the backend.

## Milestone 2 — Project management

Acceptance: a software project can be created and managed from the dashboard.

| Task | Name | Status |
|---|---|---|
| 2.1 | Create and persist software projects | Done |
| 2.2 | Manage projects from the dashboard | Done |
| 2.3 | Create development tasks and display task status | Done |

Milestone 2 acceptance passed: a software project can be created and managed from the dashboard, including development tasks and task status.

Planned work: create projects, list projects, view project details, create development tasks, persist information in SQLite, display task status.

## Milestone 3 — First AI agent

Acceptance: an actual AI agent receives a task and produces usable architecture documentation.

| Task | Name | Status |
|---|---|---|
| 3.1 | Add provider-independent LLM access and model configuration | Done |
| 3.2 | Create the Architect Agent | Done |
| 3.3 | Store Architect Agent outputs | Done |
| 3.4 | Submit a project requirement and generate stored architecture | Done |

Milestone 3 acceptance passed: the Architect Agent receives a submitted requirement and produces usable architecture documentation.

Planned work: LLM provider abstraction, model configuration, Architect Agent, requirement submission, architecture and acceptance criteria generation, stored agent outputs.

## Milestone 4 — Developer Agent

Acceptance: AI generates a working Hello World application.

| Task | Name | Status |
|---|---|---|
| 4.1 | Create the Developer Agent | Done |
| 4.2 | Save generated code into an isolated project workspace | Done |
| 4.3 | Integrate Git for generated project workspaces | Done |
| 4.4 | Run the generated Hello World application | Done |

Milestone 4 acceptance passed: the generated Hello World application starts and displays Hello Maigha AI Factory.

Planned work: Developer Agent, isolated project workspace, read architect deliverables, generate source code and package configuration, save code artifacts, integrate Git.

## Milestone 5 — QA Agent

Acceptance: AI can build, test, identify, and repair a basic application defect.

| Task | Name | Status |
|---|---|---|
| 5.1 | Create the QA Agent | Done |
| 5.2 | Execute the QA test plan | Done |
| 5.3 | Create QA failure reports | Done |
| 5.4 | Return QA defects to the Developer Agent | Done |
| 5.5 | Run controlled repair cycles | Done |

Milestone 5 acceptance passed: a basic greeting defect is identified, repaired, and verified by QA.

Planned work: QA Agent, test plans, test execution, result capture, failure reports, defect return to the Developer Agent, controlled repair cycles.

## Milestone 6 — Docker and DevOps Agent

Acceptance: Hello World runs successfully inside Docker.

| Task | Name | Status |
|---|---|---|
| 6.1 | Create the DevOps Agent | Done |
| 6.2 | Save generated Docker files into the project workspace | Done |
| 6.3 | Build the generated application Docker image | Done |
| 6.4 | Start the generated application container | Done |
| 6.5 | Verify the generated application container health | Done |
| 6.6 | Capture Docker logs from the generated application container | Done |

Milestone 6 acceptance passed: the generated Hello World application runs inside Docker, serves Hello Maigha AI Factory, and its container logs are captured.

Planned work: DevOps Agent, Dockerfile generation, image build, container start, health verification, Docker log capture, image tag recording.

## Milestone 7 — Full agent orchestration

Acceptance: a complete software development workflow can execute through the orchestration engine.

| Task | Name | Status |
|---|---|---|
| 7.1 | Integrate the Architect, Developer, QA, and DevOps agents | Done |
| 7.2 | Add workflow state management | Done |
| 7.3 | Add workflow dependencies | Done |
| 7.4 | Add workflow retries | Done |
| 7.5 | Add workflow timeouts | Done |
| 7.6 | Add workflow execution history | Done |
| 7.7 | Add workflow recovery | Done |
| 7.8 | Add human approval gates | Done |
| 7.9 | Execute a complete software development workflow | Done |

Milestone 7 acceptance passed: a complete software development workflow can execute through the orchestration engine.

Planned work: integrate all four agents, workflow state management, dependencies, retries, timeouts, execution history, workflow recovery, human approval gates.

Initial workflow:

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

The orchestrator owns workflow state. Agent-to-agent conversation stays controlled. Each agent returns task ID, agent ID, execution status, input references, output artifacts, errors, execution duration, and model usage where available.

Failure handling:

- Architecture failure: request correction.
- Development failure: retry with diagnostic context.
- Test failure: send the defect report to the Developer Agent.
- Docker failure: send build logs to the DevOps Agent.
- Container health failure: diagnose and retry.
- Retry limit: maximum three automated repair cycles.
- Persistent failure: stop and request human intervention.

## Milestone 8 — Dashboard integration

Acceptance: the complete agent workflow can be operated from the dashboard.

| Task | Name | Status |
|---|---|---|
| 8.1 | Show workflow progress on the dashboard | Done |
| 8.2 | Show agent status on the dashboard | Done |
| 8.3 | Show current tasks on the dashboard | Done |
| 8.4 | Show agent logs on the dashboard | Done |
| 8.5 | Show generated artifacts on the dashboard | Done |
| 8.6 | Show test results on the dashboard | Done |
| 8.7 | Show Docker image information on the dashboard | Done |
| 8.8 | Show deployment approval controls on the dashboard | Done |
| 8.9 | Operate workflow execution from the dashboard | Done |

Milestone 8 acceptance passed: the complete agent workflow can be operated from the dashboard.

Planned work: agent status, current tasks, workflow progress, agent logs, generated artifacts, test results, Docker image information, deployment approval controls.

Dashboard pages are introduced only when the corresponding backend capability exists:

1. Dashboard
2. Projects
3. Agents
4. Workflows
5. Logs
6. Artifacts
7. Tests
8. Docker
9. Deployments
10. Settings
11. Usage
12. Manual

## Milestone 9 — GitHub and deployment

Acceptance: the platform can deliver a complete, tested application through an approval-controlled deployment workflow.

| Task | Name | Status |
|---|---|---|
| 9.1 | Integrate GitHub repositories | Done |
| 9.2 | Publish generated work on a feature branch | Done |
| 9.3 | Open a pull request for a published feature branch | Done |
| 9.4 | Add Docker registry support | Done |
| 9.5 | Add staging deployment | Done |
| 9.6 | Add deployment verification | Done |
| 9.7 | Add deployment history | Done |

Milestone 9 acceptance passed: the platform can deliver a complete, tested application through an approval-controlled deployment workflow.

Planned work: GitHub repository integration, feature branches, pull requests, Docker registry support, staging deployment, deployment verification, deployment history.

## Milestone 10 — Multiple projects and parallel agents

Acceptance: Maigha Agent Factory can manage multiple software development projects.

| Task | Name | Status |
|---|---|---|
| 10.1 | Manage multiple project workspaces | Done |
| 10.2 | Add parallel task execution | Done |
| 10.3 | Add agent resource management | Done |
| 10.4 | Add an execution queue | Done |
| 10.5 | Add concurrency controls | Done |
| 10.6 | Add cost and token monitoring | Done |
| 10.7 | Add agent performance metrics | Done |

Milestone 10 acceptance passed: Maigha Agent Factory can manage multiple software development projects.

Planned work: multiple project workspaces, parallel task execution, agent resource management, execution queue, concurrency controls, cost and token monitoring, agent performance metrics.

## Milestone 11 — Platform documentation

Acceptance: the architecture and supporting documents describe the implemented platform.

| Task | Name | Status |
|---|---|---|
| 11.1 | Write the architecture document | Done |
| 11.2 | Write the technology decisions document | Done |
| 11.3 | Write the agent specifications document | Done |
| 11.4 | Write the workflow design document | Done |
| 11.5 | Write the security model document | Done |
| 11.6 | Write the troubleshooting document | Done |
| 11.7 | Write the changelog | Done |

Milestone 11 acceptance passed: the architecture and supporting documents describe the implemented platform.

Planned work: architecture, technology decisions, agent specifications, workflow design, security model, troubleshooting, and changelog.

## Milestone 12 — Remaining operator surfaces

Acceptance: the dashboard shows model configuration, execution limits, model usage and cost, and agent performance.

| Task | Name | Status |
|---|---|---|
| 12.1 | Show model provider configuration and execution limits | Done |
| 12.2 | Show model usage and cost | Done |
| 12.3 | Show agent performance metrics | Done |
| 12.4 | Generate a Docker Compose file for generated applications | Done |
| 12.5 | Start a generated application with Docker Compose | Done |
| 12.6 | Show container health for a generated application | Done |
| 12.7 | Show container logs for a generated application | Done |
| 12.8 | Show live workflow status on the dashboard | Done |
| 12.9 | Write named architecture documents | Done |
| 12.10 | Write named QA documents | Done |
| 12.11 | Write named DevOps documents | Done |
| 12.12 | Introduce LangGraph.js for workflow orchestration | Done |
| 12.13 | Start generated workflow containers with Docker Compose | Done |
| 12.14 | Show stored Docker Compose start results on the Docker page | Done |
| 12.15 | Allow manual factory requests from the dashboard | Done |
| 12.16 | Show deployment history on the Deployments page | Done |
| 12.17 | Show staging deployment status on the Deployments page | Done |
| 12.18 | Show staging verification results on the Deployments page | Done |
| 12.19 | Show registry push status on the Deployments page | Done |
| 12.20 | Show linked GitHub repository status on the dashboard | Done |
| 12.21 | Show published feature branch and pull request status on the dashboard | Done |
| 12.22 | Show isolated project workspaces on the dashboard | Done |
| 12.23 | Show agent resource usage on the dashboard | Done |
| 12.24 | Show queued workflow executions on the dashboard | Done |
| 12.25 | Show concurrent workflow capacity on the dashboard | Done |
| 12.26 | Show workflow recovery status on the dashboard | Done |
| 12.27 | Show workflow execution history on the dashboard | Done |
| 12.28 | Show workflow timeout status on the dashboard | Done |
| 12.29 | Show workflow dependency status on the dashboard | Done |
| 12.30 | Show workflow approval status on the dashboard | Done |
| 12.31 | Show running workflow executions on the dashboard | Done |
| 12.32 | Show one workflow record by id on the dashboard | Done |
| 12.33 | Show workflow retry status on the dashboard | Done |
| 12.34 | Advance a selected workflow from the dashboard | Done |
| 12.35 | Show the stage start time for a selected workflow on the dashboard | Done |
| 12.36 | Show whether a selected workflow requires human intervention on the dashboard | Done |
| 12.37 | Show the retry count for a selected workflow on the dashboard | Done |
| 12.38 | Show whether a selected workflow has timed out on the dashboard | Done |
| 12.39 | Show whether a selected workflow is completed on the dashboard | Done |
| 12.40 | Show whether a selected workflow is waiting for human approval on the dashboard | Done |
| 12.41 | Show whether a selected workflow has been approved on the dashboard | Done |
| 12.42 | Show whether a selected workflow has been rejected on the dashboard | Done |
| 12.43 | Show whether approval is required for a selected workflow on the dashboard | Done |
| 12.44 | Show whether a selected workflow has no approval decision on the dashboard | Done |
| 12.45 | Show whether a selected workflow has a recorded approval decision on the dashboard | Done |
| 12.46 | Show whether a selected workflow can advance on the dashboard | Done |
| 12.47 | Show whether a selected workflow is blocked from advancing on the dashboard | Done |
| 12.48 | Show the current state of a selected workflow on the dashboard | Done |
| 12.49 | Show when a selected workflow was created on the dashboard | Done |
| 12.50 | Show when a selected workflow was last updated on the dashboard | Done |
| 12.51 | Show the project and task identifiers of a selected workflow on the dashboard | Done |
| 12.52 | Show the workflow identifier of a selected task on the dashboard | Done |
| 12.53 | Show the project identifier of a selected task on the dashboard | Done |
| 12.54 | Show the task identifier of a selected task on the dashboard | Done |
| 12.55 | Show the title of a selected task on the dashboard | Done |
| 12.56 | Show the description of a selected task on the dashboard | Done |
| 12.57 | Show the status of a selected task on the dashboard | Done |
| 12.58 | Show when a selected task was created on the dashboard | Done |
| 12.59 | Show when a selected task was last updated on the dashboard | Done |
| 12.60 | Show whether a selected task has a workflow on the dashboard | Done |
| 12.61 | Show the current workflow state of a selected task on the dashboard | Done |
| 12.62 | Show the approval status of a selected task on the dashboard | Done |
| 12.63 | Show whether a selected task is waiting for approval on the dashboard | Done |
| 12.64 | Show whether a selected task has been approved on the dashboard | Done |
| 12.65 | Show whether a selected task has been rejected on the dashboard | Done |
| 12.66 | Show whether approval is required for a selected task on the dashboard | Done |
| 12.67 | Show whether a selected task has no approval decision on the dashboard | Done |
| 12.68 | Show whether a selected task has a recorded approval decision on the dashboard | Done |
| 12.69 | Show whether a selected task can advance on the dashboard | Done |
| 12.70 | Show whether a selected task is blocked from advancing on the dashboard | Done |
| 12.71 | Show whether a selected task workflow has timed out on the dashboard | Done |
| 12.72 | Show whether a selected task workflow is completed on the dashboard | Done |
| 12.73 | Show whether a selected task workflow requires human intervention on the dashboard | Done |
| 12.74 | Show the retry count of a selected task workflow on the dashboard | Done |
| 12.75 | Show the stage start time of a selected task workflow on the dashboard | Done |
| 12.76 | Show the workflow retry status of a selected task on the dashboard | Done |
| 12.77 | Show the workflow timeout status of a selected task on the dashboard | Done |
| 12.78 | Show the workflow dependency status of a selected task on the dashboard | Done |
| 12.79 | Advance a selected task workflow from the dashboard | Done |
| 12.80 | Retry a selected task workflow from the dashboard | Done |
| 12.81 | Recover a selected task workflow from the dashboard | Done |
| 12.82 | Approve a selected task workflow from the dashboard | Done |
| 12.83 | Reject a selected task workflow from the dashboard | Done |
| 12.84 | Execute a selected task workflow from the dashboard | Done |
| 12.85 | Queue a selected task workflow from the dashboard | Done |
| 12.86 | Create a selected task workflow from the dashboard | Done |
| 12.87 | Create and execute a selected task workflow from the dashboard | Done |
| 12.88 | Process the next queued workflow from the dashboard | Done |
| 12.89 | Process all queued workflows from the dashboard | Done |
| 12.90 | Show whether any workflow is queued on the dashboard | Done |
| 12.91 | Show whether any workflow queue item is running on the dashboard | Done |
| 12.92 | Show whether any workflow queue item has completed on the dashboard | Done |
| 12.93 | Show whether any workflow queue item has failed on the dashboard | Done |
| 12.94 | Show the latest workflow queue item on the dashboard | Done |
| 12.95 | Show the oldest workflow queue item on the dashboard | Done |
| 12.96 | Show the workflow queue item count on the dashboard | Done |
| 12.97 | Show whether the workflow queue is empty on the dashboard | Done |
| 12.98 | Show the next queued workflow item on the dashboard | Done |
| 12.99 | Show the running workflow queue item on the dashboard | Done |
| 12.100 | Show the latest failed workflow queue error on the dashboard | Done |
| 12.101 | Show the latest completed workflow queue result on the dashboard | Done |
| 12.102 | Show workflow queue items in submission order on the dashboard | Done |
| 12.103 | Show queued workflow queue items on the dashboard | Done |
| 12.104 | Show completed workflow queue items on the dashboard | Done |
| 12.105 | Show failed workflow queue items on the dashboard | Done |
| 12.106 | Show running workflow queue items on the dashboard | Done |
| 12.107 | Show one workflow queue item by id on the dashboard | Done |
| 12.108 | Show workflow queue items for a selected project on the dashboard | Done |
| 12.109 | Show workflow queue items for a selected task on the dashboard | Done |
| 12.110 | Show workflow queue items for a selected workflow on the dashboard | Done |
| 12.111 | Show the latest workflow queue item for a selected workflow on the dashboard | Done |
| 12.112 | Show the oldest workflow queue item for a selected workflow on the dashboard | Done |
| 12.113 | Show the workflow queue item count for a selected workflow on the dashboard | Done |
| 12.114 | Show whether a selected workflow has no queue items on the dashboard | Done |
| 12.115 | Show the next queued workflow item for a selected workflow on the dashboard | Done |
| 12.116 | Show the running workflow queue item for a selected workflow on the dashboard | Done |
| 12.117 | Show the latest failed workflow queue error for a selected workflow on the dashboard | Done |
| 12.118 | Show the latest completed workflow queue result for a selected workflow on the dashboard | Done |
| 12.119 | Show queued workflow queue items for a selected workflow on the dashboard | Done |
| 12.120 | Show completed workflow queue items for a selected workflow on the dashboard | Done |

Milestone 12 acceptance passed: the dashboard shows model configuration, execution limits, model usage and cost, and agent performance.

Planned work: Settings for model configuration and execution limits, model usage and cost, and agent performance metrics. Later tasks generate a Docker Compose file and start a generated application with Docker Compose.

## Milestone 13 — Access control and audit identity

Acceptance: when OIDC is configured, every route except `/health` requires a signed-in user. The API enforces the role. Approval and deployment records include the actor and role.

| Task | Name | Status |
|---|---|---|
| 13.1 | Add an OIDC/BFF login flow with PKCE and a session cookie | Done |
| 13.2 | Require an authenticated identity on every API route except `/health` | Done |
| 13.3 | Add the roles Viewer, Operator, Approver, Release manager, and Administrator, and enforce them in the API | Done |
| 13.4 | Add separation of duties for approval | Done |
| 13.5 | Record actor, role, request ID, source IP, and reason in approval history | Done |
| 13.6 | Record actor and request ID in workflow and deployment history | Done |
| 13.7 | Add CSRF protection, strict CORS, session expiry, and logout | Done |
| 13.8 | Add sign-in, sign-out, and role-aware controls to the dashboard | Done |
| 13.9 | Update the security model and architecture documents | Done |

Milestone 13 completed: OIDC/BFF sign-in in Section 8.9 of the architecture document, authentication on every API route except health, role checks in the API, separation of duties for approval, actor and request ID in audit history, CSRF and CORS controls, dashboard sign-in, and document updates.

## Milestone 14 — Cost guardrail

Acceptance: model calls stop when total estimated spend reaches `LLM_COST_BUDGET_USD`, and the usage and settings responses report the budget state.

| Task | Name | Status |
|---|---|---|
| 14.1 | Add a cost budget cap that stops model calls when estimated spend reaches a limit | Done |

Milestone 14 completed: model calls stop with 429 `llm_budget_exceeded` at the configured budget; `/usage`, `/settings`, and `/llm/status` report the budget; tests and documents are updated.

## Security constraints carried through every milestone

- Isolated workspace per generated project
- Restricted agent filesystem access
- Approved shell command execution
- Docker resource limits
- No unrestricted host filesystem access
- No production credentials in agent prompts
- Secrets managed outside source code
- Git feature branches
- Human approval for deployment
- Complete execution audit trail
- Model cost budget stops new model calls at the configured limit
- No direct production deployment by an agent
- Privileged Docker operations performed by controlled backend services

## Documentation to maintain

These documents are added when the corresponding decision or capability exists, and kept consistent with the implementation:

- `docs/PROJECT_OVERVIEW.md`
- `docs/ARCHITECTURE.md`
- `docs/TECHNOLOGY_DECISIONS.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/CURRENT_STATUS.md`
- `docs/TASK_HISTORY.md`
- `docs/AGENT_SPECIFICATIONS.md`
- `docs/WORKFLOW_DESIGN.md`
- `docs/SECURITY_MODEL.md`
- `docs/TROUBLESHOOTING.md`
- `docs/CHANGELOG.md`

`CURRENT_STATUS.md` and `TASK_HISTORY.md` are updated after every completed task.
