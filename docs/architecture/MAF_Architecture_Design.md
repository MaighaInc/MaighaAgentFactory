# Maigha AI Agent Factory — Architecture Design Document

**Architecture, detailed design, interfaces, data model and security baseline**

| Document control | |
|---|---|
| Document ID | MAF-ADD-001 |
| Version | 1.1 |
| Status | Issued architecture baseline |
| Date | 22 December 2026 |
| Owner | Engineering — Maigha AI Agent Factory |
| Classification | Internal |
| Code baseline | Milestone 13 code baseline (`main`) |
| Scope of baseline | Backend API, workflow engine, agents, persistence, dashboard, GitHub, Docker and staging |
| Review cycle | At each major milestone or architecture change |
| Document location | `docs/architecture/MAF_Architecture_Design.pdf` |

## Revision history

| Version | Date | Author | Change |
|---|---|---|---|
| 1.0 | 22 Dec 2026 | Engineering | First issue. Documents the implemented modular monolith, its interfaces, data model, workflow controls and security posture. |
| 1.1 | 22 Dec 2026 | Engineering | Updated for Milestone 13: OIDC/BFF sign-in, role checks, separation of duties, audit actor fields, CSRF/CORS controls and dashboard sign-in are implemented. |

## Related documents

| Document | Purpose |
|---|---|
| [README.md](../../README.md) | Setup, run commands and the full API walkthrough |
| [docs/ARCHITECTURE.md](../ARCHITECTURE.md) | Short architecture summary maintained with the code |
| [docs/WORKFLOW_DESIGN.md](../WORKFLOW_DESIGN.md) | Workflow states, rules, queue and failure handling |
| [docs/AGENT_SPECIFICATIONS.md](../AGENT_SPECIFICATIONS.md) | Agent inputs, outputs and limits |
| [docs/SECURITY_MODEL.md](../SECURITY_MODEL.md) | Isolation, secrets, approval and deployment limits |
| [docs/TECHNOLOGY_DECISIONS.md](../TECHNOLOGY_DECISIONS.md) | Technology choices and rationale |
| [docs/CURRENT_STATUS.md](../CURRENT_STATUS.md) | Implemented capabilities and open items |

## Reading guide

This document has two types of content:

- **Current baseline** — behaviour that is implemented in the source tree and verified against the code at the Milestone 13 baseline. Tables, diagrams and interface descriptions describe this baseline.
- **Proposed** — target-state items that are not in the code. Proposed items are labelled clearly and appear mainly in the Section 10.3 roadmap.

The key words **must**, **should** and **may** describe requirements in this document. They do not change the current code. Section 10.4 maps each requirement area to its implementation.

<!-- TOC -->

# 1. Introduction

## 1.1 Purpose

This Architecture Design Document (ADD) explains how Maigha AI Agent Factory (MAF) is built and how its parts work together. It gives one controlled reference for engineering, security, operations and delivery reviews. It covers:

- high-level architecture (HLD) and boundaries;
- low-level design (LLD) of modules, agents and workflow stages;
- protocols and external interfaces;
- the REST API surface and internal contracts;
- the SQLite schema and data ownership rules;
- authentication, authorization, isolation and secret handling;
- runtime behaviour, failure handling and operational controls;
- risks, assumptions and a proposed roadmap.

## 1.2 Scope

**In scope**

- The single Node.js API process on `127.0.0.1:3800`.
- The React dashboard on `127.0.0.1:3801` and its `/api` proxy.
- The Architect, Developer, QA and DevOps agents and their supporting QA and Docker steps.
- The LangGraph workflow engine, including retry, timeout, recovery, approval, queue and concurrency.
- The SQLite store, generated workspaces, local Git, Docker operations, GitHub integration and staging deployment.
- The LLM provider abstraction, usage accounting and performance reporting.

**Out of scope**

- Production deployment and production credentials. The factory deploys only to local staging.
- Host identity lifecycle management (user provisioning, MFA policy, SCIM). The factory relies on an external OIDC provider for sign-in. Without OIDC configuration it stays open on loopback.
- Kubernetes, microservices, Redis and Kafka. These are outside the current architecture.
- The internal design of generated applications. The factory treats them as untrusted output.
- Cursor or other development tools. They are not part of the runtime.

## 1.3 Audience and how to read this document

| Reader | Recommended focus |
|---|---|
| Engineering and code review | Sections 3, 4, 5 and 6; use Section 7 for end-to-end behaviour |
| Architecture and technical governance | Sections 1–3, 8 and 10 |
| Security and risk review | Sections 4.6, 4.7, 8 and 10 |
| Operations and support | Sections 3.5, 4.11, 7, 9 and Appendix A |
| Product and delivery | Sections 1, 2, 7 and 10 |

Every diagram is available as SVG and PNG under `docs/architecture/assets/diagrams/`. The source generator is `docs/architecture/tools/generate_diagrams.py`.

## 1.4 Architecture principles

| ID | Principle | How the baseline applies it |
|---|---|---|
| P1 | One deployable unit for the factory | One Node.js process serves the API, runs agents, persists state and controls Docker. No internal network hops exist. |
| P2 | The orchestrator owns workflow state | Agents return results. They do not call each other and do not decide transitions. |
| P3 | State and history are durable | Workflow state, run results, approvals, retries, timeouts and queue items are stored in SQLite. |
| P4 | Human control before deployment | A workflow waits at `HUMAN_APPROVAL`. Staging deployment also checks for an approved workflow. |
| P5 | Generated code is untrusted | Files are written only after path checks. Containers run with memory, CPU and process limits on loopback. |
| P6 | Provider independence | Agents use the `LlmProvider` interface. The default is `mock`; `openai-compatible` is selected by configuration. |
| P7 | Secrets stay outside source and responses | Secrets come from environment variables. Status endpoints report only whether a secret is configured. |
| P8 | Simple local operations first | SQLite, local workspaces, Docker Compose and a single process fit the local Windows/Docker Desktop target. |
| P9 | Evidence over claims | Each step records an agent run with artifacts, errors, duration and model usage. Workflow and deployment history are append-only records. |
| P10 | Narrow, typed interfaces | The HTTP layer validates input and calls typed module functions. Modules own their records and rules. |

## 1.5 Terminology

| Term | Meaning in this document |
|---|---|
| Factory / MAF | Maigha AI Agent Factory, the platform documented here. |
| Project | A container for related development tasks and one optional GitHub repository link. |
| Task | One unit of work under a project, usually created from a plain-English requirement. |
| Agent | A model-backed software role: Architect, Developer, QA or DevOps. |
| Agent run | One stored execution of an agent or supporting step, with status, artifacts and errors. |
| Workflow | The durable state machine for a task. A task has at most one workflow. |
| Stage | A state in the workflow that maps to one LangGraph node. |
| Workspace | The isolated directory `<workspaceRoot>/<projectId>/<taskId>` holding generated files and a Git repository. |
| Artifact | Named text output from an agent, stored in the run and usually written to the workspace. |
| Supporting step | A non-LLM or partially automated step such as test execution, Docker build, health check or log capture. |
| HLD / LLD | High-level design / low-level design. |

# 2. Architecture drivers and constraints

## 2.1 Product context

MAF is an internal platform that turns a software requirement written in plain English into a tested and containerized application. A workflow coordinates four specialised agents, checks the result, stops for human approval, and then completes an approved local staging deployment. The first demonstration builds a web application that displays **“Hello Maigha AI Factory”**.

The design serves three needs:

1. **Repeatability** — the same state machine, file rules and deployment gate apply to every task.
2. **Traceability** — the platform records what each agent produced, how long it took, what it cost and who approved the release.
3. **Contained risk** — model-generated code is handled as untrusted content and cannot deploy without an explicit approval record.

## 2.2 Functional capabilities

| ID | Capability | Implemented behaviour | Main modules |
|---|---|---|---|
| F1 | Project and task management | Create and read projects; create, list and update tasks and task status. | `server.ts`, `projects/store.ts`, `projects/validation.ts`, `projects/task-validation.ts` |
| F2 | Requirement intake | Submit a requirement. The API creates a task and runs the Architect Agent. | `server.ts`, `projects/requirement-validation.ts`, `agents/architect.ts` |
| F3 | Agent execution | Run Architect, Developer, QA and DevOps agents on demand or through a workflow. Store every run. | `agents/*` |
| F4 | QA and repair | Plan tests, execute them, report defects, run controlled repair cycles with a limit of three. | `agents/qa*.ts` |
| F5 | Workflow orchestration | Persist nine states, execute with LangGraph, enforce sequential transitions, approval, retry, timeout and recovery. | `workflow/*` |
| F6 | Queue and concurrency | Run one, many or queued workflows; limit concurrent runs; release slots in `finally`. | `workflow/parallel.ts`, `workflow/queue.ts` |
| F7 | Workspace and Git | Write generated files through path checks; commit to `feature/generated-application`; publish `feature/<taskId>`. | `projects/workspace*.ts` |
| F8 | Container delivery | Generate Docker files, build an image, start with Compose, verify health, capture logs, push to a registry, deploy and verify staging. | `agents/devops.ts`, `projects/docker-*.ts`, `projects/devops-documents.ts` |
| F9 | GitHub integration | Link or create a repository, publish a feature branch and open a pull request. | `github/client.ts`, `github/validation.ts` |
| F10 | Observability and cost | Structured logs; agent runs and performance roll-ups; token usage and estimated cost events; resource allocation state. | `logger.ts`, `agents/performance.ts`, `agents/resources.ts`, `llm/usage.ts` |
| F11 | Operator dashboard | React single-page application for projects, agents, workflows, queues, queues per workflow, approvals, Docker, deployments, GitHub, settings, usage and performance. | `apps/dashboard/` |

## 2.3 Non-functional requirements

| ID | Quality | Requirement in the baseline | Evidence |
|---|---|---|---|
| N1 | Security | Secrets must not appear in source, logs or status responses. Generated paths must stay inside the task workspace. | Environment-only secrets, redaction, `workspace.ts` path checks |
| N2 | Safety | No staging deployment without an approved workflow. No production deployment from the factory. | Approval gate in `workflow/approval.ts` and staging handler in `server.ts` |
| N3 | Reliability | Workflow and queue state must survive a restart. Stale running queue items return to `queued`. | SQLite tables and store open logic |
| N4 | Recoverability | A timed-out or intervention-blocked workflow can be restored; an unfinished workflow can resume from stored state. | `workflow/recovery.ts`, store `recoverWorkflow` |
| N5 | Operability | One health endpoint, structured JSON logs and a secret-free settings endpoint. | `/health`, `/settings`, `logger.ts` |
| N6 | Performance | Local interactive use; workflow concurrency defaults to 2 and may be set from 1 to 32. | `MAX_CONCURRENT_WORKFLOWS`, `workflow/parallel.ts` |
| N7 | Auditability | Workflow and deployment events are recorded in order with actor, role, request ID and source IP for request-caused events; agent runs retain full results. | `workflow_history`, `deployment_history`, `src/audit.ts`, `agent_runs.result_json` |
| N8 | Cost control | Each model completion records token counts and estimated cost, attributable to project, task and agent. | `llm/usage.ts`, `llm_usage_events` |
| N9 | Portability | The backend runs on Node.js 22+ and uses Docker CLI. It does not require a cloud service to start; the mock provider works offline. | `package.json`, `config.ts` |
| N10 | Maintainability | Strict TypeScript, ESM modules, co-located tests per module and no runtime web framework. | `tsconfig.json`, `src/**/*.test.ts` |

## 2.4 Constraints and exclusions

| Constraint | Effect on the design |
|---|---|
| Local-first Windows 11 host with Docker Desktop and WSL2 | Ports bind to `127.0.0.1`; Docker CLI is invoked with `windowsHide`; no Linux-only service manager is required. |
| SQLite through `node:sqlite` `DatabaseSync` | One process owns the database. Access is synchronous. Node.js marks the module as experimental. |
| One Node.js process | Agents and orchestrators share memory and event loop. Concurrency limits are in-process; the durable queue is in SQLite. |
| OIDC login is optional | When `OIDC_ISSUER` and `OIDC_CLIENT_ID` are set, sign-in, role checks and audit actor fields protect the API and dashboard. Without them the API stays open on loopback as a local baseline. |
| LangGraph.js for execution | The graph routes by stored workflow state. The state machine is still owned by MAF modules and SQLite. |
| Docker only, no cluster | Deployment is a local container. Production orchestration is explicitly excluded. |
| No Redis, Kafka or message broker | Queueing uses the `workflow_queue` table and a single in-process processor flag. |

## 2.5 Key decisions

| ID | Decision | Alternatives considered | Rationale and consequence |
|---|---|---|---|
| D1 | Modular monolith in TypeScript | Microservices; separate worker service | Fast local delivery and simple transactions. All modules share one failure domain and one process. |
| D2 | LangGraph `StateGraph` for stage execution | Hand-written chain; external workflow engine | Stage nodes and conditional routing are explicit. Graph state is an execution detail; SQLite remains the source of truth. |
| D3 | SQLite for factory state | PostgreSQL; file-based JSON | No separate database service. Not suitable for multi-host writers without a database change. |
| D4 | Store generated code in a filesystem workspace | Store source in SQLite or object storage | Natural Git working tree and Docker build context. Workspace isolation and path validation are mandatory. |
| D5 | Provider-independent LLM interface | Vendor SDK in every agent | Agents share one monitored interface and a mock provider. Only chat completions are abstracted; no tool-calling API exists. |
| D6 | Human approval gate before deployment | Fully automatic staging | Clear release control and an audit event. Requires a second execute call after approval. |
| D7 | Controlled backend Docker commands | Let agents emit arbitrary shell commands | Fixed argument lists, resource limits and loopback publishing. Less flexible than script execution. |
| D8 | Support both direct and queued execution | Queue-only scheduling | Operators can act immediately or defer work. Admission control must be shared by both paths. |
| D9 | React + Vite + Tailwind dashboard with `/api` proxy | Server-rendered pages | Clear frontend/backend split and simple local development. The proxy rewrites `/api` to the root paths of the API. |
| D10 | Optional OIDC/BFF sign-in with RBAC | Built-in user database; always-on login | External identity provider keeps credentials out of the factory. Loopback stays open when OIDC is not configured. |

# 3. High-level architecture

## 3.1 Architectural style

MAF is a **modular monolith with a separate operator dashboard**. One Node.js process contains every backend concern: HTTP routing, validation, agent execution, workflow orchestration, persistence, Git, GitHub and Docker control. Modules communicate through typed function calls, not over the network. The dashboard is a static React application served by Vite on a separate loopback port.

The architecture has four runtime layers:

1. **Presentation** — operator browser and React dashboard on `127.0.0.1:3801`.
2. **Application** — API process on `127.0.0.1:3800`, containing the HTTP adapter, workflow engine, agents and services.
3. **Local persistence and runtime** — SQLite file, generated workspaces with Git, Docker Engine and local containers.
4. **External services** — OpenAI-compatible LLM endpoint, GitHub and an optional Docker registry.

## 3.2 System context

![Figure 1. Actors, platform boundary and external dependencies.](assets/diagrams/01-system-context.svg)

Two human roles use the platform. The **product owner or engineer** writes a requirement, starts or queues runs, and approves or rejects deployment. The **platform operator** monitors the factory, manages workflow interventions, links GitHub repositories and performs or verifies staging deployment.

The factory depends on four external capabilities:

| External dependency | Direction | Protocol | Failure effect |
|---|---|---|---|
| LLM provider | Outbound | HTTPS JSON to `/chat/completions` with a bearer key | Agent cannot produce new output. With `mock`, no external call is made. |
| GitHub | Outbound | HTTPS REST API and Git over HTTPS | GitHub status, link, create, branch and pull request operations fail. Local workflow stages are not affected. |
| Docker Engine | Local CLI | `docker build`, `run`, `compose`, `inspect`, `logs`, `push`, `rm` | Build, container test, registry push, staging and staging verification fail. |
| Generated containers | Local process boundary | HTTP on `127.0.0.1` host ports | Health, Compose start, QA execution and staging verification fail. |

## 3.3 Container and block view

![Figure 2. Container and component view of the modular monolith.](assets/diagrams/02-hld-blocks.svg)

| Block | Responsibility | Main source | Persistent side effects |
|---|---|---|---|
| Operator Dashboard | Renders operator views and calls `/api/*` on port 3801. | `apps/dashboard/` | None server-side. |
| Vite proxy | Forwards `/api/*` to `http://127.0.0.1:3800` and strips the `/api` prefix. | `apps/dashboard/vite.config.ts` | None. |
| HTTP API and routing | Matches method and path, reads JSON, validates input and maps errors. | `src/server.ts` | Writes through modules only. |
| Validation and guards | Checks IDs, project/task ownership, workflow state, approval, timeout, path safety and request size. | `server.ts`, `projects/*validation.ts`, `workflow/*` | None directly. |
| Execution control | Enforces concurrency limits, queue processing, retry, timeout and recovery rules. | `workflow/parallel.ts`, `queue.ts`, `retries.ts`, `timeouts.ts`, `recovery.ts` | `workflows`, `workflow_queue`, `workflow_history`. |
| Workflow engine | Runs the LangGraph state graph and stage logic. | `workflow/graph.ts`, `stages.ts`, `execute.ts` | Agent runs, workflows, history, workspace files. |
| Agent runtime | Runs Architect, Developer, QA and DevOps agents and supporting steps. | `src/agents/` | `agent_runs`, `llm_usage_events`, `agent_resource_allocations`, workspace files. |
| LLM gateway | Provides the `LlmProvider` interface, selects the provider, times out requests and records usage. | `src/llm/` | `llm_usage_events`. |
| Workspace and Git service | Resolves safe paths, lists and writes files, initializes Git and commits generated work. | `projects/workspace.ts`, `workspace-git.ts` | Workspace files and local Git history. |
| Docker controller | Builds images, starts containers, runs Compose, checks health, captures logs, pushes and stages. | `projects/docker-*.ts` | Docker images, containers, registry pushes; deployment records. |
| GitHub client | Checks status, lists, links and creates repositories, publishes branches and opens pull requests. | `src/github/` | GitHub state; `project_repositories`, `task_branches`, `task_pull_requests`. |
| Configuration and secrets | Loads and validates environment values; produces settings without secrets. | `src/config.ts`, `src/settings.ts` | None. |
| Observability and metrics | Writes structured logs and computes usage, resource and performance views from stored records. | `logger.ts`, `agents/performance.ts`, `agents/resources.ts`, `llm/usage.ts` | Reads stored runs, events and allocations. |

## 3.4 Component responsibilities

The backend follows a “thin transport, owning module” rule:

- `server.ts` does not hold business state. It parses HTTP input, calls the owning module or store and sends JSON.
- `ProjectStore` is the only code that reads or writes SQLite.
- Agents never call each other and never call Docker, Git or GitHub. They call an `LlmProvider` and return a result. The orchestrator or API handler writes files and invokes delivery services.
- The workflow engine advances state only after a stage succeeds. It uses `updateWorkflowState`, which appends history and resets retry, timeout and approval fields for the new stage.
- Docker and Git commands run through `execFile` or `execFileSync` with argument arrays, not through a shell string.
- The dashboard holds no authoritative state. It presents API data and re-reads it after actions.

## 3.5 Runtime topology and ports

![Figure 10. Processes, ports and local state on one loopback host.](assets/diagrams/10-runtime-topology.svg)

| Process or endpoint | Default bind | Protocol | Notes |
|---|---|---|---|
| API | `127.0.0.1:3800` | HTTP/1.1 JSON | `API_HOST` and `API_PORT` can override the bind. |
| Dashboard dev/preview server | `127.0.0.1:3801` | HTTP | Vite proxies `/api` to the API. `strictPort` is enabled. |
| Generated application | `127.0.0.1:3802` | HTTP | Default preferred host port for QA runs and Compose start. A free port is allocated when busy. |
| Local registry verification | `127.0.0.1:3803` | Docker registry API | Example `DOCKER_REGISTRY`; not started by the factory. |
| Staging application | `127.0.0.1:3804` | HTTP | `STAGING_APP_PORT` can override. |
| SQLite | `data/factory.sqlite` | In-process file access | `DATABASE_PATH` can override. |
| Workspace root | `data/workspaces` | Filesystem and Git | `WORKSPACE_ROOT` can override. |

All generated application containers publish to loopback. The Docker start command maps `127.0.0.1:<hostPort>` to container port `3802` and applies `--memory 256m`, `--cpus 0.5` and `--pids-limit 64`. The staging container uses the same limits and the configured staging host port.

## 3.6 Primary data flow

1. A client sends an HTTP request to the API, either directly or through the dashboard proxy.
2. The API validates the method, path IDs, body size and body shape. It returns a structured error if validation fails.
3. The API loads the owning records from `ProjectStore`. For workflow execution it also checks timeout state, approval state and a free concurrency slot.
4. The workflow engine selects the next LangGraph node from stored workflow state and invokes the stage.
5. A stage calls zero or more agents or supporting steps. Model calls go through the monitored provider and produce usage events.
6. Agent results are saved as `agent_runs`. Artifacts that pass path checks are written to the task workspace; source and Docker files are committed on `feature/generated-application`.
7. On success, the stage advances the workflow to the next state. On failure, execution returns `failed` and the stored state stays at the current stage.
8. At `HUMAN_APPROVAL`, execution returns `waiting_for_approval` without advancing. A later `approve` call records the decision. A later `execute` call resumes and completes deployment.
9. The API returns the stored record, a result object or a structured error.

## 3.7 Technology stack

| Layer | Technology | Version constraint | Role |
|---|---|---|---|
| Runtime | Node.js | `>=22` | API process; `fetch`, `node:sqlite`, test runner. |
| Language | TypeScript | strict mode; TypeScript 7 dev dependency | Backend and dashboard source. |
| Module format | ECMAScript modules | `"type": "module"`, `NodeNext` | Both workspaces. |
| HTTP server | `node:http` | Built in | REST API; no Express or similar framework. |
| Orchestration | `@langchain/langgraph` | `^1.7.8` | `StateGraph` execution of workflow stages. |
| Database | SQLite via `node:sqlite` `DatabaseSync` | Built in, marked experimental by Node.js | Durable factory state. |
| Frontend | React, React DOM | `^19.3.x` | Operator dashboard. |
| Build tool | Vite, `@vitejs/plugin-react` | `^8.4.x`, `^6.3.x` | Dashboard dev server, proxy and production build. |
| Styling | Tailwind CSS and `@tailwindcss/vite` | `^4.3.x` | Dashboard styling. |
| Containers | Docker CLI, Docker Compose | Host installation | Build, run, inspect, logs, push and staging. |
| Source control | Git CLI and GitHub REST | Host Git, GitHub API v3 (`2022-11-28` media type) | Local commits, branch publication and pull requests. |
| Tests | Node.js test runner with `tsx` | `tsx ^4.23.x` | `node:test` suites beside source files. |

