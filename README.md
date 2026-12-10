# Maigha AI Agent Factory

Internal AI-powered software engineering platform. A requirement submitted in plain English is taken through architecture, development, testing, Docker build, container verification, and human approval before deployment.

This repository is the product home for that platform. The TypeScript foundation is in place. Dashboard, API, and agents are not built yet.

## Current position

Milestone 0 is complete. The TypeScript foundation starts successfully. Milestone 1 has not started.

See:

- [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) — milestone roadmap and task sequence
- [docs/CURRENT_STATUS.md](docs/CURRENT_STATUS.md) — what is done, what is next, and open issues
- [docs/TASK_HISTORY.md](docs/TASK_HISTORY.md) — completed task log

## Location

`E:\MaiGit\MaighaAgentFactory`

Public repository: https://github.com/MaighaInc/MaighaAgentFactory

## Run the foundation

```powershell
cd E:\MaiGit\MaighaAgentFactory
npm install
npm run typecheck
npm run build
npm test
npm run dev
npm start
```

`npm run dev` and `npm start` print a structured log line that the factory foundation is ready, then exit with code 0.

Copy `.env.example` to `.env` only when local overrides are needed. Do not commit `.env`.

## Working rule

One verified task at a time. The next task starts only after explicit confirmation.

Commit messages include the task number and a description of the change:

```text
TASK 0.4: Scaffold the TypeScript project foundation

Add the initial TypeScript project files for the factory foundation.
```
