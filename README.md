# Maigha AI Agent Factory

Internal AI-powered software engineering platform. A requirement submitted in plain English is taken through architecture, development, testing, Docker build, container verification, and human approval before deployment.

The dashboard displays backend health and manages software projects stored in SQLite.

## Current position

Milestone 2 is in progress. Projects can be created, listed, and opened from the dashboard. Development tasks are not available yet.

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

Use Dashboard for backend health. Use Projects to create a project, review the list, and open project details.

The dashboard requests `/api/health` and `/api/projects`, which the Vite server proxies to the API on port 3800.

Copy `.env.example` to `.env` only when local overrides are needed. Do not commit `.env`.

## Working rule

One verified task at a time. The next task starts only after explicit confirmation.

Commit messages include the task number and a description of the change:

```text
TASK 2.2: Manage projects from the dashboard

Add project creation, listing, and detail views to the dashboard.
```