# 4. Detailed design

## 4.1 Code organisation

![Figure 3. Source modules and their primary dependencies.](assets/diagrams/03-lld-modules.svg)

| Area | Location | Key modules and responsibility |
|---|---|---|
| Entry and configuration | `src/index.ts`, `src/config.ts`, `src/logger.ts`, `src/settings.ts`, `src/health.ts` | Load and validate environment, open the store, create the logger, start the HTTP server; expose secret-free health and settings. |
| HTTP API | `src/server.ts` | Request ID, origin check, session and CSRF checks, role permission check, route matching, body reading with 32 KiB limit, validation, orchestration of module calls, status codes and error mapping. |
| Authentication and audit | `src/auth/flow.ts`, `oidc.ts`, `roles.ts`, `sessions.ts`, `src/audit.ts` | OIDC authorization-code flow with PKCE, session store with expiry and CSRF token, role permission matrix, request ID, actor and source IP helpers. |
| Persistence | `src/projects/store.ts` | Opens SQLite, creates and upgrades tables, maps rows to records, implements all `ProjectStore` methods. |
| Projects and tasks | `src/projects/validation.ts`, `task-validation.ts`, `requirement-validation.ts` | Validate project, task and requirement input; derive a task title from a requirement. |
| Workspaces | `src/projects/workspace.ts`, `workspace-git.ts` | Safe workspace paths, file listing and writing, Git initialization, commits, branch publication and pull request branch preparation. |
| Agents | `src/agents/architect.ts`, `developer.ts`, `qa.ts`, `qa-execute.ts`, `qa-report.ts`, `qa-repair.ts`, `devops.ts`, `registry.ts`, `resources.ts`, `performance.ts` | Agent prompts, output parsing, artifacts, QA support, Docker file generation, registry metadata, resource allocation and performance roll-ups. |
| Workflow | `src/workflow/states.ts`, `dependencies.ts`, `graph.ts`, `stages.ts`, `execute.ts`, `parallel.ts`, `queue.ts`, `retries.ts`, `timeouts.ts`, `recovery.ts`, `approval.ts` | State list, sequential dependencies, LangGraph graph, stage logic, execution entry, concurrency, queue, retry, timeout, recovery and approval rules. |
| LLM access | `src/llm/types.ts`, `create-provider.ts`, `mock-provider.ts`, `openai-compatible-provider.ts`, `usage.ts`, `validation.ts` | Provider interface, provider selection, mock and remote completion calls, usage capture and cost calculation, completion request validation. |
| Docker and delivery | `src/projects/docker-build.ts`, `docker-start.ts`, `docker-compose-start.ts`, `docker-health.ts`, `docker-logs.ts`, `docker-registry.ts`, `docker-staging.ts`, `docker-verify.ts`, `generated-port.ts`, `run-workspace.ts`, `devops-documents.ts` | Fixed Docker commands, port allocation, health probing, log capture, registry push, staging start and verification, deployment reports. |
| GitHub | `src/github/client.ts`, `validation.ts` | GitHub status, repository lookup/list/create/link, branch publish and pull request creation; input validation. |
| Dashboard | `apps/dashboard/src/` | React views and one small API client/helper per panel; session loader, sign-in gate, sign-out bar, `apiFetch` with CSRF header and role-aware controls; Vite proxy configuration. |

Co-located `*.test.ts` files cover the modules with `node:test`. The API test uses a temporary SQLite file and temporary workspace root.

## 4.2 HTTP request pipeline

![Figure 11. The steps that handle every API request.](assets/diagrams/11-http-request-pipeline.svg)

Every request goes through the same sequence in `handleRequest`:

1. **Request ID and origin check** — set the `x-request-id` response header. Add CORS headers only for the origin of `DASHBOARD_URL`. Answer preflight `OPTIONS` requests. Reject state-changing requests from other origins with 403 `origin_not_allowed`.
2. **Log** — write a structured `request received` event with method and path.
3. **Health** — `GET /health` is public and returns liveness.
4. **Parse URL** — build a `URL` from `request.url` and the configured host.
5. **Authenticate and authorize** — resolve the `maf_session` cookie. When OIDC is configured, reject a missing or expired session with 401 `authentication_required`, require `x-csrf-token` on state-changing requests with a session (403 `csrf_token_invalid`), and check the route permission (403 `role_required`).
6. **Match route** — an ordered chain of method checks and regular expressions. Unknown routes return `404 {"error":"not_found"}`.
7. **Read body** — `readJsonBody` requires a body and parses JSON. `readOptionalJsonBody` allows an empty body. Both enforce a 32,768-byte limit. Oversized bodies are rejected.
8. **Validate** — domain validators throw typed errors; the handler checks referenced project, task and agent records and their ownership.
9. **Call owning module** — store, workflow, agent, Docker or GitHub function.
10. **Send JSON** — success returns `200`, `201` or a result-specific status; expected conflicts return `400`, `404`, `409` or `502`. Unhandled errors return `500 {"error":"internal_error"}`.

There is no middleware framework, rate limiter or request queue. Session, role and CSRF checks run inside `handleRequest`, before routing. Long-running operations (workflow execution, Docker build, LLM calls) run inside the request and can hold it open for the duration of the call or until the approval gate is reached. The API uses one request handler per request on the Node.js event loop; blocking happens only in synchronous SQLite and short Git calls.

## 4.3 Agent subsystem

### Registry and lifecycle

`src/agents/registry.ts` lists four managed agents. Each has an ID, display name, workflow stage and responsibility. The registry is static in code; it is not stored in the database.

| Agent ID | Workflow stage | Input | Output artifacts | Key rules |
|---|---|---|---|---|
| `architect` | `ARCHITECTURE` | Project name and description; task title and description | `architecture.md`, `requirements.md`, `acceptance-criteria.md`; structured `architecture` object | Output JSON must contain non-empty `summary`, `architecture` text and at least one acceptance criterion. |
| `developer` | `DEVELOPMENT` | Architecture document, architecture markdown, project and task text; on repair: failure report and current files | Generated source files, including `package.json` | Every file path must be relative, have no empty, `.` or `..` segment and no drive prefix. `package.json` is required. |
| `qa` | `TESTING` | Architecture, task text, generated files | `test-plan.json`, `test-plan.md` | Plan JSON must contain `summary` and at least one case with `id`, `name`, `check`, `expected`. |
| `devops` | `DOCKER_BUILD` | Architecture, task text, current workspace files | `Dockerfile`, `.dockerignore`, `docker-compose.yml` | `Dockerfile` is required. If the model omits Compose, the agent adds a file that builds the workspace, publishes container port `3802` and applies container limits. |

Supporting steps are saved as agent runs too:

| Run `agentId` | Purpose | Stored result fields |
|---|---|---|
| `qa-execute` | Run the stored test plan against the generated application | `testResults`; artifacts `test-results.json`, `test-results.md`, `test-report.json` |
| `qa-report` | Build a failure report from execution results | `failureReport`; artifacts `failure-report.json`, `failure-report.md`, `defect-report.md` |
| `qa-repair` | Record controlled repair cycles | `repairCycle`; artifacts `repair-cycles.json`, `repair-cycles.md` |
| `docker-build` | Build the image from the workspace | `dockerBuild`; `docker-build.json`, `docker-build.log`, `docker-build-report.json` |
| `docker-start` | Start a standalone container or record Compose start metadata | `dockerStart`; `docker-start.json` |
| `docker-compose-start` | Start the generated application with Compose during container test | `dockerComposeStart`; `docker-compose-start.json` |
| `docker-health` | Check the published application | `dockerHealth`; `docker-health.json` |
| `docker-logs` | Capture container logs | `dockerLogs`; `docker-logs.json`, `docker-logs.log` |

### Shared run result

Every agent returns the `AgentRunResult` contract in `src/agents/architect.ts`. The store serialises the full object into `agent_runs.result_json`. The common fields are:

| Field | Meaning |
|---|---|
| `taskId`, `agentId` | Owning task and producer ID. |
| `status` | `succeeded` or `failed`. |
| `inputReferences` | Text references such as `project:<id>`, `task:<id>`, `architect-run:<id>`, `developer-run:<id>`, `qa-report-run:<id>` or `compose:<name>`. |
| `outputArtifacts` | Named text artifacts, each with `name` and `content`. |
| `errors` | Failure messages; empty on success. |
| `durationMs` | Measured time for the agent call. |
| `modelUsage` | `{ provider, model }` when a model was called, otherwise `null`. |
| Result-specific fields | Optional `architecture`, `files`, `testPlan`, `testResults`, `failureReport`, `repairCycle`, `dockerBuild`, `dockerStart`, `dockerComposeStart`, `dockerHealth`, `dockerLogs`. |

When an agent throws `LlmError` with code `llm_unavailable`, the error is rethrown instead of being stored as a normal failed run. Other agent failures are caught and returned with `status: "failed"` and an error message.

### Prompt and parse contract

Each agent asks for JSON and tolerates output wrapped in a triple-backtick code fence. The parser extracts fenced content when present, then calls `JSON.parse`. Invalid JSON, missing required fields or unsafe file paths produce a failed run. Agents do not use tools, function calling, streaming or conversation memory. Each call sends a system prompt plus one user message built from stored records and file contents.

### QA execution and repair cycle

1. `runTestingStage` creates a QA plan, saves the run, writes plan artifacts to the workspace and checks that the workspace exists.
2. `runControlledRepairCycles` runs the execute → report loop with `alreadyUsed: 0`.
3. `qa-execute` checks `package.json` and starts the generated application on a free port allocated by `withGeneratedAppPort`. It records each case result. Known checks include package start behaviour and whether the response displays “Hello Maigha AI Factory”.
4. `qa-report` lists failed cases as defects with severity `high` and writes the failure report artifacts.
5. If defects exist and the cycle has attempts left, `runDeveloperRepair` receives the current workspace files and the failure report. Repaired files are written and committed.
6. The application is executed again. The cycle stops when the application passes or after three repair attempts. If it still fails, the stage fails with “QA did not pass after the repair limit.” and requires human intervention.
7. The repair cycle result is stored as a `qa-repair` run.

### Resource allocation

`withAgentResource` wraps managed agent work for `architect`, `developer`, `qa` and `devops`. It inserts an `agent_resource_allocations` row, sets the usage attribution context, runs the action and releases the allocation in `finally`. `GET /agents/resources` reports each agent as `idle` or `busy`, the number of active allocations, completed count and current project/task allocations. On store open, allocations left active by a previous process are closed by setting `released_at = started_at`.

## 4.4 Workflow orchestration

### States and transitions

![Figure 4. Nine-state workflow, gates and recovery controls.](assets/diagrams/04-workflow-states.svg)

| # | State | Depends on | Next state | Work performed during execution |
|---|---|---|---|---|
| 0 | `TASK_CREATED` | none | `ARCHITECTURE` | Workflow exists. Execution advances into `ARCHITECTURE`. |
| 1 | `ARCHITECTURE` | `TASK_CREATED` | `DEVELOPMENT` | Run Architect, save run, write documents. |
| 2 | `DEVELOPMENT` | `ARCHITECTURE` | `TESTING` | Run Developer, write files, commit workspace. |
| 3 | `TESTING` | `DEVELOPMENT` | `DOCKER_BUILD` | Run QA plan, execute, report, repair up to three times. |
| 4 | `DOCKER_BUILD` | `TESTING` | `CONTAINER_TEST` | Run DevOps, write Docker files, commit, build image, save build report. |
| 5 | `CONTAINER_TEST` | `DOCKER_BUILD` | `HUMAN_APPROVAL` | Start with Compose when available, verify health, capture logs, save runs. |
| 6 | `HUMAN_APPROVAL` | `CONTAINER_TEST` | `DEPLOYMENT` | Wait while approval is pending or rejected. |
| 7 | `DEPLOYMENT` | `HUMAN_APPROVAL` | `COMPLETED` | Run only after approval; write deployment report and advance. |
| 8 | `COMPLETED` | `DEPLOYMENT` | none | Terminal state. Further execution returns `completed`. |

`states.ts` fixes the state order. `dependencies.ts` derives `dependsOn` and `nextState` from the array index. `canAdvance` is true only when the target equals the next state. `parseAdvanceTarget` accepts an omitted body or `{ "state": "<target>" }`; an unknown state returns `invalid`, and a backward or skipped target returns `blocked`.

### LangGraph execution graph

`src/workflow/graph.ts` compiles a `StateGraph` with state fields `context` and `result`.

| Node | Behaviour | Route after node |
|---|---|---|
| `prepare` | If state is `COMPLETED`, finish as completed. If state is `TASK_CREATED`, advance to `ARCHITECTURE`. | Conditional: node matching stored state, or `finish` when a result is set. |
| `architecture` | Run Architect, write documents, advance. | Same conditional router. |
| `development` | Require successful Architect run; run Developer, write files, commit, advance. | Same. |
| `testing` | Require Architect and Developer runs; plan, execute, report, repair, advance if passed. | Same. |
| `docker_build` | Require Developer run and files; run DevOps, write and commit Docker files, build image, advance. | Same. |
| `container_test` | Require successful build; remove any old container; use Compose or standalone start; check health; capture logs; advance. | Same. |
| `human_approval` | If approval blocks advance, set `waiting_for_approval`; otherwise advance to `DEPLOYMENT`. | Same. |
| `deployment` | Write `deployment-report.md` from build and start metadata, advance to `COMPLETED`. | Same. |
| `finish` | Return the context result, or a failed result if the graph stopped early. | `END`. |

Routing is deterministic. After a node returns, `routeWorkflowGraph` checks for a result first; a waiting or failed result routes to `finish`. Otherwise it maps the stored workflow state to the next stage node. A node also starts with a guard that does nothing if a result is already set or the stored state no longer matches, so the graph cannot skip a stage.

The graph state is not the durable record. Each stage reads and writes `WorkflowRecord` through `ProjectStore`. If the process stops after a stage advances, a later execute call resumes from the stored state.

### Stage details

| Stage | Required inputs | Success criteria | Failure behaviour |
|---|---|---|---|
| Architecture | Project and task records | Agent run succeeded and returned an architecture object; documents written. | Result `failed`; state stays `ARCHITECTURE`. |
| Development | Latest successful Architect run with architecture | Run succeeded; files written and committed. | Result `failed`; state stays `DEVELOPMENT`. |
| Testing | Architect run; latest successful Developer run with files; workspace exists | QA plan succeeded; repair cycle passed. | Result `failed`; state stays `TESTING`; no automatic workflow retry inside the stage beyond repair cycles. |
| Docker build | Developer run; non-empty workspace; generated Dockerfile | Image built; report saved. | Result `failed`; build error propagated. |
| Container test | Successful `docker-build` run with `dockerBuild`; workspace has Compose file or Dockerfile | Container starts, health check is healthy, logs captured. | Result `failed`; state stays `CONTAINER_TEST`. |
| Human approval | Stored state `HUMAN_APPROVAL` | Approval status is `approved`. | Returns `waiting_for_approval` for `pending` or `rejected`. |

### Approval

Approval status values are `none`, `pending`, `approved` and `rejected`. When a workflow is created, approval is `none`. When `updateWorkflowState` moves into `HUMAN_APPROVAL`, the store sets approval to `pending` and records an `approval_requested` history event. `POST /workflows/:id/approve` and `/reject` are accepted only while the stored state is `HUMAN_APPROVAL`; otherwise the API returns `409 approval_not_pending`. Approval and rejection are both recorded once; the latest decision replaces the status only if the state is still `HUMAN_APPROVAL`. A rejection keeps `approvalBlocksAdvance` true, so execution remains at the gate. Direct staging deployment checks `approvalStatus === "approved"`.

### Retry

`POST /workflows/:id/retry` records a retry for the current stage without executing the stage. `maxWorkflowRetries` is 3. `decideWorkflowRetry` allows a retry while `retryCount < 3`, increments the count and resets the stage start time. A fourth request is refused with `409 retry_limit_reached`, sets `human_intervention_required = 1` and records `retry_limit_reached`. Advancing to the next state resets the retry count to zero.

### Timeout

`WORKFLOW_TIMEOUT_MS` defaults to 300,000 ms and accepts 1 to 3,600,000. `workflowTimeoutStatus` compares current time with `stageStartedAt`; elapsed time at or above the limit is timed out. Handlers call `applyWorkflowTimeout` before execution, advance, retry, approval, timeout reads and recovery; if timed out, the workflow is marked with `timed_out = 1`, `human_intervention_required = 1`, and a `timed_out` event is written once. While timed out, execute, advance, retry and approval decisions return `409 workflow_timed_out`. No background timer marks workflows; the status is applied when an endpoint inspects the workflow.

### Recovery

`workflowRecoveryPlan` returns one of four plans:

| Condition, in priority order | `recoverable` | `action` | `reason` |
|---|---|---|---|
| State is `COMPLETED` | false | `none` | `completed` |
| `timedOut` is true | true | `restore` | `timed_out` |
| `humanInterventionRequired` is true | true | `restore` | `human_intervention` |
| Otherwise, unfinished | true | `resume` | `stored_state` |

`POST /workflows/:id/recover` applies the plan. Restore clears the timeout and intervention flags, resets retry count and stage start time, and keeps the stored state. Resume only records recovery. A completed workflow returns `409 recovery_not_available`. Recovery writes a `recovered` history event with from-state and to-state equal to the current state.

## 4.5 Queue and concurrency

![Figure 6. Admission control, durable queue states and slot release.](assets/diagrams/06-queue-concurrency.svg)

### Execution paths

| Endpoint | Behaviour | Admission result |
|---|---|---|
| `POST /workflows/:id/execute` | Runs one workflow immediately. | `409 execution_in_progress` if already running; `409 concurrency_limit_reached` if no slot. |
| `POST /workflows/execute` | Accepts a non-empty, unique list of workflow IDs and starts them together. | Validates all IDs first; rejects the whole batch if any ID is missing, timed out, already running or would exceed capacity. |
| `POST /workflows/queue` | Stores one or more unique workflow IDs as queued items in submission order. | `409 queue_item_active` if a workflow is already queued or running. Returns `201` with created items. |
| `POST /workflows/queue/process` | Runs the next queued item, or all remaining items when `{ "all": true }`. | One processor at a time. If capacity is full, the next item stays queued and the call returns `409 concurrency_limit_reached` with items processed so far. |

### Concurrency control

`src/workflow/parallel.ts` keeps an in-memory `Set` of running workflow IDs. `workflowExecutionBlock` returns `already_running` or `limit_reached`. `beginWorkflowExecution` checks the block and adds all requested IDs; `endWorkflowExecution` removes them in `finally`. `MAX_CONCURRENT_WORKFLOWS` defaults to 2 and accepts 1–32.

Because the set is in process memory, it does not coordinate across multiple API processes. The durable `workflow_queue` table holds submission order and status, but only one process should run the API against a given database and workspace root.

### Queue state and restart behaviour

Queue status values are `queued`, `running`, `completed` and `failed`. A queue item stores `result_status`, `error`, timestamps and the workflow, project and task IDs. A workflow result of `completed` or `waiting_for_approval` finishes the queue item as `completed`. A failed result or thrown error finishes it as `failed` with the error message. On store open, any row still marked `running` returns to `queued` so it can be processed again; the workflow itself resumes from its stored state.

## 4.6 Workspace and Git

![Figure 12. How generated files move from the task workspace to a pull request.](assets/diagrams/12-workspace-git-flow.svg)

### Path safety

`workspacePathFor(workspaceRoot, projectId, taskId)` requires both IDs to match `^[A-Za-z0-9-]+$`, resolves `<root>/<projectId>/<taskId>` and verifies the result stays inside the resolved root. `writeWorkspaceFiles` repeats the containment check for every artifact and rejects a path equal to the workspace root. Parent directories are created as needed.

Developer and DevOps parsers also validate each generated file path before it reaches the writer. They reject empty paths, absolute paths, drive-letter paths, empty segments, `.` and `..`. Workspace reads skip `.git` and only return regular files. `listProjectWorkspaces` and `listAllWorkspaces` return summaries (project ID, task ID, path, file count, Git flag) and never merge file contents across tasks.

### Local Git

`workspace-git.ts` initialises each workspace repository and commits with the identity `Maigha Agent Factory <factory@local>`. Local generated work is committed on `feature/generated-application`. Commit messages describe the action, for example “Generate application source for task …”, “Generate Docker files for task …” or “Repair application defects for task …”.

Git commands run with `execFileSync`/`execFile`, a workspace `cwd` and argument arrays. The code sets `-c credential.helper=` and passes an authorization header for HTTPS publish operations instead of storing the token in the remote URL. Remote errors redact the token.

### Publication

| Operation | Local branch | Remote ref | Stored record |
|---|---|---|---|
| Publish generated branch | `feature/generated-application` | `feature/<taskId>` on the linked repository | `task_branches`: branch, commit SHA, remote URL without token |
| Open pull request | Published feature branch | Head `feature/<taskId>`, base repository default branch | `task_pull_requests`: number, title, URL, state, head, base, commit |

A remote branch must start with `feature/`; other names are rejected. A pull request requires an already published branch and a linked project repository. A second request returns the stored pull request.

## 4.7 Container and delivery pipeline

![Figure 13. Container build, check and delivery actions before and after approval.](assets/diagrams/13-container-delivery-pipeline.svg)

