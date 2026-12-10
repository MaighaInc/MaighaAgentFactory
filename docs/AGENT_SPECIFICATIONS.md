# Agent specifications

The factory registers four workflow agents. Each agent returns a run result with task id, agent id, status, input references, output artifacts, errors, duration, and model usage when a model was called. The orchestrator stores that result and decides the next step. Agents do not call each other directly.

`GET /agents` lists the registered agents. `GET /agents/:id` returns one registered agent. An unknown agent id returns `not_found`.

## Shared run result

| Field | Meaning |
|---|---|
| `taskId` | Task that owns the run |
| `agentId` | Agent or supporting step that produced the run |
| `status` | `succeeded` or `failed` |
| `inputReferences` | References to the project, task, and earlier runs used as input |
| `outputArtifacts` | Named text artifacts produced by the run |
| `errors` | Failure messages. A successful run has an empty list |
| `durationMs` | Measured duration of the agent call |
| `modelUsage` | Provider and model when a model was called, otherwise null |

A missing model API key for a provider that requires one fails with `llm_unavailable`. Unusable model output is stored as a failed run.

## Architect Agent

| Item | Value |
|---|---|
| Id | `architect` |
| Name | Architect Agent |
| Stage | `ARCHITECTURE` |
| Responsibility | Produce architecture documentation and acceptance criteria |
| Implementation | `src/agents/architect.ts` |

The Architect Agent reads the project name, project description, task title, and task description. It asks the model for JSON with `summary`, `architecture`, and `acceptanceCriteria`.

A successful run stores the architecture document and the artifacts `architecture.md`, `requirements.md`, and `acceptance-criteria.md`. `architecture.md` contains the summary, design, and acceptance criteria. `requirements.md` records the project, task, and requirement text. `acceptance-criteria.md` lists the acceptance criteria. Those documents are written into the task workspace. Output without a summary, architecture text, or at least one acceptance criterion is rejected.

Input references are `project:<projectId>` and `task:<taskId>`.

The Architect Agent can run when a requirement is submitted, through `POST /projects/:id/tasks/:taskId/architect`, and during workflow execution. `GET /projects/:id/tasks/:taskId/architect` returns the stored architecture run.

## Developer Agent

| Item | Value |
|---|---|
| Id | `developer` |
| Name | Developer Agent |
| Stage | `DEVELOPMENT` |
| Responsibility | Generate application source files and repair returned defects |
| Implementation | `src/agents/developer.ts` |

The Developer Agent reads stored architecture and asks the model for JSON with `files`, each having `path` and `content`. The output must include `package.json`. Paths must be relative and must not leave the workspace. Absolute paths, drive paths, empty segments, `.` and `..` are rejected.

A successful run stores the generated files as artifacts. Workflow execution writes those files into the task workspace and commits them on `feature/generated-application`.

When QA returns defects, the Developer Agent repairs the current files from the failure report and the stored architecture. The repaired files are written back to the workspace and committed.

A successful Architect Agent run is required before generation. `POST /projects/:id/tasks/:taskId/developer` runs generation. `GET /projects/:id/tasks/:taskId/workspace` returns the workspace files. `POST /projects/:id/tasks/:taskId/run` starts the generated application and checks its response.

## QA Agent

| Item | Value |
|---|---|
| Id | `qa` |
| Name | QA Agent |
| Stage | `TESTING` |
| Responsibility | Plan tests, execute them, and report defects |
| Implementation | `src/agents/qa.ts` |

The QA Agent reads architecture and generated files, then asks the model for JSON with `summary` and `cases`. Each case has `id`, `name`, `check`, and `expected`. A plan without test cases is rejected.

A successful run stores `test-plan.json` and `test-plan.md` and writes those files into the task workspace.

Supporting QA steps are stored as their own runs:

| Step | Id | Result |
|---|---|---|
| Test execution | `qa-execute` | Runs the stored plan against the generated application, records each case result, and stores `test-results.json`, `test-results.md`, and `test-report.json` |
| Failure report | `qa-report` | Lists failed cases with expected and actual results, each with severity `high`, and stores `failure-report.json`, `failure-report.md`, and `defect-report.md` |
| Repair cycles | `qa-repair` | Records controlled repair attempts |

Test execution checks package start behavior and whether the generated application displays Hello Maigha AI Factory when the case describes those checks. A case that does not match a known check is recorded with the observed result. Successful execution and report steps write their output artifacts into the task workspace, including during workflow testing and repair-cycle re-execution.

Repair cycles stop when the application passes. They allow at most three automated repair attempts. After three failed repairs, the cycle stops and requests human intervention. An application that already passes is not repaired.

QA endpoints include `POST` and `GET` for `/projects/:id/tasks/:taskId/qa`, `/qa/execute`, `/qa/report`, `/qa/defects`, and `/qa/repair`.

## DevOps Agent

| Item | Value |
|---|---|
| Id | `devops` |
| Name | DevOps Agent |
| Stage | `DOCKER_BUILD` |
| Responsibility | Generate Docker files for the generated application |
| Implementation | `src/agents/devops.ts` |

The DevOps Agent reads generated application files and asks the model for JSON with `files`, each having `path` and `content`. The output must include `Dockerfile`. Paths follow the same workspace safety rules as Developer Agent output. A successful run also includes `docker-compose.yml`. If the model omits that file, the DevOps Agent adds one that builds the workspace, publishes container port 3802, and applies the container memory, CPU, and process limits.

A successful run stores the Docker files as artifacts. Workflow execution writes them into the task workspace and commits them on `feature/generated-application`. The mock provider produces a `Dockerfile` based on `node:22-alpine`, a `.dockerignore`, and `docker-compose.yml`.

A successful Developer Agent result is required before Docker file generation. `POST /projects/:id/tasks/:taskId/devops` runs the agent. `GET /projects/:id/tasks/:taskId/devops` returns the stored run.

Docker build, container start, Docker Compose start, health verification, and log capture are backend operations. Their stored runs use the ids `docker-build`, `docker-start`, `docker-compose-start`, `docker-health`, and `docker-logs`. A Docker build stores `docker-build.json`, `docker-build.log`, and `docker-build-report.json`, and writes the build report into the task workspace. Approved workflow deployment and staging deployment write `deployment-report.md` into the task workspace.

## Resources, usage, and performance

Agent work is allocated through the resource tracker. While a registered agent is working, its status is `busy`. When the work finishes, including failure, the allocation is released and the completed count increases.

`GET /agents/resources` and `GET /agents/:id/resources` report idle or busy status, active count, completed count, and current allocations.

Model calls made during agent work record token usage and estimated cost against the project, task, and agent. `GET /agents/:id/usage` returns those totals.

`GET /agents/performance` and `GET /agents/:id/performance` summarize stored runs. QA metrics include `qa`, `qa-execute`, `qa-report`, and `qa-repair`. DevOps metrics include `devops`, `docker-build`, `docker-start`, `docker-compose-start`, `docker-health`, and `docker-logs`.

## Limits

- Agents write generated files only through validated relative paths.
- Agents do not receive production credentials.
- Agents do not deploy to production.
- Privileged Docker operations stay in backend services.
- Deployment remains behind human approval.
