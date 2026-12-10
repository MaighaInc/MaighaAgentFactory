# Technology decisions

These decisions describe the technologies the implemented platform uses, and the preferences that are recorded for later work.

## Platform

| Decision | Choice | Reason |
|---|---|---|
| Operating system | Windows 11 development host | The factory is developed and verified on Windows, with Docker Desktop and WSL2 available |
| Runtime | Node.js 22 or later | `package.json` requires Node.js `>=22`. The verified environment uses Node.js v22.13.0 |
| Language | TypeScript in strict mode | The API and dashboard compile with `strict` enabled |
| Application shape | Modular monolith | One API process owns routing, agents, persistence, and Docker control |
| Package layout | npm workspaces | The dashboard is the `apps/dashboard` workspace of the factory package |

## Backend

| Decision | Choice | Reason |
|---|---|---|
| HTTP server | Node.js `node:http` | The API does not depend on Express or another HTTP framework |
| Module format | ECMAScript modules | The package uses `"type": "module"` and TypeScript `NodeNext` modules |
| API style | REST with JSON | Clients create, read, and update factory records through HTTP endpoints |
| Configuration | Environment variables | `src/config.ts` validates settings and supplies defaults |
| Secrets | Local environment only | `.env` is ignored by Git. Status responses omit API keys and tokens |
| Logging | Structured JSON logs | `src/logger.ts` writes timestamp, level, message, and fields |
| Tests | Node.js test runner | API tests run with `tsx --test` and `node:test` |

## Persistence

| Decision | Choice | Reason |
|---|---|---|
| Database | SQLite | Factory state stays in one local database file |
| SQLite access | `node:sqlite` `DatabaseSync` | The store uses the Node.js SQLite module. Node.js reports this module as experimental |
| Default database | `data/factory.sqlite` | `DATABASE_PATH` can select another file |
| Generated files | Workspace directories | Source, Docker files, and workspace Git history stay outside SQLite |

## Agents and models

| Decision | Choice | Reason |
|---|---|---|
| Model access | Provider-independent interface | Agents call `LlmProvider.complete` and do not depend on one vendor SDK |
| Default provider | `mock` | Local development and tests can run without an API key |
| Remote provider | `openai-compatible` | A compatible chat completions endpoint can be selected with `LLM_PROVIDER` |
| Orchestration | Factory workflow engine with LangGraph.js | Workflow state, dependencies, retries, timeouts, recovery, approval, queueing, and concurrency stay in `src/workflow/`. Execution routes stage nodes through a LangGraph `StateGraph` |
| LangGraph.js | Introduced | The project overview lists LangGraph.js for agent orchestration. `@langchain/langgraph` runs the workflow stages and routes by the stored workflow state |

## Dashboard

| Decision | Choice | Reason |
|---|---|---|
| UI library | React 19 | The dashboard is a React application |
| Build tool | Vite 8 | Vite serves the dashboard on `127.0.0.1:3801` and proxies `/api` to the API |
| Styling | Tailwind CSS 4 | Dashboard styles use Tailwind through the Vite plugin |
| Dashboard tests | Node.js test runner | Dashboard behavior is covered by `tsx --test` |

## Source control and delivery

| Decision | Choice | Reason |
|---|---|---|
| Source control | Git | The factory repository and each generated workspace use Git |
| Generated branch | `feature/generated-application` | Local generated work is committed on that branch |
| Remote hosting | GitHub | Projects can link or create repositories, publish `feature/<taskId>`, and open pull requests |
| Containers | Docker Desktop | Generated applications are built and run as Docker containers |
| Container control | Docker CLI from the backend | Build, start, health, logs, registry push, and staging use controlled backend commands |
| Deployment shape | Docker Compose preferred | The project overview selects Docker Compose for deployment shape. The DevOps Agent generates `docker-compose.yml` for each generated application. The backend can start that application with Docker Compose on a local host port. Workflow container verification starts the generated application with Docker Compose when `docker-compose.yml` is present |
| Human approval | Required before staging | Deployment stays blocked until a workflow is approved |

## Development tools

| Decision | Choice | Reason |
|---|---|---|
| Editor | Cursor | Cursor is used to develop the factory and is not a runtime dependency |
| TypeScript compiler | TypeScript 7 | `tsc` typechecks and builds the API |
| Development runner | `tsx` | `npm run dev` and tests execute TypeScript directly |

## Out of scope for the MVP

Kubernetes, distributed microservices, Redis, and Kafka stay out of the MVP. The factory remains a local modular monolith with SQLite and Docker.