| Step | Operation | Naming or limits | Records |
|---|---|---|---|
| Build | `docker build -t maigha-factory-<taskId>:latest <workspace>` then inspect image ID. Timeout 180 s. | Lower-case task ID; task ID must match `^[A-Za-z0-9-]+$`. | `docker-build` run, `docker-build-report.json`, workspace report file. |
| Standalone start | `docker run -d --name maigha-factory-<taskId> --memory 256m --cpus 0.5 --pids-limit 64 -p 127.0.0.1:<port>:3802 <image>`. Then inspect `State.Running`. | Old container with same name is removed first. | `docker-start` run. |
| Compose start | Rewrites a temporary Compose override/port handling through `startWorkspaceCompose` so the generated `docker-compose.yml` is left unchanged, then starts on an allocated loopback port. | Host port comes from `withGeneratedAppPort`, starting at `GENERATED_APP_PORT` or 3802. | `docker-compose-start` run. |
| Container test | Remove old container; use Compose when `docker-compose.yml` exists, otherwise standalone start; then health and logs. | Generated app bound to loopback. | `docker-compose-start` or `docker-start`, `docker-health`, `docker-logs` runs. |
| Health | Check container is running, request the published host port and verify HTTP success plus the phrase “Hello Maigha AI Factory”. | Failure stops `CONTAINER_TEST`. | `docker-health` run with status code, body, greeting flag, healthy flag. |
| Logs | `docker logs` capture with image tag; record whether startup text was found. | Stored as text, not streamed. | `docker-logs` run with `.json` and `.log` artifacts. |
| Registry push | Tag `<registry>/maigha-factory-<taskId>:latest`, optional `docker login`, push, inspect digest. | `DOCKER_REGISTRY` must pass host/port/path validation. Password is not stored. | `task_registry_pushes`, `deployment_history` event `registry_pushed`. |
| Staging deploy | Requires workflow `approvalStatus === "approved"`. Uses pushed registry image when present, otherwise built local image. Pulls the image if missing. Starts `maigha-factory-staging-<taskId>` on `STAGING_APP_PORT` (default 3804) with container limits. | Loopback publish only. | `task_staging_deployments`, `deployment_history` event `staging_deployed`, workspace `deployment-report.md`. |
| Staging verify | Checks container is running; HTTP request to staging port; verifies greeting. | Stores observed status code, body, greeting and healthy flags. | `task_deployment_verifications`, `deployment_history` event `deployment_verified`. |

`withGeneratedAppPort` lets parallel runs use different host ports. It starts from the preferred port and increments until it finds a free port, and the Docker start maps that port. Staging uses the configured staging port; concurrent staging deployments for different tasks would compete for the same port and one would fail.

The workflow `DEPLOYMENT` stage does **not** start a new production service. It writes a deployment report from the already started container-test metadata and completes the workflow. The separate staging endpoints are the operator-facing deployment actions, protected by the approval check.

## 4.8 LLM gateway and usage accounting

![Figure 14. One provider interface, two providers and one usage record.](assets/diagrams/14-llm-gateway-usage.svg)

`LlmProvider` is a two-property, one-method interface: `id`, `model` and `complete(request)`. `LlmCompletionRequest` carries a list of `{ role, content }` messages; `LlmCompletionResult` returns `provider`, `model`, `text` and token usage.

| Provider | Selection | Behaviour |
|---|---|---|
| `mock` | Default when `LLM_PROVIDER` is unset or `mock`. | Produces deterministic local output for development and tests; no API key or network call. Estimates token counts from text length. |
| `openai-compatible` | `LLM_PROVIDER=openai-compatible`. | Sends `POST <LLM_BASE_URL>/chat/completions` with `Authorization: Bearer <LLM_API_KEY>`, `model`, `messages`, and `max_tokens` when `LLM_MAX_TOKENS` is set. Timeout is `LLM_TIMEOUT_MS` (default 30,000 ms). Reads `choices[0].message.content` and `usage` when present. |

`createMonitoredLlmProvider` wraps the selected provider. Each completion records an `llm_usage_events` row with provider, model, input/output/total tokens, an `estimated` flag and estimated cost in USD. When called inside agent work, async-local usage context attributes the event to project, task and agent. A direct `POST /llm/complete` has null attribution. Cost rates default to `LLM_INPUT_COST_PER_MILLION=0.15` and `LLM_OUTPUT_COST_PER_MILLION=0.60`.

`GET /llm/status` and `GET /settings` expose readiness and whether secrets are configured, never the secret values. `llm_unavailable` is returned when the OpenAI-compatible provider is selected but `LLM_API_KEY` is empty. Invalid completions with an empty message list or invalid roles are rejected before the provider call.

## 4.9 GitHub integration

| Operation | GitHub API or Git action | Stored or returned data |
|---|---|---|
| Status | `GET /user` to confirm the token and read login. | Owner, API URL, `tokenConfigured`, `login`, `ready`. |
| List repositories | `GET /orgs/<owner>/repos?per_page=100`; falls back to `/users/<owner>/repos` on 404. | Repository list mapped to owner, name, full name, HTML URL, default branch, private flag. |
| Link repository | `GET /repos/<owner>/<name>`. | `project_repositories` row; one per project. Re-link returns `409 github_already_linked`. |
| Create repository | `POST /orgs/<owner>/repos`; private is the default. Name defaults from the project. | Creates remote, then links it to the project. |
| Publish branch | Prepare PR base, push local generated commit to `feature/<taskId>` using HTTPS auth header. | `task_branches` row; remote URL without token. |
| Open pull request | Find an existing open PR for the branch; otherwise create one against the default branch. | `task_pull_requests` row; requires published branch. |

Requests use the `application/vnd.github+json` accept header, a `maigha-agent-factory` user agent and a 15-second timeout. GitHub error codes are `github_unavailable`, `github_request_failed`, `github_repository_not_found`, `github_repository_exists` and `github_pull_request_failed`.

## 4.10 Dashboard

The dashboard is a React 19 single-page app built with Vite 8 and styled with Tailwind CSS 4. It runs on `127.0.0.1:3801`; Vite rewrites `/api/*` to the API root on port 3800. The production build is static and still needs a proxy with the same rewrite if served separately.

| View area | Main data sources | Operator actions |
|---|---|---|
| Dashboard / live status | `/api/health`, projects, tasks, running workflows and queue data | Monitor; no direct mutation on the status view. |
| Projects and tasks | `/api/projects`, `/projects/:id/tasks`, workspaces | Create project, create task, update task status. |
| Agents | `/api/agents`, performance, resources, usage and task agent runs | Select project/task and review runs, allocations and metrics. |
| Workflows | Task workflow, queue, executions, recovery, history, timeout, dependencies, approval, retry and advance endpoints | Create, execute, approve, reject, retry, advance, recover, queue and process workflows. |
| QA, Docker, Deployments | QA runs, build, start, Compose, health, logs, push, staging, verification and deployment history endpoints | Run QA and Docker operations; deploy and verify staging when approved. |
| GitHub | `/api/github/status`, repositories, project link and task branch/PR endpoints | Link or create repository, publish branch, open pull request. |
| Settings and usage | `/api/settings`, `/api/usage`, `/usage/events`, project/task/agent usage | Review provider readiness, limits, costs and token use. |
| Manual | API operations exposed as explicit forms | Invoke selected operations by hand. |

The dashboard is chatty by design: many small panels each read one endpoint. It polls live and selected records while workflows run. There is no WebSocket or server-sent events channel. No browser-side secret is stored: the dashboard never receives `LLM_API_KEY`, `GITHUB_TOKEN` or registry credentials.

## 4.11 Errors, logging and observability

**Logging.** `src/logger.ts` writes one JSON object per line with timestamp, level, message and fields. `LOG_LEVEL` accepts `debug`, `info`, `warn` or `error`, defaulting to `info`. Request logs include method and path. Logs are written to the process output; there is no built-in log file rotation or external log sink.

**Error envelope.** Errors return JSON with an `error` code and, for many errors, a `message` and related record. Examples: `404 {"error":"not_found"}`, `409 {"error":"approval_required","message":"...","workflow":{...}}`, `400 {"error":"invalid_state","message":"..."}`. Unexpected exceptions return `500 {"error":"internal_error"}`. A new error code may be added without changing HTTP semantics, so clients should branch on the HTTP status and the `error` string together. Appendix A lists the error codes used by the API.

**Health.** `GET /health` returns `{ status: "ok", service: "maigha-agent-factory", factoryName, time }`. It checks process liveness only. It does not probe SQLite, Docker, the LLM endpoint or GitHub.

**Metrics.** There is no Prometheus endpoint or time-series store. Metrics are derived from stored rows: `agent_runs` for run counts, success rate and duration; `llm_usage_events` for tokens and cost; `agent_resource_allocations` for busy/idle state; `workflow_execution` state for concurrency. `GET /agents/performance`, `/projects/:id/performance`, `/projects/:id/tasks/:taskId/performance`, `/usage` and their agent/project/task variants expose these roll-ups.

# 5. Protocols and interfaces

## 5.1 Protocol inventory

| Interface | Parties | Protocol and encoding | Authentication | Notes |
|---|---|---|---|---|
| Operator UI | Browser ↔ Dashboard | HTTP/1.1, HTML/CSS/JS | Sign-in gate and session cookie when OIDC is configured | Loopback only unless a reverse proxy is added. |
| Dashboard API proxy | Dashboard ↔ API | HTTP/1.1 JSON over the Vite `/api` proxy | `maf_session` cookie, same-origin; `x-csrf-token` on writes | Prefix `/api` is stripped. |
| Management API | API clients ↔ API | HTTP/1.1 REST with JSON request and response bodies | Session cookie, role check and CSRF token when OIDC is configured; open on loopback otherwise | Body limit 32 KiB; no version segment in paths. |
| OIDC login | Browser ↔ API ↔ OIDC provider | Authorization code flow with PKCE S256 | State cookie, nonce and provider ID token | Enabled when `OIDC_ISSUER` and `OIDC_CLIENT_ID` are set. |
| Agent runtime ↔ LLM | API process ↔ provider | HTTPS JSON chat completions | `Authorization: Bearer <LLM_API_KEY>` | Only for `openai-compatible`; 30 s default timeout. |
| GitHub REST | API process ↔ GitHub | HTTPS JSON | `Authorization: Bearer <GITHUB_TOKEN or GH_TOKEN>` | 15 s timeout. |
| Git remote | Local Git ↔ GitHub | HTTPS with Git smart HTTP | Basic auth header built from token; helper disabled | Token redacted from errors and stored URL. |
| Docker control | API process ↔ Docker Engine | Docker CLI via `execFile` | Host Docker access | Fixed commands and argument arrays. |
| Generated app checks | API process ↔ container | HTTP over loopback | None | Health, QA execution and staging verification. |
| Persistence | API process ↔ SQLite | `node:sqlite` synchronous API | File permissions | One local database file. |
| Workflow execution | Orchestrator ↔ stage nodes | In-process LangGraph `StateGraph` invocation | Not applicable | No network serialization. |
| Git local | Workspace service ↔ Git repository | Git CLI | Local identity `Maigha Agent Factory <factory@local>` | Commits on `feature/generated-application`. |
| Registry push | Docker Engine ↔ registry | Docker registry HTTP API via `docker login` and `docker push` | Optional registry username/password | Credentials not stored in records. |

## 5.2 HTTP conventions

- **Base URL:** `http://127.0.0.1:3800` by default (`API_HOST`, `API_PORT`).
- **Dashboard base:** `http://127.0.0.1:3801/api` maps to the API root.
- **Content type:** responses are `application/json; charset=utf-8`. Request bodies should be JSON with `Content-Type: application/json`.
- **Body limit:** 32,768 bytes. Oversized or invalid JSON bodies are rejected.
- **Identifiers:** UUID strings generated by the store. Path parameters are URL-decoded; safe workspace IDs additionally allow only letters, digits and hyphens.
- **Timestamps:** ISO-8601 UTC strings produced by `new Date().toISOString()`.
- **Status codes:** `200` success, `201` created, `400` invalid input, `404` missing record or route, `409` state or capacity conflict, `502` failed agent/Docker/external operation or failed workflow execution, `500` unexpected internal error.
- **No API version prefix:** paths are unversioned. Breaking changes require coordination with the dashboard and clients.
- **No pagination:** list endpoints return all matching rows. No `ETag`, `If-Match`, `Idempotency-Key` or rate-limit headers are implemented.
- **Idempotency:** mostly absent. Repeated workflow creation returns the existing workflow with `created: false`; repeated pull request creation returns the stored PR; most other POST calls create a new run or record each time.
- **Long calls:** execute, build, QA and agent endpoints block until the operation finishes or reaches the approval gate. Clients need a generous timeout for workflow execution.

## 5.3 REST API surface

The table groups all routes implemented in `src/server.ts`. When OIDC login is configured, every route except `GET /health` and `/auth/login`, `/auth/callback`, `/auth/session` and `/auth/logout` first requires a valid session and then checks the role permission for the route. `:projectId`, `:taskId`, `:workflowId`, `:itemId`, `:runId` and `:agentId` are path parameters. For routes that allow `GET` and `POST` on the same path, `GET` reads the stored record or run list and `POST` performs the action.

| Area | Methods and paths | Purpose |
|---|---|---|
| Service | `GET /health`; `GET /settings` | Liveness; secret-free runtime configuration and limits. |
| Authentication | `GET /auth/login`; `GET /auth/callback`; `GET /auth/session`; `POST /auth/logout` | Start OIDC login with PKCE; finish login and set the session cookie; report the session and CSRF token; end the session and clear the cookie. |
| Agents | `GET /agents`; `GET /agents/:agentId`; `GET /agents/performance`; `GET /agents/:agentId/performance`; `GET /agents/resources`; `GET /agents/:agentId/resources`; `GET /agents/:agentId/usage` | Registry, performance, active resource allocations and usage totals. |
| Usage | `GET /usage`; `GET /usage/events`; `GET /projects/:projectId/usage`; `GET /projects/:projectId/tasks/:taskId/usage` | Token and cost summaries and raw events, globally and by project/task. |
| Projects | `GET /projects`; `POST /projects`; `GET /projects/:projectId` | List, create and read projects. |
| Tasks | `GET /projects/:projectId/tasks`; `POST /projects/:projectId/tasks`; `PATCH /tasks/:taskId` | List/create tasks; change task status. |
| Requirement | `POST /projects/:projectId/requirements` | Create a task from `requirement` and run Architect immediately. |
| Architecture | `GET /projects/:projectId/tasks/:taskId/architect`; `POST /projects/:projectId/tasks/:taskId/architect` | Read task agent runs; run Architect. |
| Developer and workspace | `POST /projects/:projectId/tasks/:taskId/developer`; `GET /projects/:projectId/tasks/:taskId/workspace`; `POST /projects/:projectId/tasks/:taskId/run`; `GET /workspaces`; `GET /projects/:projectId/workspaces` | Generate files; read workspace; run generated app; list workspace summaries. |
| QA | `GET` and `POST` on `/projects/:projectId/tasks/:taskId/qa`, `/qa/execute`, `/qa/report`, `/qa/defects`, `/qa/repair` | Plan, execute, report defects, run Developer repair from defects, run controlled repair cycles. |
| DevOps | `GET` and `POST` on `/projects/:projectId/tasks/:taskId/devops` | Read DevOps runs; generate Docker files. |
| Docker build and runtime | `GET` and `POST` on `/docker/build`, `/docker/start`, `/docker/compose/start`, `/docker/health`, `/docker/logs`, `/docker/push` under `/projects/:projectId/tasks/:taskId` | Build image, start container, start with Compose, verify health, capture logs, push registry. |
| Staging and history | `GET` and `POST` on `/deploy/staging` and `/deploy/staging/verify`; `GET /deploy/history` on task and project paths | Deploy and verify staging; list deployment events for a task or project. |
| Agent runs | `GET /agent-runs/:runId` | Read one stored agent run. |
| Workflows | `GET` and `POST /projects/:projectId/tasks/:taskId/workflow`; `GET /workflows/:workflowId` | Create or read task workflow; read workflow by ID. |
| Workflow controls | `GET /workflows/:workflowId/dependencies`; `GET .../timeout`; `GET .../approval`; `POST .../advance`; `POST .../retry`; `POST .../approve`; `POST .../reject`; `GET .../history`; `GET .../recovery`; `POST .../recover`; `GET /workflows/recovery` | State dependencies, timeout, approval, manual advance, retry, decisions, history and recovery. |
| Workflow execution | `POST /workflows/:workflowId/execute`; `POST /workflows/execute`; `GET /workflows/executions`; `GET /workflows/concurrency` | Execute one workflow, a batch, list running IDs and read capacity. |
| Queue | `POST /workflows/queue`; `GET /workflows/queue`; `GET /workflows/queue/:itemId`; `POST /workflows/queue/process` | Enqueue IDs, list or read items, process next or all. |
| GitHub | `GET /github/status`; `GET /github/repositories`; `GET` and `POST /projects/:projectId/github`; `POST /projects/:projectId/github/create`; `GET` and `POST /projects/:projectId/tasks/:taskId/github/branch`; `GET` and `POST /projects/:projectId/tasks/:taskId/github/pull-request` | Status, repository list, link/create repository, publish branch, get/open pull request. |
| LLM | `GET /llm/status`; `POST /llm/complete` | Provider readiness; direct completion request. |

## 5.4 API usage examples

**Create a project**

```http
POST /projects
Content-Type: application/json

{"name":"Hello Factory","description":"Build a Hello World web application."}
```

Response `201` contains the stored project (`id`, `name`, `description`, `status: "draft"`, `createdAt`, `updatedAt`).

**Submit a requirement (creates a task and runs Architect)**

```http
POST /projects/{projectId}/requirements
Content-Type: application/json

{"requirement":"Build a Hello World web application displaying Hello Maigha AI Factory."}
```

Response `201` returns `{ project, task, run }` on success; `502` returns the failed run when the Architect run failed.

**Create and execute a workflow**

```http
POST /projects/{projectId}/tasks/{taskId}/workflow
```

The workflow starts at `TASK_CREATED`. Then:

```http
POST /workflows/{workflowId}/execute
```

A first successful call runs through `CONTAINER_TEST` and stops at `HUMAN_APPROVAL`. The response is a `WorkflowExecutionResult`: `{ workflow, status, steps, error }` with `status` equal to `waiting_for_approval`, `completed` or `failed`. A stage failure returns `502` with `status: "failed"`.

**Approve and resume**

```http
POST /workflows/{workflowId}/approve
Content-Type: application/json

{}
```

```http
POST /workflows/{workflowId}/execute
```

The approve call records `approvalStatus: "approved"` and an `approved` history event. The second execute call resumes at `HUMAN_APPROVAL`, advances to `DEPLOYMENT`, writes the deployment report and finishes at `COMPLETED`.

**Queue work**

```http
POST /workflows/queue
{"workflowId":"{workflowId}"}
```

```http
POST /workflows/queue/process
{"all":true}
```

Queue submission returns `201` with `items`. Processing returns `{ blocked, processed }`; `blocked` is `null` or one of `processing`, `execution_in_progress`, `limit_reached`. A `409` response includes the same body when blocked.

**Deploy staging after approval**

```http
POST /projects/{projectId}/tasks/{taskId}/deploy/staging
```

Requires `approvalStatus: "approved"`, otherwise `409 approval_required`. Returns the stored staging record on `200`; failures are reported with a structured error. Use `POST .../deploy/staging/verify` to check health.

**Record a human decision**

```http
POST /workflows/{workflowId}/reject
```

A rejection is stored only at `HUMAN_APPROVAL`; the workflow stays there and cannot advance or deploy.

## 5.5 Internal module contracts

The main TypeScript contracts are the boundaries between modules. They are compiled under strict mode and are not exposed over HTTP.

**Store contract (excerpt).** `ProjectStore` in `src/projects/store.ts` owns every table. Representative methods:

```ts
export interface ProjectStore {
  createProject(input: CreateProjectInput): ProjectRecord;
  getProject(id: string): ProjectRecord | undefined;
  createTask(projectId: string, input: CreateTaskInput): TaskRecord | undefined;
  listAgentRuns(taskId: string): AgentRunRecord[];
  saveAgentRun(projectId: string, taskId: string, result: AgentRunResult): AgentRunRecord;
  createWorkflow(projectId: string, taskId: string):
    { workflow: WorkflowRecord; created: boolean } | undefined;
  updateWorkflowState(id: string, state: WorkflowState): WorkflowRecord | undefined;
  recordWorkflowRetry(id: string): { workflow: WorkflowRecord; allowed: boolean } | undefined;
  recordWorkflowApproval(id: string, decision: "approved" | "rejected"):
    { workflow: WorkflowRecord; allowed: boolean } | undefined;
  recoverWorkflow(id: string): { workflow: WorkflowRecord; recovered: boolean;
    action: "restore" | "resume" | "none"; reason: WorkflowRecoveryReason } | undefined;
  enqueueWorkflow(workflowId: string): WorkflowQueueRecord | "missing" | "active";
  close(): void;
}
```

**Workflow execution result.** Every execute endpoint returns this shape on success or stage failure:

```ts
export interface WorkflowExecutionResult {
  workflow: WorkflowRecord;
  status: "waiting_for_approval" | "completed" | "failed";
  steps: Array<{
    state: WorkflowState;
    action: string;
    status: "succeeded" | "failed" | "waiting";
  }>;
  error: string | null;
}
```

**Workflow record.** The stored state record has `id`, `projectId`, `taskId`, `state`, `retryCount`, `humanInterventionRequired`, `stageStartedAt`, `timedOut`, `approvalStatus`, `createdAt` and `updatedAt`. Approval status is `none`, `pending`, `approved` or `rejected`.

**LLM provider.**

```ts
export interface LlmProvider {
  readonly id: string;
  readonly model: string;
  complete(request: LlmCompletionRequest): Promise<LlmCompletionResult>;
}
```

**Agent resource wrapper.** `withAgentResource(projects, agentId, projectId, taskId, action)` allocates a resource row, runs the action inside `withUsageContext`, and releases the row in `finally`. Only registered agents (`architect`, `developer`, `qa`, `devops`) are accepted.

**Generated file contract.** Developer and DevOps outputs are `GeneratedFile { path, content }`. All paths must be safe relative paths. `AgentArtifact` uses `{ name, content }`; the workspace writer receives artifacts and treats `name` as a workspace-relative path.

## 5.6 Artifact and file interface

Agent run artifacts are stored twice when successful: inside `agent_runs.result_json` and, for workflow stages and successful manual runs, as files in the task workspace. Files produced by the factory include:

