# Maigha AI Agent Factory

Internal AI-powered software engineering platform. A requirement submitted in plain English is taken through architecture, development, testing, Docker build, container verification, and human approval before deployment.

The dashboard displays backend health from the factory API. Projects can be created and stored through the API.

## Current position

Milestone 2 is in progress. Projects persist in SQLite. Dashboard project management has not started.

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

Create a project:

```powershell
curl -Method POST http://127.0.0.1:3800/projects -ContentType "application/json" -Body '{"name":"Hello Factory","description":"Build a Hello World web application."}'
curl http://127.0.0.1:3800/projects
```

Projects are stored in `data/factory.sqlite` unless `DATABASE_PATH` is set.

## Run the dashboard

Start the API first, then in a second PowerShell window:

```powershell
cd E:\MaiGit\MaighaAgentFactory
npm run typecheck:dashboard
npm run test:dashboard
npm run build:dashboard
npm run dev:dashboard
```

Open `http://127.0.0.1:3801`.

The dashboard requests `/api/health`, which the Vite server proxies to `http://127.0.0.1:3800/health`.

Copy `.env.example` to `.env` only when local overrides are needed. Do not commit `.env`.

## Working rule

One verified task at a time. The next task starts only after explicit confirmation.

Commit messages include the task number and a description of the change:

```text
TASK 2.1: Create and persist software projects

Add SQLite project storage and API endpoints to create, list, and view projects.
```
