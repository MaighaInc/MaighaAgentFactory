# Maigha AI Agent Factory

Internal AI-powered software engineering platform. A requirement submitted in plain English is taken through architecture, development, testing, Docker build, container verification, and human approval before deployment.

The Node.js backend serves a health endpoint. The React dashboard shell is available and is not connected to the API yet.

## Current position

Milestone 1 is in progress. The dashboard shell can be opened. Backend health is not displayed yet.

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

## Run the dashboard

```powershell
cd E:\MaiGit\MaighaAgentFactory
npm install
npm run typecheck:dashboard
npm run build:dashboard
npm run dev:dashboard
```

Open `http://127.0.0.1:3801`.

The dashboard currently shows the operations shell and Dashboard navigation. It does not call the health endpoint yet.

Copy `.env.example` to `.env` only when local overrides are needed. Do not commit `.env`.

## Working rule

One verified task at a time. The next task starts only after explicit confirmation.

Commit messages include the task number and a description of the change:

```text
TASK 1.2: Create the React dashboard shell

Add the Vite React dashboard, Tailwind styling, and Dashboard navigation.
```