| File pattern | Producer | Content |
|---|---|---|
| `architecture.md`, `requirements.md`, `acceptance-criteria.md` | Architect | Summary/design/criteria, requirement text, criteria list. |
| Generated source files (`package.json`, `server.js`, etc.) | Developer | Application source and package configuration. |
| `test-plan.json`, `test-plan.md` | QA | Test summary and planned cases. |
| `test-results.json`, `test-results.md`, `test-report.json` | QA execute | Per-case results and pass flag. |
| `failure-report.json`, `failure-report.md`, `defect-report.md` | QA report | Failed cases, expected/actual, severity `high`, defect count. |
| `repair-cycles.json`, `repair-cycles.md` | QA repair | Attempts, pass flag, cycles used, human-intervention flag. |
| `Dockerfile`, `.dockerignore`, `docker-compose.yml` | DevOps | Container build and Compose definition. |
| `docker-build.json`, `docker-build.log`, `docker-build-report.json` | Docker build | Image tag, image ID, build log and report. |
| `docker-start.json`, `docker-compose-start.json`, `docker-health.json`, `docker-logs.json`, `docker-logs.log` | Docker steps | Start metadata, health probe output and captured logs. |
| `deployment-report.md` | Staging deployment and `DEPLOYMENT` stage | Deployment summary and container/image details. |

The workspace writer accepts any safe path from an agent. A generated file name that resolves outside the workspace or equal to the workspace root throws an error before the write.

## 5.7 External service contracts

**LLM chat completions.** Request: `POST {LLM_BASE_URL}/chat/completions` with `Authorization: Bearer ...` and JSON `{ "model": "<LLM_MODEL>", "messages": [{"role":"system|user|assistant","content":"..."}], "max_tokens": <LLM_MAX_TOKENS when set> }`. Expected response: HTTP 2xx with `choices[0].message.content` as non-empty text and optional `usage`. The provider stores reported token counts when present; otherwise it estimates from input and output text. A missing key raises `llm_unavailable`; non-2xx, timeout, network error or empty content raises `llm_failed`.

**GitHub REST.** Base URL `GITHUB_API_URL` (default `https://api.github.com`). Requests use HTTPS, bearer auth, JSON accept header and a 15-second timeout. The client checks status codes explicitly and maps errors to `GithubError` codes. Repository lookup and PR lookup treat 404 and missing open PRs as defined outcomes rather than generic failures.

**Docker CLI.** Commands are produced by backend code, not by agents. The implementation runs `docker build`, `docker image inspect`, `docker run`, `docker rm -f`, `docker compose`/Compose start through its module, `docker inspect`, `docker logs`, `docker login`, `docker push`, `docker pull` and `docker image rm`. Argument arrays separate values, and task IDs are validated before use in image or container names. Build timeout is 180 seconds; pull timeout is 180 seconds; other timeouts are shorter.

**Git over HTTPS.** Local commits use `git` in the workspace. Publishing uses the linked repository URL and a temporary authorization header built from `GITHUB_TOKEN` or `GH_TOKEN`. The helper is disabled for the command and token text is redacted from errors.

## 5.8 Configuration interface

All runtime configuration is read from environment variables by `loadConfig`. Invalid values fail startup or the call that loads config, with a clear message. `.env` is not loaded by the application itself; the local shell or process manager must provide variables. `.env.example` documents the names.

| Variable | Default | Validation / values | Used by |
|---|---|---|---|
| `NODE_ENV` | `development` | String | Startup log. |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error` | Logger. |
| `FACTORY_NAME` | `Maigha AI Agent Factory` | String | Health response, logs. |
| `API_HOST` | `127.0.0.1` | Host string | HTTP bind. |
| `API_PORT` | `3800` | Integer 1–65535 | HTTP bind, settings. |
| `DATABASE_PATH` | `data/factory.sqlite` | Path or `:memory:` | SQLite store. |
| `WORKSPACE_ROOT` | `data/workspaces` | Path | Workspace resolution. |
| `GENERATED_APP_PORT` | `3802` | Port 1–65535 | Preferred host port for generated app runs. |
| `STAGING_APP_PORT` | `3804` | Port 1–65535 | Staging host port. |
| `WORKFLOW_TIMEOUT_MS` | `300000` | Integer 1–3600000 | Stage timeout check. |
| `MAX_CONCURRENT_WORKFLOWS` | `2` | Integer 1–32 | Parallel execution and queue admission. |
| `LLM_PROVIDER` | `mock` | `mock`, `openai-compatible` | Provider selection. |
| `LLM_MODEL` | `mock-model` or `gpt-4o-mini` | String | Provider request and status. |
| `LLM_BASE_URL` | `https://api.openai.com/v1` | HTTP or HTTPS URL, trailing slash removed | Remote provider endpoint. |
| `LLM_API_KEY` | empty | String; secret | Bearer token for remote provider. |
| `LLM_TIMEOUT_MS` | `30000` | Integer 1000–120000 | Remote provider abort signal. |
| `LLM_MAX_TOKENS` | unset | Integer 1–131072, or empty | `max_tokens` limit in each remote provider request. When unset, the field is not sent and the provider default applies. |
| `LLM_INPUT_COST_PER_MILLION` | `0.15` | Number ≥ 0 | Cost estimate. |
| `LLM_OUTPUT_COST_PER_MILLION` | `0.60` | Number ≥ 0 | Cost estimate. |
| `GITHUB_TOKEN` or `GH_TOKEN` | empty | String; secret; `GITHUB_TOKEN` wins | GitHub REST and Git publish. |
| `GITHUB_OWNER` | `MaighaInc` | GitHub account/org pattern | Default owner and repository list. |
| `GITHUB_API_URL` | `https://api.github.com` | HTTP or HTTPS URL | GitHub REST base. |
| `GITHUB_GIT_BASE_URL` | `https://github.com` | URL with trailing slash removed | Git remote base. |
| `DOCKER_REGISTRY` | empty | Host/port/path pattern | Registry push target. |
| `DOCKER_REGISTRY_USERNAME` | empty | String | Registry login. |
| `DOCKER_REGISTRY_PASSWORD` | empty | String; secret | Registry login. |
| `OIDC_ISSUER` | empty | HTTP or HTTPS URL | OIDC provider issuer. Set with `OIDC_CLIENT_ID` to enable sign-in. |
| `OIDC_CLIENT_ID` | empty | String | OIDC client identifier. |
| `OIDC_CLIENT_SECRET` | empty | String; secret | OIDC client secret for confidential clients. |
| `OIDC_REDIRECT_URI` | `http://127.0.0.1:3801/api/auth/callback` | HTTP or HTTPS URL | Callback URL registered at the provider. |
| `OIDC_SCOPES` | `openid profile email` | Space-separated scopes; must include `openid` | Scopes sent to the provider. |
| `OIDC_ROLES_CLAIM` | `roles` | Claim name | ID token claim that holds the factory roles. |
| `OIDC_SESSION_TTL_MS` | `28800000` | Integer 60000–604800000 | Session lifetime and cookie Max-Age. |
| `DASHBOARD_URL` | `http://127.0.0.1:3801` | HTTP or HTTPS URL | Login redirect target and the only allowed CORS origin. |
| `APPROVAL_SEPARATION_OF_DUTIES` | `true` | Boolean | Blocks the submitter from approving their own workflow when OIDC is configured. |

# 6. Data architecture

## 6.1 Storage overview

MAF uses two storage forms with a strict split:

- **SQLite (`data/factory.sqlite`)** stores process state, history, run results and delivery metadata. `node:sqlite` `DatabaseSync` opens one connection per process. Tables are created with `CREATE TABLE IF NOT EXISTS`; missing workflow columns are added by `ALTER TABLE` on open.
- **Workspace directories (`data/workspaces/<projectId>/<taskId>`)** store generated source, build files, agent artifacts and local Git history. They are not stored in SQLite.

No foreign key constraints or secondary indexes are declared. Relationships are enforced by store and service code. All IDs are UUID text; timestamps are ISO-8601 text; booleans are stored as integer `0` or `1`.

## 6.2 Core data model

![Figure 7. Entity-relationship view of projects, tasks, runs and workflow state.](assets/diagrams/07-er-core.svg)

The core entities are `projects`, `tasks`, `agent_runs`, `workflows`, `workflow_history` and `workflow_queue`. Usage and resource allocations reference the same project, task and agent context without declared foreign keys.

Key cardinalities:

- One project has many tasks and many workflows; a task belongs to one project.
- One task has zero or one workflow (`workflows.task_id` is `UNIQUE`).
- One workflow has many history events and many queue entries over time.
- One task has many agent runs. Each run is identified by `id`, not by agent ID alone.
- `llm_usage_events` and `agent_resource_allocations` carry optional or soft attribution keys to project, task and agent.

## 6.3 Table catalogue

| Table | Primary key | Columns and types | Purpose |
|---|---|---|---|
| `projects` | `id TEXT` | `id TEXT PK`; `name TEXT NOT NULL`; `description TEXT NOT NULL`; `status TEXT NOT NULL`; `created_at TEXT NOT NULL`; `updated_at TEXT NOT NULL` | Project records. The store maps status to `draft`. |
| `tasks` | `id TEXT` | `id TEXT PK`; `project_id TEXT NOT NULL`; `title TEXT NOT NULL`; `description TEXT NOT NULL`; `status TEXT NOT NULL`; `created_at TEXT NOT NULL`; `updated_at TEXT NOT NULL` | Development tasks. Status is one of `pending`, `in_progress`, `blocked`, `done`. |
| `agent_runs` | `id TEXT` | `id TEXT PK`; `project_id TEXT NOT NULL`; `task_id TEXT NOT NULL`; `agent_id TEXT NOT NULL`; `status TEXT NOT NULL`; `result_json TEXT NOT NULL`; `created_at TEXT NOT NULL` | Every stored agent or supporting-step run. `status` is `succeeded` or `failed`; `result_json` is the full `AgentRunResult`. |
| `workflows` | `id TEXT` | `id TEXT PK`; `project_id TEXT NOT NULL`; `task_id TEXT NOT NULL UNIQUE`; `state TEXT NOT NULL`; `retry_count INTEGER NOT NULL DEFAULT 0`; `human_intervention_required INTEGER NOT NULL DEFAULT 0`; `stage_started_at TEXT NOT NULL DEFAULT ''`; `timed_out INTEGER NOT NULL DEFAULT 0`; `approval_status TEXT NOT NULL DEFAULT 'none'`; `created_at TEXT NOT NULL`; `updated_at TEXT NOT NULL` | One durable workflow per task. Holds current stage, retry count, timeout, intervention and approval state. |
| `workflow_history` | `id TEXT` | `id TEXT PK`; `workflow_id TEXT NOT NULL`; `event TEXT NOT NULL`; `from_state TEXT NOT NULL`; `to_state TEXT NOT NULL`; `detail TEXT NOT NULL`; `actor_subject`, `actor_email`, `actor_role`, `request_id`, `source_ip`, `reason TEXT NOT NULL DEFAULT ''`; `created_at TEXT NOT NULL` | Ordered workflow audit events: `created`, `advanced`, `approval_requested`, `approved`, `rejected`, `retried`, `retry_limit_reached`, `timed_out`, `recovered`. Approval and rejection events record the actor, role, request ID, source IP and optional reason. Other request-caused events record the actor, role, request ID and source IP. |
| `workflow_queue` | `id TEXT` | `id TEXT PK`; `workflow_id TEXT NOT NULL`; `project_id TEXT NOT NULL`; `task_id TEXT NOT NULL`; `status TEXT NOT NULL`; `result_status TEXT`; `error TEXT`; `created_at TEXT NOT NULL`; `updated_at TEXT NOT NULL`; `started_at TEXT`; `finished_at TEXT` | Durable submission queue. `status` is `queued`, `running`, `completed` or `failed`. Running rows return to `queued` on store open. |
| `llm_usage_events` | `id TEXT` | `id TEXT PK`; `project_id TEXT`; `task_id TEXT`; `agent_id TEXT`; `provider TEXT NOT NULL`; `model TEXT NOT NULL`; `input_tokens INTEGER NOT NULL`; `output_tokens INTEGER NOT NULL`; `total_tokens INTEGER NOT NULL`; `estimated INTEGER NOT NULL`; `estimated_cost_usd REAL NOT NULL`; `created_at TEXT NOT NULL` | One row per model completion. Attribution columns are nullable for direct completions. |
| `agent_resource_allocations` | `id TEXT` | `id TEXT PK`; `agent_id TEXT NOT NULL`; `project_id TEXT NOT NULL`; `task_id TEXT NOT NULL`; `started_at TEXT NOT NULL`; `released_at TEXT` | Active and completed agent allocations. Null `released_at` means busy; rows are closed on store open. |
| `project_repositories` | `project_id TEXT` | `project_id TEXT PK`; `owner TEXT NOT NULL`; `name TEXT NOT NULL`; `full_name TEXT NOT NULL`; `html_url TEXT NOT NULL`; `default_branch TEXT NOT NULL`; `is_private INTEGER NOT NULL`; `created_at TEXT NOT NULL`; `updated_at TEXT NOT NULL` | One optional linked GitHub repository per project. |
| `task_branches` | `task_id TEXT` | `task_id TEXT PK`; `project_id TEXT NOT NULL`; `branch TEXT NOT NULL`; `commit_sha TEXT NOT NULL`; `remote_url TEXT NOT NULL`; `created_at TEXT NOT NULL`; `updated_at TEXT NOT NULL` | Published feature branch record. Remote URL contains no token. |
| `task_pull_requests` | `task_id TEXT` | `task_id TEXT PK`; `project_id TEXT NOT NULL`; `number INTEGER NOT NULL`; `title TEXT NOT NULL`; `html_url TEXT NOT NULL`; `state TEXT NOT NULL`; `head_branch TEXT NOT NULL`; `base_branch TEXT NOT NULL`; `commit_sha TEXT NOT NULL`; `created_at TEXT NOT NULL`; `updated_at TEXT NOT NULL` | Stored pull request for the task branch. |
| `task_registry_pushes` | `task_id TEXT` | `task_id TEXT PK`; `project_id TEXT NOT NULL`; `registry TEXT NOT NULL`; `source_image TEXT NOT NULL`; `registry_image TEXT NOT NULL`; `image_id TEXT NOT NULL`; `digest TEXT NOT NULL`; `created_at TEXT NOT NULL`; `updated_at TEXT NOT NULL` | Latest successful registry push metadata for a task. |
| `task_staging_deployments` | `task_id TEXT` | `task_id TEXT PK`; `project_id TEXT NOT NULL`; `workflow_id TEXT NOT NULL`; `container_name TEXT NOT NULL`; `container_id TEXT NOT NULL`; `image TEXT NOT NULL`; `host_port INTEGER NOT NULL`; `running INTEGER NOT NULL`; `created_at TEXT NOT NULL`; `updated_at TEXT NOT NULL` | Latest staging deployment per task. |
| `task_deployment_verifications` | `task_id TEXT` | `task_id TEXT PK`; `project_id TEXT NOT NULL`; `container_name TEXT NOT NULL`; `host_port INTEGER NOT NULL`; `running INTEGER NOT NULL`; `status_code INTEGER NOT NULL`; `body TEXT NOT NULL`; `greeting_found INTEGER NOT NULL`; `healthy INTEGER NOT NULL`; `created_at TEXT NOT NULL`; `updated_at TEXT NOT NULL` | Latest staging health verification, including response body. |
| `deployment_history` | `id TEXT` | `id TEXT PK`; `project_id TEXT NOT NULL`; `task_id TEXT NOT NULL`; `event TEXT NOT NULL`; `status TEXT NOT NULL`; `detail TEXT NOT NULL`; `actor_subject`, `actor_email`, `actor_role`, `request_id`, `source_ip TEXT NOT NULL DEFAULT ''`; `created_at TEXT NOT NULL` | Append-only delivery events: `registry_pushed`, `staging_deployed`, `deployment_verified`; status `succeeded` or `failed`. Each event records the actor, role, request ID and source IP of the request. |

## 6.4 Delivery data model

![Figure 8. Entity-relationship view of source control, registry and staging records.](assets/diagrams/08-er-delivery.svg)

Every `task_*` delivery table uses `task_id` as its primary key. A task can therefore have at most one branch, pull request, registry push, staging deployment and verification record. A new action upserts the record. `deployment_history` keeps every event, so history is not lost when the latest record is replaced.

## 6.5 Integrity, retention and migration

| Topic | Current behaviour | Consequence / rule |
|---|---|---|
| Referential integrity | No SQL foreign keys. Store methods join by ID and handlers check project/task ownership. | Orphan rows are possible if code is changed incorrectly. New code must use store methods. |
| Transactions | No explicit multi-statement transaction in the store. | A crash between two writes can leave partial progress. Recovery relies on stored workflow state and resumable stages. |
| Workflow uniqueness | `task_id` is `UNIQUE`; `createWorkflow` returns the existing record when called again. | One workflow per task by database constraint. |
| Queue history | Queue rows are kept after completion or failure. | Operators can inspect result status and error; there is no cleanup job. |
| Agent runs | Append-only; no update or delete endpoint. | Full result JSON grows with file content. Large generated projects increase database size. |
| Schema migration | Additive `ALTER TABLE` checks for workflow columns at store open. No version table. | Works for the known columns. Other schema changes need a deliberate migration. |
| Retention | No automatic purge for runs, usage events, queue items, history or workspaces. | All data remains until an operator deletes or archives it. |
| Backup | No built-in backup job. | Copy `data/factory.sqlite` and `data/workspaces` together while writes are paused; see Section 9.4. |
| Sensitive data in records | API keys, GitHub tokens and registry passwords are not stored. `body` from health checks and generated source in runs may contain application data. | Treat the database and workspaces as internal data. |

## 6.6 Workspace layout

```text
<workspaceRoot>/                         default: data/workspaces
└── <projectId>/
    └── <taskId>/                        isolated Git repository
        ├── .git/
        ├── architecture.md              Architect
        ├── requirements.md
        ├── acceptance-criteria.md
        ├── package.json                 Developer
        ├── server.js                    generated application source
        ├── test-plan.json               QA
        ├── test-plan.md
        ├── test-results.json
        ├── test-results.md
        ├── test-report.json
        ├── failure-report.json          present when defects were reported
        ├── failure-report.md
        ├── defect-report.md
        ├── repair-cycles.json
        ├── repair-cycles.md
        ├── Dockerfile                   DevOps
        ├── .dockerignore
        ├── docker-compose.yml
        ├── docker-build.json
        ├── docker-build.log
        ├── docker-build-report.json
        └── deployment-report.md         deployment stage or approved staging deploy
```

A workspace may also contain other files generated by an agent. The directory is the Docker build context and the local Git working tree.

# 7. Runtime behaviour

## 7.1 End-to-end workflow execution

![Figure 5. Runtime sequence for workflow execution with a human approval pause.](assets/diagrams/05-execution-sequence.svg)

The sequence has four phases:

1. **Prepare.** The operator calls `POST /workflows/:id/execute` through the dashboard or an API client. The API loads the workflow, applies timeout checks, verifies approval and capacity, reserves a slot and calls `executeWorkflow(workflowId)`. The LangGraph graph starts at `prepare`; if the workflow is at `TASK_CREATED`, `prepare` moves it to `ARCHITECTURE`.
2. **Execute stages.** The conditional router selects the node for the stored state. Each stage invokes its agent or supporting step, persists the run and artifacts, writes files when allowed, and advances the state on success. The graph then routes to the next stored state. A failure sets a result, routes to `finish` and stops the run. The stored state does not advance.
3. **Human gate.** After `CONTAINER_TEST` advances to `HUMAN_APPROVAL`, the store sets approval status to `pending` and records `approval_requested`. The `human_approval` node sees that approval is not granted, pushes a `wait-for-approval` step with status `waiting`, and the graph finishes with `status: "waiting_for_approval"`. The API returns `200` with that result.
4. **Approve and resume.** A human calls `POST /workflows/:id/approve`. The API records the decision only while the state is `HUMAN_APPROVAL`. A new `POST /workflows/:id/execute` call starts a new graph run from the stored state. The approval node advances to `DEPLOYMENT`; the deployment node writes `deployment-report.md` and advances to `COMPLETED`.

A workflow therefore does not hold a request open while it waits for a human. The pause is durable in SQLite; the second call resumes it. While a stage is running, the request remains open.

## 7.2 Approval, rejection and resume

![Figure 15. What approval status allows, and what it blocks.](assets/diagrams/15-approval-resume.svg)

| Event | Stored effect | Can execute or advance? |
|---|---|---|
| Enter `HUMAN_APPROVAL` | `approval_status = pending`; history `approval_requested`; stage start time reset. | Execute returns `waiting_for_approval`. Advance returns `409 approval_required`. |
| Approve at `HUMAN_APPROVAL` | `approval_status = approved`; history `approved`; updated time. | Execute advances to `DEPLOYMENT` and completes. Advance is allowed. Staging deploy is allowed. |
| Reject at `HUMAN_APPROVAL` | `approval_status = rejected`; history `rejected`. | Execute remains waiting; advance and deploy remain blocked. A later approve call while still at the gate can change the decision. |
| Advance away from the gate without approval | Blocked before store update. | Returns `409 approval_required`. |
| Decide outside `HUMAN_APPROVAL` | No state change. | Returns `409 approval_not_pending`. |

Approval has no approver identity in the current baseline. The record shows that an approval happened, not which person or account performed it.

## 7.3 Failure, timeout and recovery paths

![Figure 16. What happens when a stage stops, and how to continue.](assets/diagrams/16-failure-recovery.svg)

