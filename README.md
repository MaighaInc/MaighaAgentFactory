# Maigha AI Agent Factory

Internal AI-powered software engineering platform. A requirement submitted in plain English is taken through architecture, development, testing, Docker build, container verification, and human approval before deployment.

The Node.js backend now serves a health endpoint. The dashboard is not built yet.

## Current position

Milestone 1 is in progress. The API health endpoint is available. Dashboard work has not started.

See:

- [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) — milestone roadmap and task sequence
- [docs/CURRENT_STATUS.md](docs/CURRENT_STATUS.md) — what is done, what is next, and open issues
- [docs/TASK_HISTORY.md](docs/TASK_HISTORY.md) — completed task log

## Location

`E:\MaiGit\MaighaAgentFactory`

Public repository: https://github.com/MaighaInc/MaighaAgentFactory

## Run the API

```powershell
cd E:\MaiGit\MaighaAgentFactory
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

A successful response has HTTP status 200 and JSON with `"status": "ok"`.

For TypeScript source execution during development:

```powershell
npm run dev
```

Copy `.env.example` to `.env` only when local overrides are needed. Do not commit `.env`.

## Working rule

One verified task at a time. The next task starts only after explicit confirmation.

Commit messages include the task number and a description of the change:

```text
TASK 1.1: Create the Node.js backend health endpoint

Add the API server, GET /health, configuration for host and port, and health endpoint tests.
```