| Situation | System behaviour | Operator action |
|---|---|---|
| Architect, Developer, QA or DevOps stage fails | Execution returns `502` with `status: "failed"`; stored state stays at the failed stage. | Read the run errors, correct the cause (provider key, model output, Docker, code), then retry the stage or execute again from stored state. |
| QA finds defects | `qa-report` creates defects; repair cycles run Developer repair up to three times; each repair is committed. | If still failing after the limit, inspect `repair-cycles.json`, failure report and logs; fix the cause, then recover/retry. |
| Container health fails | `CONTAINER_TEST` fails; application is not approved. | Inspect health and logs runs, workspace Compose/Dockerfile and port allocation. |
| Stage exceeds timeout | First inspecting endpoint marks `timed_out = 1`, `human_intervention_required = 1`, records `timed_out`. Advance, retry, execute and approval decisions return `409 workflow_timed_out`. | Inspect the cause, call `POST /workflows/:id/recover` to restore, then execute or retry. |
| Retry limit reached | Fourth retry returns `409 retry_limit_reached`; sets human intervention and records the event. | Recover the workflow, then execute the stage again. |
| Process restarts mid-queue | Running queue rows return to `queued`; in-memory allocations are closed; in-memory running set is empty. | Process the queue again. Workflow resumes from stored stage. A stage interrupted mid-execution runs again. |
| Docker port busy | Preferred generated app port is skipped by `withGeneratedAppPort`; staging uses its fixed configured port and can fail if busy. | Stop the conflicting container or change `STAGING_APP_PORT`. |
| LLM key missing | `llm_unavailable` is raised; execution fails before the stage can advance. | Set `LLM_API_KEY` and restart or reload the process environment. |
| GitHub token missing | `github_unavailable` from GitHub operations; local workflow does not use GitHub. | Set `GITHUB_TOKEN` or `GH_TOKEN`. |

## 7.4 Manual operation versus workflow execution

Many operations are available both as standalone endpoints and as workflow stages. Manual endpoints are useful for diagnosis and partial re-runs.

| Operation | Standalone endpoint | Workflow stage | Difference |
|---|---|---|---|
| Architect | `POST .../architect` or requirement submission | `ARCHITECTURE` | Manual run does not create or advance a workflow. |
| Developer | `POST .../developer` | `DEVELOPMENT` | Manual run requires a successful Architect run; it writes and commits files but does not advance workflow state. |
| QA plan | `POST .../qa` | `TESTING` | Manual plan only; execute/report/repair are separate endpoints. |
| QA execute/report/defects/repair | `POST .../qa/execute`, `/qa/report`, `/qa/defects`, `/qa/repair` | `TESTING` | Workflow runs the combined loop; manual endpoints expose each step. |
| DevOps | `POST .../devops` | `DOCKER_BUILD` | Manual run writes Docker files and commits; it does not build the image unless `/docker/build` is called. |
| Docker build/start/compose/health/logs | `POST .../docker/...` | `DOCKER_BUILD`, `CONTAINER_TEST` | Manual operations record runs but do not advance state. |
| Staging | `POST .../deploy/staging` and `/verify` | `DEPLOYMENT` writes a report only | Staging endpoints are the real container deployment actions and require approval. |

# 8. Security, authentication and authorization

## 8.1 Security posture

The current release is a **local operator tool with optional OIDC sign-in**. Its controls are loopback network binding, optional OIDC/BFF sign-in with PKCE, server-side sessions with expiry, role checks in the API, separation of duties for approval, CSRF tokens, strict CORS, backend-only privileged operations, path containment, container limits, secret redaction, audit actor fields and a human approval gate.

When `OIDC_ISSUER` and `OIDC_CLIENT_ID` are set, every API route except `GET /health` and the `/auth/...` routes requires a valid session, and each role can use only its allowed routes. Without OIDC configuration, the API stays open on `127.0.0.1` as a local baseline. Providers, shared credentials and production hardening remain outside the factory.

Loopback stays the default bind address in both modes. Without OIDC login, this posture is appropriate only for a trusted workstation or an isolated internal host. With OIDC login it is suitable for a small shared internal network behind a reverse proxy, but rate limits, request timeouts, log shipping and secret-manager integration are still open items in Section 10.3.

## 8.2 Trust boundaries

![Figure 9. Implemented trust boundaries, credentials and controlled operations.](assets/diagrams/09-security-boundaries.svg)

| Zone | Components | Trust level | Main boundary control |
|---|---|---|---|
| Operator session | Browser on the local host or internal network | Authenticated operator when OIDC is configured; trusted local operator otherwise | OIDC login, `HttpOnly` session cookie, role checks and CSRF token when OIDC is configured; host login and loopback otherwise. |
| Factory process | API, orchestrator, store access, Docker controller | Trusted platform code | Loopback bind, input validation, fixed commands, path checks. |
| Local data | SQLite, workspace files, Git history | Internal | Filesystem permissions; no encryption at rest. |
| Local runtime | Docker Engine, generated containers | Mixed: engine is trusted; generated code is untrusted | Container resource limits, loopback publish, no production credentials. |
| External providers | LLM API, GitHub, registry | External with credentials | Outbound TLS, environment secrets, response/status redaction. |

## 8.3 Authentication: current state

**Inbound authentication: OIDC/BFF sign-in when configured.** When `OIDC_ISSUER` and `OIDC_CLIENT_ID` are set, the API runs an OpenID Connect authorization-code flow with PKCE S256. `GET /auth/login` redirects to the provider with a one-time state and nonce and sets a short-lived `maf_auth_state` cookie. `GET /auth/callback` checks the state against the pending record and the cookie, exchanges the code at the provider token endpoint, validates the ID token signature and claims, creates an opaque session and sets the `maf_session` cookie. Provider tokens stay on the server and are never sent to the browser.

`maf_session` is `HttpOnly`, `SameSite=Lax` and `Path=/`, and adds `Secure` when the redirect URI uses HTTPS. Sessions live in API memory, expire after `OIDC_SESSION_TTL_MS` (default 8 hours), and end on API restart or `POST /auth/logout`. An expired session returns 401 `authentication_required` and the cookie is cleared. `GET /auth/session` returns the session state, user claims, CSRF token and `expiresAt`, with `Cache-Control: no-store`.

When signed in, every state-changing request must send the session CSRF token in `x-csrf-token`, or it gets 403 `csrf_token_invalid`. CORS headers go only to the origin of `DASHBOARD_URL`. State-changing requests and preflight `OPTIONS` requests from other origins get 403 `origin_not_allowed`.

The dashboard loads `GET /api/auth/session`. When login is configured and no session exists, it shows a sign-in gate with a link to `/api/auth/login`. When signed in, it shows the user, roles, allowed actions, session end time and a Sign out button, and sends the CSRF token on state-changing requests. Without OIDC configuration, the API and dashboard stay open on loopback, and `GET /auth/login` returns 503 `auth_not_configured`.

**Outbound authentication: implemented.** The factory authenticates to external services with environment-provided credentials.

| Service | Credential | Mechanism | Where it is used | Stored in database? |
|---|---|---|---|---|
| OpenAI-compatible LLM | `LLM_API_KEY` | `Authorization: Bearer <key>` on each completion request | `openai-compatible-provider.ts` | No. Status reports `apiKeyConfigured` only. |
| GitHub REST | `GITHUB_TOKEN` or `GH_TOKEN` (`GITHUB_TOKEN` takes priority) | `Authorization: Bearer <token>` plus GitHub JSON accept header | `github/client.ts` | No. Status reports `tokenConfigured` and login only. |
| GitHub Git push | Same GitHub token | Git HTTPS `http.extraHeader=AUTHORIZATION: basic ...`; credential helper disabled; token redacted from errors | `projects/workspace-git.ts` | No. Remote URL saved without token. |
| Docker registry | `DOCKER_REGISTRY_USERNAME` and `DOCKER_REGISTRY_PASSWORD` | `docker login` before push; credentials passed to the CLI process | `projects/docker-registry.ts` | No. Password not returned by status endpoints. |

There is no user-to-service token delegation. All operators share the same service credentials. Rotating a secret requires updating the process environment and restarting the API.

## 8.4 Authorization: current state

When OIDC login is configured, the API checks a role permission before routing. Roles come from the ID token claim named by `OIDC_ROLES_CLAIM` (default `roles`). Values are matched after lowercasing and replacing spaces or hyphens with `_`; aliases `admin` and `release-manager` are accepted, unknown values are ignored, and a user with no accepted role is denied every protected route. Non-`GET` routes that are not in the allowlist require the `admin` permission, so new routes are deny-by-default.

| Role | Permissions |
|---|---|
| Viewer | `read` |
| Operator | `read`, `operate` |
| Approver | `read`, `approve` |
| Release manager | `read`, `approve`, `release` |
| Administrator | `read`, `operate`, `approve`, `release`, `admin` |

State-changing permissions cover these route groups:

| Permission | Route groups |
|---|---|
| `read` | All `GET` routes. |
| `operate` | Create projects and tasks, change task status, submit requirements, run agents, workflow create/advance/retry/recover/execute/queue, Docker build/start/compose/health/logs/push, GitHub branch and pull request, direct LLM completion. |
| `approve` | `POST /workflows/:id/approve` and `POST /workflows/:id/reject`. |
| `release` | `POST /projects/:id/tasks/:taskId/deploy/staging` and `/deploy/staging/verify`. |
| `admin` | Link or create a GitHub repository; any non-`GET` route not listed above. |

A signed-in user whose role does not allow the route gets 403 `role_required`. With `APPROVAL_SEPARATION_OF_DUTIES` set to `true` (the default), the signed-in user who submitted a workflow cannot approve it and gets 403 `separation_of_duties`; rejection stays allowed. Without OIDC configuration, callers have full operator privileges: there is no role model, user identity or separation-of-duties check. The data and state guards below apply in both modes:

| Guard | Effect |
|---|---|
| Bound host | Default `127.0.0.1`; changing `API_HOST` to a routable address removes the network restriction. |
| Request body limit | Rejects bodies over 32 KiB. |
| Identifier and ownership checks | Confirms project/task pairs, agent IDs and workflow existence before acting. |
| Workflow state checks | Only the next state may be advanced; approval decisions are accepted only at `HUMAN_APPROVAL`; recovery is refused for completed workflows. |
| Approval gate | `HUMAN_APPROVAL` blocks advance until approved; staging deploy requires `approvalStatus === "approved"`. |
| Path containment | Generated paths must stay inside the task workspace; unsafe IDs and paths are rejected. |
| Fixed command allowlist | Backend executes specific Git and Docker commands with argument arrays, never agent-supplied shell text. |
| Container limits | `256m` memory, `0.5` CPU and `64` process limit; ports published to loopback. |
| No production path | Agents and workflow have no production deployment action or production credentials. |

## 8.5 Secret management

- Secrets are read only from `process.env` through `loadConfig`. `.env` and `.env.*` are ignored by Git except `.env.example`.
- No secret value is written to SQLite, agent artifacts, workspace files, GitHub URLs or status responses.
- `GET /llm/status`, `GET /settings` and `GET /github/status` expose boolean “configured” and readiness flags.
- `LLM_API_KEY`, GitHub tokens and registry passwords are not passed to agents in prompts. Agents receive project, task, architecture and generated file content only.
- Git remote errors redact the token; published branch records store a token-free remote URL.
- A secret pasted into a requirement, task description or generated file becomes ordinary data and can be stored in runs and workspaces. Operators must not put secrets in task text.
- Secrets are held in process memory while the API runs. There is no vault, envelope encryption or automatic rotation.

## 8.6 Isolation and hardening controls

| Area | Control | Residual limit |
|---|---|---|
| Generated files | Relative-path validation and workspace containment at parse and write time; `.git` omitted from reads. | Generated application runs on the same Docker host and can use its own container capabilities; no seccomp or network policy beyond loopback publish and resource flags. |
| Process execution | Git and Docker operations use fixed argument arrays and validated task IDs. | Any bug in backend modules runs with the API user's Docker and filesystem rights. |
| Containers | Resource limits and loopback-only published ports for generated and staging containers. | No read-only root filesystem, user namespace, image signing or vulnerability scan. |
| Network | Default loopback bind for API, dashboard and generated apps. | Binding `API_HOST` to `0.0.0.0` exposes unauthenticated routes. |
| Approval and deployment | Approval state is stored in SQLite and checked in both workflow and staging handlers. With OIDC configured, approval also requires the `approve` permission and the submitter cannot approve their own workflow. | Approval decisions are not append-only history rows: a later decision can replace an earlier one while the workflow stays at `HUMAN_APPROVAL`. Without OIDC there is no approver identity. |
| Audit | Workflow history, deployment history, run results and usage events. Approval, rejection, request-caused workflow events and deployment events record actor, role, request ID and source IP. `x-request-id` is set on every response. | No immutable log, remote shipping or tamper protection. Automated workflow execution events have empty actor fields. |
| Authentication | Optional OIDC/BFF login with PKCE, server-side session expiry, CSRF token on writes, strict CORS and protected logout. | Sessions are in memory and end on restart. Without OIDC configuration the API stays open on loopback. |
| Supply chain | Package lockfile pins resolved versions; tests run with Node test runner. | No SCA, SAST, secret scan or signed build gate is configured in the repository. |

## 8.7 Audit and traceability

| Record | What it proves | Gaps |
|---|---|---|
| `workflow_history` | Creation, transitions, approval request, approve/reject, retry, limit, timeout and recovery, in recorded order. Approval and rejection events record `actor_subject`, `actor_email`, `actor_role`, `request_id`, `source_ip` and an optional `reason` up to 500 characters. Other request-caused events record the actor fields, request ID and source IP. | Automated execution events have empty actor fields. Approval decisions are not a separate append-only table. |
| `deployment_history` | Registry push, staging deploy and verification event with success/failure, detail and the actor, role, request ID and source IP of the request. | No staging URL history beyond detail text. |
| `agent_runs` | Inputs by reference, output artifacts, status, errors, duration and model use. | Prompt and full input text are not stored, only input references. |
| `llm_usage_events` | Provider, model, token counts, estimation flag and cost. | Direct completions are unattributed; cost is an estimate. |
| Application logs | Request method/path and process events as JSON lines. | No persistent log store, correlation ID or log retention. |

## 8.8 Security risks and gaps

| ID | Risk | Likelihood / impact | Current mitigation | Recommended treatment |
|---|---|---|---|---|
| R1 | Inbound API is open when OIDC is not configured. | Medium if OIDC is off on a shared or exposed host; High impact | Loopback bind by default; optional OIDC/BFF login and RBAC | Enable OIDC on shared hosts; keep loopback otherwise. |
| R2 | Approval has no identity when OIDC is not configured. | Low on a trusted workstation; High impact if shared | Separation of duties, approver role and audit fields when OIDC is configured | Enable OIDC on shared hosts; keep decision history reviewable. |
| R3 | Long-running requests block clients and can exhaust the single event loop under concurrency. | Medium; Medium impact | Concurrency limit; bounded queue | Add async jobs/worker or at least request timeouts and worker threads for blocking work. |
| R4 | SQLite and workspaces are unencrypted and not backed up automatically. | Medium; High impact if lost | Host filesystem access | Encryption at rest where required, documented backup/restore drill, retention policy. |
| R5 | Generated containers run untrusted model code on the Docker host. | Medium; High impact | Resource limits, loopback, no prod secrets | Harden container runtime, read-only root, non-root user, network policy, separate host. |
| R6 | Cross-site request forgery against cookie-authenticated writes. | Low after controls; High impact if bypassed | `SameSite=Lax` cookie, per-session CSRF token in `x-csrf-token`, strict CORS for the `DASHBOARD_URL` origin | Keep the token check on every new state-changing route; use HTTPS so the cookie adds `Secure`. |
| R7 | Prompt injection through requirement/task or file content can steer an agent. | Medium; Medium impact | Agents have no tools; backend enforces file paths and approval | Keep agents tool-less; validate all output; add content provenance and review controls. |
| R8 | Unbounded retention and no redaction scanning for data in workspace or DB. | Medium; Medium impact | Internal-only data | Add retention jobs, data classification and secret scanning of generated content. |

## 8.9 Authentication and authorization design (implemented)

> **Status: implemented in Milestone 13 (TASK 13.1 to TASK 13.8).** Sign-in, role checks, separation of duties, audit actor fields, CSRF/CORS controls and dashboard sign-in are in the code. Without OIDC configuration the API and dashboard stay open on loopback as the local baseline.

![Figure 17. Implemented OIDC/BFF login and RBAC flow. Enabled when OIDC is configured.](assets/diagrams/17-oidc-bff-rbac.svg)

**Architecture.** The API process contains the Backend-for-Frontend (BFF) auth module (`src/auth/`) next to the dashboard proxy. The browser receives only the opaque `maf_session` cookie. Provider tokens stay on the server. The auth module completes the authorization-code flow with PKCE S256, checks the ID token signature, issuer, audience, expiry and nonce, reads roles from the configured claim, and creates an in-memory session with an expiry time and a CSRF token.

```text
Browser --HTTP(S)--> Dashboard :3801 --/api proxy--> MAF API :3800
   ^                     |  maf_session cookie            |  +--> OIDC provider (PKCE)
   |                     |  x-csrf-token on writes        |  +--> SQLite audit with actor fields
   +-- same-origin UI and /api calls                      +--> session store in API memory
```

**Roles and permissions.**

| Role | `read` | `operate` | `approve` | `release` | `admin` |
|---|---|---|---|---|---|
| Viewer | Yes | No | No | No | No |
| Operator | Yes | Yes | No | No | No |
| Approver | Yes | No | Yes | No | No |
| Release manager | Yes | No | Yes | Yes | No |
| Administrator | Yes | Yes | Yes | Yes | Yes |

`read` covers all `GET` routes. `operate` covers project, task, agent, workflow execution, Docker and GitHub branch actions. `approve` covers approve and reject. `release` covers staging deploy and verify. `admin` covers GitHub repository link or create and any other non-`GET` route (deny by default).

**Implemented controls.**

1. Authenticate every inbound request with OIDC when configured; deny by default. `GET /health` and the four `/auth/...` routes stay public.
2. Enforce role checks in the API before routing, not only in the UI. A signed-in user without the route permission gets 403 `role_required`.
3. Enforce separation of duties when `APPROVAL_SEPARATION_OF_DUTIES` is `true` (the default): the signed-in submitter cannot approve their own workflow and gets 403 `separation_of_duties`. Rejection stays allowed.
4. Record `actor_subject`, `actor_email`, `actor_role`, `request_id`, `source_ip` and an optional `reason` (up to 500 characters) in workflow approval and rejection history. Request-caused workflow events and deployment history events record the actor fields, request ID and source IP. Every response includes `x-request-id`; a valid incoming value is reused.
5. Keep provider tokens and `OIDC_CLIENT_SECRET` on the server. The browser holds only the opaque session cookie and the CSRF token. Shared service keys (`LLM_API_KEY`, GitHub token, registry password) are still environment secrets.
6. Protect cookie-authenticated state-changing requests with a per-session CSRF token in `x-csrf-token` (403 `csrf_token_invalid`), strict CORS for the origin of `DASHBOARD_URL` (403 `origin_not_allowed`), `HttpOnly` and `SameSite=Lax` cookies with `Secure` on HTTPS, session expiry with cookie clearing, and logout that destroys the server-side session.
7. The dashboard loads `GET /api/auth/session`, shows a sign-in gate when login is configured and signed out, shows the user, roles, allowed actions, session end time and a Sign out button, adds the CSRF token on writes, and shows action controls only when the role has the needed permission.

**Remaining work.** Rate limits, request timeouts, audit log shipping and alerts (repeated approval failures, concurrency rejections, staging verification failures) are not implemented. Shared service keys still come from the process environment instead of a secret manager or workload identity. Approval and rejection history is append-only by convention, not by a separate decision table; a later decision can replace an earlier one while the workflow stays at `HUMAN_APPROVAL`. Run the API behind a loopback listener or reverse proxy and test that direct access to port 3800 is blocked from other hosts before shared use.

# 9. Operations and non-functional design

## 9.1 Deployment runtime

The factory is designed for a single Windows 11 development host with Docker Desktop and WSL2, although the Node.js code is portable to Linux or macOS with Docker and Git installed. The runtime needs:

- Node.js 22 or later and npm.
- Docker Engine/Desktop with Compose support and permission for the API user.
- Git on `PATH`.
- An OpenAI-compatible API key only when `LLM_PROVIDER=openai-compatible`.
- A GitHub token only for GitHub operations.
- A reachable registry and optional login only for image push.

Startup sequence (`src/index.ts`): load and validate config → create JSON logger → open SQLite and run create/upgrade statements → report foundation-ready log with Node version and LLM readiness → start HTTP server on the configured bind. On server close, the store closes. There is no separate migration command, background worker, scheduler or graceful drain beyond server close.

## 9.2 Startup and shutdown

| Phase | Behaviour | Operational note |
|---|---|---|
| Start | Validates environment; invalid port, timeout, concurrency, URL or LLM provider stops startup with an error. | Fix configuration before retrying. |
| Store open | Creates parent directory, opens SQLite, creates tables, adds missing workflow columns, closes stale allocations and resets `running` queue rows. | Do not run two API processes against the same database and workspace root. |
| Serve | Listens on `API_HOST:API_PORT`; logs requests. | Dashboard must be started separately. |
| Stop | Process signal closes server; store closes on `close`. | In-flight synchronous work is not drained. A killed process can leave a queue row running until the next open resets it. |
| Restart | Durable state is loaded from SQLite. In-memory running set and queue processor flag start empty. | Unfinished workflows resume from stored state. Stages interrupted mid-run are executed again. |

## 9.3 Health and monitoring

| Signal | Source | What to watch |
|---|---|---|
| Liveness | `GET /health` | Process answers with `status: "ok"`. |
| Readiness of LLM | `GET /llm/status`, `GET /settings` | `ready` is true; `apiKeyConfigured` for remote provider. |
| Agent health | `GET /agents/resources`, `/agents/performance` | Busy allocations, failure counts, success rate, latest run status. |
| Workflow health | `GET /workflows/executions`, `/workflows/concurrency`, `/workflows/recovery` | Running count vs limit, stale recoverable workflows, timeouts, intervention flags. |
| Queue health | `GET /workflows/queue` | Queued count, failed items, stuck running items, error text. |
| Cost | `GET /usage`, `/usage/events`, project/task/agent usage | Token totals and estimated cost; unattributed direct completions. |
| Deployment | Deployment history and verification endpoints | Push, staging deploy and verification status; healthy flag. |
| Logs | Process stdout/stderr JSON lines | Errors, request volume, Docker/LLM/GitHub failures. |

## 9.4 Backup and recovery

![Figure 18. Backup and restore steps for the database and workspaces.](assets/diagrams/18-backup-restore.svg)

No automatic backup exists. A safe manual backup must capture both halves of the state:

1. Stop the API process so no writes occur.
2. Copy `data/factory.sqlite` (or `DATABASE_PATH`).
3. Copy the full `WORKSPACE_ROOT` tree, including `.git` directories.
4. Store the copies together with a timestamp and configuration version.
5. Restart the API and run `GET /health` and `GET /projects` as a basic check.

Restore is the reverse: stop the API, restore the database and workspace root to the same paths, then start. A database restored without its workspaces leaves workflows that reference missing files. A workspace restored without its database loses workflow, run and approval records. SQLite WAL/journal files, if present, must be handled consistently with the database file; a clean stop is the simplest consistent copy.

## 9.5 Capacity, limits and performance

| Resource | Default or limit | Behaviour at the limit |
|---|---|---|
| Concurrent workflows | 2; range 1–32 | New direct runs return `409 concurrency_limit_reached`; queue processing leaves the next item queued. |
| Workflow retries | 3 per stage | Fourth request sets human intervention. |
| QA repair cycles | 3 | Stage fails and asks for human intervention. |
| Stage timeout | 300,000 ms; range 1–3,600,000 ms | Timed out on inspection; blocks advance/retry until recovery. |
| LLM request timeout | 30,000 ms; range 1,000–120,000 ms | Provider request aborts and stage fails. |
| HTTP request body | 32,768 bytes | Request rejected. |
| Docker build / pull timeout | 180 s | Operation fails. |
| Container memory / CPU / processes | 256 MB / 0.5 CPU / 64 PIDs | Docker enforces the limits. |
| SQLite access | Synchronous, single process | Long queries or large result JSON can block the event loop. |
| Workspace downloads/reads | Entire text files returned in JSON; no pagination | Large generated projects increase memory, database and response size. |

Performance characteristics follow from the architecture: the API is single-process and Node.js uses a mostly single-threaded event loop. Model calls and Docker commands are asynchronous, while SQLite and Git calls are synchronous. The default concurrency of 2 limits overlapping workflow work. No throughput benchmark is recorded for this baseline; capacity claims require measurement on the target host.

## 9.6 Failure modes and handling

| Failure | Detection | Immediate handling | Longer-term treatment |
|---|---|---|---|
| Process crash during stage | Restart; stale queue row reset; workflow at current state | Re-execute from stored state | Add per-stage checkpoints and idempotent external side effects |
| SQLite file locked or corrupt | Store error, 500 | Stop and restore from backup | Add integrity checks, WAL policy and backup automation |
| Disk full | Write/build failure | Stage fails; fix disk space | Add free-space monitoring and retention jobs |
| LLM outage or quota | Provider error, `llm_failed` | Stage fails with error | Add retry/backoff policy and provider failover |
| Docker daemon unavailable | CLI error | Stage fails | Add preflight health check before workflow start |
| Container port conflict | Start failure or allocated next port | Generated app uses another port; staging can fail | Make staging port allocation dynamic or configurable per task |
| GitHub outage | API error | GitHub operation fails; local state intact | Retry idempotent reads; outbox pattern for writes |
| Queue processor stuck flag | Process still busy; new process call returns `queue_processing` | Restart process | Add leases/heartbeats for queue ownership |
| User repeats approve or deploy | State checks or idempotent record reads | Second approve returns `approval_not_pending` once state left gate; staging redeploys container | Add explicit idempotency keys for deploy |

## 9.7 Scalability path

The current design scales by raising `MAX_CONCURRENT_WORKFLOWS` within one host, up to 32, and by adding host resources. It does not scale horizontally because of four single-host assumptions: the in-memory running set and queue processor flag, SQLite as a local file, shared local workspace and Docker host, and fixed staging port. If multi-host scale becomes necessary, the recommended sequence is:

1. Move queue and concurrency leasing to a shared database/queue and add a separate worker process.
2. Replace SQLite with a server database if multiple API/worker hosts must share state.
3. Put generated workspaces in shared or object storage with a worker-local build cache.
4. Run generated containers on isolated worker hosts or a container orchestrator; never on the API host.
5. Keep the REST API superficial and preserve workflow/state contracts so the dashboard remains compatible.

This is a future path, not current functionality.

## 9.8 Change management and versioning

- Schema changes are additive checks in `openProjectStore`; new columns must have defaults or nullable values for existing databases.
- API paths are unversioned. Changes to request/response shapes must update the dashboard and tests together.
- Agent output contracts change in lockstep with prompts and parsers. Any new required agent field must be rejected by the parser when absent and covered by tests.
- Workflow states and history event names are durable data. Renaming them requires a data migration.
- Generated applications are not part of the factory version; each task has its own workspace Git history and optional GitHub repository.

# 10. Risks, assumptions and roadmap

## 10.1 Risks

| ID | Risk | Impact | Likelihood | Treatment |
|---|---|---|---|---|
| A1 | Single-process architecture becomes a bottleneck under many concurrent projects | Medium | Medium | Keep concurrency limit; move workers out before scaling up. |
| A2 | Generated code quality depends on model output | High for delivered app | High | QA plan, test execution, defect repair, human approval and container health gate. |
| A3 | Long-running Docker builds or tests tie up requests and the single processor | Medium | Medium | Bound concurrency; add async jobs and timeouts. |
| A4 | Unauthenticated API can be exposed by setting `API_HOST` to a routable address | High | Medium | Keep loopback; implement target authentication before shared use. |
| A5 | SQLite synchronous store blocks event loop under large data | Medium | Medium | Pagination, pruning, larger-store migration if needed. |
| A6 | No automatic backup or retention; disk growth from runs and workspaces | Medium | Medium | Add backup automation and retention policy. |
| A7 | Timeout is only applied on inspection, not by a timer | Low | Medium | Accept for local use or add a scheduler. |
| A8 | Staging uses a fixed port and shared host Docker | Medium | Medium | Allocate staging ports per task or isolate staging host. |
| A9 | Generated workloads run on the same Docker host as the factory | High | Low–Medium | Use isolated Docker host or hardened runtime for shared deployments. |
| A10 | Secret could be pasted into task text and stored in runs | Medium | Low | Operator training, secret scanning and input redaction. |

## 10.2 Assumptions

1. The operator trusts the local host and its filesystem; no hostile local user shares the account. On a shared network, OIDC login is configured and an OIDC provider is reachable.
2. The model provider is reachable over the network when selected and returns chat-completion JSON in the expected shape.
3. Docker and Git are installed and authorised for the account that runs the API.
4. Only one API process uses a given SQLite file and workspace root at a time.
5. Generated applications expose HTTP on container port `3802` when run through the factory.
6. GitHub repositories are accessible with the configured token and owner.
7. Workspaces are small enough for whole-file JSON reads and writes.

## 10.3 Recommended roadmap

| Priority | Recommendation | Reason | Suggested acceptance condition |
|---|---|---|---|
| P1 | Add API request timeouts and worker isolation for long workflow runs | Protects interactive endpoints from blocking work | Workflow start returns a job handle; polling returns status; single request cannot occupy the loop indefinitely. |
| P1 | Add automated backup, restore test and retention policy | Prevents loss and unbounded growth | Documented restore drill passes; old runs/workspaces can be pruned by policy. |
| P1 | Add rate limits, audit log shipping and alerts | Hardens shared use and operations | Repeated approval failures, concurrency rejections and staging verification failures raise alerts; logs leave the host. |
| P2 | Add per-task staging ports and container health preflight | Removes fixed-port collisions and late failures | Concurrent staging deployments use distinct loopback ports. |
| P2 | Harden generated containers | Reduces untrusted workload risk | Non-root user, read-only root, dropped capabilities, network policy documented and tested. |
| P2 | Replace shared service keys with a secret manager or workload identity | Reduces secret exposure | LLM, GitHub and registry credentials come from per-environment storage, not process environment. |
| P3 | Add provider retry/backoff and model output schema validation | Improves resilience | Transient provider failures retry with bounded backoff; malformed output has explicit error codes. |
| P3 | Add API versioning or compatibility policy | Supports external clients | Version or negotiated contract documented with tests. |

Milestone 13 completed OIDC/BFF authentication and RBAC, separation of duties, audit actor and request ID fields, CSRF and CORS controls, and dashboard sign-in. Those items are no longer listed above.
| P3 | Add metrics endpoint and log shipping | Enables operations at scale | Health, run, queue, latency and cost signals leave the host. |

## 10.4 Architecture conformance checklist

| Requirement | Implemented in baseline | Evidence |
|---|---|---|
| Single deployable backend | Yes | `src/index.ts`, `src/server.ts` |
| Durable workflow state and history | Yes | `workflows`, `workflow_history`; `store.ts` |
| LangGraph-driven stage execution | Yes | `workflow/graph.ts` |
| Sequential transition control | Yes | `workflow/dependencies.ts` |
| Retry, timeout, recovery and approval | Yes | `workflow/retries.ts`, `timeouts.ts`, `recovery.ts`, `approval.ts` |
| Queue and concurrency control | Yes | `workflow/parallel.ts`, `queue.ts`; in-process limits only |
| Four registered agents plus QA/Docker runs | Yes | `agents/registry.ts`, `agent_runs` |
| Provider-independent LLM access | Yes | `llm/types.ts`, `create-provider.ts` |
| Path-safe workspaces and local Git commits | Yes | `projects/workspace.ts`, `workspace-git.ts` |
| Docker build, Compose, health, logs, push, staging | Yes | `projects/docker-*.ts` |
| GitHub link, publish branch, pull request | Yes | `github/client.ts`, `workspace-git.ts` |
| Human approval before staging | Yes | `workflow/approval.ts`, staging handler in `server.ts` |
| Secret-free status and settings | Yes | `settings.ts`, `github/client.ts`, `llm/create-provider.ts` |
| Host user authentication and RBAC | Yes, when OIDC is configured | `src/auth/`, `src/audit.ts`, `apps/dashboard/src/auth.ts`; loopback stays open without OIDC |
| Production deployment | No (out of scope) | Not present in baseline |

# Appendix A. API error codes

![Figure 19. API error codes grouped by HTTP status with the operator action for each group.](assets/diagrams/19-api-error-codes.svg)

| Error code | Typical HTTP status | Meaning |
|---|---|---|
| `invalid_project`, `invalid_task`, `invalid_requirement` | 400 | Request body or path data failed validation. |
| `invalid_auth` | 400 | Login state is missing, unknown, expired, or rejected by the provider. | Start login again at `GET /auth/login`. |
| `invalid_approval_reason` | 400 | Approval reason is not text or is longer than 500 characters. | Send text with 500 characters or fewer. |
| `authentication_required` | 401 | OIDC is configured and the route needs a valid session. | Sign in at `GET /auth/login`; sign in again if the session expired. |
| `role_required` | 403 | The signed-in role cannot use the route. | Use an account with the needed role. |
| `separation_of_duties` | 403 | The submitter tried to approve their own workflow. | Approve with a different account that has the approve permission. |
| `csrf_token_invalid` | 403 | State-changing request lacks a valid `x-csrf-token`. | Send the `csrfToken` from `GET /auth/session` in `x-csrf-token`. |
| `origin_not_allowed` | 403 | Request `Origin` is not the origin of `DASHBOARD_URL`. | Call from the dashboard origin or correct `DASHBOARD_URL`. |
| `auth_not_configured` | 503 | OIDC login is not configured. | Set `OIDC_ISSUER` and `OIDC_CLIENT_ID`. |
| `auth_failed` | 502 | Provider request, token exchange, or ID token check failed. | Check OIDC settings and the provider, then retry login. |
| `invalid_state`, `invalid_workflow_queue`, `invalid_workflow_execution`, `invalid_github` | 400 | Invalid workflow target, queue/execute payload or GitHub input. |
| `not_found` | 404 | Route, project, task, run, workflow, queue item or agent record not found. |
| `approval_required` | 409 | Advance blocked at `HUMAN_APPROVAL` without approval, or staging deploy without approval. |
| `approval_not_pending` | 409 | Approve or reject called while the workflow is not at `HUMAN_APPROVAL`. |
| `dependency_not_met` | 409 | Requested advance target is not the next state. |
| `workflow_timed_out` | 409 | Current stage is timed out; recovery is required. |
| `retry_limit_reached` | 409 | Retry limit reached; human intervention required. |
| `recovery_not_available` | 409 | Completed workflow cannot be recovered. |
| `execution_in_progress` | 409 | Workflow is already executing. |
| `concurrency_limit_reached` | 409 | No free concurrency slot for the request or batch. |
| `queue_item_active` | 409 | Workflow is already queued or running. |
| `queue_processing` | 409 | Queue processor is already active. |
| `architecture_required` | 409 | A successful Architect run is required. |
| `development_required` | 409 | A successful Developer run or files are required. |
| `dockerfile_required`, `compose_required`, `image_required` | 409 | Required Docker file, Compose file or built image is missing. |
| `workspace_required`, `test_plan_required`, `test_results_required`, `failure_report_required`, `defects_required` | 409 | Required prior artifact or QA record is missing. |
| `container_required`, `staging_deployment_required`, `staging_deployment_not_found`, `deployment_verification_not_found` | 409 or 404 | Required container, deployment or verification record is missing. |
| `registry_unavailable`, `registry_push_not_found` | 409 | Registry is not configured or no push record exists. |
| `branch_not_published`, `github_not_linked`, `github_already_linked` | 409 | GitHub repository or branch is not in the required state. |
| `github_unavailable` | 502 | GitHub token is missing or GitHub rejected authentication. |
| `pull_request_not_found` | 404 | Pull request record or remote PR is missing. |
| `run_failed` | 502 | A generated application or operation run failed. |
| `internal_error` | 500 | Unexpected server exception. |

Some domain modules also return `llm_unavailable`, `llm_failed`, `llm_invalid`, `github_request_failed`, `github_repository_not_found`, `github_repository_exists`, `github_pull_request_failed` and `invalid_llm` through their module-specific error types.

# Appendix B. Glossary

![Figure 20. Plain map of the main glossary terms.](assets/diagrams/20-glossary-map.svg)

| Term | Definition |
|---|---|
| Agent run | One stored execution record produced by an agent or supporting step. |
| Approval status | Workflow field: `none`, `pending`, `approved` or `rejected`. |
| Artifact | Named generated text stored with a run and written to the workspace when valid. |
| BFF | Backend-for-frontend: a server component that handles browser login and calls the API on the user's behalf. |
| Concurrency slot | One unit of capacity in the in-memory running set, limited by `MAX_CONCURRENT_WORKFLOWS`. |
| Factory | The Maigha AI Agent Factory backend and dashboard. |
| Human intervention | Flag set when a retry limit is reached or a stage times out; cleared by recovery. |
| HLD / LLD | High-level design / low-level design. |
| LangGraph StateGraph | Library graph used to run workflow stage nodes and choose the next node from state. |
| CSRF token | Random value stored with each session. State-changing requests while signed in must send it in `x-csrf-token`. |
| OIDC | OpenID Connect: the external identity provider protocol used for optional sign-in. |
| ProjectStore | The persistence module and interface that owns all SQLite tables. |
| Run | See Agent run. |
| Stage | One workflow state with associated execution logic. |
| Task | Unit of software work under a project; has at most one workflow. |
| Timeout | Stage age at or above `WORKFLOW_TIMEOUT_MS`; set on inspection and cleared by recovery. |
| Workspace | Isolated directory containing generated files and a local Git repository for one task. |

# Appendix C. Source references

![Figure 21. Topic map to the primary source files.](assets/diagrams/21-source-map.svg)

| Topic | Primary source files |
|---|---|
| Runtime entry, config, settings | `src/index.ts`, `src/config.ts`, `src/settings.ts`, `src/logger.ts`, `src/health.ts` |
| HTTP API and error mapping | `src/server.ts` |
| Authentication, roles and audit | `src/auth/flow.ts`, `oidc.ts`, `roles.ts`, `sessions.ts`, `src/audit.ts` |
| Database schema and store | `src/projects/store.ts` |
| Input validation | `src/projects/validation.ts`, `src/projects/task-validation.ts`, `src/projects/requirement-validation.ts`, `src/llm/validation.ts`, `src/github/validation.ts` |
| Agents | `src/agents/architect.ts`, `developer.ts`, `qa.ts`, `qa-execute.ts`, `qa-report.ts`, `qa-repair.ts`, `devops.ts`, `registry.ts`, `resources.ts`, `performance.ts` |
| Workflow | `src/workflow/states.ts`, `dependencies.ts`, `graph.ts`, `stages.ts`, `execute.ts`, `parallel.ts`, `queue.ts`, `retries.ts`, `timeouts.ts`, `recovery.ts`, `approval.ts` |
| LLM access and usage | `src/llm/types.ts`, `create-provider.ts`, `mock-provider.ts`, `openai-compatible-provider.ts`, `usage.ts` |
| Workspace, Git and Docker | `src/projects/workspace.ts`, `workspace-git.ts`, `docker-*.ts`, `generated-port.ts`, `run-workspace.ts`, `devops-documents.ts` |
| GitHub | `src/github/client.ts`, `src/github/validation.ts` |
| Dashboard and proxy | `apps/dashboard/src/`, `apps/dashboard/src/auth.ts`, `apps/dashboard/src/AuthPanel.tsx`, `apps/dashboard/vite.config.ts` |
| Architecture notes and prior decisions | `docs/ARCHITECTURE.md`, `docs/WORKFLOW_DESIGN.md`, `docs/AGENT_SPECIFICATIONS.md`, `docs/SECURITY_MODEL.md`, `docs/TECHNOLOGY_DECISIONS.md` |
| Diagrams | `docs/architecture/assets/diagrams/`, generator `docs/architecture/tools/generate_diagrams.py` |

# Appendix D. Rebuilding this document

![Figure 22. Document rebuild pipeline from Markdown to HTML and PDF.](assets/diagrams/22-rebuild-pipeline.svg)

The Markdown file is the source. The build script creates the styled HTML file and then the PDF. It runs more than one pass so that the table of contents gets the correct page numbers.

| Requirement | Details |
|---|---|
| Node.js | Version 20 or later. |
| Node packages | `marked` and `playwright`. Playwright also needs a Chromium browser. |
| Python | Version 3.10 or later, with the `pypdf` package. |
| Fonts | `docs/architecture/assets/fonts/Inter.ttf`, `SourceSerif4.ttf` and `JetBrainsMono.ttf`. These files are committed to the repository. |

Use these commands from the repository root:

```bat
cd docs/architecture/tools
npm install --no-save marked playwright
npx playwright install chromium
cd ../..
python -m pip install pypdf
node docs/architecture/tools/build_pdf.mjs
```

On Windows, if `python3` is not on the PATH, set the Python command before the last command:

```bat
set MAF_PDF_PY=python
node docs/architecture/tools/build_pdf.mjs
```

On Linux and macOS, use `MAF_PDF_PY=python3 node docs/architecture/tools/build_pdf.mjs` if needed. The script rewrites `MAF_Architecture_Design.html` and `MAF_Architecture_Design.pdf` in `docs/architecture`. It does not change the Markdown source. You can set `MAF_BUILD_DIR` to choose another scratch directory for intermediate files.

# Appendix E. Agent reference: purpose, mechanism and communication

The factory has four managed agents and eight deterministic supporting steps. This appendix explains what each part does, how it is built, and how it exchanges data with the other parts. A managed agent is an LLM-backed module in `src/agents/registry.ts`. A supporting step is fixed code that performs checks, file work or Docker commands. Supporting steps also save records in `agent_runs` with their own agent IDs.

![Figure 23. How agents and supporting steps exchange data through the run store and task workspace.](assets/diagrams/23-agent-data-flow.svg)

| Agent ID | Kind | Workflow stage | Main job | Main outputs |
|---|---|---|---|---|
| `architect` | Managed LLM agent | `ARCHITECTURE` | Turn project and task text into a design and acceptance criteria. | `architecture.md`, `requirements.md`, `acceptance-criteria.md`; structured `architecture` object. |
| `developer` | Managed LLM agent | `DEVELOPMENT` | Generate application source files; repair files from QA defects. | Source files such as `package.json` and `server.js`; `files` array. |
| `qa` | Managed LLM agent | `TESTING` | Create the test plan. | `test-plan.json`, `test-plan.md`; structured `testPlan`. |
| `devops` | Managed LLM agent | `DOCKER_BUILD` | Write the Docker files for the generated application. | `Dockerfile`, `.dockerignore`, `docker-compose.yml`. |
| `qa-execute` | Supporting step | `TESTING` | Run the test plan against the generated application. | `test-results.json`, `test-results.md`, `test-report.json`. |
| `qa-report` | Supporting step | `TESTING` | Turn failed test cases into a defect report. | `failure-report.json`, `failure-report.md`, `defect-report.md`. |
| `qa-repair` | Supporting step | `TESTING` | Control execute, repair and retest cycles. | `repair-cycles.json`, `repair-cycles.md`. |
| `docker-build` | Supporting step | `DOCKER_BUILD` | Build the application image from the workspace. | `docker-build.json`, `docker-build.log`, `docker-build-report.json`. |
| `docker-start` | Supporting step | `CONTAINER_TEST` | Start the generated container on a free loopback port. | `docker-start.json`. |
| `docker-compose-start` | Supporting step | `CONTAINER_TEST` | Start the application with Compose when a Compose file exists. | `docker-compose-start.json`. |
| `docker-health` | Supporting step | `CONTAINER_TEST` | Check that the container is running and serves the expected page. | `docker-health.json`. |
| `docker-logs` | Supporting step | `CONTAINER_TEST` | Capture the container log output. | `docker-logs.json`, `docker-logs.log`. |

## E.1 Architect Agent

**What it does.** The Architect reads the project name, project description, task title and task description. It returns a short summary, an architecture design, and at least one acceptance criterion. It then creates three task documents: `architecture.md`, `requirements.md` and `acceptance-criteria.md`.

**How it is achieved.** `runArchitectAgent` in `src/agents/architect.ts` calls the configured LLM provider with one system message and one user message. The system message asks for JSON with `summary`, `architecture` and `acceptanceCriteria`. The parser accepts plain JSON or JSON inside a code fence. It rejects empty fields and an empty criteria list. The stage code wraps the call in `withAgentResource("architect", ...)`, saves the run in `agent_runs`, writes the three files to the task workspace, and advances the workflow to `DEVELOPMENT`. An error other than `llm_unavailable` becomes a failed run.

**How it communicates.** It reads stored `ProjectRecord` and `TaskRecord` values. It writes one `agent_runs` row and the three workspace files. The run records `project:<id>` and `task:<id>` in `inputReferences`. The Developer and QA stages later read the latest successful Architect run from `ProjectStore`. No direct call from the Architect to another agent occurs.

## E.2 Developer Agent

**What it does.** The Developer creates the application source files from the task description and the architecture. During a QA repair cycle, the same agent also receives the failure report and the current workspace files, and returns corrected files.

**How it is achieved.** `runDeveloperAgent` and `runDeveloperRepair` in `src/agents/developer.ts` call the LLM provider with a JSON file contract. The response must contain `files`, and each entry must have `path` and `content`. The parser rejects absolute paths, drive paths, empty names, `.` and `..`. The list must include `package.json`. `runDeveloperRepair` adds the failure summary, each defect and the current files to the prompt. The stage writes the files through `writeWorkspaceFiles`, then commits them to the workspace Git branch with `commitWorkspaceFiles`. Repairs are committed with their own message.

**How it communicates.** On first generation, it reads the latest successful Architect run and its architecture markdown. On repair, it reads the latest `qa-report` run and the current workspace files. It writes a `developer` run, files in the workspace, and Git commits. The QA stage reads the Developer run files. The DevOps stage reads the workspace files. The run records `project:<id>`, `task:<id>`, `architect-run:<id>` and, for repair, `qa-report-run:<id>`.

## E.3 QA Agent

**What it does.** The QA Agent turns the architecture, acceptance criteria, task text and generated files into a test plan. The plan has a summary and a list of cases. Each case has an `id`, `name`, `check` and `expected` value.

**How it is achieved.** `runQaAgent` in `src/agents/qa.ts` sends the architecture and generated files to the LLM provider. `parseQaTestPlan` validates the JSON and rejects empty summaries or empty case lists. The run stores `test-plan.json` and `test-plan.md` and writes them to the workspace. The stage then starts the execute, report and repair loop. The QA Agent does not run tests itself.

**How it communicates.** It reads the latest successful Architect run and Developer run. Its stored test plan is read by `qa-execute` in the same stage. Its run records `project:<id>`, `task:<id>`, `architect-run:<id>` and `developer-run:<id>`.

## E.4 QA execution, reporting and repair

**`qa-execute`.** `executeQaTestPlan` in `src/agents/qa-execute.ts` is deterministic and does not call a model. It reads the stored plan. If a case checks the home page, greeting, response or displayed text, it starts the generated application on a free port from `withGeneratedAppPort`. It then checks the HTTP status and response text. Cases that mention `package.json`, `node server.js` or the start script check the package file. A case that matches no supported check fails with “No executable check is defined for this case.” The step stores `test-results.json`, `test-results.md` and `test-report.json`. Its run uses `modelUsage: null`.

**`qa-report`.** `createQaFailureReport` in `src/agents/qa-report.ts` turns each failed case into a defect with severity `high`. It records the expected value from the plan and the actual value from execution. It writes `failure-report.json`, `failure-report.md` and `defect-report.md` as a `qa-report` run.

**`qa-repair`.** `runControlledRepairCycles` in `src/agents/qa-repair.ts` owns the loop limit. It runs the test plan once, then repairs and retests while defects remain. `maxRepairCycles` is 3, so the loop permits at most three repairs. If a repair fails or defects remain after the limit, `humanInterventionRequired` is true and the `qa-repair` run has status `failed`. The testing stage then fails with “QA did not pass after the repair limit.” The cycle result is stored as `repair-cycles.json` and `repair-cycles.md`.

**Communication.** The testing stage passes two functions to the loop: one executes the plan and saves the result and defect report; one calls Developer repair. These steps exchange data through stored runs and workspace files, not through direct messages. The QA performance roll-up includes `qa`, `qa-execute`, `qa-report` and `qa-repair` runs under the managed `qa` agent.

## E.5 DevOps Agent

**What it does.** The DevOps Agent creates the container definition for the generated application. It returns files such as `Dockerfile`, `.dockerignore` and `docker-compose.yml`.

**How it is achieved.** `runDevopsAgent` in `src/agents/devops.ts` sends the task text and current workspace files to the LLM provider. The parser requires a safe `Dockerfile` path. If the model does not return `docker-compose.yml`, the module adds one with a build of the workspace, port `3802:3802`, `PORT=3802`, `mem_limit: 256m`, `cpus: 0.5` and `pids_limit: 64`. The stage writes the files, commits them, then calls `buildWorkspaceImage`. The model does not run Docker commands; fixed code does.

**How it communicates.** It reads workspace files and the latest successful Developer run reference. It writes a `devops` run, Docker files in the workspace and a Git commit with a Docker file message. The `docker-build` step reads the workspace and then writes the image record. Its run references `project:<id>`, `task:<id>` and `developer-run:<id>`.

## E.6 Docker execution helpers

| Step | What it does and how | Communication and result |
|---|---|---|
| `docker-build` | Runs `docker build` for the task workspace with image tag `maigha-factory-<taskId>:latest`. It inspects the result and stores the build log and report. | Reads the workspace and Dockerfile. Writes the `docker-build` run, `docker-build.json`, `docker-build.log` and `docker-build-report.json`. The build log is copied to the workspace. |
| `docker-start` | Removes an old task container, then starts a standalone container that publishes the application on a loopback host port. | Reads image metadata from the successful build run. Writes the `docker-start` run and `docker-start.json`. |
| `docker-compose-start` | Used when `docker-compose.yml` exists. Starts Compose on an allocated host port and records the container and response check. | Reads the workspace Compose file. Writes the `docker-compose-start` run and `docker-compose-start.json`. The Compose file is not changed. |
| `docker-health` | Checks that the container is running and that the published application returns HTTP 200 with the greeting. | Reads the started container metadata. Writes the `docker-health` run and `docker-health.json`. A failed check fails the stage. |
| `docker-logs` | Captures container logs and searches the startup text. | Reads the container name and image tag. Writes the `docker-logs` run, `docker-logs.json` and `docker-logs.log`. |

**Communication.** The container test stage reads the successful build run. It starts one container path, then runs health and logs. It writes each supporting run in order and advances the workflow to `HUMAN_APPROVAL` only when health succeeds. Docker commands are executed by fixed helper modules, not by LLM output. The DevOps performance roll-up includes the `devops`, `docker-build`, `docker-start`, `docker-compose-start`, `docker-health` and `docker-logs` run IDs.

## E.7 Communication path and handoff matrix

No agent sends a message directly to another agent. The workflow stage is the coordinator. Agents and supporting steps use three shared channels:

1. **Stored records.** `agent_runs` keeps the full `AgentRunResult` in `result_json`; `workflow_history` keeps state and decision events.
2. **Task workspace files.** Successful artifacts are written under `data/workspaces/<projectId>/<taskId>` and committed to local Git when they change source or Docker files.
3. **The LLM provider interface.** The four managed agents send a system message and a user message to `LlmProvider.complete`. Token use is attributed to the active project, task and agent. Each managed call also has an `agent_resource_allocations` row while it runs.

| From | Data or file | Stored in | Used by |
|---|---|---|---|
| Project and task records | Name, description, requirement text | `projects`, `tasks` | Architect; later stages read task text |
| Architect | Architecture object; `architecture.md`, `requirements.md`, `acceptance-criteria.md` | `agent_runs`, workspace | Developer, QA, Developer repair |
| Developer | `files` array; workspace source and Git commit | `agent_runs`, workspace, local Git | QA plan, QA execute, DevOps, Docker build, GitHub publish |
| QA plan | Test plan object; `test-plan.json`, `test-plan.md` | `agent_runs`, workspace | `qa-execute` |
| `qa-execute` | Case results; `test-results.json`, `test-results.md`, `test-report.json` | `agent_runs`, workspace | `qa-report` |
| `qa-report` | Defects; `failure-report.json`, `failure-report.md`, `defect-report.md` | `agent_runs`, workspace | Developer repair through `qa-repair` |
| `qa-repair` | Cycle attempts and pass flag; `repair-cycles.json`, `repair-cycles.md` | `agent_runs` (artifacts are stored in the run; the workflow stage does not copy them to the workspace) | Stage pass or fail decision; operator review through the run record or manual QA endpoints |
| DevOps | `Dockerfile`, `.dockerignore`, `docker-compose.yml`; Git commit | `agent_runs`, workspace, local Git | `docker-build`, `docker-start`, `docker-compose-start` |
| Docker helpers | Build, start, health and log data and files | `agent_runs`, workspace for build report and log artifacts | Container test stage; approval review; deployment report |
| Human decision | `approved` or `rejected`; history events | `workflows`, `workflow_history` | Next execute call; staging deploy check |
| Deployment stage | `deployment-report.md` | Workspace | Operator and reviewers |

# Appendix F. Workflow execution modes, outcomes and exits

The baseline has one workflow template for a task: the nine sequential states in `src/workflow/states.ts`. It has no branching template and no separate approval-only workflow. “Workflow type” in this appendix means the way an operator starts or resumes that workflow. An exit is the result that stops a run, pauses it, or rejects a request before it runs.

![Figure 24. Workflow start modes, one shared template, exit results and admission checks.](assets/diagrams/24-workflow-modes-exits.svg)

## F.1 The single workflow template and its gates

| Step | State after entry | Main work | Gate or stop point |
|---|---|---|---|
| Start | `TASK_CREATED` | Workflow record exists; execution moves to `ARCHITECTURE`. | No work before `ARCHITECTURE`. |
| 1 | `ARCHITECTURE` | Architect produces design and criteria. | Fails if Architect does not produce architecture. |
| 2 | `DEVELOPMENT` | Developer writes and commits source. | Fails if no successful Architect run or no files. |
| 3 | `TESTING` | QA plans, executes, reports and repairs up to three times. | Fails if QA still has defects after the limit. |
| 4 | `DOCKER_BUILD` | DevOps writes Docker files; code builds the image. | Fails if files, Dockerfile or build is missing or fails. |
| 5 | `CONTAINER_TEST` | Compose or standalone start, health check and log capture. | Fails if start or health fails. |
| 6 | `HUMAN_APPROVAL` | No automatic work. Wait for a human decision. | Waits until `approvalStatus` is `approved`. |
| 7 | `DEPLOYMENT` | Write `deployment-report.md` and advance. | Only runs after approval. |
| 8 | `COMPLETED` | Terminal state. | Further execute calls return `completed`. |

Manual advance (`POST /workflows/:id/advance`) can move the stored state one step without running the stage work. It checks timeout, approval and the next-state rule. It does not create artifacts or run an agent. Use it for diagnosis or control, not as a normal delivery path.

## F.2 Execution modes

| Mode | How to start | What happens | Result and limits |
|---|---|---|---|
| Single immediate execution | `POST /workflows/:id/execute` | Runs the stored workflow from its current state until it waits, completes or fails. | `200` with `waiting_for_approval` or `completed`; `502` with `failed`; `409` for timeout, capacity or duplicate run. |
| Batch parallel execution | `POST /workflows/execute` with `{ "workflowIds": [...] }` | Validates every ID first, checks timeouts, reserves all slots together, then runs all in parallel with `Promise.all`. | `200` with `{ executions: [...] }` if all succeed or wait; `502` if any result is missing or failed. The whole batch is refused on admission error. |
| Queue next | `POST /workflows/queue` with one or more IDs, then `POST /workflows/queue/process` | Stores queue rows in submission order. One processor takes the next queued row and runs it through execute. | `200` with processed items when the workflow waits or completes; `502` when a processed item fails; `409` when blocked. Only the next item runs unless `all` is true. |
| Queue all | `POST /workflows/queue/process` with `{ "all": true }` | Loops through queued rows in order until the queue is empty or capacity or another processor blocks it. | Returns processed items. A failed item records `failed` and the loop continues to the next item. Final status is `502` if any processed item failed. |
| Resume at approval | `POST /workflows/:id/execute` after approve | Starts from `HUMAN_APPROVAL`, advances to `DEPLOYMENT`, writes the report and completes. | `200 completed`; stays at the gate if approval is still pending or rejected. |
| Resume after failure | `POST /workflows/:id/execute` at the stored failed stage | Runs from the stage where the workflow stopped. | `200` on wait or complete; `502 failed`; use retry or recover first when timeout or intervention flags are set. |
| Retry control | `POST /workflows/:id/retry` | Records a retry count and resets the stage start time. Does not run the stage. | `200` while count is below 3; the fourth call returns `409 retry_limit_reached` and sets human intervention. |
| Recovery control | `POST /workflows/:id/recover` | Restores a timed-out or intervention-blocked workflow, or records a resume for an unfinished workflow. | `200` with action and reason; `409 recovery_not_available` for a completed workflow. |

A batch and queue item both use the same single-workflow execute path. The difference is admission control and when the work starts. The queue table makes waiting work durable across a restart. The running set and the processor flag are in process memory.

## F.3 Result exits from workflow execution

| Exit | When it happens | API response and stored effect | Operator next step |
|---|---|---|---|
| `completed` | Deployment stage advances to `COMPLETED`. It is also possible if manual advance moves through all states to `COMPLETED`. | `200` with `status: "completed"`, steps and `error: null`. Workflow state is `COMPLETED`. | Read the report and artifacts; publish branch or deploy staging if required. |
| `waiting_for_approval` | The workflow is at `HUMAN_APPROVAL` and approval status is not `approved` (pending or rejected). | `200` with `status: "waiting_for_approval"`, a `wait-for-approval` step and `error: null`. State stays `HUMAN_APPROVAL`. | Review the build and container outputs; approve or reject. Approve then execute again to resume. |
| `failed` | A stage returns a failed agent or supporting run, a required prior run is missing, Docker or health fails, or an unexpected error occurs. | `502` with `status: "failed"`, completed steps and an `error` message. State stays at the failed stage. | Read the failed run and error; correct the cause; use retry or recover if the stage is timed out or blocked; then execute again. |
| Not found | The workflow ID does not exist. | `404 not_found`. In a batch, a missing ID rejects the whole batch before any run starts. | Check the workflow ID. |
| Admission refusal: capacity | A single run, batch or queue item would exceed `MAX_CONCURRENT_WORKFLOWS`, or the workflow is already running. | `409 concurrency_limit_reached` or `409 execution_in_progress`. No new run starts. | Wait for a slot or running workflow to finish; check `/workflows/concurrency` and `/workflows/executions`. |
| Admission refusal: timeout | The stored stage has passed `WORKFLOW_TIMEOUT_MS` when execute, advance, retry, approve or reject inspects it. | `409 workflow_timed_out`. The inspecting call marks `timed_out` and `humanInterventionRequired` and writes a `timed_out` event. | Call recover, then execute again. |
| Admission refusal: retry limit | A fourth retry is requested for the current stage. | `409 retry_limit_reached`. The call sets `humanInterventionRequired` and writes a `retry_limit_reached` event. | Recover the workflow, then execute the stage again. |
| Admission refusal: approval | Advance from `HUMAN_APPROVAL` without approval, or a staging deploy without approval. | `409 approval_required` for advance; `409 approval_required` for staging deploy. State does not move. | Approve while still at the gate. |
| Admission refusal: bad decision | Approve or reject is sent outside `HUMAN_APPROVAL`. | `409 approval_not_pending`. No decision is stored. | Wait until the workflow reaches the gate. |
| Admission refusal: dependency | Advance targets a state that is not the direct next state, including a backward or skipped state. | `409 dependency_not_met` (or `400 invalid_state` for an unknown state). State does not move. | Check `/workflows/:id/dependencies` and advance only one step. |
| Admission refusal: recovery | Recover is called on a completed workflow. | `409 recovery_not_available`. Nothing changes. | No recovery is needed. |
| Queue refusal | A workflow is already queued or running; another processor is active; or the queue cannot start because of capacity. | `409 queue_item_active`, `409 queue_processing`, `409 concurrency_limit_reached` or `409 execution_in_progress`. Queue rows stay queued where applicable. | Check queue rows; wait for processing or capacity; process again. |

A stage failure keeps the workflow at the failed state. It does not mark the workflow as a separate terminal “failed” state in the `workflow_states` list. The failed result is in the execute response, and the failed agent or supporting run is stored for review.

## F.4 Stage pass and stop conditions

| Stage | Entry requirement | Pass condition | Stop condition |
|---|---|---|---|
| `ARCHITECTURE` | Project and task records exist. | `architect` run succeeds with an `architecture` object; files are written. | Failed Architect run; error saved; state stays `ARCHITECTURE`. |
| `DEVELOPMENT` | Successful Architect run with architecture. | `developer` run succeeds; files are written and committed. | No architecture run, failed Developer run, unsafe path or write error. |
| `TESTING` | Successful Architect run; successful Developer run with files; workspace exists. | Test plan is created; execution passes, directly or after repair cycles. | QA run fails; workspace missing; test plan missing; repair returns invalid output; defects remain after three repair attempts. |
| `DOCKER_BUILD` | Successful Developer run; workspace files; Dockerfile after DevOps run. | `devops` run succeeds; image build succeeds; build report is saved. | No Developer run or files; failed DevOps run; missing Dockerfile; failed `docker build`. |
| `CONTAINER_TEST` | Successful `docker-build` run with image data. | Container starts by Compose or standalone path; health check is healthy; logs are captured. | No build run; Dockerfile missing; old container removal fails; start fails; health is not healthy. |
| `HUMAN_APPROVAL` | Workflow reaches the gate; approval is set to `pending`. | Approval status is `approved`. | Approval is `none`, `pending` or `rejected`; execution stops with `waiting_for_approval`. |
| `DEPLOYMENT` | Approval is `approved`. | Report is written; state advances to `COMPLETED`. | A write error or unexpected exception fails the execution. |

## F.5 Queue item exits

| Queue status | Meaning | How it is set |
|---|---|---|
| `queued` | Waiting for a processor. | Created by enqueue, or restored from `running` when the store opens after a restart. |
| `running` | Processor reserved the row and is executing its workflow. | Set before execute; one active row at a time by processor logic. |
| `completed` | Workflow result is `completed` or `waiting_for_approval`. | Set by `finishWorkflowQueueItem`; `result_status` stores the workflow result. An item can be completed while its workflow waits at the approval gate. |
| `failed` | Workflow result is `failed`, the workflow is missing, or execute throws. | Set by `finishWorkflowQueueItem`; `error` stores the message and `result_status` stores the result if available. |

Queue processing can return `blocked` values `processing`, `execution_in_progress` or `limit_reached`. A blocked call leaves the next row queued and returns any items that were already processed in the same call. Queue status is separate from workflow state. A queue item marked `completed` can still have a workflow at `HUMAN_APPROVAL`.

## F.6 Stored fields behind the exits

| Field or record | Meaning |
|---|---|
| `workflow.state` | Current state in the nine-state list. It advances only through the dependency rule. |
| `workflow.approvalStatus` | `none`, `pending`, `approved` or `rejected`. Entering `HUMAN_APPROVAL` sets `pending`; approve and reject are accepted only at that state. |
| `workflow.retryCount` | Retries recorded for the current stage; resets when the workflow advances to the next state. |
| `workflow.timedOut` | `1` after a timeout inspection finds the stage past its limit. |
| `workflow.humanInterventionRequired` | `1` after timeout or retry limit; cleared by recovery. |
| `workflow.stageStartedAt` | Start time used for the stage timeout check; reset on retry and recovery. |
| `workflow_history` events | `created`, `advanced`, `retried`, `retry_limit_reached`, `timed_out`, `recovered`, `approval_requested`, `approved`, `rejected`. |
| `workflow_queue` row | Durable queue status, workflow result, error and timestamps. |

# Appendix G. Factory usage scenarios

The factory is a local, single-operator delivery tool. It is strongest when a team needs a small Node.js web application to be designed, written, tested, packaged in Docker, checked in a container and reviewed at a human gate. The scenarios below list the supported ways to use it and the limits of each way.

![Figure 25. Usage scenarios that fit the factory and scenarios that do not fit.](assets/diagrams/25-usage-scenarios.svg)

## G.1 Requirement-to-prototype

**Goal.** Turn a plain-English idea into a working starter application and design record.

**How to use it.** Create a project, submit a requirement through `POST /projects/:id/requirements` or create a task and run the workflow. Review `architecture.md`, `acceptance-criteria.md`, generated source files and `test-results.json`.

**Result.** A small application source tree, architecture documents, test plan and results, a Docker image, a checked container and a deployment report after approval.

**Limits.** The current QA checks support package start behaviour and page or greeting checks. The generated application is expected to expose a web response that contains the configured greeting text. The factory does not prove that arbitrary business logic is correct.

## G.2 New application in a linked GitHub repository

**Goal.** Create a new repository or use an existing empty or starter repository, then move generated work through normal code review.

**How to use it.** Link a project to a repository with `POST /projects/:id/github` or create one with `/github/create`. Run the workflow. After the work exists, publish a feature branch with `POST /projects/:id/tasks/:taskId/github/branch`, then open a pull request with `.../github/pull-request`.

**Result.** Remote branch `feature/<taskId>` and a pull request record. The local workspace stays on `feature/generated-application`.

**Limits.** The Developer creates the application from the task and architecture. It does not read and preserve an existing large codebase. Treat this path as a starter application or generated replacement branch, not as a patch to arbitrary existing files.

## G.3 Quality and repair iteration

**Goal.** Use the plan, execute, defect and repair loop to improve a generated application before review.

**How to use it.** Run the `TESTING` stage through the workflow, or use the manual QA endpoints. Read `failure-report.md`, `test-results.md` and the `qa-repair` run. The stage stops after at most three repair attempts; use the stored defects to change the task requirement or correct the cause, then recover and execute again.

**Result.** A test plan, per-case results, defect reports and a repair history. Each Developer repair is stored and committed.

**Limits.** Repair cycles consume model calls. The loop is bounded, so a bad requirement or unsupported application shape can still fail after the third repair.

## G.4 Local staging review and demonstration

**Goal.** Show an approved build to a reviewer on the local host before any release decision.

**How to use it.** Approve the workflow at `HUMAN_APPROVAL`, call `POST /projects/:id/tasks/:taskId/deploy/staging`, then call `.../deploy/staging/verify`. Open the staging application on the loopback staging port (`3804` by default).

**Result.** A staging container, verification record and deployment report. Staging uses a pushed image when one exists; otherwise it uses the built image.

**Limits.** Staging is local only. It binds to `127.0.0.1`, the staging application has no sign-in of its own, and it must not be exposed to a shared network or the internet. It is not a production deployment.

## G.5 Batch or queued delivery for several tasks

**Goal.** Run several task workflows without starting them all by hand at one time.

**How to use it.** Put workflow IDs in the durable queue with `POST /workflows/queue`. Process one item with `POST /workflows/queue/process`, or all items with `{ "all": true }`. Use `POST /workflows/execute` only when the tasks should start in parallel within the concurrency limit.

**Result.** Ordered queue rows with `queued`, `running`, `completed` or `failed` status, result and error fields, and processed results. The default limit is two concurrent workflows.

**Limits.** The running set and processor flag live in one API process. Run only one API process against a given database and workspace root. An item that waits for approval is marked `completed` in the queue even though its workflow still needs a human decision.

## G.6 Container packaging and registry handoff

**Goal.** Build a deployable image and push it to a container registry for another environment or team.

**How to use it.** Run the DevOps and Docker build steps, then call `POST /projects/:id/tasks/:taskId/docker/push`. Set `DOCKER_REGISTRY`, `DOCKER_REGISTRY_USERNAME` and `DOCKER_REGISTRY_PASSWORD` before the call.

**Result.** A locally tagged image `maigha-factory-<taskId>:latest`, a build report, and a registry push record with digest and image details.

**Limits.** The factory does not deploy the pushed image to production. Registry credentials must come from environment variables and must not be placed in task text or source files.

## G.7 Offline learning, workshop and demonstration

**Goal.** Show the full flow without spending model credits or needing a provider key.

**How to use it.** Leave `LLM_PROVIDER` at its default value `mock`. Use the dashboard or the API to run a small task. The mock provider returns deterministic output for demonstrations and tests.

**Result.** A complete workflow path with stored runs, artifacts, container checks and approval gate. It is useful for onboarding, classroom use and local testing.

**Limits.** Mock output is for demonstration and tests. It is not a substitute for a real model when the application needs meaningful design or code.

## G.8 Model and provider evaluation

**Goal.** Compare models or prompts on the same kind of requirement and measure cost and agent behaviour.

**How to use it.** Set `LLM_PROVIDER=openai-compatible`, `LLM_MODEL`, `LLM_BASE_URL` and `LLM_API_KEY` for a compatible endpoint. Run tasks and compare `GET /agents/performance`, `/usage`, `/usage/events`, run durations, failure rates and artifact quality.

**Result.** Per-agent and per-project run counts, success rates, durations, token totals, estimated cost and latest run status.

**Limits.** Usage and cost are estimates. Each task still needs the same approval and staging safety rules. Prompt changes must be made in source code and tested.

## G.9 Automated caller or script integration

**Goal.** Let another local tool or script start work and read the result through the REST API.

**How to use it.** Call the API on `127.0.0.1:3800`: create project, task, workflow, execute, inspect status, approve when a human has decided, deploy staging or query history. Branch on HTTP status and the `error` string together.

**Result.** JSON responses and stored workflow, queue, run and deployment records.

**Limits.** When OIDC login is configured, a script must sign in, send the `maf_session` cookie and send `x-csrf-token` on state-changing calls, and the account role must allow the route. Without OIDC configuration the API has no host authentication; use only local scripts on a trusted workstation and do not expose port `3800` to a network.

## G.10 Architecture and delivery evidence review

**Goal.** Keep a reviewable record for an architecture, quality or delivery discussion.

**How to use it.** Use workflow history, agent run records, architecture and acceptance criteria, test plans and results, defect and repair reports, container health and logs, deployment history and the final deployment report.

**Result.** A traceable chain from requirement to approval, with the model provider and model recorded on model-assisted runs.

**Limits.** With OIDC configured, approval and rejection events record the actor subject, email, role, request ID, source IP and optional reason. Other request-caused workflow events and deployment events record the actor, role, request ID and source IP. Events written by automated workflow execution have empty actor fields. Without OIDC, the actor is recorded as `local`.

## G.11 Scenario selection and exclusions

| Need | Fits the baseline? | Reason or workaround |
|---|---|---|
| Small new Node.js web application or prototype | Yes | The four agents and QA checks are built for this flow. |
| Several tasks under one project | Yes | Each task has its own workspace; use projects and tasks to separate work. |
| Human-reviewed local demo or staging build | Yes | Approval gate and loopback staging are implemented. |
| Branch and pull request handoff | Yes | Requires a GitHub token and a linked repository. |
| Production deployment, release management or rollback | No | The baseline stops at local staging. Add a separate deployment process and controls. |
| Multi-user access, sign-in or role-based access | Yes, when OIDC is configured | API and dashboard sign-in, five roles, separation of duties and audit actor fields are implemented. Without OIDC, keep to a trusted local host. |
| Editing a large existing codebase with full context | No | Generation starts from task and architecture text. Use the output as a starter or adapt the task design. |
| Non-web or arbitrary language applications | No guarantee | The QA runner and container health checks expect a web response and supported checks. |
| High availability or many API instances | No | SQLite and the in-memory running set assume one API process. |
| External issue trackers, chat or email notifications | No | Not implemented. Poll the API from a local script. |
| Public internet exposure | No | Keep loopback or an internal reverse proxy. Rate limits, log shipping and additional hardening are still open. |

# Appendix H. Operator usage guide

This guide gives the normal path for an operator who uses the local factory. Section 5.4 contains extra API examples, and Appendix A lists all error codes.

![Figure 26. Normal operator path in seven steps, with optional actions and safety rules.](assets/diagrams/26-operator-path.svg)

## H.1 Prepare the environment

| Requirement | Check or action |
|---|---|
| Node.js 22 or later and npm | Run `node --version`. The project requires Node.js 22+ because it uses `node:sqlite`. |
| Git | Run `git --version`. Git creates local workspace commits and publishes branches. |
| Docker Desktop with Compose | Run `docker version` and `docker compose version`. The workflow builds, starts and checks containers. |
| Python only for document rebuild | Not needed to run the factory. Appendix D gives the document tools. |
| LLM provider | Default is `mock`. For real work, set `LLM_PROVIDER=openai-compatible`, `LLM_API_KEY`, `LLM_MODEL` and, if needed, `LLM_BASE_URL`. |
| GitHub (optional) | Set `GITHUB_TOKEN` or `GH_TOKEN` with repository access. Set `GITHUB_OWNER` if the default owner is not correct. |
| Registry (optional) | Set `DOCKER_REGISTRY`, `DOCKER_REGISTRY_USERNAME` and `DOCKER_REGISTRY_PASSWORD` for `/docker/push`. |

The application reads environment variables from its process. It does not load `.env` by itself. Set variables in the shell or process manager before start. Never put secrets in task text, source files or commands that are saved in history.

Start the API from the repository root:

```bash
npm install
npm run dev
```

For a built process, use `npm run build` then `npm start`. The API listens on `http://127.0.0.1:3800`. Check it with `curl http://127.0.0.1:3800/health` and inspect the non-secret limits with `curl http://127.0.0.1:3800/settings`. Use only one API process for a given database path and workspace root. Start the dashboard in a second terminal with `npm run dev:dashboard` and open `http://127.0.0.1:3801`.

## H.2 Main operator path

1. **Create a project.** In the dashboard Projects view, or with:

   ```bash
   curl -X POST http://127.0.0.1:3800/projects \
     -H "Content-Type: application/json" \
     -d '{"name":"Hello Factory","description":"Build a small web application for a local demonstration."}'
   ```

   Copy the project `id` from the response.

2. **Submit the requirement.** The requirement endpoint creates a task and runs the Architect Agent at once:

   ```bash
   curl -X POST http://127.0.0.1:3800/projects/PROJECT_ID/requirements \
     -H "Content-Type: application/json" \
     -d '{"requirement":"Build a web page that displays Hello Maigha AI Factory."}'
   ```

   Copy the `task.id` and `run.id` from the response. Review `architecture.md`, `requirements.md` and `acceptance-criteria.md` if the response is successful. If the response is `502`, read the failed run before you continue.

3. **Create the task workflow.** A task has at most one workflow. Creating it again returns the existing workflow:

   ```bash
   curl -X POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/workflow
   ```

   Copy the workflow `id`. A new workflow starts in `TASK_CREATED`.

4. **Execute the workflow.** This call runs architecture, development, testing, Docker build and container test until the human gate:

   ```bash
   curl -X POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/execute
   ```

   A successful first run returns `200` with `status` equal to `waiting_for_approval` and the workflow state `HUMAN_APPROVAL`. The request stays open while stages run. If a stage fails, the response is `502` with `status: "failed"` and an error. The stored state stays at the failed stage. Read the failed run and supporting artifacts, correct the cause, then recover or retry if needed and execute again.

5. **Review and decide.** At the gate, check the architecture and acceptance criteria, test plan and results, failure or repair reports, Docker build report, container health and logs, and workspace files. In the dashboard Workflows view, use Approve or Reject. By API:

   ```bash
   curl -X POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/approve
   ```

   A decision is accepted only while the workflow state is `HUMAN_APPROVAL`. A rejection keeps the workflow at the gate and blocks advance and staging deploy. A later approval is allowed while the workflow is still at the gate.

6. **Resume after approval.** Call execute again:

   ```bash
   curl -X POST http://127.0.0.1:3800/workflows/WORKFLOW_ID/execute
   ```

   The workflow advances through `DEPLOYMENT`, writes `deployment-report.md` and finishes with `status: "completed"` and state `COMPLETED`.

7. **Review the result.** Read `GET /projects/PROJECT_ID/tasks/TASK_ID/workspace` or open the workspace under `data/workspaces/PROJECT_ID/TASK_ID`. Read `GET /workflows/WORKFLOW_ID/history` for the event trail. The deployment stage itself writes a report only; it does not start a staging container.

## H.3 Optional delivery actions

**Staging.** After approval, start the local staging container and verify it:

```bash
curl -X POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/staging
curl -X POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/deploy/staging/verify
```

Without approval, the deploy call returns `409 approval_required`. The staging application listens on `127.0.0.1` and port `3804` by default. Use `GET /projects/PROJECT_ID/deploy/history` to read delivery events.

**GitHub.** Link a repository, publish the task branch, then open a pull request:

```bash
curl -X POST http://127.0.0.1:3800/projects/PROJECT_ID/github \
  -H "Content-Type: application/json" \
  -d '{"owner":"MaighaInc","name":"my-repository"}'
curl -X POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/github/branch
curl -X POST http://127.0.0.1:3800/projects/PROJECT_ID/tasks/TASK_ID/github/pull-request
```

These calls require `GITHUB_TOKEN` or `GH_TOKEN`. The remote branch is `feature/<taskId>`. The local branch remains `feature/generated-application`.

**Queue and parallel work.** Queue workflow IDs, then process one or all:

```bash
curl -X POST http://127.0.0.1:3800/workflows/queue \
  -H "Content-Type: application/json" \
  -d '{"workflowIds":["WORKFLOW_A","WORKFLOW_B"]}'
curl -X POST http://127.0.0.1:3800/workflows/queue/process \
  -H "Content-Type: application/json" \
  -d '{"all":true}'
```

Read `GET /workflows/queue`, `GET /workflows/concurrency` and `GET /workflows/executions` to see the queue, the limit and running IDs. For immediate parallel runs, use `POST /workflows/execute` with the same `workflowIds` body. The batch validates all IDs before it starts any workflow.

## H.4 Dashboard map

| Dashboard view | Use it to |
|---|---|
| Dashboard | See API health, live workflow status and unfinished tasks. The header shows the signed-in user, roles, allowed actions and session end time, with a Sign out button when OIDC is configured. |
| Sign-in gate | Sign in at `/api/auth/login` when OIDC login is configured and no session exists. |
| Projects | Create projects, create tasks, update task status and inspect workspaces. |
| Agents | Review registered agents, runs, performance, resource state and usage. |
| Workflows | Create, execute, approve, reject, retry, advance and recover workflows; manage queue, concurrency, history and timeout. |
| Deployments, Docker, QA | Review plans, test results, defects, builds, Compose start, health, logs, registry push, staging and verification; run manual actions. |
| GitHub | Check connection, link or create a repository, publish a branch and open a pull request. |
| Settings and Usage | Read non-secret settings, provider status, token totals and estimated cost. |
| Manual | Run individual operations by hand for diagnosis or partial reruns. |

The dashboard polls the API. It has no live socket channel and keeps no provider or registry secrets in the browser.

## H.5 Common problems and actions

| Symptom or error | Likely cause | Action |
|---|---|---|
| `llm_unavailable` | Remote provider is selected but the API key is missing. | Set `LLM_API_KEY` and restart the API. |
| `llm_failed` or a failed agent run | Provider error, timeout or output that does not match the JSON contract. | Read the run error, check the model and prompt output, then retry or execute again. |
| `architecture_required` or `development_required` | A prior stage run is missing or failed. | Run or repair the required stage first. Do not skip states. |
| `409 approval_required` | Advance or staging deploy was attempted before approval. | Approve at `HUMAN_APPROVAL` while the workflow is still there. |
| `409 approval_not_pending` | A decision was sent outside the approval gate. | Wait for `HUMAN_APPROVAL`; decisions are not stored at other states. |
| `409 workflow_timed_out` | The stage age reached `WORKFLOW_TIMEOUT_MS` when an endpoint checked it. | Inspect the cause, call `/workflows/:id/recover`, then execute again. |
| `409 retry_limit_reached` | Four retry calls were made for one stage. | Call recover, then execute the stage again. |
| `409 concurrency_limit_reached` | The run would exceed `MAX_CONCURRENT_WORKFLOWS`. | Wait for a slot, queue the work, or raise the limit (1-32) and restart. |
| `409 execution_in_progress` | The workflow is already running. | Wait for it to finish; check `/workflows/executions`. |
| `409 queue_item_active` or `queue_processing` | The workflow is already queued or running, or another processor is active. | Read the queue and wait; do not start a second API process. |
| `409 dependency_not_met` | Advance skipped or went back a state. | Advance only to the next state. |
| `409 recovery_not_available` | Recovery was called on a completed workflow. | No action is needed; completed work is not recoverable. |
| Container health failure | Start failed, port conflict or the application did not return the expected response. | Read `docker-health`, `docker-logs`, the Compose file and workspace. Fix the cause, recover or retry, then execute again. |
| Docker port busy | Another process uses the preferred port. | Stop the conflicting process or change `GENERATED_APP_PORT`/`STAGING_APP_PORT` and restart. |
| GitHub error | Token missing, wrong owner or no repository permission. | Check `GET /github/status` and token access. Local workflow does not need GitHub. |
| Registry error | Registry settings or login are missing or wrong. | Set the registry host and credentials in the process environment. Never put the password in task text. |

## H.6 Safety rules for operators

- Keep the API and dashboard on loopback unless OIDC login is configured and a reverse proxy is in front. Without OIDC, anyone who can reach port `3800` can call any route.
- Use OIDC login on any shared or internal host. Check roles and separation of duties before approval.
- Use only a trusted workstation for local mode. Send `x-csrf-token` on state-changing API calls while signed in.
- Do not use production credentials or production hosts. Staging is local.
- Treat generated code and container images as untrusted output. Review them before use outside the local host.
- Approve only after you review the design, test evidence, container health and logs.
- Keep `data/factory.sqlite` and `data/workspaces` backed up if the records matter. The factory has no automatic backup or retention policy.

# Appendix I. Developer guide

This guide helps a developer change the factory without breaking its core rules. It describes the source layout, local checks, and the steps for common changes.

![Figure 27. Developer change map with the files to edit for each change and the checks to run.](assets/diagrams/27-developer-change-map.svg)

## I.1 Source map

| Path | Responsibility |
|---|---|
| `src/index.ts` | Process start, config load, store open and HTTP server start. |
| `src/server.ts` | All REST routes, request validation, response status and orchestration of manual actions. It uses Node HTTP directly, without a web framework. |
| `src/config.ts` | Environment parsing and validation. Invalid values fail with a clear message. |
| `src/projects/store.ts` | SQLite schema, queries, workflow state rules, history, queue, usage and resource records. |
| `src/projects/workspace.ts`, `workspace-git.ts` | Safe workspace paths, file reads and writes, local Git commits and branch publish helpers. |
| `src/projects/docker-*.ts`, `devops-documents.ts` | Docker build, start, Compose, health, logs, registry push, staging, verification and report helpers. |
| `src/agents/*.ts` | Managed agents, QA supporting steps, registry, resource allocation and performance metrics. |
| `src/workflow/*.ts` | State list, dependencies, LangGraph graph, stage functions, approval, retry, timeout, recovery, queue and concurrency. |
| `src/llm/*.ts` | Provider interface, mock and OpenAI-compatible providers, validation, usage tracking and cost estimates. |
| `src/github/*.ts` | GitHub REST client and input validation. |
| `src/logger.ts` | Structured JSON log output. |
| `apps/dashboard/src/` | React dashboard components and API client code. |
| `docs/architecture/` | Architecture source, generated HTML and PDF, diagrams and build tools. |

Tests sit next to the modules as `*.test.ts`. The root `package.json` test script names the test files. Dashboard tests are under `apps/dashboard/src`. The project uses strict TypeScript, ESM imports with `.js` extensions in source, and Node's built-in test runner through `tsx`.

## I.2 Local commands

From the repository root:

```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

For one focused test:

```bash
npx tsx --test src/agents/architect.test.ts
```

Dashboard commands:

```bash
npm run typecheck:dashboard
npm run test:dashboard
npm run build:dashboard
npm run dev:dashboard
```

Run the API and dashboard as two processes. The dashboard dev server on port `3801` rewrites `/api/*` to the API on port `3800`. Runtime settings come from the process environment. See Section 5.8 and `.env.example` for the names.

## I.3 Add or change an agent

1. **Create the module.** Add `src/agents/<name>.ts`. Export an ID constant, input and result types, a parse or validate function, and an async run function that accepts `LlmProvider` and returns `Promise<AgentRunResult>`. Ask the provider for JSON, accept a fenced JSON block, and validate required fields before use. Catch ordinary errors into a `failed` run. Rethrow `LlmError` with code `llm_unavailable` so the API can report the provider outage.
2. **Return artifacts and references.** Set `inputReferences` to the records you read, such as `project:<id>`, `task:<id>` or a prior run ID. Set `outputArtifacts` with safe file names and text content. Set `modelUsage` when a model was called, or `null` for fixed code.
3. **Register managed agents.** Add the agent to `registeredAgents` in `src/agents/registry.ts` with its stage and responsibility. The registry drives `GET /agents`, resource state and performance rollups.
4. **Call it from a stage.** In `src/workflow/stages.ts`, load the required prior records, call the agent inside `withAgentResource(...)`, save the result with `projects.saveAgentRun`, write safe artifacts with `writeWorkspaceFiles`, and advance the workflow only after the success condition. If the agent is a supporting step, choose its run ID and add it to the matching list in `src/agents/performance.ts`.
5. **Validate file writes.** Throw on absolute paths, drive paths, `.` or `..` segments and a path equal to the workspace root. Keep path checks near the parser and rely on `writeWorkspaceFiles` for containment.
6. **Add tests and update docs.** Test success, invalid JSON, missing fields, unsafe paths and provider errors. Add the test file to the root `test` script if the script lists files explicitly. Update Appendix E and Section 4.3.

A new agent must not call another agent directly. The workflow stage or the API route owns the order. Shared data goes through `ProjectStore` and the workspace.

## I.4 Change a workflow state or stage

`src/workflow/states.ts` fixes the state order. `dependencyFor` uses the array index to derive the previous and next state. If you add, remove or reorder a state, update all of these together:

- the `workflowStates` array;
- stage functions and guards in `src/workflow/stages.ts`;
- node names, route map and conditional edges in `src/workflow/graph.ts`;
- approval, timeout, retry and recovery rules where the state matters;
- tests for dependencies, graph routing and execution;
- the workflow diagram and this document.

Existing SQLite rows store state text. A state rename or removal needs an explicit data migration or a compatibility mapping. There is no automatic state migration. Prefer adding a new state at the end only with a full change to the graph, store rules, tests and diagrams.

## I.5 Add or change an API route

1. Add the route match and method check in `src/server.ts`. Match specific paths before parameterized paths.
2. Read and validate the body or path values. Return `400` with a clear error code for malformed input and `404` for missing records.
3. Call `ProjectStore` or a module function. Keep route handlers thin and put shared rules in the owning module.
4. Use the standard error shape: `{ "error": "code", "message": "..." }` plus related records when useful. Check the timeout and approval guards on workflow routes.
5. Add a route test in `src/server.test.ts` or the nearest test file. Update Section 5.3 and the dashboard API client if the view needs the route.

Standalone routes do not advance workflow state unless the route is one of the explicit workflow controls. Keep that separation so manual diagnosis does not change delivery history by accident.

## I.6 Database changes

All persistence is in `src/projects/store.ts` through synchronous `node:sqlite`. Tables are created with `CREATE TABLE IF NOT EXISTS`. Missing columns are added on open with additive `ALTER TABLE` checks, as existing workflow columns show. Follow these rules:

- Make additive changes nullable or give a safe default, so existing databases open without manual work.
- Update table creation, column checks, insert and update queries, and row mapping in the same change.
- Store structured run data in `result_json`; keep searchable workflow and queue fields as columns.
- Add store tests for upgrade from an older database file when a schema change matters.
- Back up `data/factory.sqlite` before any manual schema work. There is no migration framework or automatic backup.

## I.7 Tests and quality checks

- Run the focused test for a changed module, then `npm test` when the change crosses modules. Run `npm run typecheck` for type changes.
- Test deterministic helpers with temporary directories and fake provider objects. Do not call a real model or Docker daemon from unit tests.
- Keep existing error codes and HTTP status behaviour stable. Clients branch on both. Add a new code only when no existing code fits.
- Keep secrets in environment variables only. Do not include them in logs, runs, artifacts or response bodies.
- Respect the single-process model. Do not add a second writer to the in-memory running set without replacing the admission design.
- Update a diagram with `docs/architecture/tools/generate_diagrams.py` when a structural change makes it wrong. Do not hand-edit only one format of a diagram.

## I.8 Documentation changes

Edit `docs/architecture/MAF_Architecture_Design.md` first. Rebuild the HTML and PDF with the commands in Appendix D. Do not edit the generated HTML or PDF by hand; the next build replaces them. If you add a top-level appendix or section, the table of contents and page numbers rebuild automatically over three passes. Check the last pages and any changed diagram after the build.

*End of document — MAF-ADD-001 v1.0*
