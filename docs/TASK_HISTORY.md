# Task history

## TASK 0.1 — Inspect workspace and Windows development environment

- Date: 2026-12-10
- Result: Passed
- Summary: Inspected `E:\MaiGit` and confirmed that MaiDesk, OpenStall, the parent workspace, and the Maigha Platform design trail should not be reused. Recommended a new project at `E:\MaiGit\MaighaAgentFactory`.
- Evidence: Node.js v22.13.0, npm 11.14.1, Git 2.43.0.windows.1, Cursor 3.33.34, Docker 29.9.1, Docker Compose v5.6.0, WSL2 available. `docker run --rm hello-world` printed `Hello from Docker!`.
- Files changed: None

## Housekeeping — Stop running execution and clean Docker images

- Date: 2026-12-10
- Result: Passed
- Summary: Stopped the OpenStall development server, the MaiDesk bridge on port 3700, and the `server.mjs` process on port 8787. Stopped and removed Docker containers. Removed all local Docker images.
- Evidence: No remaining non-Cursor Node processes. `docker ps -a` empty. `docker images -a` empty.
- Files changed: None
- Note: Six unused Docker volumes were left in place.

## TASK 0.2 — Create the project folder and documentation for plan and status tracking

- Date: 2026-12-10
- Result: Passed
- Summary: Created `E:\MaiGit\MaighaAgentFactory` with a README and a `docs` folder for overview, implementation plan, current status, and task history.
- Evidence: Folder and documents exist and describe Milestone 0 position, the roadmap, completed tasks, and open issues.
- Files changed:
  - `README.md`
  - `docs/PROJECT_OVERVIEW.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`

## TASK 0.3 — Initialize the Git repository

- Date: 2026-12-10
- Result: Passed
- Summary: Initialized an independent Git repository in `E:\MaiGit\MaighaAgentFactory` on branch `main`, separate from the parent `E:\MaiGit` repository. Added `.gitignore` for dependencies, build output, local secrets, SQLite data, and logs.
- Evidence: `git rev-parse --show-toplevel` resolves to the Agent Factory folder. `git branch --show-current` returns `main`. `git status` shows untracked project files and no commits.
- Files changed:
  - `.gitignore`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: The repository was initialized with no commit. The first commit was created when the repository was published.

## Publish repository — Make Maigha Agent Factory public

- Date: 2026-12-10
- Result: Passed
- Summary: Created the public GitHub repository `MaighaInc/MaighaAgentFactory` and pushed branch `main`.
- Evidence: GitHub reports visibility `public`, `private` false, and default branch `main`. Remote `origin` tracks `origin/main`.
- URL: https://github.com/MaighaInc/MaighaAgentFactory
- Files changed:
  - `README.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`

## Convention — Commit messages include the task number

- Date: 2026-12-10
- Result: Recorded
- Summary: Future commits include the task number and a description of what the commit contains.
- Files changed:
  - `README.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`

## TASK 0.4 — Scaffold the TypeScript project foundation

- Date: 2026-12-10
- Result: Passed
- Summary: Added a strict TypeScript Node.js foundation with environment-based configuration, structured JSON logging, and configuration tests.
- Evidence: `npm run typecheck` passed. `npm run build` passed. `npm test` passed 3 of 3 tests. `npm run dev` and `npm start` both printed `factory foundation ready`.
- Files changed:
  - `.env.example`
  - `package.json`
  - `package-lock.json`
  - `tsconfig.json`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/index.ts`
  - `src/logger.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 0.4: Scaffold the TypeScript project foundation` (`c75b608`).

## TASK 0.5 — Verify that the initial application starts

- Date: 2026-12-10
- Result: Passed
- Summary: Verified the committed foundation from a clean working tree. The application installs, typechecks, builds, tests, and starts from both the TypeScript entry point and the compiled output.
- Evidence:
  - Working tree was clean at `c75b608`, matching `origin/main`.
  - `npm install` reported the lockfile was already up to date.
  - `npm run typecheck` passed.
  - `npm run build` passed.
  - `npm test` passed 3 of 3 tests.
  - `npm run dev` printed `factory foundation ready` and exited 0.
  - `npm start` printed `factory foundation ready` and exited 0.
  - Windows PowerShell produced the same successful start results.
  - `LOG_LEVEL=debug npm start` exited 0.
  - `LOG_LEVEL=verbose npm start` rejected the invalid value and exited 1.
- Files changed:
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Milestone 0 is complete.
- Note: Committed as `TASK 0.5: Verify that the initial application starts` (`c5c4762`).

## TASK 1.1 — Create the Node.js backend health endpoint

- Date: 2026-12-10
- Result: Passed
- Summary: Added a Node.js HTTP API that listens on `127.0.0.1:3800` and serves `GET /health`. Unknown routes return JSON 404 responses.
- Evidence: `npm run typecheck` passed. `npm run build` passed. `npm test` passed 6 of 6 tests. `npm start` logged `api listening` on port 3800. `GET /health` returned HTTP 200 with `"status":"ok"`. `GET /missing` returned HTTP 404 with `"error":"not_found"`.
- Files changed:
  - `.env.example`
  - `package.json`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/health.ts`
  - `src/index.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/PROJECT_OVERVIEW.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
  - `E:\MaiGit\docs\LOCAL_PORT_MAPPING.md`
- Note: Committed as `TASK 1.1: Create the Node.js backend health endpoint` (`57d9e83`). The verification server was stopped after the health check.

## TASK 1.2 — Create the React dashboard shell

- Date: 2026-12-10
- Result: Passed
- Summary: Added a React + Vite dashboard workspace with Tailwind CSS, a header, and Dashboard navigation. The shell does not call the API yet.
- Evidence: `npm run typecheck:dashboard` passed. `npm run build:dashboard` passed. `npm run dev:dashboard` served `http://127.0.0.1:3801/` with HTTP 200. The browser showed the Dashboard page and navigation. Dashboard navigation click stayed on the Dashboard view. Mobile and desktop layouts had no horizontal overflow. API `npm test` still passed 6 of 6 tests.
- Files changed:
  - `package.json`
  - `package-lock.json`
  - `apps/dashboard/package.json`
  - `apps/dashboard/tsconfig.json`
  - `apps/dashboard/vite.config.ts`
  - `apps/dashboard/index.html`
  - `apps/dashboard/src/index.css`
  - `apps/dashboard/src/main.tsx`
  - `apps/dashboard/src/App.tsx`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 1.2: Create the React dashboard shell` (`c2f36ff`). The dashboard dev server was stopped after verification.

## TASK 1.3 — Connect the dashboard to backend health

- Date: 2026-12-10
- Result: Passed
- Summary: Connected the dashboard to `GET /health` through a Vite proxy at `/api/health`. The dashboard shows status, service, factory name, and check time, and it can refresh health.
- Evidence: API tests passed 6 of 6. Dashboard health parser tests passed 2 of 2. Dashboard typecheck and build passed. `GET http://127.0.0.1:3801/api/health` returned HTTP 200. The browser displayed status `ok`, service `maigha-agent-factory`, and factory name `Maigha AI Agent Factory`. Refresh updated the checked-at time. With the API stopped, refresh showed `Backend health is unavailable. Health request failed with status 502.` After the API restarted, refresh restored status `ok`. Dashboard navigation still worked. Mobile layout had no horizontal overflow.
- Files changed:
  - `package.json`
  - `apps/dashboard/package.json`
  - `apps/dashboard/tsconfig.json`
  - `apps/dashboard/vite.config.ts`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/HealthPanel.tsx`
  - `apps/dashboard/src/health.ts`
  - `apps/dashboard/src/health.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Milestone 1 is complete.
- Note: Committed as `TASK 1.3: Connect the dashboard to backend health` (`b8c692b`). Verification servers were stopped afterward.

## TASK 2.1 — Create and persist software projects

- Date: 2026-12-10
- Result: Passed
- Summary: Added SQLite project persistence and REST endpoints to create, list, and view projects. The dashboard does not manage projects yet.
- Evidence: `npm test` passed 12 of 12 tests. `POST /projects` returned HTTP 201 for `Hello Factory`. An empty name returned HTTP 400. `GET /projects` listed the created project. `GET /projects/:id` returned the project, and an unknown id returned HTTP 404. After the API restarted, the same project was still listed and retrievable. `GET /health` still returned status `ok`.
- Files changed:
  - `.env.example`
  - `package.json`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/index.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/projects/validation.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 2.1: Create and persist software projects` (`19a5607`). The verification server was stopped afterward, and the verification database was removed.

## TASK 2.2 — Manage projects from the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: Added a Projects view that creates projects, lists them, and shows project details. Dashboard health remains available.
- Evidence: API tests passed 12 of 12. Dashboard tests passed 5 of 5. Dashboard typecheck and build passed. The Projects view started empty. Creating `Hello Factory` showed it in the list and opened its details, including status `draft`. After reload, the project was still listed and its details opened again. Mobile layout had no horizontal overflow. Returning to Dashboard still showed backend status `ok`.
- Files changed:
  - `apps/dashboard/package.json`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/ProjectsPanel.tsx`
  - `apps/dashboard/src/projects.ts`
  - `apps/dashboard/src/projects.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 2.2: Manage projects from the dashboard` (`76e67ce`). Verification servers were stopped afterward, and the verification database was removed.

## TASK 2.3 — Create development tasks and display task status

- Date: 2026-12-10
- Result: Passed
- Summary: Added development tasks for a project, SQLite persistence, status updates, and dashboard display of task status.
- Evidence: `npm run typecheck` passed. `npm test` passed 18 of 18 tests. `npm run typecheck:dashboard` passed. `npm run test:dashboard` passed 8 of 8 tests. `npm run build` passed. `npm run build:dashboard` passed. The Projects view created `Hello Factory`, then created `Write the greeting`, which appeared with status `pending`. Changing the status selector showed `in_progress`, then `done`. After reload, reopening the project showed the task with status `done` and selector value `done`. The API listed the same task with status `done`. A blank task title returned HTTP 400 with `invalid_task`. Submitting the empty required title field did not create another task. Dashboard health still showed status `ok`. Layouts at 390 and 1280 pixels had no horizontal overflow.
- Files changed:
  - `apps/dashboard/package.json`
  - `apps/dashboard/src/ProjectsPanel.tsx`
  - `apps/dashboard/src/tasks.ts`
  - `apps/dashboard/src/tasks.test.ts`
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/projects/task-validation.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
  - `docs/PROJECT_OVERVIEW.md`
- Milestone 2 is complete.
- Note: Committed as `TASK 2.3: Create development tasks and display task status` (`417a6f8`). Verification servers were stopped afterward, and the verification database was removed.

## TASK 3.1 — Add provider-independent LLM access and model configuration

- Date: 2026-12-10
- Result: Passed
- Summary: Added model configuration and a provider-independent LLM interface with a mock provider and an OpenAI-compatible HTTP provider. The API reports LLM status and can request a completion. API keys are not returned in status responses or startup logs.
- Evidence: `npm run typecheck` passed. `npm test` passed 29 of 29 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. `GET /llm/status` returned provider `mock`, model `mock-model`, `apiKeyConfigured` false, and `ready` true. `POST /llm/complete` returned `Mock completion for: Design Hello Factory`. An invalid message role returned HTTP 400 with `invalid_llm`. With `LLM_PROVIDER=openai-compatible` and `LLM_API_KEY` set, status reported the configured model and did not include the key. With that provider and no key, status reported `ready` false, and completion returned HTTP 503 with `llm_unavailable`. `LLM_PROVIDER=unknown` rejected startup and exited 1. `GET /health` still returned status `ok`. The OpenAI-compatible provider test used a local HTTP server and confirmed the configured model and authorization header.
- Files changed:
  - `.env.example`
  - `package.json`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/index.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/llm/types.ts`
  - `src/llm/mock-provider.ts`
  - `src/llm/openai-compatible-provider.ts`
  - `src/llm/create-provider.ts`
  - `src/llm/validation.ts`
  - `src/llm/provider.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 3.1: Add provider-independent LLM access and model configuration` (`e75a199`). Verification servers were stopped afterward, and the verification databases were removed.

## TASK 3.2 — Create the Architect Agent

- Date: 2026-12-10
- Result: Passed
- Summary: Added the Architect Agent. It receives a project task, asks the configured LLM provider for architecture JSON, and returns architecture documentation plus acceptance criteria. The result is not stored yet.
- Evidence: `npm run typecheck` passed. `npm test` passed 34 of 34 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. Creating `Hello Factory` and task `Write the greeting`, then posting to the architect endpoint, returned HTTP 200 with agent `architect`, status `succeeded`, architecture summary, two acceptance criteria, and `architecture.md` containing the requirement text `Hello Maigha AI Factory`. A missing task returned HTTP 404. `GET /health` still returned status `ok`. The run used the mock provider.
- Files changed:
  - `package.json`
  - `src/agents/architect.ts`
  - `src/agents/architect.test.ts`
  - `src/llm/mock-provider.ts`
  - `src/projects/store.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 3.2: Create the Architect Agent` (`f18a6ec`). The verification server was stopped afterward, and the verification database was removed.

## TASK 3.3 — Store Architect Agent outputs

- Date: 2026-12-10
- Result: Passed
- Summary: Stored Architect Agent runs in SQLite and added endpoints to list runs for a task and read one stored run.
- Evidence: `npm run typecheck` passed. `npm test` passed 36 of 36 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. Running the Architect Agent for `Write the greeting` returned HTTP 200 with stored run `eaaacace-1302-42ec-9462-165e77006754`, status `succeeded`, and `architecture.md` containing `Hello Maigha AI Factory`. Listing runs for that task returned the same id. `GET /agent-runs/:id` returned the stored summary. An unknown run returned HTTP 404. After the API restarted against the same database, the stored run was still listed and retrievable with the same architecture output. `GET /health` still returned status `ok`.
- Files changed:
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 3.3: Store Architect Agent outputs` (`513b8e8`). Verification servers were stopped afterward, and the verification database was removed.

## TASK 3.4 — Submit a project requirement and generate stored architecture

- Date: 2026-12-10
- Result: Passed
- Summary: Added requirement submission for a project. A submitted requirement creates a development task, runs the Architect Agent, and stores the architecture output.
- Evidence: `npm run typecheck` passed. `npm test` passed 39 of 39 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. Submitting `Build a Hello World web application displaying Hello Maigha AI Factory.` returned HTTP 201, created a pending task with that requirement, and stored run `2ed22546-588e-445f-bdd9-3e4d6d001c06` with status `succeeded`, two acceptance criteria, and `architecture.md` containing `Hello Maigha AI Factory`. The stored run was retrievable by id. The project listed one task. A blank requirement returned HTTP 400 with `invalid_requirement`. An unknown project returned HTTP 404. `GET /health` still returned status `ok`. The run used the mock provider.
- Files changed:
  - `src/projects/requirement-validation.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Milestone 3 is complete.
- Note: Committed as `TASK 3.4: Submit a project requirement and generate stored architecture` (`c792e14`). The verification server was stopped afterward, and the verification database was removed.

## TASK 4.1 — Create the Developer Agent

- Date: 2026-12-10
- Result: Passed
- Summary: Added the Developer Agent. It reads the latest successful Architect Agent output for a task, generates source files and package configuration, and stores that output. Generated files are not written to a workspace yet.
- Evidence: `npm run typecheck` passed. `npm test` passed 43 of 43 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. After submitting the Hello World requirement, `POST` to the developer endpoint returned HTTP 200 with agent `developer`, status `succeeded`, stored run `15fd0727-45e6-4327-a4a4-cc80b2851b92`, and files `package.json`, `server.js`, and `README.md`. `package.json` included `node server.js`, and the generated source included `Hello Maigha AI Factory`. The stored developer run was retrievable. A task without architecture returned HTTP 409 with `architecture_required`. A missing task returned HTTP 404. `GET /health` still returned status `ok`. The run used the mock provider.
- Files changed:
  - `package.json`
  - `src/agents/architect.ts`
  - `src/agents/developer.ts`
  - `src/agents/developer.test.ts`
  - `src/llm/mock-provider.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 4.1: Create the Developer Agent` (`c9b535a`). The verification server was stopped afterward, and the verification database was removed.

## TASK 4.2 — Save generated code into an isolated project workspace

- Date: 2026-12-10
- Result: Passed
- Summary: Saved Developer Agent files into a workspace directory for each project task, under `WORKSPACE_ROOT`, and added an endpoint that lists the saved files.
- Evidence: `npm run typecheck` passed. `npm test` passed 45 of 45 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. After generating the Hello World application, files were written to `data/task-4-2-workspaces/<projectId>/<taskId>`. `package.json` and `server.js` existed on disk, and `server.js` contained `Hello Maigha AI Factory`. `GET` workspace returned `package.json`, `README.md`, and `server.js`. A second generated project used a different workspace directory. A missing task workspace returned HTTP 404. `GET /health` still returned status `ok`.
- Files changed:
  - `.env.example`
  - `.gitignore`
  - `package.json`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/projects/workspace.ts`
  - `src/projects/workspace.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 4.2: Save generated code into an isolated project workspace` (`f3fff34`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 4.3 — Integrate Git for generated project workspaces

- Date: 2026-12-10
- Result: Passed
- Summary: Initialized a Git repository inside each generated workspace, committed the generated source on `feature/generated-application`, and returned the branch and commit. The factory repository history was left unchanged.
- Evidence: `npm run typecheck` passed. `npm test` passed 46 of 46 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. Generating the Hello World application created `.git` in the task workspace. The workspace branch was `feature/generated-application`, and commit `edf753da5548d294564cdac730969ffb5ba80aa1` matched the API response. The commit message was `Generate application source for task 6c65638c-298f-467f-820b-0f1c30c8d28e`. Tracked files were `README.md`, `package.json`, and `server.js`. The workspace status was clean. The factory repository HEAD stayed `f3fff3491f23ef71d25b4939de418b7c2a445a93`. `GET /health` still returned status `ok`.
- Files changed:
  - `src/projects/workspace.ts`
  - `src/projects/workspace-git.ts`
  - `src/projects/workspace.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 4.3: Integrate Git for generated project workspaces` (`7397f34`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 4.4 — Run the generated Hello World application

- Date: 2026-12-10
- Result: Passed
- Summary: Added a run endpoint that starts the generated application from its workspace, checks the HTTP response, and stops the process. Generated applications listen on port 3802 by default.
- Evidence: `npm run typecheck` passed. `npm test` passed 48 of 48 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. After generating the Hello World application, `POST` run returned HTTP 200 on port 3802 with status 200 and body `<!doctype html><html><body><h1>Hello Maigha AI Factory</h1></body></html>`. The greeting was found, and the process was stopped. Port 3802 was free afterward. A missing task run returned HTTP 404. `GET /health` still returned status `ok`.
- Files changed:
  - `.env.example`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/llm/mock-provider.ts`
  - `src/projects/run-workspace.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
  - `E:\MaiGit\docs\LOCAL_PORT_MAPPING.md`
- Milestone 4 is complete.
- Note: Committed as `ae9732c`. The commit message used the previous task title, `TASK 4.3: Integrate Git for generated project workspaces`, and the TASK 4.4 description. The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 5.1 — Create the QA Agent

- Date: 2026-12-10
- Result: Passed
- Summary: Added the QA Agent. It reads the latest successful Developer Agent output and architecture for a task, creates a test plan, and stores that output. Test execution is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 54 of 54 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. After generating the Hello World application, `POST` to the QA endpoint returned HTTP 200 with agent `qa`, status `succeeded`, stored run `6579635c-5906-41af-b94a-349e6e8e1d5f`, and artifacts `test-plan.json` and `test-plan.md`. The plan summary was `Verify the generated Hello World application displays Hello Maigha AI Factory.` It included cases `QA-1` and `QA-2`, and `QA-2` expected the response to display Hello Maigha AI Factory. The stored QA run was retrievable, and `GET` QA listed that run. A task without generated files returned HTTP 409 with `development_required`. A missing task returned HTTP 404. `GET /health` still returned status `ok`. The run used the mock provider.
- Files changed:
  - `package.json`
  - `src/agents/architect.ts`
  - `src/agents/qa.ts`
  - `src/agents/qa.test.ts`
  - `src/llm/mock-provider.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 5.1: Create the QA Agent` (`1170b11`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 5.2 — Execute the QA test plan

- Date: 2026-12-10
- Result: Passed
- Summary: Added QA test execution. The stored test plan is run against the generated workspace, each case records a pass or fail result, and the results are stored. Failure reports and repair are left for later tasks.
- Evidence: `npm run typecheck` passed. `npm test` passed 58 of 58 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. After generating the Hello World application and creating a QA plan, `POST` QA execute returned HTTP 200 with agent `qa-execute`, status `succeeded`, stored run `3602ba7f-d73e-48f3-9525-f981c26998e2`, and overall result passed. `QA-1` passed with `package.json includes node server.js.` `QA-2` passed with `HTTP 200 response includes Hello Maigha AI Factory.` Artifacts `test-results.json` and `test-results.md` were stored. The stored run was retrievable, and `GET` QA execute listed that run. Execution without a test plan returned HTTP 409 with `test_plan_required`. A missing task returned HTTP 404. `GET /health` still returned status `ok`. Port 3802 was free after execution.
- Files changed:
  - `package.json`
  - `src/agents/architect.ts`
  - `src/agents/qa-execute.ts`
  - `src/agents/qa-execute.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 5.2: Execute the QA test plan` (`55ebdfb`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 5.3 — Create QA failure reports

- Date: 2026-12-10
- Result: Passed
- Summary: Added QA failure reports. The latest stored execution result is turned into a report that lists defects with expected and actual results, or records that no defects were found. Returning defects to the Developer Agent is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 62 of 62 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. After a passing Hello World execution, `POST` QA report returned HTTP 200 with agent `qa-report`, stored run `8e423c7b-d7c4-454e-8c62-ae24278d2af4`, summary `QA execution passed. No defects were found.`, and defect count 0. After the generated greeting was changed to `Hello elsewhere`, execution failed `QA-2`, and the report stored run `21b573ef-294e-42a9-be76-d704a523291c` with summary `QA execution failed. 1 defect requires repair.` The defect named `QA-2`, expected `The response displays Hello Maigha AI Factory.`, and recorded `HTTP 200 response does not include Hello Maigha AI Factory.` Artifacts `failure-report.json` and `failure-report.md` were stored. The stored passing report was retrievable, and `GET` QA report listed that run. A report without execution results returned HTTP 409 with `test_results_required`. A missing task returned HTTP 404. `GET /health` still returned status `ok`.
- Files changed:
  - `package.json`
  - `src/agents/architect.ts`
  - `src/agents/qa-report.ts`
  - `src/agents/qa-report.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 5.3: Create QA failure reports` (`f17cb58`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 5.4 — Return QA defects to the Developer Agent

- Date: 2026-12-10
- Result: Passed
- Summary: Added defect return. The latest QA failure report with defects is sent to the Developer Agent, which regenerates the application files, writes them to the task workspace, and commits the repair on `feature/generated-application`. Controlled repair cycles are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 65 of 65 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. After the generated greeting was changed to `Hello elsewhere`, QA failed `QA-2` and the failure report recorded one defect. `POST` QA defects returned HTTP 200 with agent `developer`, status `succeeded`, stored run `e6debe8f-928b-47bb-9e54-9fe3d744918e`, and the `QA-2` defect. The repair referenced failure report `a55d58e9-2c1c-4570-bcb8-e53f2c0e38e1`. Workspace `server.js` contained `Hello Maigha AI Factory` and no longer contained `Hello elsewhere`. The repair commit was `20f0b8bc255a98cc4b0ba51e3837fd56d494d012` on `feature/generated-application` with message `Repair application defects for task 6102539b-35ae-47d7-b80a-58634ae58c29`. A later QA execution passed both cases. The stored repair run was retrievable, and `GET` QA defects listed that run. Defect return without a failure report returned HTTP 409 with `failure_report_required`. A passing report returned HTTP 409 with `defects_required`. A missing task returned HTTP 404. `GET /health` still returned status `ok`. The run used the mock provider.
- Files changed:
  - `src/agents/developer.ts`
  - `src/agents/developer.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 5.4: Return QA defects to the Developer Agent` (`d56d78c`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 5.5 — Run controlled repair cycles

- Date: 2026-12-10
- Result: Passed
- Summary: Added controlled repair cycles. QA execution, failure reporting, defect return, repair, and retesting run together, with at most three automated repairs. A passing application uses no repair cycle. A remaining failure after the limit requests human intervention.
- Evidence: `npm run typecheck` passed. `npm test` passed 70 of 70 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. A passing Hello World application returned HTTP 200 with cycles used 0, passed true, and human intervention false. After the generated greeting was changed to `Hello elsewhere`, `POST` QA repair returned HTTP 200 with agent `qa-repair`, status `succeeded`, and stored run `7d05342a-a1d3-4494-9a21-ba41cdeec6a7`. Cycle 0 failed with one defect, and cycle 1 passed with zero defects. Cycles used was 1, and human intervention was false. Workspace `server.js` contained `Hello Maigha AI Factory` and no longer contained `Hello elsewhere`. Failure reports recorded `QA execution failed. 1 defect requires repair.` and then `QA execution passed. No defects were found.` A later QA execution passed both cases. The stored repair run was retrievable, and `GET` QA repair listed that run. Repair without a test plan returned HTTP 409 with `test_plan_required`. A missing task returned HTTP 404. `GET /health` still returned status `ok`. A unit test confirmed that three unsuccessful repairs stop and request human intervention.
- Files changed:
  - `package.json`
  - `src/agents/architect.ts`
  - `src/agents/qa-repair.ts`
  - `src/agents/qa-repair.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Milestone 5 is complete.
- Note: Committed as `TASK 5.5: Run controlled repair cycles` (`a1cdb9c`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 6.1 — Create the DevOps Agent

- Date: 2026-12-10
- Result: Passed
- Summary: Added the DevOps Agent. It reads the latest successful Developer Agent output, generates a Dockerfile and `.dockerignore`, and stores that output. The Docker files are not written to the workspace yet, and no image is built.
- Evidence: `npm run typecheck` passed. `npm test` passed 77 of 77 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. After generating the Hello World application, `POST` to the DevOps endpoint returned HTTP 200 with agent `devops`, status `succeeded`, stored run `9a5892e3-aa9d-456e-b24f-7f166fd032fb`, and files `Dockerfile` and `.dockerignore`. The Dockerfile used `FROM node:22-alpine`, copied `package.json`, `server.js`, and `README.md`, exposed port 3802, and started `node server.js`. The stored DevOps run was retrievable, and `GET` DevOps listed that run. A task without generated files returned HTTP 409 with `development_required`. A missing task returned HTTP 404. `GET /health` still returned status `ok`. The run used the mock provider.
- Files changed:
  - `package.json`
  - `src/agents/devops.ts`
  - `src/agents/devops.test.ts`
  - `src/llm/mock-provider.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 6.1: Create the DevOps Agent` (`16d3e23`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 6.2 — Save generated Docker files into the project workspace

- Date: 2026-12-10
- Result: Passed
- Summary: Saved DevOps Agent files into the existing task workspace and committed them on `feature/generated-application`. No image is built yet.
- Evidence: `npm run typecheck` passed. `npm test` passed 77 of 77 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. After generating the Hello World application, `POST` DevOps returned HTTP 200 with stored run `c46df0fd-65b7-4eb9-ba7b-b99492fe7d55` and wrote files to the same workspace as the generated application. `Dockerfile` and `.dockerignore` existed on disk. The Dockerfile used `FROM node:22-alpine` and started `node server.js`. `GET` workspace listed `.dockerignore`, `Dockerfile`, `package.json`, `README.md`, and `server.js`. The workspace branch was `feature/generated-application`, commit `0178191454c7c75700075672024aac02abe90f8d` tracked those files, and the commit message was `Generate Docker files for task ad2d8270-58c0-4b8f-8d96-48a8caef8f45`. A missing task returned HTTP 404. `GET /health` still returned status `ok`.
- Files changed:
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 6.2: Save generated Docker files into the project workspace` (`7b83847`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 6.3 — Build the generated application Docker image

- Date: 2026-12-10
- Result: Passed
- Summary: Added a Docker build endpoint that builds the generated workspace, records the image tag and id, and stores the build log. The container is not started yet.
- Evidence: `npm run typecheck` passed. `npm test` passed 81 of 81 tests, including a real Docker build. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. A build before Docker files existed returned HTTP 409 with `dockerfile_required`. After generating the Hello World application and Docker files, `POST` docker build returned HTTP 200 with agent `docker-build`, status `succeeded`, and stored run `d367a3d0-f702-436d-9393-24b2e8120ba2`. The image tag was `maigha-factory-6251b193-49d5-4566-8541-c9dd283af893:latest`, and the image id was `sha256:ea331918fcc7941788824fc71f854c865d81ce0b7651187371cf8d5de8c0acac`. `docker image inspect` returned the same id and tag. The stored run was retrievable, and `GET` docker build listed that run. A missing task returned HTTP 404. `GET /health` still returned status `ok`. The verification image was removed afterward, and no local Docker images remained.
- Files changed:
  - `package.json`
  - `src/agents/architect.ts`
  - `src/projects/docker-build.ts`
  - `src/projects/docker-build.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 6.3: Build the generated application Docker image` (`12abd15`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 6.4 — Start the generated application container

- Date: 2026-12-10
- Result: Passed
- Summary: Added a Docker start endpoint that runs the built image with memory, CPU, and process limits, publishes container port 3802 on `127.0.0.1`, and records the container name, id, and running state. The generated server now listens on `0.0.0.0` so the published port can reach it. Dedicated container health verification is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 85 of 85 tests, including a real container start. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. A start before an image build returned HTTP 409 with `image_required`. After generating the Hello World application, Docker files, and image, `POST` docker start returned HTTP 200 with agent `docker-start`, status `succeeded`, and stored run `98efeda0-57b1-48f6-91bf-89dbe9af0081`. The container name was `maigha-factory-5823aaad-7f55-4711-b426-8608bbca481e`, the container id was `b38f37a706e7d3db15139321b8542baa3bfdc4c30c19d0d4f7bd8055273f7350`, the host port was 3802, and running was true. `docker inspect` reported the same id and running state `true`. A request to `http://127.0.0.1:3802/` returned HTTP 200 and `Hello Maigha AI Factory`. The stored run was retrievable, and `GET` docker start listed that run. A missing task returned HTTP 404. `GET /health` still returned status `ok`. The verification container and image were removed afterward, and port 3802 was free.
- Files changed:
  - `package.json`
  - `src/agents/architect.ts`
  - `src/llm/mock-provider.ts`
  - `src/projects/docker-start.ts`
  - `src/projects/docker-start.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 6.4: Start the generated application container` (`e7653a3`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 6.5 — Verify the generated application container health

- Date: 2026-12-10
- Result: Passed
- Summary: Added a Docker health endpoint that requires a successful container start, confirms the container is running, requests the published application, and records whether it serves Hello Maigha AI Factory. Docker log capture is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 88 of 88 tests, including a real container health check. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. A health check before a container start returned HTTP 409 with `container_required`. After generating the Hello World application, Docker files, image, and container, `POST` docker health returned HTTP 200 with agent `docker-health`, status `succeeded`, and stored run `d3c64f5f-5225-460e-a2c1-47a90b468154`. The container name was `maigha-factory-402b91be-b998-40b3-b62f-2d1c74494465`, the host port was 3802, running was true, the application status code was 200, greetingFound was true, and healthy was true. The response body contained `Hello Maigha AI Factory`. `docker inspect` reported the container running. The stored run was retrievable, and `GET` docker health listed that run. A missing task returned HTTP 404. `GET /health` still returned status `ok`. The verification container and image were removed afterward.
- Files changed:
  - `package.json`
  - `src/agents/architect.ts`
  - `src/projects/docker-health.ts`
  - `src/projects/docker-health.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 6.5: Verify the generated application container health` (`f5f47b4`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 6.6 — Capture Docker logs from the generated application container

- Date: 2026-12-10
- Result: Passed
- Summary: Added a Docker log endpoint that requires a successful container start, captures `docker logs` for the generated application container, and stores the output with the image tag. The generated server now writes a startup message so the captured logs identify the running application. Milestone 6 acceptance passed because the Hello World application ran inside Docker, served Hello Maigha AI Factory, and its logs were captured.
- Evidence: `npm run typecheck` passed. `npm test` passed 91 of 91 tests, including a real container log capture. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. A log capture before a container start returned HTTP 409 with `container_required`. After generating the Hello World application, Docker files, image, and container, the health check returned HTTP 200 with healthy true and greetingFound true. `POST` docker logs returned HTTP 200 with agent `docker-logs`, status `succeeded`, and stored run `1e63fcb7-d97d-4b53-af6e-45ce1dd1cbcc`. The container name was `maigha-factory-1642e6eb-f977-4b66-a37c-308db6103af2`, the image tag was `maigha-factory-1642e6eb-f977-4b66-a37c-308db6103af2:latest`, the image id was `sha256:2faeb49e7234726db8943b4180f5e3972126a903c8f5a6a8b99163e0c76847be`, startupFound was true, and the captured logs were `Hello Maigha AI Factory listening on 3802`. `docker logs` returned the same line. The stored run was retrievable, and `GET` docker logs listed that run. A missing task returned HTTP 404. `GET /health` still returned status `ok`. The verification container and image were removed afterward.
- Files changed:
  - `package.json`
  - `src/agents/architect.ts`
  - `src/llm/mock-provider.ts`
  - `src/projects/docker-logs.ts`
  - `src/projects/docker-logs.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 6.6: Capture Docker logs from the generated application container` (`252c8cc`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 7.1 — Integrate the Architect, Developer, QA, and DevOps agents

- Date: 2026-12-10
- Result: Passed
- Summary: Added a workflow agent registry that lists the Architect, Developer, QA, and DevOps agents with the stage each one owns. `GET /agents` returns the registry, and `GET /agents/:id` returns one registered agent. Workflow execution is left for later tasks.
- Evidence: `npm run typecheck` passed. `npm test` passed 94 of 94 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. `GET /agents` returned HTTP 200 with architect, developer, qa, and devops in that order. Their stages were `ARCHITECTURE`, `DEVELOPMENT`, `TESTING`, and `DOCKER_BUILD`. `GET /agents/architect`, `GET /agents/developer`, `GET /agents/qa`, and `GET /agents/devops` each returned HTTP 200 with the matching agent. `GET /agents/unknown` returned HTTP 404. `GET /health` still returned status `ok`.
- Files changed:
  - `package.json`
  - `src/agents/registry.ts`
  - `src/agents/registry.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 7.1: Integrate the Architect, Developer, QA, and DevOps agents` (`fd749a3`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 7.2 — Add workflow state management

- Date: 2026-12-10
- Result: Passed
- Summary: Added workflow state storage for a project task. A new workflow starts in `TASK_CREATED` and can be read by task or by workflow id. Creating the same task workflow again returns the existing record. Workflow dependencies are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 99 of 99 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. `GET` workflow before creation returned HTTP 404. `POST` workflow returned HTTP 201 with id `75b168c5-0a61-4fd3-b6b3-2bd09a20c0f9`, project `53cddc21-9d4d-4130-99a8-9372ffb234f5`, task `16192c28-e370-4011-8708-f3163153c46c`, and state `TASK_CREATED`. A second `POST` returned HTTP 200 with the same id and state. `GET` workflow and `GET /workflows/:id` both returned HTTP 200 with state `TASK_CREATED`. After the API restarted, both reads still returned the same workflow id and state `TASK_CREATED`. A missing task returned HTTP 404. A missing workflow id returned HTTP 404. `GET /health` still returned status `ok`.
- Files changed:
  - `package.json`
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/workflow/states.ts`
  - `src/workflow/states.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 7.2: Add workflow state management` (`3ac6af7`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 7.3 — Add workflow dependencies

- Date: 2026-12-10
- Result: Passed
- Summary: Added workflow dependencies so each state depends on the previous state. `GET /workflows/:id/dependencies` reports the current state, the state it depends on, and the next allowed state. `POST /workflows/:id/advance` moves only to the next state. A skipped state returns `dependency_not_met` and leaves the current state unchanged. Workflow retries are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 103 of 103 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. A new workflow `7c57b69c-1745-4452-be90-f218f625052f` started in `TASK_CREATED`. Its dependencies reported dependsOn null and nextState `ARCHITECTURE`. Advancing to `TESTING` returned HTTP 409 with `dependency_not_met`, and the stored state remained `TASK_CREATED`. Advancing to `ARCHITECTURE` returned HTTP 200. Dependencies then reported dependsOn `TASK_CREATED` and nextState `DEVELOPMENT`. Advancing with no target state returned HTTP 200 and state `DEVELOPMENT`. `GET /workflows/:id` returned state `DEVELOPMENT`. A missing workflow returned HTTP 404 for both dependencies and advance. `GET /health` still returned status `ok`.
- Files changed:
  - `package.json`
  - `src/projects/store.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/workflow/dependencies.ts`
  - `src/workflow/dependencies.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 7.3: Add workflow dependencies` (`9f93e1d`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 7.4 — Add workflow retries

- Date: 2026-12-10
- Result: Passed
- Summary: Added workflow retries for the current stage. `POST /workflows/:id/retry` increments the retry count and keeps the current state. Three retries are allowed. A further retry returns `retry_limit_reached` and sets human intervention required. Advancing to the next state resets the retry count. Workflow timeouts are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 106 of 106 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. A new workflow `fb8ce198-c316-47c4-8bf6-e1f03d1a5eef` started with retryCount 0 and humanInterventionRequired false. Three retries returned HTTP 200 with retry counts 1, 2, and 3, state `TASK_CREATED`, and humanInterventionRequired false. A fourth retry returned HTTP 409 with `retry_limit_reached`, retryCount 3, humanInterventionRequired true, and state `TASK_CREATED`. `GET /workflows/:id` returned the same retry count, intervention flag, and state. Advancing returned HTTP 200 with state `ARCHITECTURE`, retryCount 0, and humanInterventionRequired false. A missing workflow returned HTTP 404. `GET /health` still returned status `ok`.
- Files changed:
  - `package.json`
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/workflow/retries.ts`
  - `src/workflow/retries.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 7.4: Add workflow retries` (`0d11574`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 7.5 — Add workflow timeouts

- Date: 2026-12-10
- Result: Passed
- Summary: Added workflow stage timeouts. `GET /workflows/:id/timeout` reports elapsed time against `WORKFLOW_TIMEOUT_MS`, default 300000. A stage that exceeds the timeout is marked timed out and requests human intervention. Advance and retry then return `workflow_timed_out`. Workflow execution history is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 112 of 112 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. The verification API ran with `WORKFLOW_TIMEOUT_MS=50`. A new workflow `70cd410d-cc3c-42f2-bab9-aa7e8b625f39` started with timedOut false. The first timeout check returned HTTP 200 with timedOut false, humanInterventionRequired false, elapsedMs 10, and timeoutMs 50. After waiting, the timeout check returned HTTP 200 with timedOut true, humanInterventionRequired true, state `TASK_CREATED`, elapsedMs 126, and timeoutMs 50. `GET /workflows/:id` returned timedOut true, humanInterventionRequired true, and state `TASK_CREATED`. Advance returned HTTP 409 with `workflow_timed_out`. Retry returned HTTP 409 with `workflow_timed_out`. The stored state remained `TASK_CREATED` and timedOut true. A missing workflow returned HTTP 404. `GET /health` still returned status `ok`.
- Files changed:
  - `.env.example`
  - `package.json`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/projects/store.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/workflow/timeouts.ts`
  - `src/workflow/timeouts.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 7.5: Add workflow timeouts` (`f5daaea`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 7.6 — Add workflow execution history

- Date: 2026-12-10
- Result: Passed
- Summary: Added workflow execution history. Create, advance, retry, retry-limit, and timeout events are stored with the previous and next state. `GET /workflows/:id/history` returns those events in order. Workflow recovery is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 114 of 114 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. A new workflow `884fede8-6bd0-487b-97e6-fa727241e5d0` returned HTTP 200 from history with the single event `created`. After advancing to `ARCHITECTURE`, three retries, and a fourth retry that returned HTTP 409, history returned HTTP 200 with events `created`, `advanced`, `retried`, `retried`, `retried`, and `retry_limit_reached`. The advance event moved from `TASK_CREATED` to `ARCHITECTURE`. After the API restarted, history still returned the same six events. A missing workflow returned HTTP 404. `GET /health` still returned status `ok`.
- Files changed:
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 7.6: Add workflow execution history` (`4dcff29`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 7.7 — Add workflow recovery

- Date: 2026-12-10
- Result: Passed
- Summary: Added workflow recovery. `GET /workflows/:id/recovery` reports whether a workflow can resume from stored state or must be restored after timeout or human intervention. `POST /workflows/:id/recover` resumes an unfinished workflow at its stored state, or restores a timed-out or retry-limited stage by clearing the stop flags and resetting the retry count. `GET /workflows/recovery` lists workflows that need restoration. A completed workflow returns `recovery_not_available`. Human approval gates are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 123 of 123 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. The verification API ran with `WORKFLOW_TIMEOUT_MS=50`. A new workflow `a2d437a5-bd09-40e3-a012-917641a1c2ac` advanced to `ARCHITECTURE`. Recovery reported action `resume` and reason `stored_state`, and recover kept state `ARCHITECTURE`. After the stage timed out, advance returned HTTP 409 with `workflow_timed_out`. Recovery then reported action `restore` and reason `timed_out`, and `GET /workflows/recovery` listed that workflow. Recover returned HTTP 200 with state `ARCHITECTURE`, timedOut false, humanInterventionRequired false, and retryCount 0. Advance then returned HTTP 200 with state `DEVELOPMENT`. After the retry limit, recovery reported reason `human_intervention` and retryCount 3. Recover reset retryCount to 0 and humanInterventionRequired to false while keeping state `DEVELOPMENT`. A later retry returned HTTP 200 with retryCount 1. History included the recovered events. After the API restarted, the workflow still returned state `DEVELOPMENT`, retryCount 1, timedOut false, and the same recovery history. A completed workflow returned HTTP 409 with `recovery_not_available`. A missing workflow returned HTTP 404 for recovery and recover. `GET /health` still returned status `ok`.
- Files changed:
  - `package.json`
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/workflow/recovery.ts`
  - `src/workflow/recovery.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 7.7: Add workflow recovery` (`c8922eb`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 7.8 — Add human approval gates

- Date: 2026-12-10
- Result: Passed
- Summary: Added a human approval gate before deployment. Entering `HUMAN_APPROVAL` sets approval status to `pending`. Advance from that state returns `approval_required` until the workflow is approved. `POST /workflows/:id/reject` records a rejection and keeps deployment blocked. `POST /workflows/:id/approve` records approval and allows advance to `DEPLOYMENT`. Decisions are accepted only at `HUMAN_APPROVAL`. A complete workflow run is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 129 of 129 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. A new workflow `d72e1dc0-58fb-4d3a-9905-a4dbe7ddf15b` started with approvalStatus `none`. Approve before `HUMAN_APPROVAL` returned HTTP 409 with `approval_not_pending`. After six advances, the workflow was in `HUMAN_APPROVAL` with approvalStatus `pending`. `GET` approval returned approvalRequired true. Advance returned HTTP 409 with `approval_required`, and the state remained `HUMAN_APPROVAL`. Reject returned HTTP 200 with approvalStatus `rejected` and humanInterventionRequired true. Advance after rejection returned HTTP 409 with `approval_required`. Approve returned HTTP 200 with approvalStatus `approved` and state `HUMAN_APPROVAL`. Advance then returned HTTP 200 with state `DEPLOYMENT` and approvalStatus `approved`. The next advance returned HTTP 200 with state `COMPLETED`. History included `approval_requested`, `rejected`, and `approved`. After the API restarted, the workflow still returned state `COMPLETED` and approvalStatus `approved`. A missing workflow returned HTTP 404 for approval, approve, and reject. `GET /health` still returned status `ok`.
- Files changed:
  - `package.json`
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/workflow/approval.ts`
  - `src/workflow/approval.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 7.8: Add human approval gates` (`f539fb9`). The verification server was stopped afterward, and the verification database and workspace were removed.

## TASK 7.9 — Execute a complete software development workflow

- Date: 2026-12-10
- Result: Passed
- Summary: Added workflow execution through the orchestration engine. `POST /workflows/:id/execute` runs architecture, development, testing with repair cycles, Docker file generation, image build, container start, health verification, and log capture, then stops at `HUMAN_APPROVAL`. After approval, execution advances through deployment and finishes in `COMPLETED`. Milestone 8 dashboard integration is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 132 of 132 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 8 of 8, and the dashboard build passed. A requirement submission created task `98f798cb-5816-4f5e-a574-d9367b8f0e9a` and a successful Architect Agent run. Workflow `88a217c9-58b0-4a04-9a62-24e9e8651be5` started in `TASK_CREATED`. Execute returned HTTP 200 with status `waiting_for_approval`, state `HUMAN_APPROVAL`, and approvalStatus `pending`. The recorded steps were architecture advance, architect, developer, qa, devops, container-test, and wait-for-approval. A second execute stayed at `HUMAN_APPROVAL`. Advance returned HTTP 409 with `approval_required`. Container health recorded greetingFound true and healthy true, and container logs recorded the startup line. Approve returned HTTP 200 with approvalStatus `approved`. Execute then returned HTTP 200 with status `completed`, state `COMPLETED`, and approvalStatus `approved`. History moved from `TASK_CREATED` through `COMPLETED` and included `approval_requested` and `approved`. After the API restarted, the workflow still returned state `COMPLETED` and approvalStatus `approved`. A missing workflow returned HTTP 404. `GET /health` still returned status `ok`.
- Files changed:
  - `package.json`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/workflow/execute.ts`
  - `src/workflow/execute.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 7.9: Execute a complete software development workflow` (`3f9ca33`). The verification server was stopped afterward, and the verification database, workspace, container, and image were removed.

## TASK 8.1 — Show workflow progress on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: Added a Workflows page to the dashboard. It lists projects and tasks, creates a workflow when a task does not have one, and shows the current state, progress percentage, approval status, retry count, and each workflow stage as done, current, or upcoming. Agent status is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 132 of 132 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 11 of 11, and the dashboard build passed. The dashboard at `http://127.0.0.1:3801` showed Dashboard, Projects, and Workflows navigation. Selecting Hello Factory and Tracked workflow task showed current state `ARCHITECTURE`, progress 13%, approval `none`, and retries 0. `TASK_CREATED` was done, `ARCHITECTURE` was current, and later stages were upcoming. Selecting Pending workflow task showed that no workflow existed. Create workflow then showed current state `TASK_CREATED`, progress 0%, and `TASK_CREATED` as current. Projects still listed Hello Factory and both tasks with status pending. Dashboard health still showed status `ok`. At a 390 by 844 viewport, the Workflows page showed `ARCHITECTURE` at 13% and did not overflow horizontally. `GET /health` and the dashboard proxy both returned status `ok`.
- Files changed:
  - `apps/dashboard/package.json`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/WorkflowsPanel.tsx`
  - `apps/dashboard/src/workflows.ts`
  - `apps/dashboard/src/workflows.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 8.1: Show workflow progress on the dashboard` (`48744df`). The verification API and dashboard were stopped afterward, and the verification database and workspace were removed.

## TASK 8.2 — Show agent status on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: Added an Agents page to the dashboard. It lists the registered Architect, Developer, QA, and DevOps agents, shows agent details, and shows the latest run status for a selected project task. An agent with no run for that task is shown as idle. Until a task is selected, each agent is shown as ready. Current tasks are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 132 of 132 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 15 of 15, and the dashboard build passed. The dashboard at `http://127.0.0.1:3801` showed Dashboard, Projects, Agents, and Workflows navigation. The Agents page listed Architect Agent `ARCHITECTURE`, Developer Agent `DEVELOPMENT`, QA Agent `TESTING`, and DevOps Agent `DOCKER_BUILD`, each with status `ready`. Selecting Architect Agent showed name Architect Agent, stage `ARCHITECTURE`, responsibility Produce architecture documentation and acceptance criteria., and status `ready`. Selecting Hello Factory and Architected task showed architect status `succeeded`, and developer, QA, and DevOps status `idle`. Selecting Idle agent task showed all four agents as `idle`. Workflows still listed Hello Factory and both tasks, and Idle agent task still offered Create workflow. Projects still listed Hello Factory and both tasks with status pending. Dashboard health still showed status `ok`. At a 390 by 844 viewport, the Agents page showed architect status `succeeded` for Architected task and did not overflow horizontally. `GET /health` and the dashboard proxy both returned status `ok`. `GET /agents` returned the four registered agents. The architected task stored one succeeded architect run, and the idle task stored no runs.
- Files changed:
  - `apps/dashboard/package.json`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/AgentsPanel.tsx`
  - `apps/dashboard/src/agents.ts`
  - `apps/dashboard/src/agents.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 8.2: Show agent status on the dashboard` (`5cfd3a6`). The verification API and dashboard were stopped afterward, and the verification database and workspace were removed.

## TASK 8.3 — Show current tasks on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: Added a current tasks list to the Dashboard page. It shows unfinished development tasks across projects, including project name, task status, and workflow state. Tasks with status `done` are omitted. Agent logs are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 132 of 132 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 17 of 17, and the dashboard build passed. The dashboard at `http://127.0.0.1:3801` listed Blocked current task with status `blocked` and workflow `No workflow`, Active current task with status `in_progress` and workflow `ARCHITECTURE`, Second project task from Second Factory with status `pending` and workflow `No workflow`, and Pending current task with status `pending` and workflow `No workflow`. Finished task was not listed. After Pending current task was marked `done`, Refresh tasks omitted it and still listed the blocked, active, and second-project tasks. Projects still listed Hello Factory and its four tasks, including Pending current task as `done` and Active current task as `in_progress`. Agents still listed the four registered agents as ready. Workflows still showed Active current task in `ARCHITECTURE` at 13%. Dashboard health showed status `ok`. At a 390 by 844 viewport, the current tasks list showed the same unfinished tasks and did not overflow horizontally. `GET /health` and the dashboard proxy both returned status `ok`.
- Files changed:
  - `apps/dashboard/package.json`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/CurrentTasksPanel.tsx`
  - `apps/dashboard/src/currentTasks.ts`
  - `apps/dashboard/src/currentTasks.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 8.3: Show current tasks on the dashboard` (`0cd76e7`). The verification API and dashboard were stopped afterward, and the verification database and workspace were removed.

## TASK 8.4 — Show agent logs on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: Added a Logs page to the dashboard. It lists projects and tasks, then shows stored agent runs for the selected task as log entries with agent id, status, duration, errors, and artifact names. A task with no runs shows that no agent logs exist yet. Generated artifacts are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 132 of 132 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 21 of 21, and the dashboard build passed. The dashboard at `http://127.0.0.1:3801` showed Dashboard, Projects, Agents, Workflows, and Logs navigation. Selecting Hello Factory and Logged agent task showed `architect succeeded in 0 ms. Artifacts: architecture.md` and `developer succeeded in 0 ms. Artifacts: package.json, server.js, README.md`. Selecting Empty log task showed `No agent logs yet for Empty log task.` Agents still showed architect and developer as `succeeded` for Logged agent task, with QA and DevOps `idle`. Projects still listed Hello Factory and both tasks with status pending. Workflows still listed both tasks, and Empty log task still offered Create workflow. Dashboard health showed status `ok`, and current tasks listed both pending tasks. At a 390 by 844 viewport, the Logs page showed both agent log entries and did not overflow horizontally. `GET /health` and the dashboard proxy both returned status `ok`. The logged task stored succeeded architect and developer runs, and the empty task stored no runs.
- Files changed:
  - `apps/dashboard/package.json`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/LogsPanel.tsx`
  - `apps/dashboard/src/agentLogs.ts`
  - `apps/dashboard/src/agentLogs.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 8.4: Show agent logs on the dashboard` (`9463ebf`). The verification API and dashboard were stopped afterward, and the verification database and workspace were removed.

## TASK 8.5 — Show generated artifacts on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: Added an Artifacts page to the dashboard. It lists projects and tasks, then shows generated artifacts for the selected task, including workspace files and stored agent output artifacts such as `architecture.md`. Selecting an artifact shows its content. A task with no artifacts shows that none exist yet. Test results are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 132 of 132 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 25 of 25, and the dashboard build passed. The dashboard at `http://127.0.0.1:3801` showed Dashboard, Projects, Agents, Workflows, Logs, and Artifacts navigation. Selecting Hello Factory and Generated artifact task listed `.dockerignore`, `architecture.md`, `Dockerfile`, `package.json`, `README.md`, and `server.js`. The first artifact content showed `.dockerignore` with `node_modules` and `.git`. Selecting `server.js` showed the generated server that writes Hello Maigha AI Factory. Selecting `architecture.md` showed the architecture summary and acceptance criteria. Selecting Empty artifact task showed `No generated artifacts yet for Empty artifact task.` Logs still showed architect, developer, and DevOps success entries for the generated task. Projects still listed Hello Factory and both tasks with status pending. Dashboard health showed status `ok`, and current tasks listed both pending tasks. At a 390 by 844 viewport, the Artifacts page listed the same files and did not overflow horizontally. `GET /health` and the dashboard proxy both returned status `ok`. The generated workspace contained `.dockerignore`, `Dockerfile`, `package.json`, `README.md`, and `server.js`. The empty task workspace returned HTTP 404.
- Files changed:
  - `apps/dashboard/package.json`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/ArtifactsPanel.tsx`
  - `apps/dashboard/src/artifacts.ts`
  - `apps/dashboard/src/artifacts.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 8.5: Show generated artifacts on the dashboard` (`b9a1e89`). The verification API and dashboard were stopped afterward, and the verification database and workspace were removed.

## TASK 8.6 — Show test results on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: Added a Tests page to the dashboard. It lists projects and tasks, then shows stored QA execution results for the selected task. The latest execution shows the overall passed or failed result, the recorded time, and each case name, result, and actual output. Earlier executions are listed with their time and overall result. A task with no stored QA results shows that none exist yet. Docker image information is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 132 of 132 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 29 of 29, and the dashboard build passed. The dashboard at `http://127.0.0.1:3801` showed Dashboard, Projects, Agents, Workflows, Logs, Artifacts, and Tests navigation. Selecting Hello Factory and the generated Hello World task showed the latest result `passed`, recorded `2026-12-10T09:05:20.587Z`, case `Generated package can start` passed with `package.json includes node server.js.`, and case `Greeting is displayed` passed with `HTTP 200 response includes Hello Maigha AI Factory.` After the generated greeting was changed to `Hello elsewhere` and QA was executed again, refresh showed the latest result `failed`, recorded `2026-12-10T09:05:53.865Z`, greeting case failed with `HTTP 200 response does not include Hello Maigha AI Factory.`, and earlier execution `2026-12-10T09:05:20.587Z · passed`. Selecting Empty test task showed `No test results yet for Empty test task.` Artifacts still listed `architecture.md`, `package.json`, `README.md`, `server.js`, QA plan files, and QA result files. Logs still showed architect, developer, QA, and both QA execution success entries. Projects still listed Hello Factory and both tasks with status pending. Agents showed architect, developer, and QA succeeded and DevOps idle for the generated task. Workflows showed no workflow yet for that task. Dashboard health showed status `ok`, and current tasks listed both pending tasks. At a 390 by 844 viewport, the Tests page showed the failed latest result and the earlier passed execution, and `scrollWidth` equalled `clientWidth` at 390. `GET /health` and the dashboard proxy both returned status `ok`. The empty task QA execution listing returned no runs.
- Files changed:
  - `apps/dashboard/package.json`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/TestResultsPanel.tsx`
  - `apps/dashboard/src/testResults.ts`
  - `apps/dashboard/src/testResults.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 8.6: Show test results on the dashboard` (`9444a98`). The verification API and dashboard were stopped afterward, and the verification database and workspace were removed.

## TASK 8.7 — Show Docker image information on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: Added a Docker page to the dashboard. It lists projects and tasks, then shows stored Docker build information for the selected task. The latest build shows status, recorded time, image tag, image id, and build log. Earlier builds are listed with their time, status, and image tag. A failed build without an image is kept and shown with its errors. A task with no stored builds shows that none exist yet. Deployment approval controls are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 132 of 132 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 33 of 33, and the dashboard build passed. The dashboard at `http://127.0.0.1:3801` showed Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, and Docker navigation. Selecting Hello Factory and the generated Hello World task showed latest status `succeeded`, recorded `2026-12-10T09:09:55.537Z`, image tag `maigha-factory-89216d61-0ef5-414f-9d81-3a986eb74a43:latest`, image id `sha256:df86272e85139f726b35ee11eec6a1438a40d41ee2436828976e13730b7ead6b`, the Docker build log, and earlier build `2026-12-10T09:09:44.650Z · succeeded · maigha-factory-89216d61-0ef5-414f-9d81-3a986eb74a43:latest`. Selecting Empty docker task showed `No Docker image information yet for Empty docker task.` Tests still showed no test results yet for the generated task. Artifacts listed `.dockerignore`, `architecture.md`, `docker-build.json`, `docker-build.log`, `Dockerfile`, `package.json`, `README.md`, and `server.js`. Projects still listed Hello Factory as draft. Dashboard health showed status `ok`, and current tasks listed both pending tasks. At a 390 by 844 viewport, the Docker page showed the image tag, image id, and earlier builds, and `scrollWidth` equalled `clientWidth` at 390. `GET /health` and the dashboard proxy both returned status `ok`. The empty task Docker build listing returned no runs. The verification image was removed afterward.
- Files changed:
  - `apps/dashboard/package.json`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/DockerImagesPanel.tsx`
  - `apps/dashboard/src/dockerImages.ts`
  - `apps/dashboard/src/dockerImages.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 8.7: Show Docker image information on the dashboard` (`b1e6331`). The verification API and dashboard were stopped afterward, and the verification database and workspace were removed.

## TASK 8.8 — Show deployment approval controls on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: Added a Deployments page to the dashboard. It lists projects and tasks, then shows the selected task's workflow state, approval status, and whether approval is required. Approve deployment and Reject deployment are available while the workflow is waiting at `HUMAN_APPROVAL` and has not been approved. A rejection keeps deployment blocked. After approval, Continue deployment runs the workflow through deployment and completion. A workflow that is not waiting for approval shows that approval is available only at `HUMAN_APPROVAL`. A task with no workflow shows that none exists yet. Workflow execution from the dashboard is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 132 of 132 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 37 of 37, and the dashboard build passed. The dashboard at `http://127.0.0.1:3801` showed Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, and Deployments navigation. Selecting Hello Factory and Approval waiting task showed current state `HUMAN_APPROVAL`, approval `pending`, approval required `yes`, workflow `1bcba115-c494-4626-9b81-c45445475e3e`, and the Approve deployment and Reject deployment buttons. Reject deployment changed approval to `rejected` and showed `Deployment remains blocked until the workflow is approved.` `POST /workflows/1bcba115-c494-4626-9b81-c45445475e3e/advance` then returned HTTP 409. Approve deployment changed approval to `approved`, approval required to `no`, and showed Continue deployment with `Deployment is approved and can continue.` Continue deployment changed the state to `COMPLETED` and showed `Deployment finished and the workflow is completed.` Workflow history recorded `rejected`, `approved`, `advanced:DEPLOYMENT`, and `advanced:COMPLETED`. Early workflow task showed state `TASK_CREATED`, approval `none`, and no approval buttons. No workflow task showed `No workflow yet for No workflow task.` Workflows showed the completed task at `COMPLETED` with approval `approved` and progress 100%. Docker showed latest status `succeeded` and image tag `maigha-factory-f391ec97-e8a4-4be2-aeea-090ea9403af7:latest`. Projects still listed Hello Factory as draft. Dashboard health showed status `ok`. Current tasks listed No workflow task with no workflow, Early workflow task at `TASK_CREATED`, and Approval waiting task at `COMPLETED`. The generated application on port 3802 returned HTTP 200 and Hello Maigha AI Factory. Docker health recorded healthy `true` and greetingFound `true`. At a 390 by 844 viewport, the Deployments page showed the completed approval state, and `scrollWidth` equalled `clientWidth` at 390. `GET /health` and the dashboard proxy both returned status `ok`. The verification container and image were removed afterward.
- Files changed:
  - `apps/dashboard/package.json`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/DeploymentsPanel.tsx`
  - `apps/dashboard/src/approvals.ts`
  - `apps/dashboard/src/approvals.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 8.8: Show deployment approval controls on the dashboard` (`c0971a6`). The verification API and dashboard were stopped afterward, and the verification database and workspace were removed.

## TASK 8.9 — Operate workflow execution from the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: Added workflow execution controls to the Workflows page. A task with no workflow can create and execute one. An existing unfinished workflow can be executed. Execution runs architecture, development, testing, Docker build, and container verification, then stops at `HUMAN_APPROVAL`. The page shows the execution status and each step. Execution stays unavailable while approval is waiting. After approval, execution can continue through deployment and completion. A completed workflow shows that execution is already completed. Milestone 8 acceptance passed because the complete agent workflow can be operated from the dashboard.
- Evidence: `npm run typecheck` passed. `npm test` passed 132 of 132 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. The dashboard at `http://127.0.0.1:3801` showed Workflows with the instruction to view progress and execute the workflow. Selecting Hello Factory and Dashboard execution task showed `No workflow yet for Dashboard execution task.` with Create workflow and Create and execute workflow. Create and execute workflow showed execution status `waiting_for_approval`, `Workflow execution stopped at human approval.`, and steps `ARCHITECTURE · advance`, `ARCHITECTURE · architect`, `DEVELOPMENT · developer`, `TESTING · qa`, `DOCKER_BUILD · devops`, `CONTAINER_TEST · container-test`, and `HUMAN_APPROVAL · wait-for-approval`. The workflow `4b892502-3155-485c-ab9b-2d191c16d7a1` was at `HUMAN_APPROVAL` with approval `pending` and progress 75%. Existing workflow task started at `TASK_CREATED` with Execute workflow, then showed the same waiting result at `HUMAN_APPROVAL` for workflow `b2d94ac7-09fc-4de9-a1a4-e5a66f2da75d`. Deployments showed the executed task at `HUMAN_APPROVAL` with approval `pending`. Approve deployment changed approval to `approved`. Workflows then offered Execute workflow, which showed execution status `completed`, `Workflow execution completed.`, steps `DEPLOYMENT · advance` and `COMPLETED · deploy`, state `COMPLETED`, approval `approved`, and progress 100%. History recorded `approved`, `advanced` to `DEPLOYMENT`, and `advanced` to `COMPLETED`. No workflow task still showed `No workflow yet for No workflow task.` and its workflow read returned HTTP 404. Agents showed architect, developer, QA, and DevOps as `succeeded` for the completed task. Docker showed latest status `succeeded`, recorded `2026-12-10T09:17:54.345Z`, image tag `maigha-factory-78b4d0c9-611b-41e6-83bb-432000974d3b:latest`, and image id `sha256:98f6ab8107682e724bff314f104ab920777996f06659a630bacf0808fdfe9ba5`. Tests showed latest result `passed`, recorded `2026-12-10T09:17:51.430Z`, with both cases passed. Logs showed architect, developer, QA, repair, DevOps, and Docker success entries. Artifacts listed the generated workspace and agent files, including `architecture.md` and `server.js`. Projects listed Hello Factory as draft. Dashboard health showed status `ok`. Current tasks listed No workflow task with no workflow, Existing workflow task at `HUMAN_APPROVAL`, and Dashboard execution task at `COMPLETED`. Deployments showed the completed task at `COMPLETED` with approval `approved`. The generated application on port 3802 returned HTTP 200 and Hello Maigha AI Factory. Docker health recorded healthy `true` and greetingFound `true`. At a 390 by 844 viewport, the Workflows page showed the completed workflow, and `scrollWidth` equalled `clientWidth` at 390. `GET /health` and the dashboard proxy both returned status `ok`. The verification containers and images were removed afterward.
- Files changed:
  - `apps/dashboard/package.json`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/WorkflowsPanel.tsx`
  - `apps/dashboard/src/workflowExecution.ts`
  - `apps/dashboard/src/workflowExecution.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 8.9: Operate workflow execution from the dashboard` (`483d7d6`). The verification API and dashboard were stopped afterward, and the verification database and workspace were removed.

## TASK 9.1 — Integrate GitHub repositories

- Date: 2026-12-10
- Result: Passed
- Summary: Added GitHub repository integration. `GET /github/status` reports the configured owner, whether a token is set, and the authenticated login, without returning the token. `GET /github/repositories` lists repositories for `GITHUB_OWNER`. `POST /projects/:id/github` links an existing repository after confirming it exists. `POST /projects/:id/github/create` creates a repository, private by default, and stores the link. `GET /projects/:id/github` returns the stored repository. A second link returns `github_already_linked`. Feature branches are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 142 of 142 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. `GET /github/status` returned owner `MaighaInc`, tokenConfigured `true`, login `potlurisuresh`, and ready `true`, with no token field. `GET /github/repositories` returned 28 repositories, including `MaighaInc/MaighaAgentFactory`. Project `788dfbe2-49f8-45a2-8b5e-b7fab80e4e68` returned HTTP 404 with `github_not_linked` before linking. Linking `MaighaInc/MaighaAgentFactory` returned HTTP 201 with htmlUrl `https://github.com/MaighaInc/MaighaAgentFactory`, defaultBranch `main`, and private `false`. The same link was returned by GET. A second link returned HTTP 409 with `github_already_linked`. Creating repository `maigha-factory-task-91-verify` for project `8c098392-bae0-4d6e-ba40-43a72294b03a` returned HTTP 201 with fullName `MaighaInc/maigha-factory-task-91-verify`, defaultBranch `main`, and private `true`. `gh repo view` confirmed that repository is private with default branch `main`. Linking missing repository `maigha-factory-missing-repo-91` returned HTTP 404 with `github_repository_not_found`. After restart, both stored links were still returned. `GET /health` returned status `ok`. The temporary repository could not be deleted because the GitHub login does not have the `delete_repo` scope, so `MaighaInc/maigha-factory-task-91-verify` remains as a private repository.
- Files changed:
  - `.env.example`
  - `package.json`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/github/client.ts`
  - `src/github/client.test.ts`
  - `src/github/validation.ts`
  - `src/github/validation.test.ts`
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 9.1: Integrate GitHub repositories` (`c08024d`). The verification API was stopped afterward, and the verification database and workspace were removed.

## TASK 9.2 — Publish generated work on a feature branch

- Date: 2026-12-10
- Result: Passed
- Summary: Published generated task work to the linked GitHub repository on `feature/<taskId>`. The local workspace remains on `feature/generated-application`. `POST /projects/:id/tasks/:taskId/github/branch` pushes the current HEAD and stores the branch, commit, and remote URL. `GET /projects/:id/tasks/:taskId/github/branch` returns that record. The token is not stored in the remote URL. An unlinked project returns `github_not_linked`. A task without a generated workspace returns `workspace_required`. A task that has not been published returns `branch_not_published`. Pull requests are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 145 of 145 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. Publishing before a repository link returned HTTP 409 with `github_not_linked`. Project `32948576-18f3-44b4-b715-2e6c341c9e50` was linked to private repository `MaighaInc/maigha-factory-task-91-verify`. Publishing before the workspace existed returned HTTP 409 with `workspace_required`. After the Developer Agent succeeded, GET before publish returned HTTP 404 with `branch_not_published`. The first HTTPS push used bearer authentication and returned HTTP 502 with `github_push_failed` because GitHub rejected the credentials. Push authentication was changed to HTTPS basic credentials with `x-access-token`, and the API was restarted. Publishing task `1bcb90b9-c0a1-450c-9b75-3d542ea3ac6a` then returned HTTP 200 with branch `feature/1bcb90b9-c0a1-450c-9b75-3d542ea3ac6a`, commit `0ffe942bad1b721f97b97e7711962a7be141c119`, and remote URL `https://github.com/MaighaInc/maigha-factory-task-91-verify.git`. GET returned the same stored record. GitHub reported that branch at the same commit, and `server.js` on that branch contains `Hello Maigha AI Factory`. The repository remained private with default branch `main`. After restart, the stored branch record was still returned and did not include a token. `GET /health` returned status `ok`. `GET /github/status` returned tokenConfigured `true` and ready `true`, with no token field. The private verification repository and its published branch remain because the GitHub login cannot delete repositories.
- Files changed:
  - `.env.example`
  - `package.json`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/projects/store.ts`
  - `src/projects/workspace-git.ts`
  - `src/projects/workspace-branch.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 9.2: Publish generated work on a feature branch` (`35f1907`). The verification API was stopped afterward, and the verification database and workspace were removed.

## TASK 9.3 — Open a pull request for a published feature branch

- Date: 2026-12-10
- Result: Passed
- Summary: Opened a pull request for a published feature branch. `POST /projects/:id/tasks/:taskId/github/pull-request` bases `feature/<taskId>` on the linked repository default branch, pushes that branch, opens a pull request into the default branch, and stores the number, title, URL, state, head, base, and commit. `GET /projects/:id/tasks/:taskId/github/pull-request` returns that record. A second POST returns the stored pull request. An unlinked project returns `github_not_linked`. A task whose branch has not been published returns `branch_not_published`. A task with no stored pull request returns `pull_request_not_found`. Docker registry support is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 147 of 147 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. Opening a pull request before a repository link returned HTTP 409 with `github_not_linked`. Project `d4628ba9-e173-4ccb-b688-a1a963eb9bfd` was linked to private repository `MaighaInc/maigha-factory-task-91-verify`. Opening a pull request before the branch was published returned HTTP 409 with `branch_not_published`. GET before a pull request existed returned HTTP 404 with `pull_request_not_found`. After the Developer Agent succeeded, task `88544538-a163-449c-8512-aa7eade0d1d8` was published on `feature/88544538-a163-449c-8512-aa7eade0d1d8`. Opening the pull request returned HTTP 201 with number `1`, state `open`, head `feature/88544538-a163-449c-8512-aa7eade0d1d8`, base `main`, commit `c0f08e5963169388a4aed1842162c9df9f5ef54e`, and URL `https://github.com/MaighaInc/maigha-factory-task-91-verify/pull/1`. GET returned the same stored record, and a second POST returned HTTP 200 with the same pull request. GitHub reported pull request 1 open from that head into `main` at the same commit. The pull request files included `server.js`, and `server.js` on the feature branch contains `Hello Maigha AI Factory`. The compare result was ahead by 1 and behind by 0, with merge base `e6edbc609f7da46afafe1ac8d6b6ad9c6904e12b` matching `main`. `server.js` was not present on `main`. The repository remained private with default branch `main`. After restart, the stored pull request was still returned and did not include a token. `GET /health` returned status `ok`. `GET /github/status` returned tokenConfigured `true` and ready `true`, with no token field. Pull request 1 was closed after verification. The private verification repository and its feature branches remain because the GitHub login cannot delete repositories.
- Files changed:
  - `src/github/client.ts`
  - `src/github/client.test.ts`
  - `src/projects/store.ts`
  - `src/projects/workspace-git.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 9.3: Open a pull request for a published feature branch` (`7385e50`). The verification API was stopped afterward, and the verification database and workspace were removed.

## TASK 9.4 — Add Docker registry support

- Date: 2026-12-10
- Result: Passed
- Summary: Added Docker registry support. `POST /projects/:id/tasks/:taskId/docker/push` tags a successfully built application image for `DOCKER_REGISTRY` and pushes it. `GET /projects/:id/tasks/:taskId/docker/push` returns the stored registry, source image, registry image, image id, and digest. A task without a successful image build returns `image_required`. A missing registry returns `registry_unavailable`. A task with no stored push returns `registry_push_not_found`. Registry credentials are not stored in the push record. Staging deployment is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 153 of 153 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. A local registry ran on `127.0.0.1:3803`. Pushing before an image build returned HTTP 409 with `image_required`. GET before a push existed returned HTTP 404 with `registry_push_not_found`. After the Developer Agent and DevOps Agent succeeded, task `a92463dd-7638-421e-bb8a-edc08ed1618f` built image `maigha-factory-a92463dd-7638-421e-bb8a-edc08ed1618f:latest` with id `sha256:b19558298f4c2336a548c69c069de6c06cc0294637678be196a2f77b786878ae`. The push returned HTTP 200 with registry `127.0.0.1:3803`, registry image `127.0.0.1:3803/maigha-factory-a92463dd-7638-421e-bb8a-edc08ed1618f:latest`, the same image id, and digest `127.0.0.1:3803/maigha-factory-a92463dd-7638-421e-bb8a-edc08ed1618f@sha256:b19558298f4c2336a548c69c069de6c06cc0294637678be196a2f77b786878ae`. GET returned the same stored record and did not include a password. The registry listed tag `latest` for `maigha-factory-a92463dd-7638-421e-bb8a-edc08ed1618f`. Pulling that registry image returned digest `sha256:b19558298f4c2336a548c69c069de6c06cc0294637678be196a2f77b786878ae`. After restart, the stored push record was still returned. `GET /health` returned status `ok`.
- Files changed:
  - `.env.example`
  - `package.json`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/projects/docker-registry.ts`
  - `src/projects/docker-registry.test.ts`
  - `src/projects/store.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 9.4: Add Docker registry support` (`dedc73c`). The verification API and local registry were stopped afterward, the verification images were removed, and the verification database and workspace were removed. Local registry port 3803 was recorded in `E:\MaiGit\docs\LOCAL_PORT_MAPPING.md`, which is outside this repository.

## TASK 9.5 — Add staging deployment

- Date: 2026-12-10
- Result: Passed
- Summary: Added approval-controlled staging deployment. `POST /projects/:id/tasks/:taskId/deploy/staging` starts a staging container after the workflow is approved. It uses the pushed registry image when one exists, otherwise the built image. `GET /projects/:id/tasks/:taskId/deploy/staging` returns the stored container, image, host port, and running state. Deployment before approval returns `approval_required`. A rejected workflow stays blocked. A task with no stored deployment returns `staging_deployment_not_found`. Deployment verification is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 157 of 157 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. GET before a deployment existed returned HTTP 404 with `staging_deployment_not_found`. Staging deployment before approval returned HTTP 409 with `approval_required`. After generation, build, and push, workflow `d3eafc57-c169-4ab4-9df5-8676fe2f34af` for task `1cab1d22-f49c-47f3-9d54-a96e7f9a59fd` waited at `HUMAN_APPROVAL` with approval `pending`. Staging deployment while approval was pending returned HTTP 409 with `approval_required`. After approval, staging deployment returned HTTP 200 with container `maigha-factory-staging-1cab1d22-f49c-47f3-9d54-a96e7f9a59fd`, image `127.0.0.1:3803/maigha-factory-1cab1d22-f49c-47f3-9d54-a96e7f9a59fd:latest`, host port `3804`, and running `true`. GET returned the same stored record. The staging application on `127.0.0.1:3804` returned HTTP 200 and Hello Maigha AI Factory. Docker reported the staging container running and published on `127.0.0.1:3804`. After restart, the stored deployment was still returned, and the staging application still served Hello Maigha AI Factory. `GET /health` returned status `ok`.
- Files changed:
  - `.env.example`
  - `package.json`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/projects/docker-staging.ts`
  - `src/projects/docker-staging.test.ts`
  - `src/projects/store.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 9.5: Add staging deployment` (`967b9f9`). The verification API, staging container, verification container, and local registry were stopped afterward, the verification images were removed, and the verification database and workspace were removed. Staging port 3804 was recorded in `E:\MaiGit\docs\LOCAL_PORT_MAPPING.md`, which is outside this repository.

## TASK 9.6 — Add deployment verification

- Date: 2026-12-10
- Result: Passed
- Summary: Added staging deployment verification. `POST /projects/:id/tasks/:taskId/deploy/staging/verify` checks that the staging container is running and that the deployed application serves Hello Maigha AI Factory, then stores the container, host port, running state, status code, response body, greeting result, and healthy result. `GET /projects/:id/tasks/:taskId/deploy/staging/verify` returns that record. Verification before a staging deployment returns `staging_deployment_required`. A task with no stored verification returns `deployment_verification_not_found`. A stopped staging container is recorded as unhealthy. Deployment history is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 158 of 158 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. GET before a verification existed returned HTTP 404 with `deployment_verification_not_found`. Verification before a staging deployment returned HTTP 409 with `staging_deployment_required`. After generation, build, push, approval, and staging deployment, task `aad39259-319d-4acd-948f-7e5437bb9ff3` was deployed as `maigha-factory-staging-aad39259-319d-4acd-948f-7e5437bb9ff3` on host port `3804` from image `127.0.0.1:3803/maigha-factory-aad39259-319d-4acd-948f-7e5437bb9ff3:latest`. Verification returned HTTP 200 with running `true`, statusCode `200`, greetingFound `true`, healthy `true`, and body containing Hello Maigha AI Factory. GET returned the same stored record. Docker reported the staging container running and published on `127.0.0.1:3804`. After restart, the stored healthy verification was still returned. `GET /health` returned status `ok`. After the staging container was stopped, verification returned HTTP 502 with running `false` and healthy `false`, and GET returned that stored result.
- Files changed:
  - `src/projects/docker-verify.ts`
  - `src/projects/store.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 9.6: Add deployment verification` (`7d60d4c`). The verification API, staging container, verification container, and local registry were stopped afterward, the verification images were removed, and the verification database and workspace were removed.

## TASK 9.7 — Add deployment history

- Date: 2026-12-10
- Result: Passed
- Summary: Recorded deployment history when a registry push, staging deployment, or deployment verification is stored. Events are `registry_pushed`, `staging_deployed`, and `deployment_verified`, with status `succeeded` or `failed`. `GET /projects/:id/tasks/:taskId/deploy/history` returns the task events in stored order. `GET /projects/:id/deploy/history` returns the project events. A task or project with no deployment events returns an empty list.
- Evidence: `npm run typecheck` passed. `npm test` passed 159 of 159 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. GET history for a missing project and for a missing task returned HTTP 404 with `not_found`. Project `3c39c22f-0133-4d34-9d81-ea2e09c91c3c` was linked to private repository `MaighaInc/maigha-factory-task-91-verify`. Task `7cda376c-e606-4105-82b3-60b25fcac321` started with empty task and project history. Workflow `eb96946e-6efe-4fab-a209-22f45ed4edbd` executed architecture, development, testing, Docker build, and container verification, then waited at `HUMAN_APPROVAL` with approval `pending`. Staging deployment while approval was pending returned HTTP 409 with `approval_required`. The generated work was published on `feature/7cda376c-e606-4105-82b3-60b25fcac321` at commit `989a32a9399aa941f043f2f980eeb77e67382160`. Pull request 2 opened from that branch into `main`, and `server.js` on the feature branch contains Hello Maigha AI Factory. The registry push returned HTTP 200 for `127.0.0.1:3803/maigha-factory-7cda376c-e606-4105-82b3-60b25fcac321:latest` with digest `127.0.0.1:3803/maigha-factory-7cda376c-e606-4105-82b3-60b25fcac321@sha256:683bf05bc1a5daf4aab7422c41e5a602209f1b72188b3b049f6fe0c21a1703be`, and history then contained one `registry_pushed` event with status `succeeded`. After approval, staging deployment returned HTTP 200 with container `maigha-factory-staging-7cda376c-e606-4105-82b3-60b25fcac321`, image `127.0.0.1:3803/maigha-factory-7cda376c-e606-4105-82b3-60b25fcac321:latest`, host port `3804`, and running `true`. The staging application on `127.0.0.1:3804` returned HTTP 200 and Hello Maigha AI Factory. Verification returned HTTP 200 with running `true`, statusCode `200`, greetingFound `true`, and healthy `true`. Task history then listed `registry_pushed`, `staging_deployed`, and `deployment_verified`, all `succeeded`, and project history listed the same events. After approval, workflow execution continued through `DEPLOYMENT` and finished in `COMPLETED`. After restart, the same three history events were still returned. `GET /health` returned status `ok`. `GET /github/status` returned tokenConfigured `true` and ready `true`, with no token field. After the staging container was stopped, verification returned HTTP 502 with running `false` and healthy `false`, and history recorded a fourth `deployment_verified` event with status `failed`. Pull request 2 was closed after verification. The private verification repository and its feature branches remain because the GitHub login cannot delete repositories. Milestone 9 acceptance passed: the platform delivered a complete, tested application through an approval-controlled deployment workflow.
- Files changed:
  - `src/projects/store.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 9.7: Add deployment history` (`253d1aa`). The verification API, staging container, verification container, and local registry were stopped afterward, the verification images were removed, and the verification database and workspace were removed.

## TASK 10.1 — Manage multiple project workspaces

- Date: 2026-12-10
- Result: Passed
- Summary: Listed isolated generated workspaces for multiple projects. `GET /projects/:id/workspaces` returns that project's task workspaces. `GET /workspaces` returns workspaces across projects. Each entry includes the project id, task id, workspace path, file count, and whether Git is initialized. A project with no generated workspace returns an empty list. A missing project returns `not_found`. Parallel task execution is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 161 of 161 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. GET workspaces for a missing project returned HTTP 404 with `not_found`. Project `946771a9-4c7b-4ef1-8971-588b94c20987` returned an empty workspace list. `GET /workspaces` returned an empty list before generation. After the Developer Agent succeeded, project `64160e8c-9ed7-4aa8-8f82-316593f0de9c` listed task `9a26afa5-4c1c-446b-b7af-101cfe29982f` with fileCount `3` and gitInitialized `true`, at `data/task-10-1-workspaces/64160e8c-9ed7-4aa8-8f82-316593f0de9c/9a26afa5-4c1c-446b-b7af-101cfe29982f`. Project `cd443649-c38b-4070-8ec6-cabf847cc8e5` listed task `b7b11624-5e3e-4e53-ade9-61d5edd2f7ea` with fileCount `3` and gitInitialized `true`, at `data/task-10-1-workspaces/cd443649-c38b-4070-8ec6-cabf847cc8e5/b7b11624-5e3e-4e53-ade9-61d5edd2f7ea`. Each project listing contained only that project's task. `GET /workspaces` returned both workspaces. Both `server.js` files contain Hello Maigha AI Factory, and each task workspace listed `package.json`, `README.md`, and `server.js`. After restart, both project listings and the combined listing were still returned. `GET /health` returned status `ok`.
- Files changed:
  - `src/projects/workspace.ts`
  - `src/projects/workspace.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 10.1: Manage multiple project workspaces` (`c1b3c3c`). The verification API was stopped afterward, and the verification database and workspace were removed.

## TASK 10.2 — Add parallel task execution

- Date: 2026-12-10
- Result: Passed
- Summary: Executed workflows for multiple projects in parallel. `POST /workflows/execute` accepts a non-empty list of unique workflow ids and runs those workflows at the same time. Concurrent generated applications and containers use separate host ports. `GET /workflows/executions` returns the workflow ids that are currently running. A workflow that is already executing returns `execution_in_progress`. An empty list or duplicate ids return `invalid_workflow_execution`. A missing workflow returns `not_found`. Agent resource management is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 166 of 166 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. An empty workflow list and duplicate ids returned HTTP 400 with `invalid_workflow_execution`. A missing workflow returned HTTP 404 with `not_found`. `GET /workflows/executions` returned an empty list before execution. Workflow `fb18a5d0-7b21-4462-a1b8-23ece949984f` for project `fe59db3b-daef-4e9c-bc56-562487a179eb` and workflow `3ca483e6-7bbb-4059-8776-5b4ec37449e4` for project `be57aaba-8fe5-4b99-8204-ec4eccaae706` were executed together. While they were running, `GET /workflows/executions` returned both workflow ids, and a second execute of the first workflow returned HTTP 409 with `execution_in_progress`. Parallel execution returned HTTP 200 in 5278 ms. Both workflows waited at `HUMAN_APPROVAL` with approval `pending`, and each completed architecture, development, testing, Docker build, and container verification. Task `6d0d2c53-9613-4655-8fd4-ab67335444b4` ran container `maigha-factory-6d0d2c53-9613-4655-8fd4-ab67335444b4` on host port `3802`. Task `99556ef7-6487-4340-be6c-235f39bf0551` ran container `maigha-factory-99556ef7-6487-4340-be6c-235f39bf0551` on host port `59060`. Both containers were running together, and each returned HTTP 200 with Hello Maigha AI Factory. Both workspaces listed fileCount `5` and gitInitialized `true`, and both `server.js` files contain Hello Maigha AI Factory. After execution, the running list was empty. After restart, both workflows were still at `HUMAN_APPROVAL` with approval `pending`, and both workspaces were still listed. `GET /health` returned status `ok`.
- Files changed:
  - `package.json`
  - `src/projects/generated-port.ts`
  - `src/projects/generated-port.test.ts`
  - `src/workflow/parallel.ts`
  - `src/workflow/parallel.test.ts`
  - `src/workflow/execute.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 10.2: Add parallel task execution` (`4e92243`). The verification API and containers were stopped afterward, the verification images were removed, and the verification database and workspace were removed.

## TASK 10.3 — Add agent resource management

- Date: 2026-12-10
- Result: Passed
- Summary: Tracked agent resource allocations while agents run. `GET /agents/resources` returns each registered agent with status `idle` or `busy`, active allocation count, completed allocation count, and the project and task currently using it. `GET /agents/:id/resources` returns one agent. An unknown agent returns `not_found`. Allocations are released when the agent work finishes, including when it fails. Allocations left active by a previous process are released when the store opens. An execution queue is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 170 of 170 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. `GET /agents/resources` initially returned architect, developer, qa, and devops as idle with activeCount `0` and completedCount `0`. An unknown agent returned HTTP 404 with `not_found`. After two requirements, architect completedCount was `2` and status was idle. Workflow `4a0fbca8-0520-4d1d-a059-344859967ea3` for project `dbf6ff36-ef37-493d-95b2-5967b49ff19b` and workflow `3599e64d-a511-422d-88db-4fb42205402b` for project `1d68d596-2b6a-4671-869f-5bde3932476d` were executed together. While they ran, resource snapshots showed QA busy with activeCount `2`, allocated to tasks `dbb0ddf0-4b08-48c9-ac88-17c2f1b73999` and `16f863f3-935c-49da-9482-0518d5e5478c`. Busy snapshots also included the DevOps agent. Parallel execution returned HTTP 200 in 5800 ms. Both workflows waited at `HUMAN_APPROVAL` with approval `pending`. After execution, every agent was idle with activeCount `0`. Completed counts were architect `4`, developer `2`, qa `2`, and devops `4`. After restart, those completed counts were still returned and every agent remained idle. Both workflows were still at `HUMAN_APPROVAL`. `GET /health` returned status `ok`.
- Files changed:
  - `package.json`
  - `src/agents/resources.ts`
  - `src/agents/resources.test.ts`
  - `src/projects/store.ts`
  - `src/workflow/execute.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 10.3: Add agent resource management` (`0bbeeed`). The verification API and containers were stopped afterward, the verification images were removed, and the verification database and workspace were removed.

## TASK 10.4 — Add an execution queue

- Date: 2026-12-10
- Result: Passed
- Summary: Queued workflow executions and processed them in submission order. `POST /workflows/queue` accepts one workflow id or a list of unique workflow ids and stores them as queued. `GET /workflows/queue` returns the queue in submission order. `GET /workflows/queue/:id` returns one item. `POST /workflows/queue/process` runs the next queued workflow, and `{ "all": true }` runs the remaining queued workflows in order. An empty list returns `invalid_workflow_queue`. A missing workflow or queue item returns `not_found`. A workflow that is already queued or running returns `queue_item_active`. Queue items left running by a previous process return to queued when the store opens. Concurrency controls are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 174 of 174 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. `GET /workflows/queue` initially returned an empty list. An empty workflow list returned HTTP 400 with `invalid_workflow_queue`. A missing workflow and a missing queue item returned HTTP 404 with `not_found`. Workflow `3b9b92b8-1925-48d2-82c3-c8cf85c27ac5` for project `7a237df3-4feb-4dbd-9845-157daf168bab` and workflow `9695e4c0-d433-4ec9-b29c-16d70cc4a4f6` for project `5bcfe2b0-aa48-4c1a-bfed-315bcbba243c` were queued in that order, both with status `queued`. Queueing the first workflow again returned HTTP 409 with `queue_item_active`. After restart, both items were still queued in the same order. Processing the next item completed queue item `17314515-2395-4f3b-a396-588b1a5ee3c3` for the first workflow with resultStatus `waiting_for_approval`, and left the second item queued. The first workflow was at `HUMAN_APPROVAL` with approval `pending`, and the second workflow was still at `TASK_CREATED`. Processing the remaining items completed queue item `441c70c5-9ffd-4f2a-905c-54e10e655a9e` for the second workflow with resultStatus `waiting_for_approval`. The second workflow was then at `HUMAN_APPROVAL` with approval `pending`. GET of the first queue item returned status `completed`. Processing an empty queue returned an empty processed list. After restart, both queue items were still completed with resultStatus `waiting_for_approval`, and both workflows were still at `HUMAN_APPROVAL`. `GET /health` returned status `ok`.
- Files changed:
  - `package.json`
  - `src/projects/store.ts`
  - `src/workflow/queue.ts`
  - `src/workflow/queue.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 10.4: Add an execution queue` (`ed1506f`). The verification API and containers were stopped afterward, the verification images were removed, and the verification database and workspace were removed.

## TASK 10.5 — Add concurrency controls

- Date: 2026-12-10
- Result: Passed
- Summary: Limited concurrent workflow execution. `MAX_CONCURRENT_WORKFLOWS` defaults to 2 and accepts an integer from 1 to 32. An invalid value is rejected when configuration loads. `GET /workflows/concurrency` returns `maxConcurrent`, `running`, `available`, and `workflowIds`. Starting work that would exceed the limit returns `concurrency_limit_reached`. A workflow that is already running still returns `execution_in_progress`. Queue processing that cannot start because the limit is reached leaves the item queued and returns `concurrency_limit_reached`. Cost and token monitoring is left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 178 of 178 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. With `MAX_CONCURRENT_WORKFLOWS=1`, `GET /workflows/concurrency` returned maxConcurrent 1, running 0, and available 1. A parallel request for workflows `84c9a732-e538-4f2e-a51e-508004d81a84` and `ec809d3e-3ece-4d65-a788-b8e82ee45bf4` returned HTTP 409 with `concurrency_limit_reached`. While workflow `f966275a-2314-4c8d-be1b-ec620ead7dbd` was running, concurrency reported running 1, available 0, and that workflow id. Executing the same running workflow again returned HTTP 409 with `execution_in_progress`. Executing the second workflow returned HTTP 409 with `concurrency_limit_reached`. Queue item `ace59c83-17f9-437b-b52f-0cee6edaf011` was created as queued, and processing it while the first workflow was running returned HTTP 409 with `concurrency_limit_reached` and left the item queued. The second workflow stayed at `TASK_CREATED`. The first workflow finished with HTTP 200, status `waiting_for_approval`, and state `HUMAN_APPROVAL`. Concurrency then returned running 0 and available 1. Processing the queue completed the queued item with resultStatus `waiting_for_approval`, and the second workflow reached `HUMAN_APPROVAL` with approval `pending`. Concurrency returned running 0 afterward. `GET /health` returned status `ok`.
- Files changed:
  - `.env.example`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/workflow/parallel.ts`
  - `src/workflow/parallel.test.ts`
  - `src/workflow/queue.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 10.5: Add concurrency controls` (`601ea15`). The verification API and containers were stopped afterward, the verification images were removed, and the verification database and workspace were removed.

## TASK 10.6 — Add cost and token monitoring

- Date: 2026-12-10
- Result: Passed
- Summary: Recorded model token usage and estimated cost. Each completion stores input tokens, output tokens, total tokens, and estimated cost. The mock provider estimates tokens from message and completion length. An OpenAI-compatible response uses reported token counts when they are present. `LLM_INPUT_COST_PER_MILLION` defaults to 0.15 and `LLM_OUTPUT_COST_PER_MILLION` defaults to 0.60. Invalid rates are rejected when configuration loads. `GET /usage` returns overall totals. `GET /usage/events` returns recorded events newest first. `GET /projects/:id/usage`, `GET /projects/:id/tasks/:taskId/usage`, and `GET /agents/:id/usage` return attributed totals. Agent calls are attributed to the project, task, and agent. A direct completion is recorded without that attribution. A missing project, task, or agent returns `not_found`. Agent performance metrics are left for a later task.
- Evidence: `npm run typecheck` passed. `npm test` passed 187 of 187 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. `GET /usage` initially returned requestCount 0, totalTokens 0, and estimatedCostUsd 0. `GET /usage/events` initially returned an empty list. A direct completion estimated 5 input tokens, 11 output tokens, and 16 total tokens. Project `2de9f049-2401-4294-90a5-6af475140a28` submitted a requirement and workflow `a7df773c-b2dd-4d0e-ae37-6c6bd69aa8a0` executed to `HUMAN_APPROVAL` with status `waiting_for_approval`. Overall usage then recorded 6 requests, 1195 input tokens, 666 output tokens, 1861 total tokens, and estimated cost 0.00057885. Project and task `6b2a10aa-4df5-409b-b31b-1e03709a6269` each recorded 5 requests, 1845 total tokens, and estimated cost 0.0005715. Architect usage recorded 2 requests and 486 tokens, developer usage recorded 1 request and 556 tokens, QA usage recorded 1 request and 496 tokens, and DevOps usage recorded 1 request and 307 tokens. The direct completion event had no project, task, or agent. A missing project, task, and agent each returned HTTP 404. After restart, overall usage still recorded 6 requests, 1861 total tokens, and estimated cost 0.00057885, and the project, task, and architect totals were unchanged. `GET /health` returned status `ok`.
- Files changed:
  - `.env.example`
  - `package.json`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/llm/types.ts`
  - `src/llm/mock-provider.ts`
  - `src/llm/openai-compatible-provider.ts`
  - `src/llm/usage.ts`
  - `src/llm/usage.test.ts`
  - `src/agents/resources.ts`
  - `src/agents/architect.test.ts`
  - `src/agents/qa.test.ts`
  - `src/agents/devops.test.ts`
  - `src/projects/store.ts`
  - `src/workflow/execute.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 10.6: Add cost and token monitoring` (`ae4d0a2`). The verification API and containers were stopped afterward, the verification images were removed, and the verification database and workspace were removed.

## TASK 10.7 — Add agent performance metrics

- Date: 2026-12-10
- Result: Passed
- Summary: Reported agent performance metrics from stored runs. `GET /agents/performance` returns metrics for the Architect, Developer, QA, and DevOps agents. `GET /agents/:id/performance` returns one agent. `GET /projects/:id/performance` and `GET /projects/:id/tasks/:taskId/performance` return metrics scoped to a project or task. Each agent reports run count, succeeded count, failed count, success rate, total duration, average duration, project count, task count, total tokens, estimated cost, last run time, and last status. QA metrics include test execution, failure reports, and repair cycles. DevOps metrics include Docker build, start, health, and log capture. A missing project, task, or agent returns `not_found`.
- Evidence: `npm run typecheck` passed. `npm test` passed 189 of 189 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. `GET /agents/performance` initially returned four agents with runCount 0, successRate 0, and lastRunAt null. Projects `cc4c9c50-ee98-4c5c-8633-7b694fc6f367` and `2a540b28-2d2a-4407-aabd-2347017a5a0e` were created, and workflows `8ba67a1c-efd1-4ade-a22c-b13cddeda98f` and `4be535ea-f7ef-4743-b7ce-df976f781ed9` executed in parallel to `HUMAN_APPROVAL` with status `waiting_for_approval`. Architect metrics recorded 4 runs, successRate 1, projectCount 2, taskCount 2, totalDurationMs 67, averageDurationMs 17, and 984 tokens. Developer metrics recorded 2 runs and 1118 tokens. QA metrics recorded 8 runs and 994 tokens. DevOps metrics recorded 10 runs and 614 tokens. Project `cc4c9c50-ee98-4c5c-8633-7b694fc6f367` architect metrics recorded 2 runs, projectCount 1, and taskCount 1. Task `805dabad-1cb4-4f36-82e2-0cff3ba1ac99` developer metrics recorded 1 run and taskCount 1. Each project workspace listing returned only that project's task workspace, and both workspaces had 5 files and Git initialized. A missing agent, project, and task each returned HTTP 404. After restart, both projects remained, both workflows were still at `HUMAN_APPROVAL`, both workspaces remained separate, and architect metrics still recorded 4 runs, successRate 1, and projectCount 2. `GET /health` returned status `ok`. Milestone 10 acceptance passed: Maigha Agent Factory can manage multiple software development projects.
- Files changed:
  - `package.json`
  - `src/agents/performance.ts`
  - `src/agents/performance.test.ts`
  - `src/projects/store.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 10.7: Add agent performance metrics` (`e220167`). The verification API and containers were stopped afterward, the verification images were removed, and the verification database and workspace were removed.

## TASK 11.1 — Write the architecture document

- Date: 2026-12-10
- Result: Passed
- Summary: Documented the implemented architecture in `docs/ARCHITECTURE.md`. The document describes the modular monolith, runtime processes and ports, module responsibilities, request flow, agents, workflow states, persistence, isolated workspaces, Docker and deployment, GitHub integration, monitoring, the dashboard, and system boundaries. The README links to the architecture document.
- Evidence: `docs/ARCHITECTURE.md` exists and names the API on port 3800, the dashboard on port 3801, generated applications on port 3802, local registry verification on port 3803, and staging deployments on port 3804. The referenced source locations exist: `src/index.ts`, `src/config.ts`, `src/server.ts`, `src/health.ts`, `src/projects/store.ts`, `src/projects/workspace.ts`, `src/projects/workspace-git.ts`, `src/llm/`, `src/agents/`, `src/workflow/`, `src/projects/docker-build.ts`, `src/github/`, and `apps/dashboard/`. The workflow states in the document match `src/workflow/states.ts`: `TASK_CREATED`, `ARCHITECTURE`, `DEVELOPMENT`, `TESTING`, `DOCKER_BUILD`, `CONTAINER_TEST`, `HUMAN_APPROVAL`, `DEPLOYMENT`, and `COMPLETED`. `npm run typecheck` passed. `npm test` passed 189 of 189 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed.
- Files changed:
  - `docs/ARCHITECTURE.md`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 11.1: Write the architecture document` (`db147f8`).

## TASK 11.2 — Write the technology decisions document

- Date: 2026-12-10
- Result: Passed
- Summary: Documented the chosen technologies in `docs/TECHNOLOGY_DECISIONS.md`. The document records the platform, backend, persistence, agent and model, dashboard, source control, delivery, and development tool decisions, including the current workflow engine, the unused LangGraph.js preference, and Docker CLI control in place of a Compose deployment file. The README links to the technology decisions document.
- Evidence: `docs/TECHNOLOGY_DECISIONS.md` exists and names Node.js 22 or later, TypeScript strict mode, `node:http`, `node:sqlite`, SQLite, the mock and OpenAI-compatible providers, React 19, Vite 8, Tailwind CSS 4, Git, GitHub, and Docker Desktop. Those choices match `package.json` engines `>=22`, `tsconfig.json` strict mode, `src/server.ts` `node:http`, `src/projects/store.ts` `node:sqlite`, dashboard dependencies React 19, Vite 8, and Tailwind CSS 4, and the absence of LangGraph.js and a Compose file. `npm run typecheck` passed. `npm test` passed 189 of 189 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed.
- Files changed:
  - `docs/TECHNOLOGY_DECISIONS.md`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 11.2: Write the technology decisions document` (`69ee656`).

## TASK 11.3 — Write the agent specifications document

- Date: 2026-12-10
- Result: Passed
- Summary: Documented the registered agents in `docs/AGENT_SPECIFICATIONS.md`. The document describes the shared run result, the Architect, Developer, QA, and DevOps agents, QA supporting steps, Docker supporting runs, resource tracking, usage, performance metrics, and agent limits. The README links to the agent specifications document.
- Evidence: `docs/AGENT_SPECIFICATIONS.md` exists and names agent ids `architect`, `developer`, `qa`, and `devops`, plus supporting ids `qa-execute`, `qa-report`, `qa-repair`, `docker-build`, `docker-start`, `docker-health`, and `docker-logs`. Those ids match `src/agents/architect.ts`, `src/agents/developer.ts`, `src/agents/qa.ts`, `src/agents/devops.ts`, `src/agents/qa-execute.ts`, `src/agents/qa-report.ts`, `src/agents/qa-repair.ts`, and the Docker run ids stored by the server and workflow executor. The document records that repair cycles allow at most three automated attempts, which matches `maxRepairCycles` in `src/agents/qa-repair.ts`. The implementation files named in the document exist. The README includes the agent specifications link. `npm run typecheck` passed. `npm test` passed 189 of 189 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed.
- Files changed:
  - `docs/AGENT_SPECIFICATIONS.md`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 11.3: Write the agent specifications document` (`7d819bc`).

## TASK 11.4 — Write the workflow design document

- Date: 2026-12-10
- Result: Passed
- Summary: Documented workflow design in `docs/WORKFLOW_DESIGN.md`. The document describes workflow states, dependencies, advance rules, execution, approval, retries, timeouts, history, recovery, queueing, concurrency, and failure handling. The README links to the workflow design document.
- Evidence: `docs/WORKFLOW_DESIGN.md` exists and lists `TASK_CREATED`, `ARCHITECTURE`, `DEVELOPMENT`, `TESTING`, `DOCKER_BUILD`, `CONTAINER_TEST`, `HUMAN_APPROVAL`, `DEPLOYMENT`, and `COMPLETED`. Those states match `src/workflow/states.ts`. The document records a retry limit of 3, which matches `maxWorkflowRetries` in `src/workflow/retries.ts`. It records approval statuses `none`, `pending`, `approved`, and `rejected`, which match `src/workflow/approval.ts`. It records history events `created`, `advanced`, `approval_requested`, `approved`, `rejected`, `retried`, `retry_limit_reached`, `timed_out`, and `recovered`, which match the workflow history event type in `src/projects/store.ts`. It records recovery reasons `completed`, `timed_out`, `human_intervention`, and `stored_state`, which match `src/workflow/recovery.ts`. The README includes the workflow design link. `npm run typecheck` passed. `npm test` passed 189 of 189 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed.
- Files changed:
  - `docs/WORKFLOW_DESIGN.md`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 11.4: Write the workflow design document` (`395728f`).

## TASK 11.5 — Write the security model document

- Date: 2026-12-10
- Result: Passed
- Summary: Documented the security model in `docs/SECURITY_MODEL.md`. The document describes workspace isolation, filesystem access, command execution, Docker limits, secret handling, Git feature branches, approval, deployment limits, the audit trail, and network binding. The README links to the security model document.
- Evidence: `docs/SECURITY_MODEL.md` exists and records container limits of memory `256m`, CPUs `0.5`, process limit `64`, and published address `127.0.0.1`. Those limits match `src/projects/docker-start.ts` and `src/projects/docker-staging.ts`. The document records a request body limit of 32,768 bytes, which matches `maxBodyBytes` in `src/server.ts`. It records that LLM status reports `apiKeyConfigured` without the key, which matches `src/llm/create-provider.ts`, and that GitHub status reports `tokenConfigured` without the token, which matches `src/github/client.ts`. It records that staging deployment requires approval, which matches the `approval_required` response in `src/server.ts`. It records that `.env` is ignored by Git, which matches `.gitignore`. The README includes the security model link. `npm run typecheck` passed. `npm test` passed 189 of 189 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed.
- Files changed:
  - `docs/SECURITY_MODEL.md`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 11.5: Write the security model document` (`72c69ff`).

## TASK 11.6 — Write the troubleshooting document

- Date: 2026-12-10
- Result: Passed
- Summary: Documented troubleshooting in `docs/TROUBLESHOOTING.md`. The document describes startup, ports, configuration values, model calls, common API errors, Docker, GitHub, persistence, and logs. The README links to the troubleshooting document.
- Evidence: `docs/TROUBLESHOOTING.md` exists and names ports 3800, 3801, 3802, 3803, and 3804, which match the assigned local ports. It records valid ranges for `MAX_CONCURRENT_WORKFLOWS`, `WORKFLOW_TIMEOUT_MS`, and `LLM_PROVIDER`, which match `src/config.ts`. The documented API errors checked against `src/server.ts` include `not_found`, `approval_required`, `concurrency_limit_reached`, `execution_in_progress`, `github_unavailable`, `image_required`, `dockerfile_required`, `architecture_required`, `staging_deployment_required`, `registry_unavailable`, and `internal_error`. The README includes the troubleshooting link. `npm run typecheck` passed. `npm test` passed 189 of 189 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed.
- Files changed:
  - `docs/TROUBLESHOOTING.md`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 11.6: Write the troubleshooting document` (`854cc1b`).

## TASK 11.7 — Write the changelog

- Date: 2026-12-10
- Result: Passed
- Summary: Recorded the implemented platform changes in `docs/CHANGELOG.md` for version `0.1.0`. The changelog covers foundation, project management, agents, orchestration, dashboard integration, GitHub and deployment, multiple projects, documentation, and current limits. The README links to the changelog.
- Evidence: `docs/CHANGELOG.md` exists and names version `0.1.0`, which matches `package.json`. It records Hello Maigha AI Factory, `feature/generated-application`, `MAX_CONCURRENT_WORKFLOWS`, the mock provider, ports 3800, 3801, and 3804, and the Architect, Developer, QA, and DevOps agents. It records that LangGraph.js is not introduced and that containers are started through the Docker CLI, which matches `docs/TECHNOLOGY_DECISIONS.md`. The architecture, technology decisions, agent specifications, workflow design, security model, troubleshooting, and changelog documents exist. The architecture and workflow design documents list `TASK_CREATED`, `ARCHITECTURE`, `DEVELOPMENT`, `TESTING`, `DOCKER_BUILD`, `CONTAINER_TEST`, `HUMAN_APPROVAL`, `DEPLOYMENT`, and `COMPLETED`. The README links to those documents. `npm run typecheck` passed. `npm test` passed 189 of 189 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 41 of 41, and the dashboard build passed. Milestone 11 acceptance passed: the architecture and supporting documents describe the implemented platform.
- Files changed:
  - `docs/CHANGELOG.md`
  - `README.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 11.7: Write the changelog` (`9c8ade2`).

## TASK 12.1 — Show model provider configuration and execution limits

- Date: 2026-12-10
- Result: Passed
- Summary: Added `GET /settings` and a dashboard Settings page. The page shows model provider configuration, execution limits, GitHub owner and token status, ports, and Docker registry configuration. Secrets are omitted.
- Evidence: `GET /settings` returned the mock provider, model `mock-model`, workflow timeout `300000`, maximum concurrent workflows `2`, maximum workflow retries `3`, and maximum repair cycles `3`. The response did not include API keys, GitHub tokens, or registry credentials. The Settings page displayed those values at `http://127.0.0.1:3801`. Refresh settings reloaded the same values. Projects still listed the empty project state, and Dashboard still reported health status `ok`. `npm run typecheck` passed. `npm test` passed 190 of 190 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 43 of 43, and the dashboard build passed.
- Files changed:
  - `src/settings.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `apps/dashboard/src/settings.ts`
  - `apps/dashboard/src/settings.test.ts`
  - `apps/dashboard/src/SettingsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 12.1: Show model provider` (`df62b5f`).

## TASK 12.2 — Show model usage and cost

- Date: 2026-12-10
- Result: Passed
- Summary: Added dashboard views for model token usage and estimated cost. The Dashboard shows factory totals. The Usage page shows factory totals, project usage, and recorded usage events.
- Evidence: Before the check, `GET /usage` reported 0 requests and 0 tokens. A mock completion recorded 5 input tokens, 11 output tokens, and 16 total tokens. Submitting a requirement for project `Usage dashboard check` recorded architect usage of 241 tokens and estimated cost `0.00009825`. Afterward, `GET /usage` reported 2 requests, 108 input tokens, 149 output tokens, 257 total tokens, and estimated cost `0.0001056`. The Dashboard and Usage page displayed 2 requests, 257 total tokens, and estimated cost `$0.000106`. The Usage page listed `Usage dashboard check: 1 requests, 241 tokens, $0.000098`, an architect event of 241 tokens, and an unattributed event of 16 tokens. Refresh usage reloaded those values. Settings still showed the mock provider. `npm run typecheck` passed. `npm test` passed 190 of 190 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 48 of 48, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/usage.ts`
  - `apps/dashboard/src/usage.test.ts`
  - `apps/dashboard/src/UsagePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 12.2: Show model usage and cost` (`eb5ce69`).

## TASK 12.3 — Show agent performance metrics

- Date: 2026-12-10
- Result: Passed
- Summary: Added agent performance metrics to the Agents page. The page shows run count, success rate, average duration, tokens, estimated cost, and last status for each registered agent, and can show metrics for all projects, a selected project, or a selected task.
- Evidence: `GET /agents/performance` reported Architect Agent with 1 run, success rate 1, average duration 7 ms, 241 tokens, estimated cost `0.00009825`, and last status `succeeded`. Developer, QA, and DevOps each reported 0 runs. The Agents page displayed Architect Agent with 1 run, 100% success, 7 ms average duration, 241 tokens, `$0.000098`, and last status `succeeded`. Selecting Architect Agent showed 1 succeeded run, 0 failed runs, total duration 7 ms, 1 project, 1 task, and last run `2026-12-10T11:02:24.470Z`. Selecting project `Usage dashboard check` showed project metrics, and selecting its task showed task metrics with Architect Agent status `succeeded`. Refresh performance reloaded the task metrics. Usage still showed 2 requests and 257 tokens. Settings still showed the mock provider and the concurrent workflow limit. `npm run typecheck` passed. `npm test` passed 190 of 190 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 52 of 52, and the dashboard build passed. Milestone 12 acceptance passed: the dashboard shows model configuration, execution limits, model usage and cost, and agent performance.
- Files changed:
  - `apps/dashboard/src/performance.ts`
  - `apps/dashboard/src/performance.test.ts`
  - `apps/dashboard/src/PerformancePanel.tsx`
  - `apps/dashboard/src/AgentsPanel.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 12.3: Show agent performance metrics` (`e0ceeaa`).

## TASK 12.4 — Generate a Docker Compose file for generated applications

- Date: 2026-12-10
- Result: Passed
- Summary: Made the DevOps Agent generate `docker-compose.yml` with the Dockerfile and `.dockerignore`. The Compose file builds the generated application, publishes container port 3802, and applies the container memory, CPU, and process limits. If model output omits the Compose file, the DevOps Agent adds it.
- Evidence: `POST` DevOps for project `Compose generation check` returned HTTP 200 with status `succeeded` and files `Dockerfile`, `.dockerignore`, and `docker-compose.yml`. The Compose file mapped `3802:3802`, set `PORT` to `3802`, and recorded `mem_limit: 256m`, `cpus: 0.5`, and `pids_limit: 64`. The workspace listed `.dockerignore`, `docker-compose.yml`, `Dockerfile`, `package.json`, `README.md`, and `server.js`. The workspace branch was `feature/generated-application`, and commit `ce7fa96799c9d5b2ccf9de684db66088fc1427a6` tracked `docker-compose.yml`. `docker compose -f docker-compose.yml config` accepted the file and reported the published port `3802`, memory limit `268435456`, CPU limit `0.5`, and process limit `64`. The Artifacts page listed `docker-compose.yml` and displayed that content. Agents still showed performance metrics, including DevOps Agent with 1 run and 100% success. `GET /health` returned status `ok`. `npm run typecheck` passed. `npm test` passed 191 of 191 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 52 of 52, and the dashboard build passed.
- Files changed:
  - `src/agents/devops.ts`
  - `src/agents/devops.test.ts`
  - `src/llm/mock-provider.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/AGENT_SPECIFICATIONS.md`
  - `docs/TECHNOLOGY_DECISIONS.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 12.4: Generate a Docker Compose file for generated applications` (`efce8cd`).

## TASK 12.5 — Start a generated application with Docker Compose

- Date: 2026-12-10
- Result: Passed
- Summary: Added a controlled backend operation that starts a generated application with Docker Compose. The start requires `docker-compose.yml`, builds the task workspace, publishes the application on `127.0.0.1` using an allocated host port, and stores the result. The generated Compose file stays unchanged. The existing Docker CLI start path remains available.
- Evidence: `POST` Compose start for project `Compose start check` returned HTTP 200 with agent `docker-compose-start`, status `succeeded`, container `maigha-compose-e9259b30-dbb7-44fc-bba9-e633d2a458ca`, host port `3802`, running `true`, and greeting found. The published address was bound to `127.0.0.1:3802`, and `GET http://127.0.0.1:3802/` returned HTTP 200 with Hello Maigha AI Factory. `GET` Compose start listed the stored run. A start before DevOps returned HTTP 409 with `compose_required`. A missing task returned HTTP 404 with `not_found`. The generated `docker-compose.yml` still mapped `3802:3802`, the workspace branch was `feature/generated-application`, and the runtime Compose file was removed. `GET /health` returned status `ok`. `npm run typecheck` passed. `npm test` passed 195 of 195 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 52 of 52, and the dashboard build passed.
- Files changed:
  - `src/projects/docker-compose-start.ts`
  - `src/projects/docker-compose-start.test.ts`
  - `src/agents/architect.ts`
  - `src/agents/performance.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/TECHNOLOGY_DECISIONS.md`
  - `docs/AGENT_SPECIFICATIONS.md`
  - `docs/SECURITY_MODEL.md`
  - `docs/TROUBLESHOOTING.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 12.5: Start a generated application with Docker Compose` (`b5a9635`).

## TASK 12.6 — Show container health for a generated application

- Date: 2026-12-10
- Result: Passed
- Summary: Added container health to the Docker page. The page shows the latest stored health check for a selected project task, including status, health, container, host port, running state, HTTP status, greeting result, response body, and earlier checks.
- Evidence: `POST` Docker health for project `Container health check` returned HTTP 200 with status `succeeded`, container `maigha-factory-16baafa6-7bde-486c-8ba9-6c338604f70c`, host port `3802`, running `true`, HTTP status `200`, greeting found, and healthy `true`. The Docker page showed latest status `succeeded`, health `Healthy`, recorded `2026-12-10T11:29:58.299Z`, that container, host port `3802`, running `Yes`, HTTP status `200`, greeting found `Yes`, and the Hello Maigha AI Factory response. Refresh health reloaded the same result. A task without a health check showed that no container health was recorded yet. Docker images still showed `maigha-factory-16baafa6-7bde-486c-8ba9-6c338604f70c:latest`. The mobile layout showed the health result without horizontal overflow. Dashboard health returned status `ok`, and Settings still showed the mock provider. `npm run typecheck` passed. `npm test` passed 195 of 195 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 56 of 56, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/containerHealth.ts`
  - `apps/dashboard/src/containerHealth.test.ts`
  - `apps/dashboard/src/ContainerHealthPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 12.6: Show container health for a generated application` (`1e269eb`).

## TASK 12.7 — Show container logs for a generated application

- Date: 2026-12-10
- Result: Passed
- Summary: Added container logs to the Docker page. The page shows the latest stored log capture for a selected project task, including status, container, image tag, startup result, captured logs, and earlier captures.
- Evidence: `POST` Docker logs for project `Container logs check` returned HTTP 200 with status `succeeded`, container `maigha-factory-785d2c72-93dc-4e66-bde0-8bcada79710f`, image tag `maigha-factory-785d2c72-93dc-4e66-bde0-8bcada79710f:latest`, startup found, and logs `Hello Maigha AI Factory listening on 3802`. The Docker page showed latest status `succeeded`, recorded `2026-12-10T11:35:27.826Z`, that container, that image tag, startup found `Yes`, and the captured log line. Refresh logs reloaded the same result. A task without a log capture showed that no container logs were recorded yet. Container health still showed `Healthy` for the same generated application. The mobile layout showed the log result without horizontal overflow. Dashboard health returned status `ok`, and Settings still showed the mock provider. `npm run typecheck` passed. `npm test` passed 195 of 195 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 60 of 60, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/containerLogs.ts`
  - `apps/dashboard/src/containerLogs.test.ts`
  - `apps/dashboard/src/ContainerLogsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 12.7: Show container logs for a generated application` (`5106118`).

## TASK 12.8 — Show live workflow status on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: Added live workflow status to the Dashboard and Workflows pages. The Dashboard lists running workflows and updates automatically. The Workflows page shows whether the selected workflow is running or idle, its current state, last update, last check, and running workflows.
- Evidence: Project `Live workflow status check` created workflow `7adc8a6a-28a9-421d-90da-3ce3cede960c` in `TASK_CREATED`. The Workflows page showed live status `Idle`, current state `TASK_CREATED`, and no running workflows. During execution the same page showed live status `Running`, current state `DOCKER_BUILD`, progress `50%`, and running workflow `7adc8a6a-28a9-421d-90da-3ce3cede960c` in `DOCKER_BUILD`. After execution stopped at `HUMAN_APPROVAL`, the page showed live status `Idle`, current state `HUMAN_APPROVAL`, progress `75%`, approval `pending`, and no running workflows. Refresh live status reloaded that result. Project `Live workflow running check` created workflow `4ab75414-12b3-413d-90a2-89c9f6b8ccb6`. During that execution the Dashboard showed `1 workflow is running.`, running workflows `1`, available slots `1`, and that workflow in `DOCKER_BUILD`. After completion the Dashboard showed `No workflows are running.` Last checked advanced from `2026-12-10T11:41:34.611Z` to `2026-12-10T11:41:39.613Z` without a manual refresh. The mobile layout showed the live status without horizontal overflow. Dashboard health returned status `ok`, the Docker page still loaded image, health, and log sections, and Settings still showed the mock provider. `npm run typecheck` passed. `npm test` passed 195 of 195 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 67 of 67, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/liveWorkflowStatus.ts`
  - `apps/dashboard/src/liveWorkflowStatus.test.ts`
  - `apps/dashboard/src/LiveWorkflowStatusPanel.tsx`
  - `apps/dashboard/src/WorkflowsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 12.8: Show live workflow status on the dashboard` (`857b323`).

## TASK 12.9 — Write named architecture documents

- Date: 2026-12-10
- Result: Passed
- Summary: The Architect Agent now writes `architecture.md`, `requirements.md`, and `acceptance-criteria.md`. A successful run stores those artifacts and writes them into the task workspace.
- Evidence: Submitting the Hello World requirement for project `Architecture documents check` returned HTTP 201 with status `succeeded`, run `62394fb1-b21e-4b28-8ec3-4fd456555887`, and artifacts `architecture.md`, `requirements.md`, and `acceptance-criteria.md`. The workspace listed those three files. After developer generation, the workspace still listed `acceptance-criteria.md`, `architecture.md`, and `requirements.md` with the generated application files. The Artifacts page listed those documents and showed the acceptance criteria, architecture summary, and requirements text. Agent logs showed `architect succeeded in 7 ms. Artifacts: architecture.md, requirements.md, acceptance-criteria.md`. A task without architecture showed `No generated artifacts yet for Empty architecture task`. Workflow `9d6f38fa-d6ed-4531-84da-81b6e442ede2` stored the same three artifacts and left them in the workspace through `HUMAN_APPROVAL`. A missing task returned HTTP 404 with `not_found`. The mobile layout showed the documents without horizontal overflow. Dashboard health returned status `ok`, and Settings still showed the mock provider. `npm run typecheck` passed. `npm test` passed 196 of 196 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 67 of 67, and the dashboard build passed.
- Files changed:
  - `src/agents/architect.ts`
  - `src/agents/architect.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/workflow/execute.ts`
  - `README.md`
  - `docs/AGENT_SPECIFICATIONS.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 12.9: Write named architecture documents` (`7d86f8b`).

## TASK 12.10 — Write named QA documents

- Date: 2026-12-10
- Result: Passed
- Summary: QA plan, execution, and reporting now write named documents into the task workspace. A successful plan stores and writes `test-plan.json` and `test-plan.md`. Execution stores and writes `test-results.json`, `test-results.md`, and `test-report.json`. Reporting stores and writes `failure-report.json`, `failure-report.md`, and `defect-report.md`.
- Evidence: Project `QA documents check` generated the Hello World application and created a QA plan with artifacts `test-plan.json` and `test-plan.md`. Execution returned HTTP 200 with `passed` true and artifacts `test-results.json`, `test-results.md`, and `test-report.json`. Reporting returned HTTP 200 with artifacts `failure-report.json`, `failure-report.md`, and `defect-report.md`. The workspace listed `test-plan.md`, `test-report.json`, and `defect-report.md`. `test-plan.md` included Hello Maigha AI Factory. The passing `test-report.json` included `"passed": true`. The passing `defect-report.md` started with `# Defect report` and included `No defects were found.` After the greeting was replaced with `Hello elsewhere`, re-execution returned HTTP 200 with `passed` false, the report returned defect count 1, `defect-report.md` included `QA-2`, and `test-report.json` included `"passed": false`. The Artifacts page listed those documents and showed the test plan, the failed case results, and the defect for `QA-2: Greeting is displayed`. The Tests page showed the latest result `failed`, recorded `2026-12-10T11:55:28.120Z`, greeting case failed, and earlier execution `2026-12-10T11:55:27.914Z · passed`. Workflow `7c484c26-8e3d-4873-88d2-d3243152be38` for project `QA workflow documents` stored the named QA artifacts and left `test-plan.md`, `test-report.json`, and `defect-report.md` in the workspace through `HUMAN_APPROVAL`. The Artifacts page showed the passing workflow defect report with `No defects were found.` A task without architecture showed `No generated artifacts yet for Empty architecture task`. A missing task returned HTTP 404 with `not_found`. A task without development returned HTTP 409 with `development_required`. The mobile layout showed the defect report without horizontal overflow. Dashboard health returned status `ok`, and Settings still showed the mock provider. `npm run typecheck` passed. `npm test` passed 198 of 198 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 67 of 67, and the dashboard build passed.
- Files changed:
  - `src/agents/qa-execute.ts`
  - `src/agents/qa-execute.test.ts`
  - `src/agents/qa-report.ts`
  - `src/agents/qa-report.test.ts`
  - `src/agents/qa.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/workflow/execute.ts`
  - `README.md`
  - `docs/AGENT_SPECIFICATIONS.md`
  - `docs/ARCHITECTURE.md`
  - `docs/WORKFLOW_DESIGN.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `TASK 12.10: Write named QA documents` (`3a6532b`).

## TASK 12.11 — Write named DevOps documents

- Date: 2026-12-10
- Result: Passed
- Summary: Docker builds now store `docker-build-report.json` and write it into the task workspace. Approved workflow deployment and staging deployment write `deployment-report.md` into the task workspace.
- Evidence: Project `DevOps documents check` (`255fe975-b28c-409b-9a6c-974bc1b27dc0`, task `251e4ff4-a46d-4d85-864c-0b71fb3fb12c`) built image `maigha-factory-251e4ff4-a46d-4d85-864c-0b71fb3fb12c:latest`. The build returned HTTP 200 with artifacts `docker-build.json`, `docker-build.log`, and `docker-build-report.json`. The workspace report recorded status `succeeded` and that image tag. The Artifacts page showed the report with image id `sha256:90087d2069afe9be76bc41bbf5a737cb3017a9fd6d3da6d3f498e344f2ce367c` and `Docker image build succeeded.` The Docker page showed latest status `succeeded`, recorded `2026-12-10T12:03:00.392Z`, and the same image tag and id. Workflow `a30bfb30-a429-4b83-ae71-423f3acd8183` for project `DevOps workflow documents` wrote `docker-build-report.json` and stopped at `HUMAN_APPROVAL`. After approval, execution completed and wrote `deployment-report.md` for container `maigha-factory-1e2bbc4e-999c-4b87-b627-7afa6f26069c` on host port `3802`. Staging deployment returned HTTP 200 for container `maigha-factory-staging-1e2bbc4e-999c-4b87-b627-7afa6f26069c` on host port `3804`. The Artifacts page then showed `deployment-report.md` with heading `# Deployment report`, staging success, that staging container, host port `3804`, and `Running: Yes`. A task without generated files showed `No generated artifacts yet for Empty DevOps documents task`. A missing task returned HTTP 404 with `not_found`. A task without a workspace returned HTTP 404 with `not_found`. The mobile layout showed the deployment report without horizontal overflow. Dashboard health returned status `ok`, and Settings still showed the mock provider. `npm run typecheck` passed. `npm test` passed 201 of 201 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 67 of 67, and the dashboard build passed.
- Files changed:
  - `src/projects/devops-documents.ts`
  - `src/projects/devops-documents.test.ts`
  - `src/server.ts`
  - `src/server.test.ts`
  - `src/workflow/execute.ts`
  - `package.json`
  - `README.md`
  - `docs/AGENT_SPECIFICATIONS.md`
  - `docs/ARCHITECTURE.md`
  - `docs/WORKFLOW_DESIGN.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `9d999fe`.

## TASK 12.12 — Introduce LangGraph.js for workflow orchestration

- Date: 2026-12-10
- Result: Passed
- Summary: Workflow execution now runs through a LangGraph `StateGraph`. Stage nodes keep the existing architecture, development, testing, Docker build, container test, approval wait, and deployment behavior. Conditional edges route from the stored workflow state and stop when execution is waiting for approval or has failed. `executeWorkflow` remains the public function used by the API and the queue.
- Evidence: Project `LangGraph workflow check` (`28f56700-7a9d-4053-8c9d-4f5d74ed3104`, task `741cfe43-f701-4c90-97b6-45f20d92cf75`, workflow `c14fc0bf-97b7-420c-b8a1-09ae996004d2`) executed through `HUMAN_APPROVAL` with status `waiting_for_approval`. Observed states included `TESTING`, `DOCKER_BUILD`, `CONTAINER_TEST`, and `HUMAN_APPROVAL`, and the workflow was listed as running. The workspace contained `architecture.md`, `requirements.md`, `acceptance-criteria.md`, `test-plan.md`, `test-report.json`, `defect-report.md`, and `docker-build-report.json`. A second execute stayed at `HUMAN_APPROVAL`. After approval, execution returned status `completed` and state `COMPLETED`, and wrote `deployment-report.md`. A missing workflow returned HTTP 404 with `not_found`. Project `LangGraph dashboard check` (`93d080a9-5775-4b3b-929d-dea05142ba7e`, task `88ed2b7d-57c8-4784-a469-9fd97b00203b`) was created and executed from the Workflows page. During execution the page showed `Running`. Afterward it showed `waiting_for_approval`, current state `HUMAN_APPROVAL`, progress `75%`, and approval `pending`. The completed workflow showed current state `COMPLETED`, progress `100%`, and approval `approved`. Dashboard health returned status `ok`, and Settings showed provider `mock` and model `mock-model`. The mobile layout at 390×844 showed Settings, Workflows, and Dashboard without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 67 of 67, and the dashboard build passed.
- Files changed:
  - `package.json`
  - `package-lock.json`
  - `src/workflow/execute.ts`
  - `src/workflow/graph.ts`
  - `src/workflow/graph.test.ts`
  - `src/workflow/stages.ts`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/TECHNOLOGY_DECISIONS.md`
  - `docs/WORKFLOW_DESIGN.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `da85800`.

## TASK 12.13 — Start generated workflow containers with Docker Compose

- Date: 2026-12-10
- Result: Passed
- Summary: Workflow container verification now starts the generated application with Docker Compose when `docker-compose.yml` is present. The Compose container is published on `127.0.0.1`, and health checks and log capture use that Compose container. The Docker CLI start path remains available when a Compose file is absent, and the explicit Docker CLI start endpoint remains available.
- Evidence: Project `Compose workflow check` (`fff152e1-1ce2-46a3-916c-05191d838420`, task `78b6e5f9-c287-4279-8b24-61c6ac033791`, workflow `14ec03b7-5736-44cf-a21a-711050158340`) executed to `HUMAN_APPROVAL` with status `waiting_for_approval`. Container `maigha-compose-78b6e5f9-c287-4279-8b24-61c6ac033791` was running and published on `127.0.0.1:3802`. The Compose start recorded container `maigha-compose-78b6e5f9-c287-4279-8b24-61c6ac033791`, running `true`, host port `3802`, greeting found `true`, and HTTP 200. Health recorded the same container, healthy, greeting found, HTTP 200, host port `3802`, and running. Logs recorded the same container, startup found, and `Hello Maigha AI Factory listening on 3802`. A request to the published application returned HTTP 200 with Hello Maigha AI Factory. After approval, execution returned status `completed` and state `COMPLETED`. `deployment-report.md` recorded container `maigha-compose-78b6e5f9-c287-4279-8b24-61c6ac033791`, image `maigha-factory-78b6e5f9-c287-4279-8b24-61c6ac033791:latest`, host port `3802`, and `Running: Yes`. A missing workflow returned HTTP 404 with `not_found`. Project `Compose workflow without image` (`e9b20f43-9b1a-4887-9a96-2e3bbfdf6384`, task `f3ea340d-b9f5-4eb5-ae54-4347382020d9`) also executed to `HUMAN_APPROVAL` and started Compose container `maigha-compose-f3ea340d-b9f5-4eb5-ae54-4347382020d9`. The Docker page showed latest image status `succeeded`, recorded `2026-12-10T12:18:19.600Z`, image tag `maigha-factory-78b6e5f9-c287-4279-8b24-61c6ac033791:latest`, and image id `sha256:7c95cc85637a4f2c32b6845980287e91e3aed76703423dc4626f1a9a2b0e4d7c`. Container health showed succeeded, Healthy, recorded `2026-12-10T12:18:21.621Z`, container `maigha-compose-78b6e5f9-c287-4279-8b24-61c6ac033791`, host port `3802`, running Yes, HTTP 200, and greeting found Yes. Container logs showed succeeded, recorded `2026-12-10T12:18:21.756Z`, the same Compose container, startup found Yes, and `Hello Maigha AI Factory listening on 3802`. The Workflows page showed current state `COMPLETED`, progress `100%`, and approval `approved`. Dashboard health returned status `ok`, and Settings showed the mock provider. The mobile layout at 390×844 showed Settings, Docker, Workflows, and Dashboard without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 67 of 67, and the dashboard build passed.
- Files changed:
  - `src/workflow/stages.ts`
  - `src/projects/docker-health.ts`
  - `src/projects/docker-logs.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/TECHNOLOGY_DECISIONS.md`
  - `docs/WORKFLOW_DESIGN.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `02681f6`.

## TASK 12.14 — Show stored Docker Compose start results on the Docker page

- Date: 2026-12-10
- Result: Passed
- Summary: The Docker page now shows stored Docker Compose start results for a selected project task, including status, container, host port, running state, HTTP status, greeting result, and response body. The page can also start the selected application with Docker Compose and refresh the stored results. Compose stop now removes the project network so unused Compose networks do not exhaust the Docker address pool.
- Evidence: Project `Manual request check` (`8c86234f-02db-4d8f-9c8f-507c850cf424`, task `1a75a36a-c4d8-4258-9bde-0c8e2ca63895`, workflow `9077224e-6676-43a8-aa78-69339211cfe0`) executed to `HUMAN_APPROVAL` with status `waiting_for_approval`. `GET` Compose start recorded container `maigha-compose-1a75a36a-c4d8-4258-9bde-0c8e2ca63895`, running `true`, host port `3802`, and greeting found `true`. A manual Compose start returned HTTP 200 with the same container, running `true`, greeting found `true`, and host port `65007`. The Docker page showed latest status `succeeded`, recorded `2026-12-10T12:30:02.005Z`, project and container `maigha-compose-1a75a36a-c4d8-4258-9bde-0c8e2ca63895`, host port `65007`, running Yes, HTTP 200, greeting found Yes, and the Hello Maigha AI Factory body. Starting from the Docker page recorded `2026-12-10T12:30:24.968Z`, host port `3802`, running Yes, HTTP 200, and greeting found Yes, and listed the earlier starts. A missing task returned HTTP 404 with `not_found`. The mobile layout at 390×844 showed Docker without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 75 of 75, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/composeStart.ts`
  - `apps/dashboard/src/composeStart.test.ts`
  - `apps/dashboard/src/ComposeStartPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `src/projects/docker-compose-start.ts`
  - `src/server.test.ts`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `055f9f0`.

## TASK 12.15 — Allow manual factory requests from the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The dashboard now has a Manual page that can run the existing factory operations by hand. Operators can select a project and task, run one catalogued request, run all available read requests at once, or send a custom local `/api` request. Results show the HTTP status and response body. Custom requests are limited to local `/api` paths.
- Evidence: The Manual page listed 87 actions. Selecting `Manual request check` and its Hello World task showed workflow `9077224e-6676-43a8-aa78-69339211cfe0`. Read health returned HTTP 200 with status `ok`. Run all read requests returned 51 results, including Read Compose starts HTTP 200 and Read workflow history HTTP 200. Reads for records that did not exist returned their API status, including GitHub repositories HTTP 503 and an unlinked repository HTTP 404. A custom `GET /api/health` returned HTTP 200 with status `ok`. A custom path of `https://example.com/health` was rejected with `Manual requests must use a local /api path.` Approve workflow returned HTTP 200 with approval status `approved`. The Workflows page then showed current state `HUMAN_APPROVAL`, progress `75%`, and approval `approved`. Continuing execution showed current state `COMPLETED`, progress `100%`, and approval `approved`. Projects still listed `Manual request check`, and Settings still showed provider `mock` and model `mock-model`. The mobile layout at 390×844 showed Manual, Docker, Dashboard, Workflows, Projects, and Settings without horizontal overflow. Dashboard typecheck passed, dashboard tests passed 75 of 75, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/manualRequests.ts`
  - `apps/dashboard/src/manualRequests.test.ts`
  - `apps/dashboard/src/ManualRequestsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `055f9f0`.

## TASK 12.16 — Show deployment history on the Deployments page

- Date: 2026-12-10
- Result: Passed
- Summary: The Deployments page now shows deployment history for a selected project and task. History lists registry pushes, staging deployments, and deployment verification results newest first, including status, time, and detail. A project or task with no recorded events shows an empty history message.
- Evidence: Project `Deployment history check` (`2e74f998-f685-4e94-8ae0-2cd34959e435`, task `90bab9f9-f4ae-495b-9c0f-0e2c301ef258`, workflow `ea3182f9-ca1e-4c25-b743-66a01ba96ff8`) recorded an empty history before deployment. The image was pushed to `127.0.0.1:3803/maigha-factory-90bab9f9-f4ae-495b-9c0f-0e2c301ef258:latest` with digest `sha256:e502fa3345483032eb20c0b051bea95a185a503b68a09cd65e27b52d8745b4d7`. Staging container `maigha-factory-staging-90bab9f9-f4ae-495b-9c0f-0e2c301ef258` started on port `3804`, and verification recorded healthy, HTTP 200, and greeting found `true`. Task history then listed `registry_pushed`, `staging_deployed`, and `deployment_verified`, all `succeeded`. Project history listed the same events. The Deployments page showed Deployment verification succeeded at `2026-12-10T16:02:35.520Z`, Staging deployment succeeded at `2026-12-10T16:02:35.427Z`, and Registry push succeeded at `2026-12-10T16:02:30.381Z`, for both the task and the project. Approval for that task showed current state `HUMAN_APPROVAL`, approval `approved`, and Continue deployment. Project `Deployment history empty` showed `No deployment history yet for Deployment history empty.` and `No deployment history yet for No deployment yet.` A missing task history request returned HTTP 404 with `not_found`. Settings showed provider `mock`, model `mock-model`, and registry `127.0.0.1:3803`. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Dashboard, Deployments, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 79 of 79, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/deploymentHistory.ts`
  - `apps/dashboard/src/deploymentHistory.test.ts`
  - `apps/dashboard/src/DeploymentHistoryPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `1b6f9d9`.

## TASK 12.17 — Show staging deployment status on the Deployments page

- Date: 2026-12-10
- Result: Passed
- Summary: The Deployments page now shows staging deployment status for a selected project task, including container, container id, image, host port, running state, workflow, and recorded times. The page can deploy the selected approved application to staging and refresh the stored status. A task with no staging deployment shows an empty status message. A deploy without approval shows the approval requirement and leaves the empty status in place.
- Evidence: Project `Staging status check` (`077838ce-4544-403b-91c3-3d69b03e25fa`, task `08a5a131-6f87-435a-aa4e-bebb6cef9463`, workflow `1142d04c-8c81-4452-afeb-aca3241c5c8e`) was approved and had no staging deployment. The Deployments page showed `No staging deployment yet for Build a Hello World web application displaying Hello Maigha AI Factory.`. Deploy to staging recorded container `maigha-factory-staging-08a5a131-6f87-435a-aa4e-bebb6cef9463`, container id `95fed9362170f8223e6db5ef6ac4ef28ee2890b0a1c19be33969dc323c6370c6`, image `127.0.0.1:3803/maigha-factory-08a5a131-6f87-435a-aa4e-bebb6cef9463:latest`, host port `3804`, running Yes, and times `2026-12-10T16:16:13.544Z`. Refresh staging kept that status. `GET` staging returned HTTP 200 with the same record. The staging application on `127.0.0.1:3804` returned HTTP 200 and Hello Maigha AI Factory. Approval showed current state `HUMAN_APPROVAL`, approval `approved`, and Continue deployment. Task and project history showed Staging deployment succeeded at `2026-12-10T16:16:13.552Z` and Registry push succeeded at `2026-12-10T16:15:45.476Z`. Task `No staging yet` showed `No staging deployment yet for No staging yet.` Deploying that task showed `Staging deployment requires human approval.` and kept the empty status. A missing task staging request returned HTTP 404 with `not_found`. Settings showed provider `mock`, model `mock-model`, and registry `127.0.0.1:3803`. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. Projects listed `Staging status check` and `Staging status empty`. The mobile layout at 390×844 showed Dashboard, Projects, Deployments with staging status, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 82 of 82, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/stagingDeployment.ts`
  - `apps/dashboard/src/stagingDeployment.test.ts`
  - `apps/dashboard/src/StagingDeploymentPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `d3330f2`.

## TASK 12.18 — Show staging verification results on the Deployments page

- Date: 2026-12-10
- Result: Passed
- Summary: The Deployments page now shows staging verification results for a selected project task, including health, container, host port, running state, HTTP status, greeting result, recorded times, and response body. The page can verify the selected staging deployment and refresh the stored result. A task with no verification shows an empty result message. An unhealthy verification is stored and shown. Verification without a staging deployment shows that a staging deployment is required.
- Evidence: Project `Staging verification check` (`d63a008f-588d-43bd-b6fb-154e5d24289f`, task `ab84938b-667e-4288-8853-0ede849db625`, workflow `49076fe3-9f80-4e71-9828-5c1868763722`) was deployed as `maigha-factory-staging-ab84938b-667e-4288-8853-0ede849db625` on port `3804` and had no verification. The Deployments page showed `No staging verification yet for Build a Hello World web application displaying Hello Maigha AI Factory.`. Verify staging deployment showed Healthy, running Yes, HTTP 200, greeting found Yes, created `2026-12-10T16:22:34.672Z`, and the Hello Maigha AI Factory body. Refresh verification kept that result. `GET` verification returned HTTP 200 with healthy `true`. After the staging container was stopped, verification showed Unhealthy, running No, HTTP 0, greeting found No, updated `2026-12-10T16:22:57.424Z`, and `Staging deployment is not healthy.` Task `No verification yet` showed `No staging verification yet for No verification yet.` Verifying that task showed `A staging deployment is required before verification.` Staging status still showed the stored deployment. Approval showed current state `HUMAN_APPROVAL`, approval `approved`, and Continue deployment. History showed Deployment verification failed at `2026-12-10T16:22:57.430Z`, Deployment verification succeeded at `2026-12-10T16:22:34.680Z`, Staging deployment succeeded at `2026-12-10T16:22:21.669Z`, and Registry push succeeded at `2026-12-10T16:22:16.761Z`. A missing task verification request returned HTTP 404 with `not_found`. Settings showed provider `mock`, model `mock-model`, and registry `127.0.0.1:3803`. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. Projects listed `Staging verification check` and `Staging verification empty`. The mobile layout at 390×844 showed Dashboard, Projects, Deployments with the unhealthy verification result, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 85 of 85, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/stagingVerification.ts`
  - `apps/dashboard/src/stagingVerification.test.ts`
  - `apps/dashboard/src/StagingVerificationPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `6d4cd2f`.

## TASK 12.19 — Show registry push status on the Deployments page

- Date: 2026-12-10
- Result: Passed
- Summary: The Deployments page now shows registry push status for a selected project task, including registry, source image, registry image, image id, digest, and recorded times. The page can push the selected built image and refresh the stored status. A task with no registry push shows an empty status message. A push without a successful image build shows that a successful Docker image build is required.
- Evidence: Project `Registry push check` (`9dd19af9-7699-4bf9-8451-728856308521`, task `40405455-bf92-4349-9bf1-a25ca322bdbc`, workflow `6a0781de-174c-4def-913f-916fbf2ac659`) had a built image and no registry push. The Deployments page showed `No registry push yet for Build a Hello World web application displaying Hello Maigha AI Factory.`. Push image recorded registry `127.0.0.1:3803`, source image `maigha-factory-40405455-bf92-4349-9bf1-a25ca322bdbc:latest`, registry image `127.0.0.1:3803/maigha-factory-40405455-bf92-4349-9bf1-a25ca322bdbc:latest`, image id `sha256:38767eb05ab50a08ebbd7bff68f5eb8850ab28b76738960bcae36ea39c8c232f`, digest `127.0.0.1:3803/maigha-factory-40405455-bf92-4349-9bf1-a25ca322bdbc@sha256:38767eb05ab50a08ebbd7bff68f5eb8850ab28b76738960bcae36ea39c8c232f`, and times `2026-12-10T16:32:33.197Z`. Refresh registry push kept that status. `GET` registry push returned HTTP 200 with the same record, and Docker reported the registry image id. Task `No registry push yet` showed `No registry push yet for No registry push yet.` Pushing that task showed `A successful Docker image build is required.` and kept the empty status. After approval, Deploy to staging recorded container `maigha-factory-staging-40405455-bf92-4349-9bf1-a25ca322bdbc` on port `3804` from the registry image, running Yes. Verify staging deployment showed Healthy, HTTP 200, and greeting found Yes. Approval showed current state `HUMAN_APPROVAL`, approval `approved`, and Continue deployment. History showed Deployment verification succeeded at `2026-12-10T16:32:54.645Z`, Staging deployment succeeded at `2026-12-10T16:32:50.568Z`, and Registry push succeeded at `2026-12-10T16:32:33.205Z`. A missing task registry push request returned HTTP 404 with `not_found`. Settings showed provider `mock`, model `mock-model`, and registry `127.0.0.1:3803`. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. Projects listed `Registry push check` and `Registry push empty`. The mobile layout at 390×844 showed Dashboard, Projects, Deployments with registry push status, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 88 of 88, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/registryPush.ts`
  - `apps/dashboard/src/registryPush.test.ts`
  - `apps/dashboard/src/RegistryPushPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `e97d535`.

## TASK 12.20 — Show linked GitHub repository status on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The GitHub page now shows connection status, including owner, API URL, whether a token is configured, the signed-in login, and readiness. It shows the repository linked to a selected project, including full name, owner, name, URL, default branch, private state, and recorded times. An unlinked project shows an empty status message and can link an existing repository or create a repository. A missing repository shows that the GitHub repository was not found.
- Evidence: The GitHub page showed owner `MaighaInc`, API URL `https://api.github.com`, token configured Yes, login `potlurisuresh`, and ready Yes. The page did not display the token. Project `GitHub repository check` (`276296a9-2432-4829-a399-802965d3f90d`) showed `No GitHub repository is linked to GitHub repository check.`. Linking `MaighaInc/maigha-factory-missing-repository` showed `GitHub repository was not found.` and kept the project unlinked. Linking `MaighaInc/MaighaAgentFactory` recorded full name `MaighaInc/MaighaAgentFactory`, owner `MaighaInc`, name `MaighaAgentFactory`, URL `https://github.com/MaighaInc/MaighaAgentFactory`, default branch `main`, private No, and times `2026-12-10T16:39:15.451Z`. Refresh GitHub kept that status. `GET /projects/276296a9-2432-4829-a399-802965d3f90d/github` returned HTTP 200 with the same record. Project `GitHub repository empty` (`7c22c28c-4fa6-4813-82d0-d6b031a21cf1`) showed `No GitHub repository is linked to GitHub repository empty.`. `GET` for that project returned HTTP 404 with `github_not_linked`. `GET /github/status` returned owner `MaighaInc`, token configured `true`, login `potlurisuresh`, and ready `true`. Settings showed provider `mock`, model `mock-model`, and GitHub token `Configured`. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. Projects listed `GitHub repository check` and `GitHub repository empty`. The mobile layout at 390×844 showed Dashboard, Projects, Deployments, GitHub with the linked repository, Settings, Manual, and Usage without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 94 of 94, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/githubRepository.ts`
  - `apps/dashboard/src/githubRepository.test.ts`
  - `apps/dashboard/src/GithubRepositoryPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `f8f1117`.

## TASK 12.21 — Show published feature branch and pull request status on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The GitHub page now shows published feature branch status for a selected project task, including branch, commit, remote URL, and recorded times, and shows pull request status, including number, title, URL, state, head, base, commit, and recorded times. The page can publish the selected feature branch, open a pull request, and refresh the stored status. A task with no published branch or pull request shows empty status messages. Opening a pull request before a branch is published shows that a published feature branch is required. Publishing without a generated workspace shows that a generated workspace is required. Publishing without a linked repository shows that a linked GitHub repository is required.
- Evidence: Project `GitHub publication check` (`a9fff39d-ed51-407e-b247-09c7c517440f`, task `6537b40e-da58-42b9-835f-a126b7a5281a`) was linked to private repository `MaighaInc/maigha-factory-task-91-verify` and had a generated workspace. The GitHub page showed `No feature branch is published for Build a Hello World web application displaying Hello Maigha AI Factory..` and `No pull request is open for Build a Hello World web application displaying Hello Maigha AI Factory..`. Opening a pull request first showed `Publish a feature branch before opening a pull request.`. Publish feature branch recorded branch `feature/6537b40e-da58-42b9-835f-a126b7a5281a`, commit `7f324df9700668fff6280db92ed0c57d52294ce4`, remote URL `https://github.com/MaighaInc/maigha-factory-task-91-verify.git`, and times `2026-12-10T16:46:35.648Z`. Open pull request recorded number `3`, title `Publish generated work for task 6537b40e-da58-42b9-835f-a126b7a5281a`, URL `https://github.com/MaighaInc/maigha-factory-task-91-verify/pull/3`, state `open`, head `feature/6537b40e-da58-42b9-835f-a126b7a5281a`, base `main`, commit `c04be40c903842db8a359b267cee689030d475f9`, and times `2026-12-10T16:46:42.166Z`. The published branch commit updated to `c04be40c903842db8a359b267cee689030d475f9` at `2026-12-10T16:46:40.892Z`. Refresh GitHub publication kept that status. `GET` branch and `GET` pull request returned HTTP 200 with the same records. GitHub reported the feature branch commit and open pull request 3. Task `No published branch yet` showed `No feature branch is published for No published branch yet.` and `No pull request is open for No published branch yet.`. Publishing that task showed `A generated workspace with committed files is required.` and kept the empty status. Publishing the unlinked project task showed `Link a GitHub repository before publishing a feature branch.`. The linked repository for `GitHub publication check` showed `MaighaInc/maigha-factory-task-91-verify`. The page did not display the token. Settings showed provider `mock`, model `mock-model`, and GitHub token `Configured`. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. Projects listed `GitHub publication check` and `GitHub publication empty`. The mobile layout at 390×844 showed Dashboard, Projects, Deployments, GitHub with the published branch and pull request, Settings, Manual, and Usage without horizontal overflow. Pull request 3 was closed after verification. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 100 of 100, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/githubPublication.ts`
  - `apps/dashboard/src/githubPublication.test.ts`
  - `apps/dashboard/src/GithubPublicationPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `1db4c66`.

## TASK 12.22 — Show isolated project workspaces on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Projects page now shows isolated generated workspaces across projects and for a selected project, including project, task id, workspace path, file count, Git state, and file names. A project listing shows only that project's workspaces. A project with no workspace shows an empty status message.
- Evidence: The Projects page listed 26 isolated workspaces, including `Workspace list one` and `Workspace list two`, and did not list `Workspace list empty`. `Workspace list one` (`dcd0a97f-3af5-4c1a-a486-1dafcdda0fdd`, task `0db7eaf5-aef6-436b-b8bc-f4ebdc0ff9b1`) showed one workspace at `e:\MaiGit\MaighaAgentFactory\data\workspaces\dcd0a97f-3af5-4c1a-a486-1dafcdda0fdd\0db7eaf5-aef6-436b-b8bc-f4ebdc0ff9b1`, file count 6, Git initialized Yes, and files `acceptance-criteria.md`, `architecture.md`, `package.json`, `README.md`, `requirements.md`, and `server.js`. That listing did not include task `b99d3a2a-f732-4279-8b33-857857e0dfa6`. `Workspace list two` (`38dffac7-efd3-4c2b-b2d8-dbbbaa452ee5`, task `b99d3a2a-f732-4279-8b33-857857e0dfa6`) showed one workspace at `e:\MaiGit\MaighaAgentFactory\data\workspaces\38dffac7-efd3-4c2b-b2d8-dbbbaa452ee5\b99d3a2a-f732-4279-8b33-857857e0dfa6`, file count 6, Git initialized Yes, and the same generated file names. That listing did not include task `0db7eaf5-aef6-436b-b8bc-f4ebdc0ff9b1`. `Workspace list empty` (`4df34d0b-c337-4566-8484-e9f06a374b6c`) showed `No isolated workspaces for Workspace list empty.`. Refresh kept that empty status. Show all workspaces listed both generated workspaces again. Project details for `Workspace list one` showed status `draft` and description `Isolated workspace listing`. `GET /projects/dcd0a97f-3af5-4c1a-a486-1dafcdda0fdd/workspaces` and `GET /projects/38dffac7-efd3-4c2b-b2d8-dbbbaa452ee5/workspaces` each returned one isolated workspace. `GET /projects/4df34d0b-c337-4566-8484-e9f06a374b6c/workspaces` returned an empty list. `GET /workspaces` returned 26 workspaces. Settings showed provider `mock` and model `mock-model`. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Dashboard, Projects with the isolated workspace path, Deployments, GitHub, Settings, Manual, and Usage without horizontal overflow. The first `npm test` run passed 195 of 204 tests because leftover Compose networks had exhausted the Docker address pool. Unused `maigha-compose-*` networks and leftover test images were removed, and `npm test` then passed 204 of 204 tests. `npm run typecheck` passed. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 107 of 107, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workspaces.ts`
  - `apps/dashboard/src/workspaces.test.ts`
  - `apps/dashboard/src/WorkspacesPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `0c5911b`.

## TASK 12.23 — Show agent resource usage on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Agents page now shows resource usage for each registered agent, including idle or busy status, active allocation count, completed allocation count, and the project and task currently using a busy agent. Selecting an agent shows that agent's resource details. An idle agent shows that it has no active allocation.
- Evidence: The Agents page showed Architect Agent Idle, Active 0, Completed 35; Developer Agent Idle, Active 0, Completed 30; QA Agent Idle, Active 0, Completed 15; and DevOps Agent Idle, Active 0, Completed 45. Architect Agent details showed Idle, active allocations 0, completed allocations 35, and `No active allocation for Architect Agent.`. While workflows `240a2441-50c5-4284-92cc-974924f61942` and `f03e6569-3b96-4c2e-9686-dbd2ccb15424` ran, QA Agent showed Busy, Active 2, Completed 15. While workflows `8e131abe-e24d-4404-ac84-321e4da1998a` and `8dbbe035-8b78-4b43-9824-3a303e23e929` ran, DevOps Agent details showed Busy, active allocations 2, completed allocations 53, project `1b6912ca-a72d-4364-90e7-86a941cfca68` task `9ef51a55-1d9e-4f7c-b542-f8c95f13e022` started `2026-12-10T17:20:09.018Z`, and project `bc51b022-39f6-429d-86b6-1cd0b12a3338` task `cf7c7428-908c-46c0-a7dd-69385eda2047` started `2026-12-10T17:20:09.231Z`. After those workflows waited at `HUMAN_APPROVAL`, refresh showed Architect Agent Idle, Active 0, Completed 49; Developer Agent Idle, Active 0, Completed 36; QA Agent Idle, Active 0, Completed 21; and DevOps Agent Idle, Active 0, Completed 57. DevOps Agent details showed Idle, active allocations 0, completed allocations 57, and `No active allocation for DevOps Agent.`. Developer Agent details showed Idle, active allocations 0, completed allocations 36, and `No active allocation for Developer Agent.`. `GET /agents/resources` returned the same idle counts. `GET /agents/missing/resources` returned HTTP 404 with `not_found`. Registered agents remained listed. Projects listed `Workspace list one` and isolated workspaces. Settings showed provider `mock` and model `mock-model`. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Dashboard, Projects, Agents with Architect Agent resource details, Deployments, GitHub, Settings, Manual, and Usage without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 112 of 112, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/agentResources.ts`
  - `apps/dashboard/src/agentResources.test.ts`
  - `apps/dashboard/src/AgentResourcesPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `dc971f0`.

## TASK 12.24 — Show queued workflow executions on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows queued workflow executions in submission order, including project, status, workflow id, result, error, and timing. The page can queue the selected task workflow, process the next queued workflow, process all queued workflows, refresh the queue, and show details for a selected queue item. A task without a workflow reports that a workflow must be created first. A workflow that is already queued or running reports that it is already queued or running.
- Evidence: The Workflows page first showed `No queued workflow executions.`. Queueing a task without a workflow showed `Create a workflow before queueing it.`. `Workflow queue check one` (`6c0af10a-6eff-4b69-95e3-e48d1a3b6165`, task `545ba09e-194c-42e5-844b-a5b059863924`, workflow `ea9e0cd0-0ab0-4c0b-8e23-ac826a6d9a1a`) appeared as Queued, queued `2026-12-10T17:27:49.704Z`, result Not recorded, started Not started, and finished Not finished. `Workflow queue check two` (`68f180e9-eaf9-4498-bf63-5d21147c2e25`, task `6affafe9-48a9-4e95-bae2-d623acc30d3c`, workflow `0783d491-41d0-4f0c-a894-9a49b0223dfd`) then appeared after it as Queued, queued `2026-12-10T17:27:59.614Z`. Queueing the second workflow again showed `The workflow is already queued or running.`, and both items remained Queued. Process next queued workflow completed the first item with status Completed and result `waiting_for_approval`, started `2026-12-10T17:28:08.379Z`, finished `2026-12-10T17:28:14.723Z`, while the second item remained Queued. Process all queued workflows completed the second item with status Completed and result `waiting_for_approval`, started `2026-12-10T17:28:21.417Z`, finished `2026-12-10T17:28:25.997Z`. Refresh kept both completed statuses and the selected second item details. Queueing the first workflow again added a Queued item at `2026-12-10T17:28:43.904Z`, and processing it completed with result `waiting_for_approval`, started `2026-12-10T17:28:48.191Z`, finished `2026-12-10T17:28:48.202Z`. `GET /workflows/queue` returned the three completed items in that order. Agents showed idle resource counts after the runs: Architect completed 53, Developer 38, QA 23, and DevOps 61. Projects listed only the workspace for `Workflow queue check one` when that project was selected. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, maximum concurrent workflows 2, and 0 running workflows. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the queued execution list, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 119 of 119, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowQueue.ts`
  - `apps/dashboard/src/workflowQueue.test.ts`
  - `apps/dashboard/src/WorkflowQueuePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `26d2c4b`.

## TASK 12.25 — Show concurrent workflow capacity on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows concurrent workflow capacity, including the maximum, running count, available slots, capacity status, and workflow ids currently using capacity. Capacity updates automatically and can be refreshed. When no workflow is running, the page reports that no workflows are using capacity.
- Evidence: The Workflows page showed maximum concurrent workflows 2, running 0, available slots 2, capacity Available, and `No workflows are using capacity.`. While workflows `fbfb87cc-0b64-4f57-91b7-9118b14eac95` and `e6f3cb89-a495-48a6-8986-69417369d946` ran, the page showed `2 workflows are using capacity.`, running 2, available slots 0, capacity At capacity, and both workflow ids, last checked `2026-12-10T17:39:07.901Z`. `Workflow capacity check one` used project `0e01fd3c-db7c-494f-bb06-97aa743e88e5` and task `87f86202-9144-4b11-b873-de80f5319f62`. `Workflow capacity check two` used project `68ef4a61-5cd8-4313-8c41-1479893061cf` and task `206a1f11-bcce-4ee1-b091-4c15f3527b14`. Both executions returned HTTP 200 and waited at `HUMAN_APPROVAL`. After they finished, refresh showed running 0, available slots 2, capacity Available, and `No workflows are using capacity.`, last checked `2026-12-10T17:39:12.906Z`. `GET /workflows/concurrency` returned maxConcurrent 2, running 0, available 2, and an empty workflow id list. Queued workflow executions remained listed. Agents showed idle resource counts: Architect completed 57, Developer 40, QA 25, and DevOps 65. Projects listed only the workspace for `Workflow capacity check one` when that project was selected. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, maximum concurrent workflows 2, running workflows 0, and available workflow slots 2. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with concurrent workflow capacity, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 125 of 125, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowConcurrency.ts`
  - `apps/dashboard/src/workflowConcurrency.test.ts`
  - `apps/dashboard/src/WorkflowConcurrencyPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `e96897d`.

## TASK 12.26 — Show workflow recovery status on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows workflow recovery status, including workflows that need recovery, the recovery plan for a selected project task, and the result of recovering a selected workflow. A task without a workflow reports that a workflow must be created first. A completed workflow reports that it cannot be recovered.
- Evidence: The recovery list started empty. `Workflow recovery check intervention` (`e2681170-98cd-46b7-9c4a-6d2eec8625a7`, task `508e6932-7d60-4c51-8171-9226dd766a9a`, workflow `b885f047-b86f-4046-82d1-38f2639d617d`) appeared as `TASK_CREATED · Human intervention` after four retries, the last of which returned HTTP 409. Its plan showed recoverable Yes, action Restore, reason Human intervention, retry count 3, human intervention Yes, and timed out No. Recovering it showed recovered Yes, recovery action Restore, recovery reason Human intervention, restored state `TASK_CREATED`, restored retry count 0, and restored human intervention No. The list then showed `No workflows need recovery.`, and the plan showed action Resume, reason Stored state, retry count 0, and human intervention No. `Workflow recovery check resume` (`02e00c70-2f18-4a85-9ad0-fd4eb3f6bbc0`, task `08bb41bc-848c-450f-bac4-1f57acddef91`, workflow `c6d3637a-52e7-4c65-9eb2-b5fb4e4b2b36`) showed state `ARCHITECTURE`, recoverable Yes, action Resume, reason Stored state, retry count 0, human intervention No, and timed out No. Recovering it showed recovered Yes, recovery action Resume, recovery reason Stored state, and restored state `ARCHITECTURE`. `Workflow recovery check missing` showed `Create a workflow before viewing recovery status.`. `Workflow recovery check completed` (`67680d14-3d94-47da-84d5-74e064928041`, task `7695c9e2-70e1-4832-be53-d24f49f7fddd`, workflow `4d031a6e-ca51-46d0-8843-366dd761522b`) showed state `COMPLETED`, recoverable No, action None, and reason Completed. Recovering it showed `A completed workflow cannot be recovered.`, and the plan stayed Completed. Refresh kept `No workflows need recovery.` and the completed plan. `GET /workflows/recovery` returned an empty list. `GET /workflows/b885f047-b86f-4046-82d1-38f2639d617d/recovery` returned stored state with retry count 0. `POST /workflows/4d031a6e-ca51-46d0-8843-366dd761522b/recover` returned HTTP 409 with `recovery_not_available`. Agents showed idle resource counts: Architect completed 61, Developer 41, QA 26, and DevOps 67. Projects listed only the workspace for `Workflow recovery check completed` when that project was selected. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, workflow timeout 300000 ms, and maximum workflow retries 3. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with workflow recovery status, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 133 of 133, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowRecovery.ts`
  - `apps/dashboard/src/workflowRecovery.test.ts`
  - `apps/dashboard/src/WorkflowRecoveryPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `120cf30`.

## TASK 12.27 — Show workflow execution history on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows workflow execution history for a selected project task, including recorded events in recorded order and details for a selected event. A task without a workflow reports that a workflow must be created first. History can be refreshed.
- Evidence: The Workflows page showed `Select a task to view workflow execution history.` before a task was selected. `Workflow history check events` (`2dcd280b-5330-48e7-9446-f64451fff9df`, task `90580193-cf6f-47ca-b770-69d9c4d3d850`, workflow `e151b31b-22e4-42b2-8ad6-818458c49ee6`) listed Created, Advanced from `TASK_CREATED` to `ARCHITECTURE`, Retried three times, Retry limit reached, and Recovered, in that order. Selecting Recovered showed event Recovered, recorded `2026-12-10T17:57:01.562Z`, from `ARCHITECTURE`, to `ARCHITECTURE`, and detail `Workflow recovered after human intervention.`. Refresh kept the same recorded order. `Workflow history check approved` (`e8e79e04-b328-4edb-9d0c-ce0fa2248a81`, task `47837c3c-0f74-488e-837c-eb25a1ceb51c`, workflow `23294454-c6ac-4e18-adea-f81f066ebf18`) listed Created, the advance events through `HUMAN_APPROVAL`, Approval requested, Approved, and the advance events to `COMPLETED`. Selecting Approved showed detail `Workflow approved for deployment.`. `Workflow history check rejected` (`ef3e079a-49ad-4069-a96f-310448d430b7`, task `2a806959-8dd5-4880-98a3-8a73a38d8a1d`, workflow `0f02348b-6f7d-43aa-ab6a-e3ba0edb9b96`) listed Approval requested and Rejected. Selecting Rejected showed detail `Workflow rejected. Deployment remains blocked.`. `Workflow history check missing` showed `Create a workflow before viewing execution history.`. `GET /workflows/e151b31b-22e4-42b2-8ad6-818458c49ee6/history` returned the same seven events in recorded order. `GET /workflows/missing-workflow/history` returned HTTP 404. Agents showed idle resource counts: Architect completed 67, Developer 43, QA 28, and DevOps 71. Projects listed isolated workspaces, and `GET /projects/2dcd280b-5330-48e7-9446-f64451fff9df/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, workflow timeout 300000 ms, and maximum workflow retries 3. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with workflow execution history, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 139 of 139, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowHistory.ts`
  - `apps/dashboard/src/workflowHistory.test.ts`
  - `apps/dashboard/src/WorkflowHistoryPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `b6ec082`.

## TASK 12.28 — Show workflow timeout status on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows workflow timeout status for a selected project task, including whether the current stage is within the timeout or timed out, elapsed time, timeout, remaining time, stage start, and whether human intervention is required. Status updates automatically and can be refreshed. A task without a workflow reports that a workflow must be created first.
- Evidence: The Workflows page showed `Select a task to view workflow timeout status.` before a task was selected. The API was started with `WORKFLOW_TIMEOUT_MS=15000` so a timed-out stage could be observed. `Workflow timeout check active` (`84c08380-39cc-4c5f-ad24-e960c92ef60c`, task `b84d3b6a-b7ec-4954-8f88-367ab1e2ab97`, workflow `a6387405-0671-416b-9a48-cdbe4cdb0a8b`) showed Within timeout, state `TASK_CREATED`, timed out No, human intervention No, elapsed 5403 ms, timeout 15000 ms, and remaining 9597 ms. After the stage exceeded the timeout, the same workflow showed Timed out, timed out Yes, human intervention Yes, elapsed 16427 ms, and remaining 0 ms. `Workflow timeout check expired` (`f4287b81-1693-4852-8e1c-93a76b9b3175`, task `f3f8a904-e12b-425b-8250-20c62043620f`, workflow `bf4fc7f6-deff-450f-8d5f-20f371b07abf`) showed Timed out, state `TASK_CREATED`, timed out Yes, human intervention Yes, elapsed 41643 ms, timeout 15000 ms, and remaining 0 ms. `Workflow timeout check finished` (`28425052-1176-4cbf-9f50-6c5486437b01`, task `802af94f-0d64-412a-a0f9-945ac309f321`, workflow `2ca7e924-f9a1-456d-8332-cad1681c7ea5`) showed Within timeout, state `COMPLETED`, timed out No, human intervention No, elapsed 4359 ms, and remaining 10641 ms. Refresh kept state `COMPLETED` and updated elapsed time from 6378 ms to 7130 ms. `Workflow timeout check missing` showed `Create a workflow before viewing timeout status.`. `GET /workflows/bf4fc7f6-deff-450f-8d5f-20f371b07abf/timeout` returned timedOut true and humanInterventionRequired true. History for that workflow included `timed_out`. `GET /workflows/missing-workflow/timeout` returned HTTP 404. Agents showed idle resource counts: Architect completed 74, Developer 45, QA 30, and DevOps 75. Projects listed isolated workspaces, and `GET /projects/84c08380-39cc-4c5f-ad24-e960c92ef60c/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 15000 ms for this verification run. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with workflow timeout status, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 144 of 144, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowTimeout.ts`
  - `apps/dashboard/src/workflowTimeout.test.ts`
  - `apps/dashboard/src/WorkflowTimeoutPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `f0f3cd7`.

## TASK 12.29 — Show workflow dependency status on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows workflow dependency status for a selected project task, including the current state, the state it depends on, the next state, and whether the workflow can advance. A task without a workflow reports that a workflow must be created first. Dependency status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view workflow dependency status.` before a task was selected. `Workflow dependency check created` (`44a58fb3-5b77-498b-b377-f1d5b6a0fd03`, task `ddaa9096-587d-40f4-8c21-0d28a2a27715`, workflow `55756177-2488-4d65-88de-8bf9d3419851`) showed state `TASK_CREATED`, depends on None, next state `ARCHITECTURE`, and can advance Yes. After that workflow advanced to `ARCHITECTURE`, refresh showed state `ARCHITECTURE`, depends on `TASK_CREATED`, next state `DEVELOPMENT`, and can advance Yes. `Workflow dependency check advanced` (`50b0b48a-763d-4336-8387-e6913189cf35`, task `13ab4edc-76e5-44a5-9090-d92697e00449`, workflow `0360ec48-a16a-48e4-b279-a399315ff5d0`) showed state `ARCHITECTURE`, depends on `TASK_CREATED`, next state `DEVELOPMENT`, and can advance Yes. `Workflow dependency check completed` (`5a55941c-a03e-446f-8d28-98c688038896`, task `d7b444e3-e97e-42aa-9c0f-1b38ab47282f`, workflow `aaadaca2-4d17-4420-9f22-1f8803f95124`) showed state `COMPLETED`, depends on `DEPLOYMENT`, next state None, and can advance No. `Workflow dependency check missing` showed `Create a workflow before viewing dependency status.`. `GET /workflows/aaadaca2-4d17-4420-9f22-1f8803f95124/dependencies` returned state `COMPLETED`, dependsOn `DEPLOYMENT`, and nextState null. `GET /workflows/missing-workflow/dependencies` returned HTTP 404. Agents showed idle resource counts: Architect completed 79, Developer 46, QA 31, and DevOps 77. Projects listed isolated workspaces, and `GET /projects/44a58fb3-5b77-498b-b377-f1d5b6a0fd03/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with workflow dependency status, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 149 of 149, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowDependencies.ts`
  - `apps/dashboard/src/workflowDependencies.test.ts`
  - `apps/dashboard/src/WorkflowDependenciesPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `8189d2a`.

## TASK 12.30 — Show workflow approval status on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows workflow approval status for a selected project task, including the current state, the approval decision, and whether approval is required. A task without a workflow reports that a workflow must be created first. Approval status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view workflow approval status.` before a task was selected. `Workflow approval check created` (`f9ce1cb5-06b6-4c9a-96ea-68c8a9433920`, task `3047576d-1344-4a58-833b-8ad093af19b7`, workflow `78ce0c07-83a1-455e-9845-4083b819f5ea`) showed state `TASK_CREATED`, approval Not requested, and approval required No. After that workflow executed to `HUMAN_APPROVAL`, refresh showed approval Pending and approval required Yes. `Workflow approval check pending` (`f0fc35f8-b6b6-474d-920d-6a666594b3fd`, task `f4cfda0c-c2d2-447b-ab2c-16ac0f3e9a3d`, workflow `0cf3d59d-bf79-4386-8af9-f58296324551`) showed state `HUMAN_APPROVAL`, approval Pending, and approval required Yes. `Workflow approval check approved` (`cdf21bdf-9109-4d7c-822e-93ba4f1ef27a`, task `5a41611f-6189-404d-a86d-834446c86d31`, workflow `e37f8787-6595-400b-9c24-cb25ba71da54`) showed state `HUMAN_APPROVAL`, approval Approved, and approval required No. `Workflow approval check rejected` (`92a9ffa2-3d3e-469d-a098-7cae245cd747`, task `3b6b54fa-4485-486f-8592-ef6d213ef04b`, workflow `3f6387c7-48a1-4738-8082-3929869cf4ae`) showed state `HUMAN_APPROVAL`, approval Rejected, and approval required Yes. `Workflow approval check completed` (`d880899f-4f93-4e49-893a-14d92eb39494`, task `2bf704f3-8ad4-49df-a41d-43625a8282cb`, workflow `9b4bdc9b-12e2-4054-8a18-16e0ecd44ef4`) showed state `COMPLETED`, approval Approved, and approval required No. `Workflow approval check missing` showed `Create a workflow before viewing approval status.`. `GET /workflows/3f6387c7-48a1-4738-8082-3929869cf4ae/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/missing-workflow/approval` returned HTTP 404. Agents showed idle resource counts: Architect completed 90, Developer 51, QA 36, and DevOps 87. Projects listed isolated workspaces, and `GET /projects/f9ce1cb5-06b6-4c9a-96ea-68c8a9433920/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with workflow approval status, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 154 of 154, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowApproval.ts`
  - `apps/dashboard/src/workflowApproval.test.ts`
  - `apps/dashboard/src/WorkflowApprovalPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `f793e17`.

## TASK 12.31 — Show running workflow executions on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows workflow executions that are running, including the current state, project, and task. The list updates automatically and can be refreshed. When no workflow is executing, the page reports that no workflow executions are running.
- Evidence: The Workflows page showed `No workflow executions are running.` before execution, last checked `2026-12-10T18:30:50.154Z`, and `Select a running workflow execution to view its details.` `Workflow execution check one` (`085bc803-2fad-467c-9689-17313c50f61e`, task `b6c2838c-6302-4b65-8481-21319ce1f940`, workflow `23e09adf-d71a-41bc-866e-5f117e0a1ef4`) and `Workflow execution check two` (`9d3dad6a-3fd1-4243-8d03-67aa5a5631e7`, task `2a71f05b-672b-4ee1-924c-82dae4d6ccac`, workflow `6737da05-db66-42cd-9f66-97b797d6a10b`) were started together. `GET /workflows/executions` returned both workflow ids while they ran. The Workflows page then showed `2 workflow executions are running.`, both workflow ids in `DOCKER_BUILD` with status Running, last checked `2026-12-10T18:31:05.170Z`. Selecting the first workflow showed state `DOCKER_BUILD`, status Running, project `085bc803-2fad-467c-9689-17313c50f61e`, and task `b6c2838c-6302-4b65-8481-21319ce1f940`. Selecting the second workflow showed project `9d3dad6a-3fd1-4243-8d03-67aa5a5631e7`, task `2a71f05b-672b-4ee1-924c-82dae4d6ccac`, and workflow `6737da05-db66-42cd-9f66-97b797d6a10b`. Both executions returned HTTP 200 and waited at `HUMAN_APPROVAL` with approval pending. After they finished, the page showed `No workflow executions are running.`, and refresh kept that idle state, last checked `2026-12-10T18:31:17.510Z`. `GET /workflows/executions` then returned an empty list. Agents showed idle resource counts: Architect completed 94, Developer 53, QA 38, and DevOps 91. Projects listed isolated workspaces, and `GET /projects/085bc803-2fad-467c-9689-17313c50f61e/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with running workflow executions, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 159 of 159, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowExecutions.ts`
  - `apps/dashboard/src/workflowExecutions.test.ts`
  - `apps/dashboard/src/WorkflowExecutionsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `f626d36`.

## TASK 12.32 — Show one workflow record by id on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows one stored workflow record by id, including the current state, project, task, retry count, human intervention, timeout, and approval. A workflow id can be entered directly, or a project task can be selected to load that task's workflow. A missing workflow reports that the record was not found. A task without a workflow reports that a workflow must be created first. The record can be refreshed.
- Evidence: The Workflows page showed `Enter a workflow id to view its record.` before a record was loaded. Loading an empty workflow id showed `Enter a workflow id before loading a workflow record.`. Loading `missing-workflow` showed `Workflow record was not found.`. Loading `bc66249a-7335-4125-9b0e-152ff1b9c052` showed state `TASK_CREATED`, approval Not requested, retry count 0, human intervention No, timed out No, project `aa1112b9-1fb3-4d62-a636-6c0ec88904d1`, and task `25fa87c8-880a-47ed-aacc-96d0b68ed389`. `Workflow record check created` is that project. `Workflow record check pending` (`8fb88f05-7b26-40f6-8088-29c755df4df5`, task `1de7d4f6-d00a-4f41-90b7-b56a7452633d`, workflow `b75b3b49-f9cb-4681-82f3-4d94c45e6de6`) showed state `HUMAN_APPROVAL`, approval Pending, and retry count 0. `Workflow record check completed` (`01b17baa-eff8-404a-8503-942d42678e2a`, task `613a9f24-a3ae-4d00-bfdf-dce983ecffcb`, workflow `3b211ec4-2782-4955-b08e-04a53d35bcad`) showed state `COMPLETED`, approval Approved, and retry count 0. `Workflow record check retried` (`4a538bb0-ded4-4008-9d57-4b53990e32dc`, task `9cbbf479-69d3-4fe3-b4e4-c098269213a5`, workflow `f6577ea1-daa9-4e6a-a4c8-8a6cabae4193`) showed state `TASK_CREATED`, approval Not requested, and retry count 1. `Workflow record check missing` showed `Create a workflow before viewing its record.`. Refresh kept the created workflow at `TASK_CREATED`. `GET /workflows/bc66249a-7335-4125-9b0e-152ff1b9c052` returned state `TASK_CREATED` and approvalStatus `none`. `GET /workflows/missing-workflow` returned HTTP 404. Agents showed idle resource counts: Architect completed 96, Developer 55, QA 40, and DevOps 95. Projects listed isolated workspaces, and `GET /projects/8fb88f05-7b26-40f6-8088-29c755df4df5/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the workflow record, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 164 of 164, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowRecord.ts`
  - `apps/dashboard/src/workflowRecord.test.ts`
  - `apps/dashboard/src/WorkflowRecordPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `55e0a13`.

## TASK 12.33 — Show workflow retry status on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows workflow retry status for a selected project task, including the retry count, retry limit, remaining retries, and whether another retry is allowed. The selected workflow can be retried from the dashboard. A task without a workflow reports that a workflow must be created first. Retry status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view workflow retry status.` before a task was selected. `Workflow retry check unused` (`91694596-3280-451a-b65c-c5e5a8702706`, task `fdfbe966-141d-4cdd-83fa-1caf8e3c051d`, workflow `5f5c1a91-1de9-4571-82f0-6d8b196e31b9`) showed state `TASK_CREATED`, retry count 0, retry limit 3, remaining retries 3, retry allowed Yes, human intervention No, and timed out No. `Workflow retry check retried` (`a07bd3d8-3fd3-4436-bc9e-2dd6beea7cb3`, task `e6451c05-cbc6-45eb-9894-0de9d5542a28`, workflow `10acf6e0-8ad4-4791-ac0a-fad61d07c5aa`) showed retry count 1, remaining retries 2, and retry allowed Yes. `Workflow retry check limited` (`b045ac13-c70f-4932-8139-5d425c968888`, task `03841a73-b4c9-41e4-a780-2b989d46a058`, workflow `96b4fc39-ac0b-45ed-b170-893072274cad`) showed retry count 3, remaining retries 0, retry allowed No, and human intervention Yes. Retrying that workflow showed `The workflow retry limit is reached. Human intervention is required.` and kept retry count 3. `Workflow retry check action` (`e3d8e5cd-fb70-46cd-bba2-3e0536ee12d3`, task `2cfd9974-f6bf-4462-a68d-57c157ef12cf`, workflow `c8a6a6ad-63d0-44af-9b80-01c24b045ff2`) showed retry count 0, then retry count 1 and remaining retries 2 after Retry selected workflow. Refresh kept retry count 1. `Workflow retry check missing` showed `Create a workflow before viewing retry status.`. `GET /workflows/96b4fc39-ac0b-45ed-b170-893072274cad` returned retryCount 3 and humanInterventionRequired true. `GET /workflows/c8a6a6ad-63d0-44af-9b80-01c24b045ff2` returned retryCount 1. Agents showed idle resource counts: Architect completed 96, Developer 55, QA 40, and DevOps 95. Projects listed isolated workspaces, and `GET /projects/8fb88f05-7b26-40f6-8088-29c755df4df5/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, workflow timeout 300000 ms, and max workflow retries 3. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with workflow retry status, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 169 of 169, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowRetry.ts`
  - `apps/dashboard/src/workflowRetry.test.ts`
  - `apps/dashboard/src/WorkflowRetryPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `602840d`.

## TASK 12.34 — Advance a selected workflow from the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now advances a selected workflow to the next state when that move is allowed. It shows the current state, the next state, whether the workflow can advance, and the approval status. A pending approval blocks advance. A completed workflow cannot advance. A task without a workflow reports that a workflow must be created first. Advance status can be refreshed.
- Evidence: The Workflows page showed `Select a task to advance its workflow.` before a task was selected. `Workflow advance check created` (`90237fce-4f7d-4467-98f8-4d00a65f7c51`, task `26680d40-b9b3-4d37-a1a3-07cdcbacb2cf`, workflow `38cdd9ac-ab9a-46b9-818b-e6b4d0438311`) showed state `TASK_CREATED`, next state `ARCHITECTURE`, and can advance Yes. After Advance selected workflow, it showed state `ARCHITECTURE`, next state `DEVELOPMENT`, and can advance Yes. Refresh kept `ARCHITECTURE`. `Workflow advance check advanced` (`fbb2fd49-583e-4359-8429-9bc85f092138`, task `08aa54a4-4dbe-4961-9da1-9242c636199c`, workflow `10eed59b-a842-4062-9397-f6252ccd7936`) showed `ARCHITECTURE`, then `DEVELOPMENT` with next state `TESTING` after advance. `Workflow advance check pending` (`6b0c9dfb-dcc3-454c-b286-763e6ab8c805`, task `11be51c0-8972-4e93-b35a-533733ccfd4f`, workflow `00b348b5-f00b-4a97-a753-707e18c86b2d`) showed `HUMAN_APPROVAL` and approval pending. Advance showed `Human approval is required before the workflow can continue.` and kept `HUMAN_APPROVAL`. `Workflow advance check approved` (`ba2c951e-2c31-495d-9193-fb30b1e58547`, task `914a30e4-47fe-419b-97e7-7c8f060059fc`, workflow `bbec29e1-35c6-420a-9ccb-6c51c2188d85`) showed `HUMAN_APPROVAL` and approval approved, then `DEPLOYMENT` with next state `COMPLETED` after advance. `Workflow advance check completed` (`ec349b5b-a3d0-42d4-8bc7-6bd21cf0d323`, task `f2641d9a-d1ef-4373-a43b-f3b3b6d9fcd7`, workflow `5ed0c83b-dcd4-4bf7-8b62-7936b86530b1`) showed `COMPLETED`, next state None, and can advance No. Advance showed `The workflow can advance only to the next state.` and kept `COMPLETED`. `Workflow advance check missing` showed `Create a workflow before advancing it.`. `GET /workflows/38cdd9ac-ab9a-46b9-818b-e6b4d0438311` returned state `ARCHITECTURE`. `GET /workflows/00b348b5-f00b-4a97-a753-707e18c86b2d` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/bbec29e1-35c6-420a-9ccb-6c51c2188d85` returned state `DEPLOYMENT` and approvalStatus `approved`. Agents showed idle resource counts: Architect completed 99, Developer 58, QA 43, and DevOps 101. Projects listed isolated workspaces, and `GET /projects/6b0c9dfb-dcc3-454c-b286-763e6ab8c805/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with workflow advance, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 174 of 174, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowAdvance.ts`
  - `apps/dashboard/src/workflowAdvance.test.ts`
  - `apps/dashboard/src/WorkflowAdvancePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `f7f04ce`.

## TASK 12.35 — Show the stage start time for a selected workflow on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the stage start time for a selected project task, including the current state, when the current stage began, how long that stage has been running, and the created and updated times. A task without a workflow reports that a workflow must be created first. The stage start time can be refreshed.
- Evidence: The Workflows page showed `Select a task to view the stage start time.` before a task was selected. `Workflow stage check created` (`94515316-2d42-49af-a58a-533baadf2e13`, task `7726b0b0-b741-4604-b5fb-30ed5dd13cd3`, workflow `df3c1ae3-de70-40dd-8150-751e5a83d8ac`) showed state `TASK_CREATED`, stage started `2026-12-10T18:59:28.756Z`, elapsed `27516 ms`, and created `2026-12-10T18:59:28.756Z`. After that workflow advanced, refresh showed state `ARCHITECTURE`, stage started `2026-12-10T18:59:56.667Z`, and elapsed `24 ms`. A later refresh kept that stage start and showed elapsed `1532 ms`. `Workflow stage check advanced` (`b414d14f-1d94-4437-942e-5265ab3f8c35`, task `901d17a0-afea-4599-8740-bd1409337e6f`, workflow `02c12b44-47bf-45be-97c5-e90e5e8bacf8`) showed state `ARCHITECTURE`, stage started `2026-12-10T18:59:28.825Z`, elapsed `29890 ms`, and created `2026-12-10T18:59:28.788Z`. `Workflow stage check pending` (`71ab8872-6538-4675-8d0c-73241832e61c`, task `0b32d4ac-f1cf-44e7-b08b-d398af265008`, workflow `8bfe15d4-22bf-489f-8a2a-5b12b3bbf20e`) showed state `HUMAN_APPROVAL`, stage started `2026-12-10T18:59:34.793Z`, elapsed `24437 ms`, and created `2026-12-10T18:59:28.858Z`. `Workflow stage check completed` (`2da82841-c942-4e17-8ac9-49b43ec07679`, task `04d5bdc3-546b-4067-aadd-dfd1986a9543`, workflow `60565702-a0ee-4e64-bfa7-96ab52ddd7ac`) showed state `COMPLETED`, stage started `2026-12-10T18:59:39.484Z`, elapsed `20257 ms`, and created `2026-12-10T18:59:34.844Z`. `Workflow stage check missing` showed `Create a workflow before viewing the stage start time.`. `GET /workflows/df3c1ae3-de70-40dd-8150-751e5a83d8ac` returned state `ARCHITECTURE` and stageStartedAt `2026-12-10T18:59:56.667Z`. `GET /workflows/8bfe15d4-22bf-489f-8a2a-5b12b3bbf20e` returned state `HUMAN_APPROVAL` and stageStartedAt `2026-12-10T18:59:34.793Z`. Agents showed idle resource counts: Architect completed 101, Developer 60, QA 45, and DevOps 105. Projects listed isolated workspaces, and `GET /projects/71ab8872-6538-4675-8d0c-73241832e61c/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Manual health returned HTTP 200 with status `ok`. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the stage start time, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 179 of 179, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowStage.ts`
  - `apps/dashboard/src/workflowStage.test.ts`
  - `apps/dashboard/src/WorkflowStagePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `56e1327`.

## TASK 12.36 — Show whether a selected workflow requires human intervention on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow requires human intervention, including the current state, whether intervention is required, the reason, the retry count, whether the stage timed out, and the approval status. A retry limit, a timed-out stage, and a rejected approval each report the matching reason. A task without a workflow reports that a workflow must be created first. Intervention status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view human intervention status.` before a task was selected. `Workflow intervention check created` (`9cb52804-2a3e-488d-ba6c-52dcec5d3643`, task `40ff3c18-8f00-4408-b1c7-f3d679d82c69`, workflow `97351c1e-da39-44f3-8080-e9919518fe14`) showed state `TASK_CREATED`, human intervention Not required, required No, reason None, retry count 0, and timed out No. Refresh kept that status. `Workflow intervention check limited` (`83d9f7bd-2aae-45d6-a611-ee758edf6b7e`, task `dd3f6787-b01f-4de5-9e44-10a84cb35597`, workflow `b850a860-179e-4797-8aba-f99f1112236e`) showed human intervention Required, required Yes, reason Retry limit reached, and retry count 3. `Workflow intervention check timed` (`e19ef6da-4e2e-451c-bf64-2db98ba13ac5`, task `4e6b1503-9134-404b-bb0b-7a4f0c4f06de`, workflow `8dbebab9-a97e-4aab-a61c-a6d77a961643`) showed human intervention Required, required Yes, reason Stage timed out, and timed out Yes. `Workflow intervention check rejected` (`704ef429-488a-4720-a716-1f3f525cf959`, task `7596d237-d331-4598-a8eb-d71cf5e9e968`, workflow `e9c86ee4-59c8-4567-823c-a18177d95607`) showed state `HUMAN_APPROVAL`, human intervention Required, required Yes, reason Approval rejected, and approval rejected. `Workflow intervention check recovered` (`c6a9770f-ca1c-49e3-819e-214ccbd28ce2`, task `91c965b4-5625-4b98-ad6a-ab051cca9acd`, workflow `e9359d47-a6dc-4da4-b5d5-ab0e0d9227dc`) showed human intervention Not required, required No, reason None, and retry count 0. `Workflow intervention check pending` (`ca7dc043-4ce6-48ea-adbd-8d2b44e20718`, task `4b798956-97bb-4911-ad84-af1bc0eea8be`, workflow `cf2dc5f1-5380-4f77-a560-1904d11eb3e9`) showed state `HUMAN_APPROVAL`, human intervention Not required, required No, reason None, and approval pending. `Workflow intervention check missing` showed `Create a workflow before viewing human intervention status.`. `GET /workflows/97351c1e-da39-44f3-8080-e9919518fe14` returned humanInterventionRequired false. `GET /workflows/b850a860-179e-4797-8aba-f99f1112236e` returned humanInterventionRequired true and retryCount 3. `GET /workflows/8dbebab9-a97e-4aab-a61c-a6d77a961643` returned humanInterventionRequired true and timedOut true. `GET /workflows/e9c86ee4-59c8-4567-823c-a18177d95607` returned humanInterventionRequired true and approvalStatus `rejected`. Agents showed idle resource counts: Architect completed 103, Developer 62, QA 47, and DevOps 109. Projects listed isolated workspaces, and `GET /projects/ca7dc043-4ce6-48ea-adbd-8d2b44e20718/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 15000 ms for this verification run. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with human intervention status, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 185 of 185, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowIntervention.ts`
  - `apps/dashboard/src/workflowIntervention.test.ts`
  - `apps/dashboard/src/WorkflowInterventionPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `24959aa`.

## TASK 12.37 — Show the retry count for a selected workflow on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the retry count for a selected project task workflow, including the current state, the retry limit, how many retries have been used, and whether the count is unused, in use, or at the limit. Advancing a workflow resets the retry count. Recovering a workflow also resets the retry count. A task without a workflow reports that a workflow must be created first. The retry count can be refreshed.
- Evidence: The Workflows page showed `Select a task to view the retry count.` before a task was selected. `Workflow retry count check unused` (`3b6bd31c-7e0a-4e86-ba9a-6e0a38b72eff`, task `dee51601-87f7-4eee-af7e-d71be3f011d7`, workflow `889021f7-b657-4a39-902d-b3f06112ee89`) showed state `TASK_CREATED`, retry count 0, retry limit 3, used `0 of 3`, and count status Unused. `Workflow retry count check once` (`e2ec563d-8999-4056-b353-6c6e3402bb11`, task `8a1be7fd-dfcf-4438-969d-fb87b62ce04a`, workflow `edcb3e45-5732-4d71-bb19-c2aede85e710`) showed retry count 1, used `1 of 3`, and count status In use. `Workflow retry count check twice` (`a7f1a269-331d-4036-8c45-679105d9a2e3`, task `fb26015e-30e4-4a18-9406-6849f459f3b1`, workflow `5d0ef899-640c-4151-9d1c-46dde4620f47`) showed retry count 2, used `2 of 3`, and count status In use. `Workflow retry count check limit` (`6e0b016f-2b82-400d-b3fd-12a7b8f50f3a`, task `4f96cc1e-b06e-4400-9a18-6c42828e07c1`, workflow `4f69ce32-cd07-43cc-8c9d-35a1e351135b`) showed retry count 3, used `3 of 3`, and count status At limit. `Workflow retry count check advanced` (`c57fd7e7-3431-440d-9a05-ced8a6e1a090`, task `973bda4d-ad78-4f12-9c87-c75ceab6ecb7`, workflow `3c3ff65f-46a3-4637-8813-c31cae657509`) showed state `ARCHITECTURE`, retry count 0, used `0 of 3`, and count status Unused. `Workflow retry count check recovered` (`d5ecdcb3-f4f8-47a5-a5ff-74d7c95b4875`, task `ca4c5422-152d-434d-8224-9acc24e7c88e`, workflow `b9a4fdc4-8f66-48e6-87c9-8e78034d074e`) showed retry count 0, used `0 of 3`, and count status Unused. `Workflow retry count check missing` showed `Create a workflow before viewing the retry count.`. `Workflow retry count check refresh` (`f784978b-b8c7-406e-9242-b958bdaf495b`, task `eb554c96-c8d3-4e7a-bb48-f381797dd614`, workflow `79f4dfb9-9b41-4603-9800-b109de86ed0e`) showed retry count 0, then retry count 1, used `1 of 3`, and count status In use after a retry and refresh. `GET /workflows/889021f7-b657-4a39-902d-b3f06112ee89` returned retryCount 0. `GET /workflows/5d0ef899-640c-4151-9d1c-46dde4620f47` returned retryCount 2. `GET /workflows/4f69ce32-cd07-43cc-8c9d-35a1e351135b` returned retryCount 3. Agents showed idle resource counts: Architect completed 103, Developer 62, QA 47, and DevOps 109. Projects listed isolated workspaces, and `GET /projects/ca7dc043-4ce6-48ea-adbd-8d2b44e20718/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the retry count, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 190 of 190, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowRetryCount.ts`
  - `apps/dashboard/src/workflowRetryCount.test.ts`
  - `apps/dashboard/src/WorkflowRetryCountPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `04e3789`.

## TASK 12.38 — Show whether a selected workflow has timed out on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow has timed out, including the current state, whether the stage has timed out, whether human intervention is required, the stage start time, elapsed time, and the timeout. Loading the status applies the timeout when the current stage has expired. Recovering a timed-out workflow clears the timed-out flag. A task without a workflow reports that a workflow must be created first. The timed-out status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view whether the workflow has timed out.` before a task was selected. `Workflow timed out check fresh now` (`3bc68d64-7609-4873-a0f2-46ee57a9e27a`, task `103e8690-afde-431a-815c-a4cd4e63bd17`, workflow `c57bee59-7869-491e-9ebc-3316c7afb67f`) showed state `TASK_CREATED`, Timed out Not timed out, Has timed out No, human intervention No, elapsed 5214 ms, and timeout 15000 ms. Refresh kept Not timed out with elapsed 8616 ms. `Workflow timed out check expired` (`e58ba2e8-021d-4e01-94c5-01e424c814c1`, task `bd97308a-6cf1-4e80-8b4f-1bcb6d2fdf2e`, workflow `6e966396-b8ce-4d4f-bcb1-9c3a0634d51d`) showed Timed out, Has timed out Yes, and human intervention Yes. `Workflow timed out check recovered` (`325a9b5e-7cd8-4827-b8aa-ff5f1f0e261c`, task `7f14ce83-0ded-4c69-b6cf-526c0912bc0b`, workflow `c65f46e6-d43f-4f5d-8c9b-e8ddb4623286`) showed Not timed out, Has timed out No, and human intervention No after recovery. `Workflow timed out check advanced now` (`9f10e59a-f016-48dc-9d82-db1d7886740f`, task `0baf7cdc-79c9-4aa1-8c68-02ebbd0019d1`, workflow `f537ee28-749e-48c4-a82a-a55f995f4a15`) showed state `ARCHITECTURE`, Not timed out, and Has timed out No. `Workflow timed out check advanced` (`8f82583e-ce65-41a7-862c-021529b4944f`, task `7367c213-e1e3-49a0-a54e-263499193bba`, workflow `c07e7bb6-31de-4a79-a592-9fb81aee9c0f`) later showed state `ARCHITECTURE`, Timed out, and Has timed out Yes. `Workflow timed out check completed now` (`40d75a85-bdd6-4f47-9c61-6a35a0340370`, task `a7770ba8-2b38-4ee2-8211-17b8b29de357`, workflow `03a8d5db-b099-4f5c-b799-f062cf232d95`) showed state `COMPLETED`, Not timed out, Has timed out No, and human intervention No. `Workflow timed out check completed` (`214a2d30-dcd9-403b-a0a0-088746472ca0`, task `b5d25a39-f71e-4ceb-ae20-9b00e133c342`, workflow `daab81c0-fb5f-4deb-99d7-759dcf6ce943`) later showed state `COMPLETED`, Timed out, and Has timed out Yes. `Workflow timed out check missing` showed `Create a workflow before viewing whether it has timed out.`. `Workflow timed out check refresh live` (`839f2e9c-3817-4d6c-8a0c-3c846f09cad3`, task `c54c75b3-8c45-499c-aea7-d533f201779e`, workflow `290a76d4-7189-40ee-b15c-a26af5b21e01`) showed Not timed out and Has timed out No, then Timed out, Has timed out Yes, human intervention Yes, and elapsed 24029 ms after the stage expired and the status was refreshed. `GET /workflows/6e966396-b8ce-4d4f-bcb1-9c3a0634d51d/timeout` returned timedOut true and humanInterventionRequired true. `GET /workflows/c65f46e6-d43f-4f5d-8c9b-e8ddb4623286` returned timedOut false after recovery. `GET /workflows/03a8d5db-b099-4f5c-b799-f062cf232d95` returned state `COMPLETED` and timedOut false. `GET /workflows/290a76d4-7189-40ee-b15c-a26af5b21e01/timeout` returned timedOut true. Agents showed idle resource counts: Architect completed 105, Developer 64, QA 49, and DevOps 113. Projects listed isolated workspaces, and `GET /projects/40d75a85-bdd6-4f47-9c61-6a35a0340370/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 15000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 194 of 194, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowTimedOut.ts`
  - `apps/dashboard/src/workflowTimedOut.test.ts`
  - `apps/dashboard/src/WorkflowTimedOutPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `7bb4a39`.

## TASK 12.39 — Show whether a selected workflow is completed on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow is completed, including the current state, whether the workflow has reached `COMPLETED`, the approval status, whether human intervention is required, and whether the stage timed out. A workflow in `DEPLOYMENT` is not completed. A task without a workflow reports that a workflow must be created first. The completed status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view whether the workflow is completed.` before a task was selected. `Workflow completed check created` (`f5d71540-a4e6-459f-be4c-b376e780fb8d`, task `7aadf8a5-0e99-495b-acac-f3a6f583189a`, workflow `3f86bc69-69c4-4e4d-9d01-8a3fc3275d3b`) showed state `TASK_CREATED`, Not completed, Is completed No, approval Not requested, human intervention No, and timed out No. Refresh kept that status. `Workflow completed check advanced` (`385799b7-6f89-4574-ab6c-85fd0aafd2c9`, task `df0d71df-5ba7-4cb1-952c-8f10a8d25ef1`, workflow `afb28a8c-5ed1-465e-a6ed-22db2002baa7`) showed state `ARCHITECTURE`, Not completed, and Is completed No. `Workflow completed check pending` (`c1adcb4e-e4da-4c36-9d0c-e8f43e6e8d5e`, task `ef2fab61-9092-4628-9b00-1df88e35514f`, workflow `c7ea8942-44be-49c7-9af6-897d81f4b184`) showed state `HUMAN_APPROVAL`, Not completed, Is completed No, and approval Pending. `Workflow completed check deployment` (`d6046429-6e25-4854-a09d-68898ae1f86f`, task `25e8184b-8ae0-4516-b79a-03df8896e9f1`, workflow `abedb5e8-56be-44c6-81b6-8c9411fa2074`) showed state `DEPLOYMENT`, Not completed, Is completed No, and approval Approved. `Workflow completed check finished` (`3ee29cfc-17ff-414f-9266-344c50976cfd`, task `c81fb18f-1926-428d-939b-64774a071963`, workflow `21ae4c91-1dc8-4ad3-9820-235cd7bd7713`) showed state `COMPLETED`, Completed, Is completed Yes, approval Approved, human intervention No, and timed out No. `Workflow completed check rejected` (`0bb6916c-9eb0-4e09-bf6a-f94b83db4147`, task `e0a58a45-f9c7-45d5-8ea4-9420d14b02d5`, workflow `3beb3c02-8ca6-47c5-b8e7-dbcdfffc5c17`) showed state `HUMAN_APPROVAL`, Not completed, Is completed No, approval Rejected, and human intervention Yes. `Workflow completed check missing` showed `Create a workflow before viewing whether it is completed.`. `Workflow completed check refresh` (`08f41135-e165-4e17-b352-e77274145bdf`, task `8729e23e-d020-4936-a6af-47d8ad880ff3`, workflow `3094f2c8-a630-4c3b-9e3d-9b41df9beff9`) showed state `TASK_CREATED`, Not completed, and Is completed No, then state `COMPLETED`, Completed, Is completed Yes, and approval Approved after the workflow finished and the status was refreshed. `GET /workflows/3f86bc69-69c4-4e4d-9d01-8a3fc3275d3b` returned state `TASK_CREATED`. `GET /workflows/abedb5e8-56be-44c6-81b6-8c9411fa2074` returned state `DEPLOYMENT` and approvalStatus `approved`. `GET /workflows/21ae4c91-1dc8-4ad3-9820-235cd7bd7713` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/3beb3c02-8ca6-47c5-b8e7-dbcdfffc5c17` returned state `HUMAN_APPROVAL`, approvalStatus `rejected`, and humanInterventionRequired true. `GET /workflows/3094f2c8-a630-4c3b-9e3d-9b41df9beff9` returned state `COMPLETED` and approvalStatus `approved`. Agents showed idle resource counts: Architect completed 110, Developer 69, QA 54, and DevOps 123. Projects listed isolated workspaces, and `GET /projects/3ee29cfc-17ff-414f-9266-344c50976cfd/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the completed status, and the page had no horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 198 of 198, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowCompleted.ts`
  - `apps/dashboard/src/workflowCompleted.test.ts`
  - `apps/dashboard/src/WorkflowCompletedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `a1c0ad5`.

## TASK 12.40 — Show whether a selected workflow is waiting for human approval on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow is waiting for human approval, including the current state, whether the workflow is paused for a pending decision, the approval status, whether approval is required, and whether human intervention is required. A workflow is waiting only when its state is `HUMAN_APPROVAL` and its approval status is pending. An approved or rejected workflow is not waiting. A task without a workflow reports that a workflow must be created first. The waiting status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view whether the workflow is waiting for human approval.` before a task was selected. `Workflow waiting approval check created` (`1107bc44-3331-470f-8be3-839094e0af8c`, task `a5955874-9e67-47a1-99ae-c01940518269`, workflow `7b9da80b-270a-42ce-b239-22922bf27a64`) showed state `TASK_CREATED`, Not waiting, Is waiting No, approval Not requested, approval required No, and human intervention No. Refresh kept that status. `Workflow waiting approval check advanced` (`3a25b692-b0e3-4b76-9e54-93c297d2c486`, task `d1ac293b-464b-49dd-b799-569b5b541226`, workflow `d082a8eb-a37e-4e6e-b46d-2881d747b6fb`) showed state `ARCHITECTURE`, Not waiting, and Is waiting No. `Workflow waiting approval check pending` (`b0470c8e-ca38-40ff-9881-679222082b66`, task `ba07b2f7-9900-461d-ad14-79f0da6ac467`, workflow `308c47b9-f513-46d2-8c71-3479687d3624`) showed state `HUMAN_APPROVAL`, Waiting, Is waiting Yes, approval Pending, approval required Yes, and human intervention No. `Workflow waiting approval check approved` (`51eb253a-df64-490d-9236-2a9fe49a4f3d`, task `5403a98b-cd50-4ed1-b997-ea53d3a2c0ce`, workflow `dffa29e7-3047-4970-8661-1b89f6f1eb59`) showed state `HUMAN_APPROVAL`, Not waiting, Is waiting No, approval Approved, and approval required No. `Workflow waiting approval check deployment` (`8b534211-d5ca-49d7-ad05-fb3aa31f4783`, task `22e6893b-6776-4a93-b261-97ded7c00cfe`, workflow `5209fce4-6da1-4456-88e5-dc4ea503cb53`) showed state `DEPLOYMENT`, Not waiting, Is waiting No, and approval Approved. `Workflow waiting approval check finished` (`bdba4f26-9a3d-4936-9a77-15b0656fc2e3`, task `454ddef8-beca-46a1-8e2c-bbc0e1531285`, workflow `20a84cd0-3c31-4ad3-88e8-5dea0546e462`) showed state `COMPLETED`, Not waiting, Is waiting No, and approval Approved. `Workflow waiting approval check rejected` (`6de1bce3-dcfc-4a81-9a77-f4d884074b5a`, task `e6b35636-39b2-4a0b-b2f9-c82c2268c476`, workflow `045eb1cf-3573-42ab-867f-b11c647c8432`) showed state `HUMAN_APPROVAL`, Not waiting, Is waiting No, approval Rejected, approval required Yes, and human intervention Yes. `Workflow waiting approval check missing` showed `Create a workflow before viewing whether it is waiting for human approval.`. `Workflow waiting approval check refresh` (`a5c5aa77-1bd6-4021-805f-cff907181047`, task `447a28b4-8ebb-4683-a879-77cb02291921`, workflow `cf24388c-baec-437b-a708-6e7fd2cfc349`) showed state `TASK_CREATED`, Not waiting, and Is waiting No, then state `HUMAN_APPROVAL`, Waiting, Is waiting Yes, approval Pending, and approval required Yes after execution reached approval and the status was refreshed. `GET /workflows/308c47b9-f513-46d2-8c71-3479687d3624/approval` returned state `HUMAN_APPROVAL`, approvalStatus `pending`, and approvalRequired true. `GET /workflows/dffa29e7-3047-4970-8661-1b89f6f1eb59/approval` returned approvalStatus `approved` and approvalRequired false. `GET /workflows/045eb1cf-3573-42ab-867f-b11c647c8432/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/cf24388c-baec-437b-a708-6e7fd2cfc349/approval` returned state `HUMAN_APPROVAL`, approvalStatus `pending`, and approvalRequired true. Agents showed idle resource counts: Architect completed 116, Developer 75, QA 60, and DevOps 135. Projects listed isolated workspaces, and `GET /projects/b0470c8e-ca38-40ff-9881-679222082b66/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the waiting approval status, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 202 of 202, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowWaitingApproval.ts`
  - `apps/dashboard/src/workflowWaitingApproval.test.ts`
  - `apps/dashboard/src/WorkflowWaitingApprovalPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `6112ef2`.

## TASK 12.41 — Show whether a selected workflow has been approved on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow has been approved, including the current state, whether the approval status is approved, the approval decision, whether approval is required, and whether human intervention is required. A workflow is approved when its approval status is `approved`, including after it advances to deployment or completion. Pending and rejected workflows are not approved. A task without a workflow reports that a workflow must be created first. The approved status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view whether the workflow has been approved.` before a task was selected. `Workflow approved check created` (`76e9ab38-9be3-41a7-9fcf-675a535df807`, task `4a853524-f4fb-475a-9661-3c20a013f3aa`, workflow `449dc676-f0e2-4621-b8a3-8373d5a892b1`) showed state `TASK_CREATED`, Not approved, Is approved No, approval Not requested, approval required No, and human intervention No. Refresh kept that status. `Workflow approved check advanced` (`21f169ce-c3a4-4dca-b44e-975016702530`, task `39ecb5d9-97ae-4573-be27-7027a91611b4`, workflow `4221a796-23c1-4987-9516-c1729ab9b46d`) showed state `ARCHITECTURE`, Not approved, and Is approved No. `Workflow approved check pending` (`e0d02822-d8d1-43d9-b1c9-8edeccbf5ab1`, task `a2d1d7ae-b7b5-497b-8cbb-7cf2cb603e03`, workflow `f048e244-0d95-40ef-b01d-b6d5be4d3165`) showed state `HUMAN_APPROVAL`, Not approved, Is approved No, approval Pending, and approval required Yes. `Workflow approved check approved` (`6ee50010-b0e6-4222-8558-ab0965052db6`, task `caff2a49-89e2-427f-aed2-ff201a7e84cc`, workflow `96352855-7c74-4281-9cf5-3ad1beda3942`) showed state `HUMAN_APPROVAL`, Approved, Is approved Yes, approval Approved, and approval required No. `Workflow approved check deployment` (`0f37f263-51f3-48f7-8f23-51d08881ec3a`, task `73a86505-dad3-4dd9-a7b8-3b87c07ab1e1`, workflow `7b847b6e-e274-4c72-86f0-c86b3dec97f8`) showed state `DEPLOYMENT`, Approved, Is approved Yes, and approval Approved. `Workflow approved check finished` (`cc1e2f93-f48f-4871-8747-a690a815fd91`, task `7f140199-242a-42ef-a106-39584e203f0e`, workflow `b872f8e5-8d18-4050-ab30-8ae56ad6f146`) showed state `COMPLETED`, Approved, Is approved Yes, and approval Approved. `Workflow approved check rejected` (`11e74563-a3e0-4421-891a-557a6e86852f`, task `8ed790eb-c19c-4938-a02d-fa547781526d`, workflow `53e90155-1b3c-4c36-bf76-4b36f6b5294d`) showed state `HUMAN_APPROVAL`, Not approved, Is approved No, approval Rejected, approval required Yes, and human intervention Yes. `Workflow approved check missing` showed `Create a workflow before viewing whether it has been approved.`. `Workflow approved check refresh` (`4fb5a9e6-f134-433b-ab3d-8354f0eaac96`, task `109efaf1-1bff-49c7-b51b-4de07cef0ba9`, workflow `22b6a262-e09d-46e7-9180-b886912cf1d5`) showed state `HUMAN_APPROVAL`, Not approved, Is approved No, and approval Pending, then Approved, Is approved Yes, approval Approved, and approval required No after approval and refresh. `GET /workflows/96352855-7c74-4281-9cf5-3ad1beda3942/approval` returned approvalStatus `approved` and approvalRequired false. `GET /workflows/f048e244-0d95-40ef-b01d-b6d5be4d3165/approval` returned approvalStatus `pending` and approvalRequired true. `GET /workflows/53e90155-1b3c-4c36-bf76-4b36f6b5294d/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/b872f8e5-8d18-4050-ab30-8ae56ad6f146/approval` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/22b6a262-e09d-46e7-9180-b886912cf1d5/approval` returned state `HUMAN_APPROVAL`, approvalStatus `approved`, and approvalRequired false. Agents showed idle resource counts: Architect completed 122, Developer 81, QA 66, and DevOps 147. Projects listed isolated workspaces, and `GET /projects/6ee50010-b0e6-4222-8558-ab0965052db6/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the approved status, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 207 of 207, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowApproved.ts`
  - `apps/dashboard/src/workflowApproved.test.ts`
  - `apps/dashboard/src/WorkflowApprovedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `5ab4e4d`.

## TASK 12.42 — Show whether a selected workflow has been rejected on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow has been rejected, including the current state, whether the approval status is rejected, the approval decision, whether approval is required, and whether human intervention is required. A workflow is rejected when its approval status is `rejected`. Pending, approved, deployment, and completed workflows are not rejected. A task without a workflow reports that a workflow must be created first. The rejected status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view whether the workflow has been rejected.` before a task was selected. `Workflow rejected check created` (`3c558f9d-1f27-4137-9b5b-a47f2cdd9c1d`, task `f4be1230-3640-43d6-a498-1880c5aad49b`, workflow `51e7e819-f24c-4388-bf7c-860b52768497`) showed state `TASK_CREATED`, Not rejected, Is rejected No, approval Not requested, approval required No, and human intervention No. Refresh kept that status. `Workflow rejected check advanced` (`b4f42378-7314-4c63-b559-800686215cb0`, task `db15ffe9-b9c0-4606-8652-239be1ed21bb`, workflow `898c58dc-48ab-4825-8d6d-fe7a1c3353d7`) showed state `ARCHITECTURE`, Not rejected, and Is rejected No. `Workflow rejected check pending` (`30559ba8-fa49-4322-9f72-f089f0106b1a`, task `ae5b5c00-4bba-4412-a88e-9603e9acd1d7`, workflow `61c41e2d-17e0-4548-beae-5c9cb297bb11`) showed state `HUMAN_APPROVAL`, Not rejected, Is rejected No, approval Pending, and approval required Yes. `Workflow rejected check approved` (`159521c8-0f7a-4695-b465-b95ab9f54641`, task `3c72ebad-2540-47f4-831c-c671d94f752d`, workflow `eec48d8e-197e-4166-b55e-652f71d787a4`) showed state `HUMAN_APPROVAL`, Not rejected, Is rejected No, and approval Approved. `Workflow rejected check deployment` (`ec00b973-5022-4e28-89e4-cc3a2d15a037`, task `9c78fab0-7490-4a2a-adba-e97f5ed41cc4`, workflow `d844d9eb-c5ed-4d4f-b64f-e979bd7cbee5`) showed state `DEPLOYMENT`, Not rejected, Is rejected No, and approval Approved. `Workflow rejected check finished` (`b78c6421-7aeb-442f-9b9c-f69ede85e481`, task `4268ec26-58a4-4532-9c03-d8d18b9bac95`, workflow `ec70bf23-f774-4284-b5a5-831fffee85d4`) showed state `COMPLETED`, Not rejected, Is rejected No, and approval Approved. `Workflow rejected check rejected` (`e532ec6a-a16e-4764-855b-25b54ea6d28a`, task `dbfc9899-6fb0-48fe-b27d-d1abe6b0f8c0`, workflow `798139cf-6e38-4d87-9dcf-6ea88cd4ac57`) showed state `HUMAN_APPROVAL`, Rejected, Is rejected Yes, approval Rejected, approval required Yes, and human intervention Yes. `Workflow rejected check missing` showed `Create a workflow before viewing whether it has been rejected.`. `Workflow rejected check refresh` (`745f896a-b98c-4444-bc88-fc41b8a5768d`, task `4ab3ffb1-601a-4e94-9334-f32fb8e8713f`, workflow `84e55354-ab06-4079-aca6-5b316199c3f5`) showed state `HUMAN_APPROVAL`, Not rejected, Is rejected No, and approval Pending, then Rejected, Is rejected Yes, approval Rejected, approval required Yes, and human intervention Yes after rejection and refresh. `GET /workflows/798139cf-6e38-4d87-9dcf-6ea88cd4ac57/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/61c41e2d-17e0-4548-beae-5c9cb297bb11/approval` returned approvalStatus `pending` and approvalRequired true. `GET /workflows/eec48d8e-197e-4166-b55e-652f71d787a4/approval` returned approvalStatus `approved` and approvalRequired false. `GET /workflows/ec70bf23-f774-4284-b5a5-831fffee85d4/approval` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/84e55354-ab06-4079-aca6-5b316199c3f5/approval` returned state `HUMAN_APPROVAL`, approvalStatus `rejected`, and approvalRequired true. Agents showed idle resource counts: Architect completed 128, Developer 87, QA 72, and DevOps 159. Projects listed isolated workspaces, and `GET /projects/e532ec6a-a16e-4764-855b-25b54ea6d28a/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the rejected status, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 212 of 212, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowRejected.ts`
  - `apps/dashboard/src/workflowRejected.test.ts`
  - `apps/dashboard/src/WorkflowRejectedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `e992f5c`.

## TASK 12.43 — Show whether approval is required for a selected workflow on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether approval is required for a selected project task workflow, including the current state, whether approval is required, the approval decision, whether approval blocks advance, and whether human intervention is required. Approval is required when the approval response reports `approvalRequired` true, which applies while the workflow is at `HUMAN_APPROVAL` and the approval status is not approved. Pending and rejected workflows require approval. Created, advanced, approved, deployment, and completed workflows do not. A task without a workflow reports that a workflow must be created first. The approval requirement can be refreshed.
- Evidence: The Workflows page showed `Select a task to view whether approval is required for the workflow.` before a task was selected. `Workflow approval required check created` (`09d6038a-be33-4b8d-a421-6386f896c96e`, task `0b402ead-2ec2-463d-a7d4-bfb7bcaf6f88`, workflow `8c0c6a54-20b8-4072-a761-1fad86190be9`) showed state `TASK_CREATED`, Not required, Is required No, approval Not requested, blocks advance No, and human intervention No. Refresh kept that status. `Workflow approval required check advanced` (`93393f22-ec7b-4b8c-b4f5-91bcb3b5d9fc`, task `73248cee-7b90-4456-bca4-fb01cd0ed63a`, workflow `d2f0e715-6347-496a-b9aa-434440e6268a`) showed state `ARCHITECTURE`, Not required, and Is required No. `Workflow approval required check pending` (`56e7faba-21ca-49ad-a469-6f29d8c117c3`, task `74c9ea37-6080-490f-9aa5-40eb6c172822`, workflow `b96599cf-2a96-4e09-a789-0b91fe12a421`) showed state `HUMAN_APPROVAL`, Required, Is required Yes, approval Pending, and blocks advance Yes. `Workflow approval required check approved` (`1eeba0e9-172c-476d-ba09-4ce7e4d04695`, task `aec5973a-819c-4de9-9813-405edfde91f0`, workflow `8c6c8dda-4558-4dd0-bcc1-04c38599bb05`) showed state `HUMAN_APPROVAL`, Not required, Is required No, and approval Approved. `Workflow approval required check deployment` (`a91a0469-0298-43b2-9145-e1d5aa4fa79f`, task `70a4ea55-db87-4fff-8820-ec9ebc20df7f`, workflow `5b76cf1e-9cb0-4f83-8973-22ceef982b7e`) showed state `DEPLOYMENT`, Not required, Is required No, and approval Approved. `Workflow approval required check finished` (`6c00d2e8-e3c1-4cb6-85e4-735a8358c8bb`, task `8832d0ae-2039-4f48-bbae-cec87b39c550`, workflow `51e3c4a2-6cc7-413b-9c54-ccd57d271d09`) showed state `COMPLETED`, Not required, Is required No, and approval Approved. `Workflow approval required check rejected` (`46b06448-b3e4-4fcd-bfb4-6c7988a286d7`, task `ce638335-33f0-471e-8258-c0f8e07007b8`, workflow `936b13e1-77a4-450d-9750-365ee1c2368d`) showed state `HUMAN_APPROVAL`, Required, Is required Yes, approval Rejected, blocks advance Yes, and human intervention Yes. `Workflow approval required check missing` showed `Create a workflow before viewing whether approval is required.`. `Workflow approval required check refresh` (`afbd57b3-aea2-4a29-b7ae-e151f61eaa73`, task `ce7881c2-f48f-4d17-a73c-848603fe7154`, workflow `a5a6364e-aa09-474e-9aad-0c350b12ef4e`) showed state `HUMAN_APPROVAL`, Required, Is required Yes, and approval Pending, then Not required, Is required No, approval Approved, and blocks advance No after approval and refresh. `GET /workflows/b96599cf-2a96-4e09-a789-0b91fe12a421/approval` returned approvalStatus `pending` and approvalRequired true. `GET /workflows/936b13e1-77a4-450d-9750-365ee1c2368d/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/8c6c8dda-4558-4dd0-bcc1-04c38599bb05/approval` returned approvalStatus `approved` and approvalRequired false. `GET /workflows/51e3c4a2-6cc7-413b-9c54-ccd57d271d09/approval` returned state `COMPLETED` and approvalRequired false. `GET /workflows/8c0c6a54-20b8-4072-a761-1fad86190be9/approval` returned state `TASK_CREATED` and approvalRequired false. `GET /workflows/a5a6364e-aa09-474e-9aad-0c350b12ef4e/approval` returned state `HUMAN_APPROVAL`, approvalStatus `approved`, and approvalRequired false. Agents showed idle resource counts: Architect completed 134, Developer 93, QA 78, and DevOps 171. Projects listed isolated workspaces, and `GET /projects/56e7faba-21ca-49ad-a469-6f29d8c117c3/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the approval requirement, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 217 of 217, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowApprovalRequired.ts`
  - `apps/dashboard/src/workflowApprovalRequired.test.ts`
  - `apps/dashboard/src/WorkflowApprovalRequiredPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `db89647`.

## TASK 12.44 — Show whether a selected workflow has no approval decision on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow has no approval decision, including the current state, whether the approval status is none, the approval status, whether approval is required, and whether human intervention is required. A workflow has no approval decision when its approval status is `none`. Pending, approved, rejected, deployment, and completed workflows have a recorded decision. A task without a workflow reports that a workflow must be created first. The no-approval-decision status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view whether the workflow has no approval decision.` before a task was selected. `Workflow no approval decision check created` (`864e8199-4d91-41db-b24c-867acf0dd4bc`, task `fa5b6faa-bf9d-4cd3-813e-bd9353156ca7`, workflow `917e69a2-bd0d-4be9-b019-b57a8b011de7`) showed state `TASK_CREATED`, No decision, Has no decision Yes, approval Not requested, approval required No, and human intervention No. Refresh kept that status. `Workflow no approval decision check advanced` (`19f108c3-dc01-4f90-b10f-2095016b0bca`, task `e0d30326-c2fc-451f-8708-ef9bcfef0c23`, workflow `0e7f61a2-5893-4f5f-bc8e-d358d38f3642`) showed state `ARCHITECTURE`, No decision, and Has no decision Yes. `Workflow no approval decision check pending` (`0108935f-26fd-4640-b95b-d956487c48eb`, task `84e66083-1fb7-487c-b1be-4c647616a2be`, workflow `96b3c7bd-7238-47ca-b463-9c5a4d8d05e6`) showed state `HUMAN_APPROVAL`, Decision recorded, Has no decision No, approval Pending, and approval required Yes. `Workflow no approval decision check approved` (`017f046b-c715-45f0-b709-bb6f8ece02a4`, task `bb7119f4-4155-487d-a8ac-d4ea099323c4`, workflow `c01bb7a5-7f59-43c1-85ab-55a63244d384`) showed state `HUMAN_APPROVAL`, Decision recorded, Has no decision No, and approval Approved. `Workflow no approval decision check deployment` (`565b5692-2f4e-4a53-87fc-df967a06a68a`, task `1fbbd0e4-1bdc-445b-974e-377dd1037592`, workflow `fea963ea-fe8d-4460-9101-66c22e98fae2`) showed state `DEPLOYMENT`, Decision recorded, Has no decision No, and approval Approved. `Workflow no approval decision check finished` (`21e0705a-7559-4d29-a8f1-03473bd9a97d`, task `39d21b68-e491-4b19-aae7-ac0512a5b6dd`, workflow `1796e758-b23b-44c5-9e28-134c3736025d`) showed state `COMPLETED`, Decision recorded, Has no decision No, and approval Approved. `Workflow no approval decision check rejected` (`40071cd4-c1da-4cea-b0fc-be53c95eafbf`, task `1d9db40f-fb65-413e-a840-925fa3c067e2`, workflow `2babf804-c3e8-4bd7-a052-2834685953f4`) showed state `HUMAN_APPROVAL`, Decision recorded, Has no decision No, approval Rejected, approval required Yes, and human intervention Yes. `Workflow no approval decision check missing` showed `Create a workflow before viewing whether it has no approval decision.`. `Workflow no approval decision check refresh` (`cdabac17-1893-4961-9fe0-b8dd0590f90a`, task `b98a10a4-aa0c-4fa3-9906-382e3af61204`, workflow `3c4e25c8-3a03-4b04-8048-b50a34a97c15`) showed state `TASK_CREATED`, No decision, Has no decision Yes, and approval Not requested, then `HUMAN_APPROVAL`, Decision recorded, Has no decision No, approval Pending, and approval required Yes after execution and refresh. `GET /workflows/917e69a2-bd0d-4be9-b019-b57a8b011de7/approval` returned approvalStatus `none` and approvalRequired false. `GET /workflows/96b3c7bd-7238-47ca-b463-9c5a4d8d05e6/approval` returned approvalStatus `pending` and approvalRequired true. `GET /workflows/c01bb7a5-7f59-43c1-85ab-55a63244d384/approval` returned approvalStatus `approved` and approvalRequired false. `GET /workflows/2babf804-c3e8-4bd7-a052-2834685953f4/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/1796e758-b23b-44c5-9e28-134c3736025d/approval` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/3c4e25c8-3a03-4b04-8048-b50a34a97c15/approval` returned state `HUMAN_APPROVAL`, approvalStatus `pending`, and approvalRequired true. Agents showed idle resource counts: Architect completed 140, Developer 99, QA 84, and DevOps 183. Projects listed isolated workspaces, and `GET /projects/0108935f-26fd-4640-b95b-d956487c48eb/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the no-approval-decision status, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 221 of 221, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowNoApprovalDecision.ts`
  - `apps/dashboard/src/workflowNoApprovalDecision.test.ts`
  - `apps/dashboard/src/WorkflowNoApprovalDecisionPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `0382131`.

## TASK 12.45 — Show whether a selected workflow has a recorded approval decision on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow has a recorded approval decision, including the current state, whether the approval status is pending, approved, or rejected, the approval status, whether approval is required, and whether human intervention is required. A workflow has a recorded approval decision when its approval status is `pending`, `approved`, or `rejected`. Created and advanced workflows have no recorded decision. A task without a workflow reports that a workflow must be created first. The recorded approval decision status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view whether the workflow has a recorded approval decision.` before a task was selected. `Workflow recorded approval decision check created` (`3a150c0d-1261-4676-8d97-871e807a7baa`, task `afd9c5d4-e019-4e42-bf04-a0342fc203d2`, workflow `7fd3f736-6343-4a0b-a57f-f3f94bc196e1`) showed state `TASK_CREATED`, No decision, Has decision No, approval Not requested, approval required No, and human intervention No. Refresh kept that status. `Workflow recorded approval decision check advanced` (`883abd07-981c-4d30-8127-0c7c2c5dadd1`, task `616cc36b-ee55-4114-a21c-87dca865726c`, workflow `42bc5341-de7c-42b9-bb96-e39a82fcdb2b`) showed state `ARCHITECTURE`, No decision, and Has decision No. `Workflow recorded approval decision check pending` (`cf3e2da4-fd23-402a-ad64-354fb90288df`, task `ff588a72-e28b-4db2-bf84-e702fb452d61`, workflow `e831c3ef-5622-46aa-bec5-e30c47e70487`) showed state `HUMAN_APPROVAL`, Decision recorded, Has decision Yes, approval Pending, and approval required Yes. `Workflow recorded approval decision check approved` (`ba89b781-d90c-4bf6-b68c-9d00196d1ca1`, task `3d19821c-a71b-4309-9967-6c01c091b4fb`, workflow `e2b4193e-3aa5-4bbb-9dc5-35c1581a6488`) showed state `HUMAN_APPROVAL`, Decision recorded, Has decision Yes, and approval Approved. `Workflow recorded approval decision check deployment` (`a211061c-ff2f-4e3f-a99b-4aa080c1198d`, task `28351785-9800-4c6b-92de-76b9ec8408af`, workflow `9960302d-97e5-4539-b85f-e5771a8f08d9`) showed state `DEPLOYMENT`, Decision recorded, Has decision Yes, and approval Approved. `Workflow recorded approval decision check finished` (`74b87116-763f-40ea-8da9-05ec7c0d5a69`, task `22594eed-f6ce-4396-93b5-73fda8afb782`, workflow `e448890f-2479-4f1f-8b6a-eb5b1a12bf3d`) showed state `COMPLETED`, Decision recorded, Has decision Yes, and approval Approved. `Workflow recorded approval decision check rejected` (`7084e24d-84ba-4f73-b88d-2de192f7974d`, task `75e4dc37-7f0b-46aa-9c73-8ab722894b1b`, workflow `a3962214-5bbf-4313-981f-3307ae8a7585`) showed state `HUMAN_APPROVAL`, Decision recorded, Has decision Yes, approval Rejected, approval required Yes, and human intervention Yes. `Workflow recorded approval decision check missing` showed `Create a workflow before viewing whether it has a recorded approval decision.`. `Workflow recorded approval decision check refresh` (`50d5ba1e-16b3-4e53-ab18-ab36cac9279a`, task `d3332544-c9b8-472f-a38d-ac52098e79a0`, workflow `aff6d1cd-38d0-4f10-a89a-8a6e7ff61fbe`) showed state `TASK_CREATED`, No decision, Has decision No, and approval Not requested, then `HUMAN_APPROVAL`, Decision recorded, Has decision Yes, approval Pending, and approval required Yes after execution and refresh. `GET /workflows/7fd3f736-6343-4a0b-a57f-f3f94bc196e1/approval` returned approvalStatus `none` and approvalRequired false. `GET /workflows/e831c3ef-5622-46aa-bec5-e30c47e70487/approval` returned approvalStatus `pending` and approvalRequired true. `GET /workflows/e2b4193e-3aa5-4bbb-9dc5-35c1581a6488/approval` returned approvalStatus `approved` and approvalRequired false. `GET /workflows/a3962214-5bbf-4313-981f-3307ae8a7585/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/e448890f-2479-4f1f-8b6a-eb5b1a12bf3d/approval` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/aff6d1cd-38d0-4f10-a89a-8a6e7ff61fbe/approval` returned state `HUMAN_APPROVAL`, approvalStatus `pending`, and approvalRequired true. Agents showed idle resource counts: Architect completed 146, Developer 105, QA 90, and DevOps 195. Projects listed isolated workspaces, and `GET /projects/cf3e2da4-fd23-402a-ad64-354fb90288df/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the recorded approval decision status, Dashboard, Projects, Agents, Deployments, GitHub, Settings, and Manual without horizontal overflow. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 225 of 225, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowRecordedApprovalDecision.ts`
  - `apps/dashboard/src/workflowRecordedApprovalDecision.test.ts`
  - `apps/dashboard/src/WorkflowRecordedApprovalDecisionPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `c9be801`.

## TASK 12.46 — Show whether a selected workflow can advance on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow can advance to its next state, including the current state, the next state, the reason, the approval status, whether approval is required, whether the stage has timed out, and whether human intervention is required. A workflow can advance when it has a next state, is not completed, is not timed out, and is not blocked by pending or rejected approval at `HUMAN_APPROVAL`. A completed workflow cannot advance. A pending or rejected approval blocks advance. A task without a workflow reports that a workflow must be created first. The advance readiness can be refreshed.
- Evidence: The Workflows page showed `Select a task to view whether the workflow can advance.` before a task was selected. `Workflow can advance check created` (`bf3980bb-f60f-46fc-aa1d-7eed2a676e51`, task `6b8cc04d-c88a-4a84-9701-ae2f24b5f038`, workflow `5b9625f0-7ecf-41a4-8a5c-0c4612d9a86f`) showed state `TASK_CREATED`, Can advance, Can advance Yes, next state `ARCHITECTURE`, reason Ready to advance, approval Not requested, approval required No, timed out No, and human intervention No. Refresh kept that status. `Workflow can advance check advanced` (`f1c3a86c-8ca1-457e-bea9-13b21a4b37ea`, task `4066eb93-cce1-488a-9d18-8c5b71f4dc02`, workflow `42eb6a64-d77c-4be1-a2fa-3fba6a0f53b4`) showed state `ARCHITECTURE`, Can advance, Can advance Yes, next state `DEVELOPMENT`, and reason Ready to advance. `Workflow can advance check pending` (`22ec5d8f-fc36-4746-8aa2-ba4775c8e171`, task `3d33d6a7-643e-42fc-9fd5-1bebd7a48cfc`, workflow `3b02e27c-d36d-482a-9f12-38dcf148bba9`) showed state `HUMAN_APPROVAL`, Cannot advance, Can advance No, next state `DEPLOYMENT`, reason Approval required, approval Pending, and approval required Yes. `Workflow can advance check approved` (`a3dcd94a-1678-4c44-9a9d-6b9947a2fdfc`, task `f3e6cfb6-c6f3-4430-952c-68a1294cfb5e`, workflow `cf5b6e93-fbb3-47b3-99f5-147d1a273bd2`) showed state `HUMAN_APPROVAL`, Can advance, Can advance Yes, next state `DEPLOYMENT`, reason Ready to advance, and approval Approved. `Workflow can advance check deployment` (`c677d6da-48a9-4465-863c-17f2a8e710cf`, task `e89cf38c-8380-4057-8db7-7ee6801aa2c4`, workflow `a2575d71-b320-4492-b3ad-6c260f47eec2`) showed state `DEPLOYMENT`, Can advance, Can advance Yes, next state `COMPLETED`, and reason Ready to advance. `Workflow can advance check finished` (`ce197069-62aa-4a75-acdc-4d65e9c88ee2`, task `7db9edf4-690b-4129-b9bc-701a3e450282`, workflow `53e08306-92d7-4a10-8ac6-d111d7e04d6b`) showed state `COMPLETED`, Cannot advance, Can advance No, next state None, reason Completed, and approval Approved. `Workflow can advance check rejected` (`bc56944f-4915-4718-956b-71715d465c72`, task `986fac2f-711d-466f-bcf3-4a0d4aa7dad3`, workflow `2a329a5f-4ee9-4783-8df3-f7afaee537e5`) showed state `HUMAN_APPROVAL`, Cannot advance, Can advance No, next state `DEPLOYMENT`, reason Approval required, approval Rejected, approval required Yes, and human intervention Yes. `Workflow can advance check missing` showed `Create a workflow before viewing whether it can advance.`. `Workflow can advance check refresh` (`bf1769fd-cfed-43e5-845b-c8f63b04c11c`, task `fab0614c-d1ae-451f-99ba-e6185fad079d`, workflow `5a05d7ab-6185-4029-a740-945a971fde36`) showed state `HUMAN_APPROVAL`, Cannot advance, Can advance No, reason Approval required, and approval Pending, then Can advance, Can advance Yes, next state `DEPLOYMENT`, reason Ready to advance, approval Approved, and approval required No after approval and refresh. `GET /workflows/3b02e27c-d36d-482a-9f12-38dcf148bba9` returned state `HUMAN_APPROVAL`, approvalStatus `pending`, timedOut false, and humanInterventionRequired false. `GET /workflows/3b02e27c-d36d-482a-9f12-38dcf148bba9/approval` returned approvalStatus `pending` and approvalRequired true. `GET /workflows/3b02e27c-d36d-482a-9f12-38dcf148bba9/dependencies` returned nextState `DEPLOYMENT`. `GET /workflows/3b02e27c-d36d-482a-9f12-38dcf148bba9/timeout` returned timedOut false. `GET /workflows/53e08306-92d7-4a10-8ac6-d111d7e04d6b` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/2a329a5f-4ee9-4783-8df3-f7afaee537e5` returned state `HUMAN_APPROVAL`, approvalStatus `rejected`, and humanInterventionRequired true. `GET /workflows/5a05d7ab-6185-4029-a740-945a971fde36/approval` returned state `HUMAN_APPROVAL`, approvalStatus `approved`, and approvalRequired false after approval. Agents showed idle resource counts: Architect completed 152, Developer 111, QA 96, and DevOps 207. Projects listed isolated workspaces, and `GET /projects/22ec5d8f-fc36-4746-8aa2-ba4775c8e171/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the can advance status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 230 of 230, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowCanAdvance.ts`
  - `apps/dashboard/src/workflowCanAdvance.test.ts`
  - `apps/dashboard/src/WorkflowCanAdvancePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `5c436a9`.

## TASK 12.47 — Show whether a selected workflow is blocked from advancing on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow is blocked from advancing to its next state, including the current state, the next state, the reason, the approval status, whether approval is required, whether the stage has timed out, and whether human intervention is required. A workflow is blocked when it is completed, timed out, or blocked by pending or rejected approval at `HUMAN_APPROVAL`. Created, advanced, approved, and deployment workflows are not blocked. A task without a workflow reports that a workflow must be created first. The blocked advance status can be refreshed.
- Evidence: The Workflows page showed `Select a task to view whether the workflow is blocked from advancing.` before a task was selected. `Workflow blocked advance check created` (`c3057df6-9b8a-4211-8cc3-519a65ef7ce6`, task `11d89eea-00db-4494-b13f-a16e93b67212`, workflow `8d8f9e01-c5e4-42db-9162-7ae48d3b054c`) showed state `TASK_CREATED`, Not blocked, Is blocked No, next state `ARCHITECTURE`, reason Not blocked, approval Not requested, approval required No, timed out No, and human intervention No. Refresh kept that status. `Workflow blocked advance check advanced` (`71c839d2-1b24-437c-a67c-1f6b0befcbca`, task `988ffc04-8888-48bc-8a36-ef0532854b78`, workflow `f30f84cd-d58e-4616-8492-54857bcba50b`) showed state `ARCHITECTURE`, Not blocked, Is blocked No, next state `DEVELOPMENT`, and reason Not blocked. `Workflow blocked advance check pending` (`5c900f20-b45f-40c6-8df9-04e02489d480`, task `a6055ad0-9628-499a-94b2-58eb87ed6f47`, workflow `a735f44b-a0f5-47b7-b7c5-ec60da4a1201`) showed state `HUMAN_APPROVAL`, Blocked, Is blocked Yes, next state `DEPLOYMENT`, reason Approval required, approval Pending, and approval required Yes. `Workflow blocked advance check approved` (`965f3e44-d9c1-4803-864b-ff45decf17d4`, task `f98afdfa-2744-447f-b1ca-91d9fe9b1062`, workflow `54bcc7bc-286a-44a9-a25c-aa9c03d5b0da`) showed state `HUMAN_APPROVAL`, Not blocked, Is blocked No, next state `DEPLOYMENT`, reason Not blocked, and approval Approved. `Workflow blocked advance check deployment` (`e49b9948-85d5-4766-b945-9e8a3dc6d21f`, task `5c820358-b6de-4763-b93d-a86398968170`, workflow `f8eaf098-6e05-4509-a31f-a20d729b6a79`) showed state `DEPLOYMENT`, Not blocked, Is blocked No, next state `COMPLETED`, and reason Not blocked. `Workflow blocked advance check finished` (`1d69c9c1-2505-4dc2-a49a-34a40d5a5f66`, task `9d8d0c5f-e5e1-4603-addc-1ac43ad7f573`, workflow `aceb3784-9081-4dd7-8a51-b338eab70731`) showed state `COMPLETED`, Blocked, Is blocked Yes, next state None, reason Completed, and approval Approved. `Workflow blocked advance check rejected` (`8935f2ab-3136-4f3d-905d-b826c908923e`, task `407f396d-4ee1-4e91-98f3-4ba69cc8b675`, workflow `06b424c5-9b71-4c2f-a95a-479f377793ae`) showed state `HUMAN_APPROVAL`, Blocked, Is blocked Yes, next state `DEPLOYMENT`, reason Approval required, approval Rejected, approval required Yes, and human intervention Yes. `Workflow blocked advance check missing` showed `Create a workflow before viewing whether it is blocked from advancing.`. `Workflow blocked advance check refresh` (`0f2e95c8-fcc6-4da8-b28e-1cffcca422af`, task `c6c83555-cc0f-4166-b9dd-3e6ff15ba270`, workflow `20e60e5e-682a-4435-975b-5890296b7665`) showed state `HUMAN_APPROVAL`, Blocked, Is blocked Yes, reason Approval required, and approval Pending, then Not blocked, Is blocked No, next state `DEPLOYMENT`, reason Not blocked, approval Approved, and approval required No after approval and refresh. `GET /workflows/a735f44b-a0f5-47b7-b7c5-ec60da4a1201` returned state `HUMAN_APPROVAL`, approvalStatus `pending`, timedOut false, and humanInterventionRequired false. `GET /workflows/a735f44b-a0f5-47b7-b7c5-ec60da4a1201/approval` returned approvalStatus `pending` and approvalRequired true. `GET /workflows/a735f44b-a0f5-47b7-b7c5-ec60da4a1201/dependencies` returned nextState `DEPLOYMENT`. `GET /workflows/a735f44b-a0f5-47b7-b7c5-ec60da4a1201/timeout` returned timedOut false. `GET /workflows/aceb3784-9081-4dd7-8a51-b338eab70731` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/06b424c5-9b71-4c2f-a95a-479f377793ae` returned state `HUMAN_APPROVAL`, approvalStatus `rejected`, and humanInterventionRequired true. `GET /workflows/20e60e5e-682a-4435-975b-5890296b7665/approval` returned state `HUMAN_APPROVAL`, approvalStatus `approved`, and approvalRequired false after approval. Agents showed idle resource counts: Architect completed 158, Developer 117, QA 102, and DevOps 219. Projects listed isolated workspaces, and `GET /projects/5c900f20-b45f-40c6-8df9-04e02489d480/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the blocked advance status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 235 of 235, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowBlockedAdvance.ts`
  - `apps/dashboard/src/workflowBlockedAdvance.test.ts`
  - `apps/dashboard/src/WorkflowBlockedAdvancePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `02a33d1`.

## TASK 12.48 — Show the current state of a selected workflow on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the current state of a selected project task workflow, including the step, approval status, update time, project, task, and workflow id. A task without a workflow reports that a workflow must be created first. The current state can be refreshed.
- Evidence: The Workflows page showed `Select a task to view the current state of the workflow.` before a task was selected. `Workflow current state check created` (`e5ddb1f2-b4f1-4ee8-bb45-587bc5f6a074`, task `27c5427f-b445-4e3e-9e08-4e04e03f9ce6`, workflow `bb5a79dc-79de-4f54-b969-8fc4a54fbdca`) showed state `TASK_CREATED`, step 1 of 9, approval Not requested, and updated `2026-12-10T23:36:16.101Z`. Refresh kept that status. `Workflow current state check advanced` (`1a7c139d-7747-46cd-bd3a-583e8064a559`, task `834ebafa-8e73-4ded-a322-50b9106b2b84`, workflow `2f03e3c2-53e0-4d65-81db-ba538a4af37e`) showed state `ARCHITECTURE`, step 2 of 9, and approval Not requested. `Workflow current state check pending` (`1866f206-285e-49f7-bc13-bd7861938225`, task `1624aed5-89b7-4452-8c72-a4823880ffd8`, workflow `fcd9f48d-9665-4a4c-8b33-ec8ad14568a3`) showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending. `Workflow current state check approved` (`96f351b2-3c06-4ee1-94f4-85e4bfac52ee`, task `677da0d9-89e9-4a8d-8f4f-8b930f9e930e`, workflow `fc3296d6-365d-4934-b300-569c6b9afbc1`) showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Approved. `Workflow current state check deployment` (`9dd29366-fc27-421d-8824-d54dcdde307d`, task `405be10e-6bfb-4501-9632-4f89b514ea4d`, workflow `1bfff3ee-ca62-48bd-b3c6-7eede54c2610`) showed state `DEPLOYMENT`, step 8 of 9, and approval Approved. `Workflow current state check finished` (`fb2326ef-5e23-4783-9e24-a15a22591ec3`, task `048307c4-71e5-4f02-9120-bd54e7fd96a6`, workflow `4f0439ea-0838-4c56-aff9-f5bba9f85c48`) showed state `COMPLETED`, step 9 of 9, and approval Approved. `Workflow current state check rejected` (`8626f740-a576-4355-a48f-9fd966e0a621`, task `0c12d3fe-2dfa-4a7e-b1dc-77f1acba1031`, workflow `75c757dc-2f3e-45a1-8265-5038cfeac860`) showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Rejected. `Workflow current state check missing` showed `Create a workflow before viewing the current state.`. `Workflow current state check refresh` (`f6f2d2a7-ff77-4fe4-afd2-f3418935149d`, task `1a0a4f54-098d-4786-880b-15d6a9a4471b`, workflow `645ff471-ecf2-418c-97ae-a88c638023ac`) showed state `TASK_CREATED`, step 1 of 9, and approval Not requested, then `ARCHITECTURE`, step 2 of 9, and updated `2026-12-10T23:37:03.482Z` after advance and refresh. `GET /workflows/fcd9f48d-9665-4a4c-8b33-ec8ad14568a3` returned state `HUMAN_APPROVAL`, approvalStatus `pending`, and updatedAt `2026-12-10T23:36:22.789Z`. `GET /workflows/bb5a79dc-79de-4f54-b969-8fc4a54fbdca` returned state `TASK_CREATED` and approvalStatus `none`. `GET /workflows/4f0439ea-0838-4c56-aff9-f5bba9f85c48` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/75c757dc-2f3e-45a1-8265-5038cfeac860` returned state `HUMAN_APPROVAL` and approvalStatus `rejected`. `GET /workflows/645ff471-ecf2-418c-97ae-a88c638023ac` returned state `ARCHITECTURE` after advance. Agents showed idle resource counts: Architect completed 163, Developer 122, QA 107, and DevOps 229. Projects listed isolated workspaces, and `GET /projects/1866f206-285e-49f7-bc13-bd7861938225/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the current state without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 239 of 239, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowCurrentState.ts`
  - `apps/dashboard/src/workflowCurrentState.test.ts`
  - `apps/dashboard/src/WorkflowCurrentStatePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `4305d0c`.

## TASK 12.49 — Show when a selected workflow was created on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows when a selected project task workflow was created, including the current state, update time, approval status, project, task, and workflow id. The created time stays the same after the workflow advances. A task without a workflow reports that a workflow must be created first. The created time can be refreshed.
- Evidence: The Workflows page showed `Select a task to view when the workflow was created.` before a task was selected. `Workflow created time check created` (`e4b3a063-16ac-43da-a3f1-3d9e8e4b09c0`, task `2b1700de-e7b5-47f3-8bcc-1727f158a3d9`, workflow `6f644986-23af-4fd3-959d-c8a545daa46b`) showed created `2026-12-10T23:43:34.290Z`, state `TASK_CREATED`, updated `2026-12-10T23:43:34.290Z`, and approval Not requested. Refresh kept that status. `Workflow created time check advanced` (`4bc291dc-5757-406e-8564-2981f4344da3`, task `4ce024be-d182-4930-bd4d-9389c5f5a317`, workflow `a963a64a-76b3-4efe-a3e2-951f3f5b7b6d`) showed created `2026-12-10T23:43:34.331Z`, state `ARCHITECTURE`, and updated `2026-12-10T23:43:34.352Z`. `Workflow created time check pending` (`795a9fa4-9513-47cd-b49f-f33c6852e35e`, task `2c52346d-12fd-4555-869c-aa25211148aa`, workflow `0fda459f-e007-47e9-85d2-95345129ec79`) showed created `2026-12-10T23:43:34.421Z`, state `HUMAN_APPROVAL`, updated `2026-12-10T23:43:42.146Z`, and approval Pending. `Workflow created time check approved` (`8f0d677d-5838-49f1-9137-4518226f8597`, task `f051bec5-904a-491b-a449-0cfa82de1c17`, workflow `2ef32640-f9f4-450c-8f87-a513fbc6f3cd`) showed created `2026-12-10T23:43:42.199Z`, state `HUMAN_APPROVAL`, and approval Approved. `Workflow created time check deployment` (`8b58f76b-f048-4070-8b5c-3851cce1a733`, task `77271083-b70c-41f6-b45c-fab18c97b26c`, workflow `7952f74c-b91a-407f-9cd8-cb8071fddf1b`) showed created `2026-12-10T23:43:49.424Z`, state `DEPLOYMENT`, and approval Approved. `Workflow created time check finished` (`9931f751-89f3-487a-8337-f43a2d109515`, task `70ba4bb1-2ee4-4391-a89c-f8a97374a637`, workflow `a69b585d-8532-4ee6-ae04-e308fd706598`) showed created `2026-12-10T23:43:55.470Z`, state `COMPLETED`, and approval Approved. `Workflow created time check rejected` (`65930f3f-c125-41a1-947b-1b8e448949c5`, task `d3a78364-152b-414e-aa34-41ddb92ae4aa`, workflow `dcb1bcb5-88c3-4794-8d17-d411fa1854ae`) showed created `2026-12-10T23:44:00.417Z`, state `HUMAN_APPROVAL`, and approval Rejected. `Workflow created time check missing` showed `Create a workflow before viewing when it was created.`. `Workflow created time check refresh` (`4f8eeda2-8782-4ba1-9c25-5957db21e5b2`, task `0ac01f91-51ff-445b-97aa-921115edbae6`, workflow `9cdcf506-a272-41cc-9bf3-4bf5f490af62`) showed created `2026-12-10T23:44:05.767Z`, state `TASK_CREATED`, and updated `2026-12-10T23:44:05.767Z`, then the same created time, state `ARCHITECTURE`, and updated `2026-12-10T23:44:29.518Z` after advance and refresh. `GET /workflows/0fda459f-e007-47e9-85d2-95345129ec79` returned createdAt `2026-12-10T23:43:34.421Z`, state `HUMAN_APPROVAL`, and approvalStatus `pending`. `GET /workflows/6f644986-23af-4fd3-959d-c8a545daa46b` returned createdAt `2026-12-10T23:43:34.290Z` and state `TASK_CREATED`. `GET /workflows/a69b585d-8532-4ee6-ae04-e308fd706598` returned createdAt `2026-12-10T23:43:55.470Z` and state `COMPLETED`. `GET /workflows/dcb1bcb5-88c3-4794-8d17-d411fa1854ae` returned createdAt `2026-12-10T23:44:00.417Z` and approvalStatus `rejected`. `GET /workflows/9cdcf506-a272-41cc-9bf3-4bf5f490af62` returned createdAt `2026-12-10T23:44:05.767Z` and state `ARCHITECTURE` after advance. Agents showed idle resource counts: Architect completed 168, Developer 127, QA 112, and DevOps 239. Projects listed isolated workspaces, and `GET /projects/795a9fa4-9513-47cd-b49f-f33c6852e35e/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the created time without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 243 of 243, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowCreated.ts`
  - `apps/dashboard/src/workflowCreated.test.ts`
  - `apps/dashboard/src/WorkflowCreatedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `080afd4`.

## TASK 12.50 — Show when a selected workflow was last updated on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows when a selected project task workflow was last updated, including the current state, created time, approval status, project, task, and workflow id. The updated time changes after the workflow advances. A task without a workflow reports that a workflow must be created first. The last updated time can be refreshed.
- Evidence: The Workflows page showed `Select a task to view when the workflow was last updated.` before a task was selected. `Workflow last updated check created` (`4f3fc2fd-e323-4719-86ea-6e69693418e2`, task `97610a4c-aaaf-45a5-816d-cc9d567314f4`, workflow `4ca3451a-1bd4-43f7-b5cd-75238074edfe`) showed updated `2026-12-10T23:51:28.880Z`, state `TASK_CREATED`, created `2026-12-10T23:51:28.880Z`, and approval Not requested. Refresh kept that status. `Workflow last updated check advanced` (`0e426f31-3ac7-4b72-819c-0963f3d317c3`, task `2f3c4685-0483-44be-b051-c98616540e4f`, workflow `df226230-22b3-4b08-af4f-0a555d568977`) showed updated `2026-12-10T23:51:28.931Z`, state `ARCHITECTURE`, and created `2026-12-10T23:51:28.915Z`. `Workflow last updated check pending` (`a9188aa6-4926-4818-9e9b-c62fd29f37d0`, task `403b3a55-7417-4ece-81fd-545a883bfe20`, workflow `40f80ba8-1790-44c5-804d-38219fa997da`) showed updated `2026-12-10T23:51:35.523Z`, state `HUMAN_APPROVAL`, created `2026-12-10T23:51:28.968Z`, and approval Pending. `Workflow last updated check approved` (`ec4c192e-c6ec-4cd3-8888-740137d78906`, task `4861cd02-ca21-4458-8d9c-73de367b29f4`, workflow `52f28754-e1a6-4a6f-a38e-26c9e398fca4`) showed updated `2026-12-10T23:51:40.758Z`, state `HUMAN_APPROVAL`, and approval Approved. `Workflow last updated check deployment` (`262c721b-1abb-4f4e-ad18-30574601ba73`, task `461c6396-6ad5-48f8-8cca-e6e223d744b2`, workflow `b0ed78d5-f33f-47b8-806d-f06756fca905`) showed updated `2026-12-10T23:51:45.881Z`, state `DEPLOYMENT`, and approval Approved. `Workflow last updated check finished` (`0024df6e-9aa8-417b-bfb2-78d3355065ec`, task `5fe33d5d-62a0-4927-a791-4159f883c535`, workflow `456442cc-7463-45fe-8263-08c92d6ea264`) showed updated `2026-12-10T23:51:50.997Z`, state `COMPLETED`, and approval Approved. `Workflow last updated check rejected` (`1ac7f8c3-6f43-4091-8db0-1d4abdb411a5`, task `f9e5bcb0-8ddc-47c0-8ee1-5926682a8a5d`, workflow `97906fa0-a459-42c2-949f-dd5d49c3d272`) showed updated `2026-12-10T23:51:56.113Z`, state `HUMAN_APPROVAL`, and approval Rejected. `Workflow last updated check missing` showed `Create a workflow before viewing when it was last updated.`. `Workflow last updated check refresh` (`f8788934-5d40-4ad4-b602-ccbe7433f957`, task `9b3f5455-93a5-4f1c-9ea1-38b4c69cd552`, workflow `7cfdc361-474c-4ee2-9ac0-f410ae69c9ad`) showed updated `2026-12-10T23:51:56.162Z`, state `TASK_CREATED`, and created `2026-12-10T23:51:56.162Z`, then updated `2026-12-10T23:52:17.562Z`, state `ARCHITECTURE`, and the same created time after advance and refresh. `GET /workflows/40f80ba8-1790-44c5-804d-38219fa997da` returned updatedAt `2026-12-10T23:51:35.523Z`, state `HUMAN_APPROVAL`, and approvalStatus `pending`. `GET /workflows/4ca3451a-1bd4-43f7-b5cd-75238074edfe` returned updatedAt `2026-12-10T23:51:28.880Z` and state `TASK_CREATED`. `GET /workflows/456442cc-7463-45fe-8263-08c92d6ea264` returned updatedAt `2026-12-10T23:51:50.997Z` and state `COMPLETED`. `GET /workflows/97906fa0-a459-42c2-949f-dd5d49c3d272` returned updatedAt `2026-12-10T23:51:56.113Z` and approvalStatus `rejected`. `GET /workflows/7cfdc361-474c-4ee2-9ac0-f410ae69c9ad` returned updatedAt `2026-12-10T23:52:17.562Z` and state `ARCHITECTURE` after advance. Agents showed idle resource counts: Architect completed 173, Developer 132, QA 117, and DevOps 249. Projects listed isolated workspaces, and `GET /projects/a9188aa6-4926-4818-9e9b-c62fd29f37d0/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the last updated time without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 247 of 247, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowUpdated.ts`
  - `apps/dashboard/src/workflowUpdated.test.ts`
  - `apps/dashboard/src/WorkflowUpdatedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `1c42b94`.

## TASK 12.51 — Show the project and task identifiers of a selected workflow on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the project and task identifiers of a selected project task workflow, including the current state, approval status, and workflow id. Identifiers stay with the selected task after the workflow advances, and a second task on the same project shows its own task identifier. A task without a workflow reports that a workflow must be created first. The identifiers can be refreshed.
- Evidence: The Workflows page showed `Select a task to view the project and task identifiers of the workflow.` before a task was selected. `Workflow identifiers check created` (`15de333a-714b-4c92-be2d-fc7baf2c8706`, task `84d779f5-4304-4941-ac56-5c4daf9bb0d4`, workflow `44a54de7-3907-4040-9489-a6432fbff92a`) showed project `15de333a-714b-4c92-be2d-fc7baf2c8706`, task `84d779f5-4304-4941-ac56-5c4daf9bb0d4`, state `TASK_CREATED`, and approval Not requested. Refresh kept those identifiers. The other task on the same project (`d646d9da-12a6-4fed-828c-56c465aefeb1`, workflow `9ca18171-d4ee-477c-9cb1-e127bf09f46f`) showed the same project and task `d646d9da-12a6-4fed-828c-56c465aefeb1`. `Workflow identifiers check advanced` (`507de927-83ad-476a-9374-cff689897e12`, task `1b2d46d9-fe36-4223-aacb-001a85d98221`, workflow `63fd084f-3f8c-4691-98f8-f1e2be07ad71`) showed state `ARCHITECTURE`. `Workflow identifiers check pending` (`1f43883a-eb7f-4719-a49b-0c1770ecd113`, task `956c079a-4184-4bb0-a21c-e97bad08377c`, workflow `6b5486a6-65bf-4165-8c7f-7be7a44da4fa`) showed state `HUMAN_APPROVAL` and approval Pending. `Workflow identifiers check approved` (`664b7b1c-05d0-4b06-95df-0a89b3c15c30`, task `a344e3e1-1fad-4d5a-ab64-248a0b301360`, workflow `756d510b-2458-4f4c-a9dc-a7168af1c89c`) showed state `HUMAN_APPROVAL` and approval Approved. `Workflow identifiers check deployment` (`ce6e8a66-d65a-4665-a203-4a17eb630da6`, task `0f95c106-0923-4426-bd08-edaa01236909`, workflow `94bc6824-fc6f-4827-a701-e8b2649fc08c`) showed state `DEPLOYMENT` and approval Approved. `Workflow identifiers check finished` (`51af6328-c726-4a0e-9011-59ab106d632e`, task `b587f179-9f71-43a6-a9b1-8deb532cda79`, workflow `ca650607-0f3d-464a-8fcc-17b0ca4c3a2e`) showed state `COMPLETED` and approval Approved. `Workflow identifiers check rejected` (`782fa212-d667-4d6c-84af-6eda489618ae`, task `a1f619bc-0bfb-4353-a074-f05b78f2f368`, workflow `35664e7a-ed15-4a2c-8d92-eb9bfad5c17e`) showed state `HUMAN_APPROVAL` and approval Rejected. `Workflow identifiers check missing` showed `Create a workflow before viewing the project and task identifiers.`. `Workflow identifiers check refresh` (`c9b95dfb-9eff-44e8-8057-da96eb5f7e00`, task `9a617de1-0d7b-43d2-9d99-9bbe2ce53efd`, workflow `593b6442-25b0-47b8-9882-d8fc4de8b67c`) showed project `c9b95dfb-9eff-44e8-8057-da96eb5f7e00`, task `9a617de1-0d7b-43d2-9d99-9bbe2ce53efd`, and state `TASK_CREATED`, then the same identifiers and state `ARCHITECTURE` after advance and refresh. `GET /workflows/6b5486a6-65bf-4165-8c7f-7be7a44da4fa` returned projectId `1f43883a-eb7f-4719-a49b-0c1770ecd113`, taskId `956c079a-4184-4bb0-a21c-e97bad08377c`, state `HUMAN_APPROVAL`, and approvalStatus `pending`. `GET /workflows/44a54de7-3907-4040-9489-a6432fbff92a` returned projectId `15de333a-714b-4c92-be2d-fc7baf2c8706` and taskId `84d779f5-4304-4941-ac56-5c4daf9bb0d4`. `GET /workflows/9ca18171-d4ee-477c-9cb1-e127bf09f46f` returned the same projectId and taskId `d646d9da-12a6-4fed-828c-56c465aefeb1`. `GET /workflows/ca650607-0f3d-464a-8fcc-17b0ca4c3a2e` returned state `COMPLETED`. `GET /workflows/35664e7a-ed15-4a2c-8d92-eb9bfad5c17e` returned approvalStatus `rejected`. Agents showed idle resource counts: Architect completed 178, Developer 137, QA 122, and DevOps 259. Projects listed isolated workspaces, and `GET /projects/1f43883a-eb7f-4719-a49b-0c1770ecd113/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the identifiers without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 251 of 251, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowIdentifiers.ts`
  - `apps/dashboard/src/workflowIdentifiers.test.ts`
  - `apps/dashboard/src/WorkflowIdentifiersPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `33914da`.

## TASK 12.52 — Show the workflow identifier of a selected task on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the workflow identifier of a selected project task, including the current state, approval status, project id, and task id. The identifier stays with the selected task after the workflow advances, and a second task on the same project shows its own workflow identifier. A task without a workflow reports that a workflow must be created first. The identifier can be refreshed.
- Evidence: The Workflows page showed `Select a task to view the workflow identifier.` before a task was selected. `Workflow id check created` (`0454d914-4b8c-4954-8293-dc3a9ab4a488`, task `4f9de5ae-41ca-4577-b5e5-2b50ce353e18`, workflow `47ec739a-9e88-4126-833b-7a83537709b8`) showed workflow `47ec739a-9e88-4126-833b-7a83537709b8`, state `TASK_CREATED`, and approval Not requested. Refresh kept that identifier. The other task on the same project (`762d66bc-eb6e-46ff-bb91-a4eceea2bda9`, workflow `97ea647b-7b6b-41fc-9d6f-8960ed9dac42`) showed workflow `97ea647b-7b6b-41fc-9d6f-8960ed9dac42`. `Workflow id check advanced` (`b757479e-6305-482f-b28b-e9fbf01d55f9`, task `b85eda5d-007e-4b21-974c-521535370c82`, workflow `c716d094-848d-4c43-9752-e5b7a01c38f4`) showed the same identifier and state `ARCHITECTURE`. `Workflow id check pending` (`ec2a8478-5d67-460d-b0bf-25d1c270658b`, task `48bd6741-e67f-4eab-b18b-44b6b85c8b2a`, workflow `15459fae-707b-41a2-b01a-9505af490463`) showed state `HUMAN_APPROVAL` and approval Pending. `Workflow id check approved` (`faa57790-d992-4699-852d-19ca684d3cee`, task `630b01b4-cb2e-4525-bd20-208a64a29411`, workflow `a15bb81c-2fd7-48d8-81b5-e21688cc8245`) showed state `HUMAN_APPROVAL` and approval Approved. `Workflow id check deployment` (`ef64c484-c5ba-46ad-9aa5-2abbe89944f3`, task `90897355-b71f-4f93-a223-7b9d293b424d`, workflow `14502755-8660-435d-991c-2e390b299106`) showed state `DEPLOYMENT` and approval Approved. `Workflow id check finished` (`7f04da38-498d-484b-b404-7164debbb0df`, task `1b91679a-0ca3-4429-a46d-4f6d25472945`, workflow `f8de6ec5-3762-453e-acb9-00f053eff5e4`) showed state `COMPLETED` and approval Approved. `Workflow id check rejected` (`d6f4ce80-4683-457f-b1ca-63fcb71fafe5`, task `15a50cd6-bffa-4fed-838a-0215008947ac`, workflow `c22663f3-7746-4d35-b009-95e923162b87`) showed state `HUMAN_APPROVAL` and approval Rejected. `Workflow id check missing` showed `Create a workflow before viewing the workflow identifier.`. `Workflow id check refresh` (`1be75380-c890-4a3a-9a9a-5573133add0b`, task `8580cc8d-882a-477e-ab79-48788140d5cc`, workflow `7d87712a-28f3-46a0-9d19-853064f4cfc8`) showed workflow `7d87712a-28f3-46a0-9d19-853064f4cfc8` and state `TASK_CREATED`, then the same identifier and state `ARCHITECTURE` after advance and refresh. `GET /workflows/15459fae-707b-41a2-b01a-9505af490463` returned id `15459fae-707b-41a2-b01a-9505af490463`, state `HUMAN_APPROVAL`, and approvalStatus `pending`. `GET /workflows/47ec739a-9e88-4126-833b-7a83537709b8` returned id `47ec739a-9e88-4126-833b-7a83537709b8`. `GET /workflows/97ea647b-7b6b-41fc-9d6f-8960ed9dac42` returned id `97ea647b-7b6b-41fc-9d6f-8960ed9dac42`. `GET /workflows/f8de6ec5-3762-453e-acb9-00f053eff5e4` returned state `COMPLETED`. `GET /workflows/c22663f3-7746-4d35-b009-95e923162b87` returned approvalStatus `rejected`. Agents showed idle resource counts: Architect completed 183, Developer 142, QA 127, and DevOps 269. Projects listed isolated workspaces, and `GET /projects/ec2a8478-5d67-460d-b0bf-25d1c270658b/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the workflow identifier without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 255 of 255, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowId.ts`
  - `apps/dashboard/src/workflowId.test.ts`
  - `apps/dashboard/src/WorkflowIdPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `00bd83e`.

## TASK 12.53 — Show the project identifier of a selected task on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the project identifier of a selected project task, including the current state, approval status, task id, and workflow id. The identifier stays with the selected task after the workflow advances, and a second task on the same project shows the same project identifier. A task without a workflow reports that a workflow must be created first. The identifier can be refreshed.
- Evidence: The Workflows page showed `Select a task to view the project identifier.` before a task was selected. `Project id check created` (`87937b09-fd59-4e5e-af3c-cc7560011210`, task `2fd0bd02-aeaa-4869-b15f-c0cd24e6fe4e`, workflow `af27d198-5e20-4358-8b38-771343041931`) showed project `87937b09-fd59-4e5e-af3c-cc7560011210`, state `TASK_CREATED`, and approval Not requested. Refresh kept that identifier. The other task on the same project (`48d56291-9f4f-478c-95c3-8a959cc357ca`, workflow `f07eac3a-4718-4313-ba22-fcea0e124d0b`) showed the same project identifier. `Project id check advanced` (`4514b0e7-74f6-4d41-adc4-ff2528775e88`, task `258101f8-b8c4-48eb-968f-2ab0ef0f930f`, workflow `2d4df35f-fc47-4175-9d3c-e4df07b07436`) showed the same project identifier and state `ARCHITECTURE`. `Project id check pending` (`0f28ddc3-b9de-4d3f-82ce-482d9c9556e5`, task `8165759d-da91-4fd6-a9c3-f2bee84d8d85`, workflow `99f4ce26-dbf2-4b2f-8bac-a2078fe72422`) showed state `HUMAN_APPROVAL` and approval Pending. `Project id check approved` (`81fb5d07-1a04-4b80-95c4-f252df86a950`, task `96f18585-b336-4731-a03c-043bf7c7300f`, workflow `78a4424a-9b23-4dcb-952a-1bd656eb50bc`) showed state `HUMAN_APPROVAL` and approval Approved. `Project id check deployment` (`05dec445-a634-45d3-a2d1-57e4ad65b1ac`, task `adecfef4-0b21-433b-859a-751cdc24ce03`, workflow `59c0e129-f2e2-4d56-aa25-11d383ca3ab0`) showed state `DEPLOYMENT` and approval Approved. `Project id check finished` (`203e2677-11c3-4472-aac3-1bd33ff859ee`, task `ed87c866-5eb2-4bcd-b7f5-0d38475f108a`, workflow `aa380c8b-22fd-441d-9723-3f6a7ed3d87b`) showed state `COMPLETED` and approval Approved. `Project id check rejected` (`fa223f3f-199f-46c0-83a6-7d12bb205a9b`, task `0187246d-9579-420b-8c00-6c689747f5de`, workflow `36b6a0ac-6315-497e-8da0-cbc01497d3b5`) showed state `HUMAN_APPROVAL` and approval Rejected. `Project id check missing` showed `Create a workflow before viewing the project identifier.`. `Project id check refresh` (`3b713b0d-715a-499f-a452-446e1ec0cd35`, task `2628f9f2-ab03-4565-bdc3-41e1e35d7f2a`, workflow `26c8d1f0-ced0-4be7-9c0f-cef47585d34f`) showed project `3b713b0d-715a-499f-a452-446e1ec0cd35` and state `TASK_CREATED`, then the same identifier and state `ARCHITECTURE` after advance and refresh. `GET /workflows/99f4ce26-dbf2-4b2f-8bac-a2078fe72422` returned projectId `0f28ddc3-b9de-4d3f-82ce-482d9c9556e5`, state `HUMAN_APPROVAL`, and approvalStatus `pending`. `GET /workflows/af27d198-5e20-4358-8b38-771343041931` returned projectId `87937b09-fd59-4e5e-af3c-cc7560011210`. `GET /workflows/f07eac3a-4718-4313-ba22-fcea0e124d0b` returned the same projectId. `GET /workflows/aa380c8b-22fd-441d-9723-3f6a7ed3d87b` returned state `COMPLETED`. `GET /workflows/36b6a0ac-6315-497e-8da0-cbc01497d3b5` returned approvalStatus `rejected`. Agents showed idle resource counts: Architect completed 188, Developer 147, QA 132, and DevOps 279. Projects listed isolated workspaces, and `GET /projects/0f28ddc3-b9de-4d3f-82ce-482d9c9556e5/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the project identifier without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 259 of 259, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowProjectId.ts`
  - `apps/dashboard/src/workflowProjectId.test.ts`
  - `apps/dashboard/src/WorkflowProjectIdPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `a41f571`.

## TASK 12.54 — Show the task identifier of a selected task on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the task identifier of a selected project task, including the current state, approval status, project id, and workflow id. The identifier stays with the selected task after the workflow advances, and a second task on the same project shows its own task identifier. A task without a workflow reports that a workflow must be created first. The identifier can be refreshed.
- Evidence: The Workflows page showed `Select a task to view the task identifier.` before a task was selected. `Task id check created` (`11112816-899a-4f35-952f-dfd34decaf2d`, task `de6f3eec-943b-4561-a57c-8b8c3e4550b4`, workflow `a1fb8c04-c3bd-4e7d-b2ce-0c0778886220`) showed task `de6f3eec-943b-4561-a57c-8b8c3e4550b4`, state `TASK_CREATED`, and approval Not requested. Refresh kept that identifier. The other task on the same project (`abda8702-d327-4529-aca5-dbd66298d651`, workflow `06ee4835-fc59-4e04-a29b-ecaeeb6cc73a`) showed task `abda8702-d327-4529-aca5-dbd66298d651`. `Task id check advanced` (`e4204215-2fc8-47b1-a3e7-20e9aca51292`, task `045b95d8-af67-479c-b893-f171d962be0c`, workflow `5c79b842-c460-4b6e-a7bb-5f1fff73dcd8`) showed the same task identifier and state `ARCHITECTURE`. `Task id check pending` (`4aaa9805-a925-46a6-b784-aa4cb7772a95`, task `d5a481aa-eb20-4648-b144-4600de79d3cb`, workflow `22da9e91-db46-49da-8161-b61a889a4b75`) showed state `HUMAN_APPROVAL` and approval Pending. `Task id check approved` (`c70c5319-a246-4280-9d6a-f5c380af8902`, task `d7079ce1-7203-48cf-b546-af09e98839a9`, workflow `169364c5-271e-4d19-adb7-dca533375a61`) showed state `HUMAN_APPROVAL` and approval Approved. `Task id check deployment` (`bc53c654-e161-4eb2-b824-54a127f04df8`, task `445b98a0-1279-4d1f-b14e-ddda6a49aecc`, workflow `0a4200ee-0980-485e-a7de-5c1857cc8530`) showed state `DEPLOYMENT` and approval Approved. `Task id check finished` (`68ae6a8f-10ad-44ec-800e-729acc9eb05e`, task `d598ca5b-8686-40e4-981c-eecd6bc26b3a`, workflow `cd3ff448-2ff2-4210-beeb-02356e662c92`) showed state `COMPLETED` and approval Approved. `Task id check rejected` (`7b8eec74-9450-4d0f-b550-9edbf441247b`, task `6d56d6b7-de35-48e8-8da0-5f85d60969d8`, workflow `f09d3c40-d6da-43e5-9902-0c8cb517edee`) showed state `HUMAN_APPROVAL` and approval Rejected. `Task id check missing` showed `Create a workflow before viewing the task identifier.`. `Task id check refresh` (`dda96279-24f7-4bbb-a124-13f0798dd539`, task `201881e5-5752-4f0e-8d23-f50cea29a0e5`, workflow `4785b061-d040-4a4a-b9a1-4caeef8c65aa`) showed task `201881e5-5752-4f0e-8d23-f50cea29a0e5` and state `TASK_CREATED`, then the same identifier and state `ARCHITECTURE` after advance and refresh. `GET /workflows/22da9e91-db46-49da-8161-b61a889a4b75` returned taskId `d5a481aa-eb20-4648-b144-4600de79d3cb`, state `HUMAN_APPROVAL`, and approvalStatus `pending`. `GET /workflows/a1fb8c04-c3bd-4e7d-b2ce-0c0778886220` returned taskId `de6f3eec-943b-4561-a57c-8b8c3e4550b4`. `GET /workflows/06ee4835-fc59-4e04-a29b-ecaeeb6cc73a` returned taskId `abda8702-d327-4529-aca5-dbd66298d651`. `GET /workflows/cd3ff448-2ff2-4210-beeb-02356e662c92` returned state `COMPLETED`. `GET /workflows/f09d3c40-d6da-43e5-9902-0c8cb517edee` returned approvalStatus `rejected`. Agents showed idle resource counts: Architect completed 193, Developer 152, QA 137, and DevOps 289. Projects listed isolated workspaces, and `GET /projects/4aaa9805-a925-46a6-b784-aa4cb7772a95/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task identifier without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 263 of 263, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/workflowTaskId.ts`
  - `apps/dashboard/src/workflowTaskId.test.ts`
  - `apps/dashboard/src/WorkflowTaskIdPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed as `71c727d`.

## TASK 12.55 — Show the title of a selected task on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the title of a selected project task, including the task status, current state, approval status, project id, task id, and workflow id. The title stays with the selected task after the workflow advances, and a second task on the same project shows its own title. A task without a workflow still shows its title, with state No workflow. The title can be refreshed.
- Evidence: The Workflows page showed `Select a task to view the title.` before a task was selected. `Task title check created` (`0dc54c79-abc2-4db3-ad0c-69d8ec24d247`, task `35e6d0dc-acfb-431c-93e7-cecea38d83c9`, workflow `5370a551-6b91-4080-8f26-4a747e6c156e`) showed title `Task title created task`, status Pending, state `TASK_CREATED`, and approval Not requested. Refresh kept that title. The other task on the same project (`d3700caa-b47a-401a-8575-a9fef6cbfb52`, workflow `152bc35c-f3ea-400c-bee3-54ff880c9dbc`) showed title `Task title other task`. `Task title check advanced` (`bea371c3-a023-4cfd-a528-36598105d129`, task `c2501b02-0b9d-4714-bdee-ed636b08e24c`, workflow `67c3a572-95e8-4f93-b881-dccb41f20dd3`) showed title `Task title advanced task` and state `ARCHITECTURE`. `Task title check pending` (`0fb2bd79-dad3-4ac8-815c-755cc157a471`, task `d0c03406-7cbb-4c8e-9971-55f654645fd2`, workflow `a928d75e-66f2-4afb-aac5-fbe13174568c`) showed title `Task title pending task`, state `HUMAN_APPROVAL`, and approval Pending. `Task title check approved` (`268158f3-b673-41b5-a180-f115e97f84e1`, task `4e08d832-f00a-4541-947d-acee6c28a21e`, workflow `12e372fe-bfb3-4c66-a8cb-86a4d9709195`) showed title `Task title approved task`, state `HUMAN_APPROVAL`, and approval Approved. `Task title check deployment` (`374ca4a3-42f8-4c5a-814a-d90aadf3fad3`, task `660e8c3d-b1f0-429f-843f-aa596cc9dbb1`, workflow `9186f467-b721-49ff-b41f-f58b904939ea`) showed title `Task title deployment task`, state `DEPLOYMENT`, and approval Approved. `Task title check finished` (`97f583d9-c93d-451a-b8e0-5572e4ec4b7f`, task `183f6b6a-cb01-41d2-bd4a-e07584b594be`, workflow `a241f7ea-bf45-4c53-a6c3-d4dabf939d59`) showed title `Task title finished task`, state `COMPLETED`, and approval Approved. `Task title check rejected` (`dd560269-86c2-4e33-91a3-6a29fc986694`, task `512dbf32-0208-487b-bb5d-6a70b5f6955c`, workflow `bb266763-9bcf-456e-aded-cacf160d572b`) showed title `Task title rejected task`, state `HUMAN_APPROVAL`, and approval Rejected. `Task title check missing` (`0e5f7c56-ebce-43cf-8f25-f2e368b43e5b`, task `df44df29-b995-4afb-82e1-38cec6f8afb5`) showed title `Task title missing task`, state No workflow, approval None, and workflow None. `Task title check refresh` (`21b41842-b416-44b6-8873-9093f51ccdad`, task `20943593-8086-469c-aeaf-7e074a20c9f4`, workflow `54066b8e-8e85-41ee-8d52-8ed3c61826af`) showed title `Task title refresh task` and state `TASK_CREATED`, then the same title and state `ARCHITECTURE` after advance and refresh. `GET /projects/0fb2bd79-dad3-4ac8-815c-755cc157a471/tasks` returned title `Task title pending task` and status `pending`. `GET /projects/0dc54c79-abc2-4db3-ad0c-69d8ec24d247/tasks` returned titles `Task title created task` and `Task title other task`. `GET /projects/0e5f7c56-ebce-43cf-8f25-f2e368b43e5b/tasks` returned title `Task title missing task`. `GET /workflows/a928d75e-66f2-4afb-aac5-fbe13174568c` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/5370a551-6b91-4080-8f26-4a747e6c156e` returned state `TASK_CREATED`. `GET /workflows/a241f7ea-bf45-4c53-a6c3-d4dabf939d59` returned state `COMPLETED`. `GET /workflows/bb266763-9bcf-456e-aded-cacf160d572b` returned approvalStatus `rejected`. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/0fb2bd79-dad3-4ac8-815c-755cc157a471/workspaces` returned only that project's workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task title without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 267 of 267, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskTitle.ts`
  - `apps/dashboard/src/taskTitle.test.ts`
  - `apps/dashboard/src/TaskTitlePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.56 — Show the description of a selected task on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the description of a selected project task, including the task status, current state, approval status, title, project id, task id, and workflow id. The description stays with the selected task after the workflow advances, and a second task on the same project shows its own description. A task without a workflow still shows its description, with state No workflow. An empty description shows No description. The description can be refreshed.
- Evidence: The Workflows page showed `Select a task to view the description.` before a task was selected. `Task description check created` (`72d421e7-5f1b-4329-aa54-19e3a19e5722`, task `0cbdf7eb-63b2-4736-9771-7844119a86c4`, workflow `2dfa67e6-982d-4adc-9b76-9c652795a9dd`) showed description `Task description created details`, status Pending, state `TASK_CREATED`, and approval Not requested. Refresh kept that description. The other task on the same project (`8acdea6f-0be7-4823-b4cf-e72ff18967dc`, workflow `5e5a61fe-6067-4731-aa9f-dfb693c26dfa`) showed description `Task description other details`. `Task description check advanced` (`25fef76b-42f1-4d33-a87d-35979e467cb1`, task `91f96891-b891-48a2-ac5b-597a919d2f1f`, workflow `55993239-cee2-4e97-93cf-89581572ea74`) showed description `Task description advanced details` and state `ARCHITECTURE`. `Task description check pending` (`c2c64c78-64da-411b-a5e0-200231104af1`, task `6b737cb7-993f-4a8d-a497-11aa1f8ece8f`, workflow `48173697-4e5a-465a-a833-64f3430073f5`) showed description `Task description pending details`, state `HUMAN_APPROVAL`, and approval Pending. `Task description check approved` (`5a59c64a-179c-4c9d-b5f0-2fa0046837c2`, task `99b8b49c-9390-4283-9ae7-383b00f78ae4`, workflow `78e62cf7-4407-4116-9b0b-2e188fe72718`) showed description `Task description approved details`, state `HUMAN_APPROVAL`, and approval Approved. `Task description check deployment` (`ba601f25-e86b-4858-8313-f0c56ec7ef0f`, task `3448a0bd-5c90-4365-b857-439cf6209680`, workflow `60615107-f4d7-4907-9f28-05b7bd77b1fe`) showed description `Task description deployment details`, state `DEPLOYMENT`, and approval Approved. `Task description check finished` (`af41c1e9-ee95-497e-94a6-2120331b8af1`, task `d2d47a48-c6fb-40d3-ab16-a2caa9a54b67`, workflow `160952ad-8cbd-4f56-890d-01ea022058d6`) showed description `Task description finished details`, state `COMPLETED`, and approval Approved. `Task description check rejected` (`44229bb3-c5c6-450e-9ee7-f12dd29357a1`, task `44a6a1a0-e461-4f2b-89c8-4d4af3565549`, workflow `a7f810dc-014e-4539-b33b-8fb2b029b58e`) showed description `Task description rejected details`, state `HUMAN_APPROVAL`, and approval Rejected. `Task description check missing` (`2ba1df6a-62b4-42a6-9b24-aad2d0e00b80`, task `3d56f42b-4614-4dcc-9554-a19d5b00249b`) showed description `Task description missing details`, state No workflow, approval None, and workflow None. `Task description check empty` (`e593d911-4ed0-4abb-8203-73ba76a2defc`, task `e2e77742-ca26-45f3-97dc-a83a8a55aa4a`, workflow `ae5e1a61-22b2-4c69-8f98-abf43a1d965b`) showed No description. `Task description check refresh` (`73f9c330-b3fe-49b9-9b6b-3d7eb4773313`, task `dd524548-4301-4560-ab51-847eb978a1e4`, workflow `113aa1ad-cb49-4694-b89e-6f47e95142a2`) showed description `Task description refresh details` and state `TASK_CREATED`, then the same description and state `ARCHITECTURE` after advance and refresh. `GET /projects/c2c64c78-64da-411b-a5e0-200231104af1/tasks` returned description `Task description pending details` and status `pending`. `GET /projects/72d421e7-5f1b-4329-aa54-19e3a19e5722/tasks` returned descriptions `Task description created details` and `Task description other details`. `GET /projects/2ba1df6a-62b4-42a6-9b24-aad2d0e00b80/tasks` returned description `Task description missing details`. `GET /workflows/48173697-4e5a-465a-a833-64f3430073f5` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/2dfa67e6-982d-4adc-9b76-9c652795a9dd` returned state `TASK_CREATED`. `GET /workflows/160952ad-8cbd-4f56-890d-01ea022058d6` returned state `COMPLETED`. `GET /workflows/a7f810dc-014e-4539-b33b-8fb2b029b58e` returned approvalStatus `rejected`. `GET /workflows/113aa1ad-cb49-4694-b89e-6f47e95142a2` returned state `ARCHITECTURE` after advance. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/c2c64c78-64da-411b-a5e0-200231104af1/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task description without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The title panel still showed title `Task description refresh task` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 271 of 271, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskDescription.ts`
  - `apps/dashboard/src/taskDescription.test.ts`
  - `apps/dashboard/src/TaskDescriptionPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.57 — Show the status of a selected task on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the status of a selected project task, including the current state, approval status, title, description, project id, task id, and workflow id. The status stays with the selected task after the workflow advances, and a second task on the same project shows its own status. A task without a workflow still shows its status, with state No workflow. The status can be refreshed, including after the task status changes.
- Evidence: The Workflows page showed `Select a task to view the status.` before a task was selected. `Task status check created` (`51c2961c-8d9e-4244-84a8-db7ba8dfea86`, task `b628e271-cb90-4a38-a58d-08e48462b7ca`, workflow `eb002514-d52a-4ecc-a097-1740aac69473`) showed status Pending, state `TASK_CREATED`, and approval Not requested. Refresh kept that status. The other task on the same project (`8c444812-664e-48a6-bbdb-c825a538ec33`, workflow `4381f700-32a3-4221-8eb2-30d131107543`) showed status Blocked. `Task status check progress` (`d62eefd3-f71b-42e9-bfce-238c8b8c8969`, task `bcbdbfd1-0fd1-4245-8b77-5066fc9529bd`, workflow `604d3382-faab-4c95-be6f-61402669104a`) showed status In progress and state `TASK_CREATED`. `Task status check done` (`ace97f33-a52a-441d-b84c-cfeed6e69b79`, task `0bf5ae69-0950-4539-b647-4289eba77af3`, workflow `d70a97b1-dc59-4cf2-adff-94c65898f1ce`) showed status Done and state `TASK_CREATED`. `Task status check advanced` (`9dce61c5-a8c2-4195-96f2-436392c32d1d`, task `564baa79-b393-4b6c-8b7f-818414e166d2`, workflow `a5bbc9e7-7970-44eb-84ef-e634947fbd6e`) showed status Pending and state `ARCHITECTURE`. `Task status check pending` (`48472c78-1e37-4897-b703-ea444a3d6323`, task `1f0d4228-7ecc-4691-803a-f875f3910cf6`, workflow `6424d5f3-4a48-4f86-b843-bef1428485f7`) showed status Pending, state `HUMAN_APPROVAL`, and approval Pending. `Task status check approved` (`e1b44133-593e-4fec-9e27-534665ba77bf`, task `dba1566e-38f8-48aa-8bff-6ef423fb53a9`, workflow `afdc0e61-8d25-4ca7-b98b-5cc0370a1449`) showed status In progress, state `HUMAN_APPROVAL`, and approval Approved. `Task status check deployment` (`ffc6e5ab-20bf-45db-94ea-1c56f7eea4c3`, task `3b83e05e-9d7a-44bb-b7f8-f0511aea200b`, workflow `df1895f8-479c-4ac0-b418-fa9c08780583`) showed status Pending, state `DEPLOYMENT`, and approval Approved. `Task status check finished` (`93608811-eecd-401c-b391-3c96569a43e3`, task `72e42ae5-f340-41df-b8be-f9b4a595badc`, workflow `6ad6a4b6-66e7-4d8c-9dd9-e1b2c9048c26`) showed status Done, state `COMPLETED`, and approval Approved. `Task status check rejected` (`c7f5c36e-cc59-4fd6-8ec0-2f6bffb4ea51`, task `a01ecb62-d60b-4bd8-b0d3-187c78c21d5d`, workflow `d0531f02-59e4-400b-9f0b-df48f231dd49`) showed status Pending, state `HUMAN_APPROVAL`, and approval Rejected. `Task status check missing` (`226a884b-0e04-4a76-9a97-f33e200328e8`, task `2e266aab-47ae-425f-b02e-2194b479c6cc`) showed status Blocked, state No workflow, approval None, and workflow None. `Task status check refresh` (`6aa5e046-2d1d-4239-b50c-c8b651d3eba7`, task `8479900a-cfb9-47e2-b3d8-0e15c3dd6a95`, workflow `3cbd27a0-c0d6-4766-8d42-44e420bee7b8`) showed status Pending and state `TASK_CREATED`, then status In progress and state `ARCHITECTURE` after the status update, advance, and refresh. `GET /projects/48472c78-1e37-4897-b703-ea444a3d6323/tasks` returned status `pending`. `GET /projects/51c2961c-8d9e-4244-84a8-db7ba8dfea86/tasks` returned statuses `pending` and `blocked`. `GET /projects/226a884b-0e04-4a76-9a97-f33e200328e8/tasks` returned status `blocked`. `GET /projects/d62eefd3-f71b-42e9-bfce-238c8b8c8969/tasks` returned status `in_progress`. `GET /projects/ace97f33-a52a-441d-b84c-cfeed6e69b79/tasks` returned status `done`. `GET /projects/6aa5e046-2d1d-4239-b50c-c8b651d3eba7/tasks` returned status `in_progress` after the update. `GET /workflows/6424d5f3-4a48-4f86-b843-bef1428485f7` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/eb002514-d52a-4ecc-a097-1740aac69473` returned state `TASK_CREATED`. `GET /workflows/6ad6a4b6-66e7-4d8c-9dd9-e1b2c9048c26` returned state `COMPLETED`. `GET /workflows/d0531f02-59e4-400b-9f0b-df48f231dd49` returned approvalStatus `rejected`. `GET /workflows/3cbd27a0-c0d6-4766-8d42-44e420bee7b8` returned state `ARCHITECTURE` after advance. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/48472c78-1e37-4897-b703-ea444a3d6323/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The description panel still showed description `Task status refresh details` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 275 of 275, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskStatus.ts`
  - `apps/dashboard/src/taskStatus.test.ts`
  - `apps/dashboard/src/TaskStatusPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.58 — Show when a selected task was created on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows when a selected project task was created, including the updated time, task status, current state, approval status, title, project id, task id, and workflow id. The created time stays the same after the task status changes and after the workflow advances, and a second task on the same project shows its own created time. A task without a workflow still shows its created time, with state No workflow. The created time can be refreshed.
- Evidence: The Workflows page showed `Select a task to view when it was created.` before a task was selected. `Task created time check created` (`aa7df8d0-f3e1-4052-93cf-7dc27d2874f9`, task `516b1dfd-8fd6-4890-abee-107fce44ce7c`, workflow `1c6c9244-a7f2-4551-bf4f-badb63bbdece`) showed created `2026-12-11T04:37:51.699Z`, updated `2026-12-11T04:37:51.699Z`, status Pending, state `TASK_CREATED`, and approval Not requested. Refresh kept that created time. The other task on the same project (`0e580be2-fcc1-4461-9b30-f5ef7ffca569`, workflow `064e2c03-d446-47e3-bcef-1d7352631ce2`) showed created `2026-12-11T04:37:51.724Z`. `Task created time check advanced` (`a6f86e63-5d36-4244-b2d4-b5c84f9a923f`, task `b37a8310-67d8-4f84-9851-d44ddd6c3bf7`, workflow `5b576803-cfee-491b-ba3b-ca5e05b2d671`) showed created `2026-12-11T04:37:51.758Z` and state `ARCHITECTURE`. `Task created time check pending` (`739c6573-6051-44ef-b331-77cc80c5cbc9`, task `08f187f3-e44b-42ea-bd66-d7691432c79a`, workflow `d7f1815b-023a-404f-899c-fd6b0d9e0a59`) showed created `2026-12-11T04:37:51.807Z`, state `HUMAN_APPROVAL`, and approval Pending. `Task created time check approved` (`b58319db-14a1-4be4-bce6-f994f9b06ee9`, task `645159dc-837e-43ac-89d3-5fc81724853b`, workflow `193f5e75-9529-4b61-a59e-c9ace64de32a`) showed created `2026-12-11T04:37:51.932Z`, state `HUMAN_APPROVAL`, and approval Approved. `Task created time check deployment` (`146348ad-8acd-4664-beb5-7af49b3fe13c`, task `b5b90a6d-bdf1-4c24-a172-77c997bbdd3a`, workflow `099667d0-266c-49c2-a9e3-4e7d30795204`) showed created `2026-12-11T04:37:52.071Z`, state `DEPLOYMENT`, and approval Approved. `Task created time check finished` (`bc08a223-0619-47a7-a097-882695ba2840`, task `43df23ca-f73a-4f31-b861-95a0cec995fa`, workflow `2574964a-dfb7-4399-85eb-1b0b5f78454e`) showed created `2026-12-11T04:37:52.225Z`, state `COMPLETED`, and approval Approved. `Task created time check rejected` (`ba1c0a25-274c-4e79-a82c-62fe4bc90d66`, task `9ea07bd3-3d37-41d2-a08b-b6b26cfab105`, workflow `4c147ce6-c81f-481e-904a-926584db1977`) showed created `2026-12-11T04:37:52.398Z`, state `HUMAN_APPROVAL`, and approval Rejected. `Task created time check missing` (`e4a08ee8-a480-472c-b868-310eb227b44c`, task `e45c4a8b-cdc5-488c-a013-572109bccb62`) showed created `2026-12-11T04:37:52.534Z`, state No workflow, approval None, and workflow None. `Task created time check refresh` (`ffa5fae1-72d5-442d-9fee-decdcb75dd5f`, task `77cd3afc-e515-423b-9e1c-d8dd033bc46b`, workflow `94577dc2-72fd-4a35-8ce9-f66ef94b1f1e`) showed created `2026-12-11T04:37:52.549Z`, updated `2026-12-11T04:37:52.549Z`, and state `TASK_CREATED`, then the same created time, updated `2026-12-11T04:38:10.187Z`, status In progress, and state `ARCHITECTURE` after the status update, advance, and refresh. `GET /projects/739c6573-6051-44ef-b331-77cc80c5cbc9/tasks` returned createdAt `2026-12-11T04:37:51.807Z`. `GET /projects/aa7df8d0-f3e1-4052-93cf-7dc27d2874f9/tasks` returned createdAt `2026-12-11T04:37:51.699Z` and `2026-12-11T04:37:51.724Z`. `GET /projects/e4a08ee8-a480-472c-b868-310eb227b44c/tasks` returned createdAt `2026-12-11T04:37:52.534Z`. `GET /projects/ffa5fae1-72d5-442d-9fee-decdcb75dd5f/tasks` returned createdAt `2026-12-11T04:37:52.549Z` and updatedAt `2026-12-11T04:38:10.187Z` after the update. `GET /workflows/d7f1815b-023a-404f-899c-fd6b0d9e0a59` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/1c6c9244-a7f2-4551-bf4f-badb63bbdece` returned state `TASK_CREATED`. `GET /workflows/2574964a-dfb7-4399-85eb-1b0b5f78454e` returned state `COMPLETED`. `GET /workflows/4c147ce6-c81f-481e-904a-926584db1977` returned approvalStatus `rejected`. `GET /workflows/94577dc2-72fd-4a35-8ce9-f66ef94b1f1e` returned state `ARCHITECTURE` after advance. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/739c6573-6051-44ef-b331-77cc80c5cbc9/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task created time without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The status panel still showed status In progress for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 279 of 279, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskCreated.ts`
  - `apps/dashboard/src/taskCreated.test.ts`
  - `apps/dashboard/src/TaskCreatedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.59 — Show when a selected task was last updated on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows when a selected project task was last updated, including the created time, task status, current state, approval status, title, project id, task id, and workflow id. The updated time changes after the task status changes, and a second task on the same project shows its own updated time. A task without a workflow still shows its updated time, with state No workflow. The updated time can be refreshed.
- Evidence: The Workflows page showed `Select a task to view when it was last updated.` before a task was selected. `Task last updated check created` (`553d2d5a-1be4-4d23-bfc7-35606c557b38`, task `418e9a73-41bf-45a0-9331-c24d07fc592f`, workflow `7d65264e-04dd-47c9-aff6-59aded28e799`) showed updated `2026-12-11T04:42:37.219Z`, created `2026-12-11T04:42:37.219Z`, status Pending, state `TASK_CREATED`, and approval Not requested. Refresh kept that updated time. The other task on the same project (`b06f6cfb-526e-470e-bc44-e5456a0b4ba9`, workflow `29984b88-adf8-4a6e-9bf5-3a033b1e37d3`) showed updated `2026-12-11T04:42:37.228Z`. `Task last updated check advanced` (`03b6ac8d-a793-4535-a6aa-22bec49a4e24`, task `2725ca54-43d7-402c-8682-154880acbde8`, workflow `231a5895-afb2-440c-aaab-386e6284e5b6`) showed updated `2026-12-11T04:42:37.320Z`, created `2026-12-11T04:42:37.279Z`, status In progress, and state `ARCHITECTURE`. `Task last updated check pending` (`730fd9e7-7076-4e72-934e-42a46552f070`, task `b83607f5-b579-4032-91f0-7822a9494ff3`, workflow `1e654fc8-df96-4985-bfd2-f9ea54749e5c`) showed updated `2026-12-11T04:42:37.337Z`, state `HUMAN_APPROVAL`, and approval Pending. `Task last updated check approved` (`aaaf10a1-c825-4d1b-94ed-41f59c3c3c31`, task `6f3baa5d-4b16-47bd-9f88-6e0383a59d6a`, workflow `7379ce64-ed8a-4241-8a75-c1b343db9034`) showed updated `2026-12-11T04:42:37.600Z`, created `2026-12-11T04:42:37.468Z`, status Done, state `HUMAN_APPROVAL`, and approval Approved. `Task last updated check deployment` (`9dcd6bd4-e43a-435d-a73b-02440f9fabc2`, task `9bdf0ca3-15a1-40c6-b20a-620357f04430`, workflow `93c44d4b-41cc-428b-aeee-eba24ba8c43e`) showed updated `2026-12-11T04:42:37.617Z`, state `DEPLOYMENT`, and approval Approved. `Task last updated check finished` (`57c17df4-299a-41b5-91eb-96b3b3e59360`, task `3da49300-9412-45d3-97ca-57900e1f9707`, workflow `6c48b589-f4de-448a-af8e-86a1bd0b5f44`) showed updated `2026-12-11T04:42:37.769Z`, state `COMPLETED`, and approval Approved. `Task last updated check rejected` (`8ae20212-a4f5-40ed-bfef-1f44bc441b15`, task `044c7059-2184-4deb-8571-0a5f695e4ddd`, workflow `7c337fe7-3878-41b4-bcdf-a258cbc12b02`) showed updated `2026-12-11T04:42:38.074Z`, created `2026-12-11T04:42:37.940Z`, status Blocked, state `HUMAN_APPROVAL`, and approval Rejected. `Task last updated check missing` (`8b71c29f-09fa-4a59-b8a0-c1c6cf84d350`, task `1010deb6-6f8b-455b-b276-5c4edea97f84`) showed updated `2026-12-11T04:42:38.091Z`, state No workflow, approval None, and workflow None. `Task last updated check refresh` (`14c6efe4-5333-499a-bb2d-377829e175e0`, task `ab0e6d45-2aec-4288-b273-71194cf9e6fa`, workflow `4e70035b-c7d9-4c3d-a487-d98fc5b9771f`) showed updated `2026-12-11T04:42:38.107Z`, created `2026-12-11T04:42:38.107Z`, status Pending, and state `TASK_CREATED`, then updated `2026-12-11T04:43:04.030Z`, created `2026-12-11T04:42:38.107Z`, status In progress, and state `ARCHITECTURE` after the status update, advance, and refresh. `GET /projects/730fd9e7-7076-4e72-934e-42a46552f070/tasks` returned updatedAt `2026-12-11T04:42:37.337Z`. `GET /projects/553d2d5a-1be4-4d23-bfc7-35606c557b38/tasks` returned updatedAt `2026-12-11T04:42:37.219Z` and `2026-12-11T04:42:37.228Z`. `GET /projects/8b71c29f-09fa-4a59-b8a0-c1c6cf84d350/tasks` returned updatedAt `2026-12-11T04:42:38.091Z`. `GET /projects/14c6efe4-5333-499a-bb2d-377829e175e0/tasks` returned createdAt `2026-12-11T04:42:38.107Z` and updatedAt `2026-12-11T04:43:04.030Z` after the update. `GET /workflows/1e654fc8-df96-4985-bfd2-f9ea54749e5c` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/7d65264e-04dd-47c9-aff6-59aded28e799` returned state `TASK_CREATED`. `GET /workflows/6c48b589-f4de-448a-af8e-86a1bd0b5f44` returned state `COMPLETED`. `GET /workflows/7c337fe7-3878-41b4-bcdf-a258cbc12b02` returned approvalStatus `rejected`. `GET /workflows/4e70035b-c7d9-4c3d-a487-d98fc5b9771f` returned state `ARCHITECTURE` after advance. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/730fd9e7-7076-4e72-934e-42a46552f070/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task last updated time without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The created-time panel still showed created `2026-12-11T04:42:38.107Z` and updated `2026-12-11T04:43:04.030Z` for the refresh task. The status panel still showed status In progress for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 283 of 283, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskUpdated.ts`
  - `apps/dashboard/src/taskUpdated.test.ts`
  - `apps/dashboard/src/TaskUpdatedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.60 — Show whether a selected task has a workflow on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task has a workflow, including the task status, current state, approval status, title, project id, task id, and workflow id. A task with a workflow shows Yes. A task without a workflow shows No, with state No workflow. A second task on the same project can show No while the first task shows Yes. After a workflow is created, refresh changes No to Yes.
- Evidence: The Workflows page showed `Select a task to view whether it has a workflow.` before a task was selected. `Task has workflow check created` (`04543b79-ae59-4386-abdd-2475c9b2ffe3`, task `3ea49d15-fe5d-44c9-b85e-2695de40838a`, workflow `0da5c60c-e5b4-48a9-af9b-e5ba610ec453`) showed Yes, status Pending, state `TASK_CREATED`, and approval Not requested. Refresh kept Yes. The other task on the same project (`8d99e71b-5804-46ee-82af-04e2214db2ce`) showed No, state No workflow, approval None, and workflow None. `Task has workflow check advanced` (`b0bf5efd-e8cd-4831-bda7-a72df37a5fbc`, task `5d95ac0f-1762-4705-a121-3cd978109765`, workflow `937852e2-92cf-41bb-80c5-06af86340137`) showed Yes, status In progress, and state `ARCHITECTURE`. `Task has workflow check pending` (`5fc0892c-556b-4196-9ee6-4d2e60cfc4a8`, task `44ae64b2-9304-4ec3-a810-109f6362a1bd`, workflow `66371c23-4e00-43f9-9a2d-fdcd53e94ab7`) showed Yes, state `HUMAN_APPROVAL`, and approval Pending. `Task has workflow check approved` (`e68718fc-7219-4724-963f-4871f51fa6d3`, task `db31b5a1-f856-4393-ac1f-73ec798e84bd`, workflow `52d1a4d9-db55-4e19-9771-5a314ac403a8`) showed Yes, status Done, state `HUMAN_APPROVAL`, and approval Approved. `Task has workflow check deployment` (`85208740-4c6f-4c79-aa54-e109719bb2ca`, task `74fda39b-9095-4302-9f39-111d2bce675b`, workflow `0dc7f81c-1000-45b2-b99a-df5c15a871f4`) showed Yes, state `DEPLOYMENT`, and approval Approved. `Task has workflow check finished` (`f90f1f15-9435-434a-9200-0818b5f76f0c`, task `f10e109b-a940-4c7f-8bc5-f66efc5f9d3f`, workflow `aa05c3f5-893b-4b3a-8497-fe980e6832ed`) showed Yes, state `COMPLETED`, and approval Approved. `Task has workflow check rejected` (`a8fd8741-c010-4cc4-9523-ffe91fd7e5c6`, task `cf21003c-af97-4f6b-a06a-9f5678d1ad0c`, workflow `7ec81b9d-f094-4827-abd4-444c031644f8`) showed Yes, status Blocked, state `HUMAN_APPROVAL`, and approval Rejected. `Task has workflow check missing` (`67fa6904-30ab-42bb-b283-0cf164bf1c38`, task `c8ddb3d3-e0ac-44e8-8ba3-490163a29af8`) showed No, state No workflow, approval None, and workflow None. `Task has workflow check refresh` (`4e0057f0-8044-4415-8a91-f7c0f195544b`, task `343d758d-ea91-41f9-a38f-1e8474ddac5f`) showed No, state No workflow, and workflow None, then Yes, state `TASK_CREATED`, and workflow `9e07db0a-1255-4487-91fe-38523c533335` after the workflow was created and the panel was refreshed. `GET /projects/04543b79-ae59-4386-abdd-2475c9b2ffe3/tasks/3ea49d15-fe5d-44c9-b85e-2695de40838a/workflow` returned status 200 and state `TASK_CREATED`. `GET /projects/04543b79-ae59-4386-abdd-2475c9b2ffe3/tasks/8d99e71b-5804-46ee-82af-04e2214db2ce/workflow` returned status 404. `GET /projects/67fa6904-30ab-42bb-b283-0cf164bf1c38/tasks/c8ddb3d3-e0ac-44e8-8ba3-490163a29af8/workflow` returned status 404. `GET /projects/4e0057f0-8044-4415-8a91-f7c0f195544b/tasks/343d758d-ea91-41f9-a38f-1e8474ddac5f/workflow` returned status 200 and workflow `9e07db0a-1255-4487-91fe-38523c533335` after creation. `GET /workflows/66371c23-4e00-43f9-9a2d-fdcd53e94ab7` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/aa05c3f5-893b-4b3a-8497-fe980e6832ed` returned state `COMPLETED`. `GET /workflows/7ec81b9d-f094-4827-abd4-444c031644f8` returned approvalStatus `rejected`. `GET /projects/5fc0892c-556b-4196-9ee6-4d2e60cfc4a8/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/5fc0892c-556b-4196-9ee6-4d2e60cfc4a8/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow presence without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The last-updated panel still showed updated `2026-12-11T04:47:42.779Z` and state `TASK_CREATED` for the refresh task. The status panel still showed status Pending for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 287 of 287, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskHasWorkflow.ts`
  - `apps/dashboard/src/taskHasWorkflow.test.ts`
  - `apps/dashboard/src/TaskHasWorkflowPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.61 — Show the current workflow state of a selected task on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the current workflow state of a selected project task, including the step, task status, approval status, title, project id, task id, and workflow id. A second task on the same project shows its own workflow state. A task without a workflow shows state No workflow and step None. After the workflow advances, refresh shows the later state.
- Evidence: The Workflows page showed `Select a task to view the current workflow state.` before a task was selected. `Task workflow state check created` (`3a34f05d-95ae-44bc-b424-085c756527f2`, task `31e4cab7-4cd6-4f6a-ac59-97c37ef334a2`, workflow `d65495f8-0886-4045-bbe4-36414626211c`) showed state `TASK_CREATED`, step 1 of 9, status Pending, and approval Not requested. Refresh kept that state. The other task on the same project (`71254269-1e53-4494-b98f-c39aafc9e721`, workflow `1d842cf4-a187-4f94-8732-9f040400af4b`) showed state `TESTING` and step 4 of 9. `Task workflow state check advanced` (`53de517b-146c-41c3-bd69-c40d5e08c649`, task `20c402a7-27ce-4f14-a028-56758f5d84c9`, workflow `6f025b2b-3862-48d7-822d-12b2ed1f8e33`) showed state `ARCHITECTURE`, step 2 of 9, and status In progress. `Task workflow state check development` (`26a3f3f3-8c82-41e5-9f2c-18511b1fec6d`, task `0a1f58f7-c6a7-48a3-90ce-ee62cee1934f`, workflow `288ef6c4-dc91-4292-b468-524f02098efc`) showed state `DEVELOPMENT` and step 3 of 9. `Task workflow state check pending` (`e3f535a9-bb74-4595-a3b6-51c1300bcb99`, task `ba696ae0-5b79-4b07-85a2-8b36feaacfc4`, workflow `f92a5af9-314b-4034-8009-c172628644e7`) showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending. `Task workflow state check approved` (`6d668dd5-53e0-4f3f-82d2-569d19cf0037`, task `1ab760b9-9f0c-4d81-ac85-9d9c0ea66bab`, workflow `ce40f508-de76-4ef7-969a-35d7b5fc61fc`) showed state `HUMAN_APPROVAL`, step 7 of 9, status Done, and approval Approved. `Task workflow state check deployment` (`94cd0578-e0e5-4609-8340-7c027cd74bff`, task `59ac5b17-8eed-40a9-a3f6-fd8bd9d393ed`, workflow `2f8df39f-6351-4159-ad6a-3ba6103cc0d0`) showed state `DEPLOYMENT`, step 8 of 9, and approval Approved. `Task workflow state check finished` (`fd5fa914-aeaa-4034-b8da-9e230787b6d4`, task `8f9a9fb9-8254-4f2d-8114-360646f044e4`, workflow `d549579a-63fe-44bb-81f4-581b6d0865a1`) showed state `COMPLETED`, step 9 of 9, and approval Approved. `Task workflow state check rejected` (`e10a5631-c4e7-4160-9ad8-b22e8670e5ff`, task `5d7363de-8aa4-4c63-80e2-b26f9353cca6`, workflow `c09d19fb-36d5-42c5-a6a9-7122e3be8546`) showed state `HUMAN_APPROVAL`, step 7 of 9, status Blocked, and approval Rejected. `Task workflow state check missing` (`2759f3f4-13b9-4a44-9262-0bac7b621eba`, task `294d67fe-5a9a-4368-a12e-426d7706e10b`) showed state No workflow, step None, approval None, and workflow None. `Task workflow state check refresh` (`521d4110-3496-48bb-a436-7cacc660550f`, task `fac05c16-592e-4fd9-b40a-40212b32a7d9`, workflow `e904fb58-fb44-46d9-9c3a-7e2e105c02e5`) showed state `TASK_CREATED` and step 1 of 9, then state `ARCHITECTURE` and step 2 of 9 after the workflow advanced and the panel was refreshed. `GET /projects/3a34f05d-95ae-44bc-b424-085c756527f2/tasks/31e4cab7-4cd6-4f6a-ac59-97c37ef334a2/workflow` returned state `TASK_CREATED`. `GET /projects/3a34f05d-95ae-44bc-b424-085c756527f2/tasks/71254269-1e53-4494-b98f-c39aafc9e721/workflow` returned state `TESTING`. `GET /projects/2759f3f4-13b9-4a44-9262-0bac7b621eba/tasks/294d67fe-5a9a-4368-a12e-426d7706e10b/workflow` returned status 404. `GET /workflows/288ef6c4-dc91-4292-b468-524f02098efc` returned state `DEVELOPMENT`. `GET /workflows/f92a5af9-314b-4034-8009-c172628644e7` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/d549579a-63fe-44bb-81f4-581b6d0865a1` returned state `COMPLETED`. `GET /workflows/c09d19fb-36d5-42c5-a6a9-7122e3be8546` returned approvalStatus `rejected`. `GET /workflows/e904fb58-fb44-46d9-9c3a-7e2e105c02e5` returned state `ARCHITECTURE` after advance. `GET /projects/e3f535a9-bb74-4595-a3b6-51c1300bcb99/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/e3f535a9-bb74-4595-a3b6-51c1300bcb99/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow state without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The workflow presence panel still showed Yes and state `ARCHITECTURE` for the refresh task. The status panel still showed status Pending for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 291 of 291, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskWorkflowState.ts`
  - `apps/dashboard/src/taskWorkflowState.test.ts`
  - `apps/dashboard/src/TaskWorkflowStatePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.62 — Show the approval status of a selected task on the dashboard

- Date: 2026-12-10
- Result: Passed
- Summary: The Workflows page now shows the approval status of a selected project task, including the task status, current state, title, project id, task id, and workflow id. A created workflow shows Not requested. A workflow waiting at human approval shows Pending. An approved workflow shows Approved, including after deployment and completion. A rejected workflow shows Rejected. A second task on the same project shows its own approval status. A task without a workflow shows None, with state No workflow. After approval is recorded, refresh changes Pending to Approved.
- Evidence: The Workflows page showed `Select a task to view the approval status.` before a task was selected. `Task approval check created view` (`d6e69695-5760-4409-ba8c-dbcbfcd943a5`, task `af6150f6-d6e9-45ab-9c17-76f5cbf73a96`, workflow `4e166b78-feba-4ceb-a80c-7bf0de7a16a9`) showed approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept Not requested. The other task on the same project (`f32cd1c8-581a-47ce-97b8-1514fdec8269`, workflow `f844c906-8d93-47f0-84a4-80c26348ea8e`) showed approval Pending and state `HUMAN_APPROVAL`. `Task approval check advanced` (`c197aecb-6d8d-492f-a6d5-93c90413dd62`, task `9e613612-4f9e-43b4-af58-03cae1ee9a4d`, workflow `382b8574-b1b6-4adb-bece-87632e7dd4d7`) showed approval Not requested, status In progress, and state `ARCHITECTURE`. `Task approval check pending` (`35d71677-f77f-4f48-9374-f18da4c23145`, task `be518123-d0a0-46a6-8cf6-dfef12214322`, workflow `fd12edc0-e428-4d9a-99b5-4bf6bc78e10a`) showed approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task approval check approved` (`dcd5a463-1882-49b6-9e65-00dcb7d06238`, task `cbfbd37d-7c14-47a8-95ab-d552f5e6e99e`, workflow `9da684c7-5984-4c01-b5c7-216571aa17e0`) showed approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task approval check deployment` (`1a1aa4c4-545a-4a8a-863b-52ecbe9e09d2`, task `a1af400b-1399-49c4-a000-784b50daec19`, workflow `b3a7162d-2162-40d6-ab83-acb668acef15`) showed approval Approved and state `DEPLOYMENT`. `Task approval check finished` (`3d35fbb2-0520-4869-a29e-cd222fad2cf1`, task `3b99da03-9b20-40c1-af31-d16c7400be06`, workflow `f17a9415-2e2b-4a64-9d7a-629c1398233f`) showed approval Approved and state `COMPLETED`. `Task approval check rejected` (`fc8fb1eb-4cfb-4505-a59f-87e0130a5ac4`, task `a7007660-5f4d-4b6b-b0e7-af847ecc9793`, workflow `4799d562-b6f0-4478-9135-4853c40581c8`) showed approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task approval check missing` (`7587fcf9-6683-4796-91e5-819e0191f573`, task `37ff06d8-0d31-43ed-8076-82ccb6e2bbfa`) showed approval None, state No workflow, and workflow None. `Task approval check refresh` (`29a6bb04-3731-41a6-a51d-2d3d29c57149`, task `10c12b6f-48a0-49da-a869-ca1a426d5e7a`, workflow `fd7784fb-04a0-43fe-bd97-45087ebfd5f9`) showed approval Pending and state `HUMAN_APPROVAL`, then approval Approved after the workflow was approved and the panel was refreshed. `GET /projects/d6e69695-5760-4409-ba8c-dbcbfcd943a5/tasks/af6150f6-d6e9-45ab-9c17-76f5cbf73a96/workflow` returned state `TASK_CREATED` and approvalStatus `none`. `GET /projects/d6e69695-5760-4409-ba8c-dbcbfcd943a5/tasks/f32cd1c8-581a-47ce-97b8-1514fdec8269/workflow` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /projects/7587fcf9-6683-4796-91e5-819e0191f573/tasks/37ff06d8-0d31-43ed-8076-82ccb6e2bbfa/workflow` returned status 404. `GET /workflows/fd12edc0-e428-4d9a-99b5-4bf6bc78e10a` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/f17a9415-2e2b-4a64-9d7a-629c1398233f` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/4799d562-b6f0-4478-9135-4853c40581c8` returned approvalStatus `rejected`. `GET /workflows/fd7784fb-04a0-43fe-bd97-45087ebfd5f9` returned state `HUMAN_APPROVAL` and approvalStatus `approved` after approval. `GET /projects/35d71677-f77f-4f48-9374-f18da4c23145/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/35d71677-f77f-4f48-9374-f18da4c23145/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task approval status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The workflow state panel still showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Approved for the refresh task. The status panel still showed status Pending for the refresh task. The workflow presence panel still showed Yes and approval Approved for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 295 of 295, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskApproval.ts`
  - `apps/dashboard/src/taskApproval.test.ts`
  - `apps/dashboard/src/TaskApprovalPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.63 — Show whether a selected task is waiting for approval on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task is waiting for approval, including the approval status, task status, current state, title, project id, task id, and workflow id. A task is waiting only while its workflow is at `HUMAN_APPROVAL` with a pending approval. A created workflow, an advanced workflow, an approved workflow, a rejected workflow, and a completed workflow show No. A second task on the same project shows its own waiting status. A task without a workflow shows No, with state No workflow. After approval is recorded, refresh changes Yes to No.
- Evidence: The Workflows page showed `Select a task to view whether it is waiting for approval.` before a task was selected. `Task waiting check created` (`af807203-e5e1-4784-981b-ed2ef0a7f836`, task `2ad13850-7c71-4846-a6a1-549fa4cc9186`, workflow `f40ed3c6-73da-4c76-a722-59c03a08e9a8`) showed waiting No, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept No. The other task on the same project (`374bcab0-016a-480f-bf93-34fb73c7cbfa`, workflow `9d7ad1c5-5265-4298-b83e-2135f92147c3`) showed waiting Yes, approval Pending, and state `HUMAN_APPROVAL`. `Task waiting check advanced` (`bbea14db-d5c5-4b22-af5a-1a8f225d1e36`, task `5c350428-e8bd-4783-8d9d-289907e84506`, workflow `0c17f4d3-dfbf-4961-a2fc-77ce1834d0be`) showed waiting No, approval Not requested, status In progress, and state `ARCHITECTURE`. `Task waiting check pending` (`66dd7f11-bb67-4150-9544-2d9379b45e9f`, task `b74d215b-a02a-43ca-9375-b5302a2c6b02`, workflow `7a7268e4-80fc-4e67-9279-ab2f69d8c4f0`) showed waiting Yes, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task waiting check approved` (`92d7ed93-0815-424d-8cd6-75950d512309`, task `7b89ea8f-1cb7-4dc7-82e5-56af61a1959b`, workflow `f02e0f37-27ec-411e-9c2d-b720471eaae4`) showed waiting No, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task waiting check deployment` (`bddc9f40-c1a8-4acb-97c4-fd457f3bee85`, task `097da7ac-1872-454c-a55b-4791fd53f101`, workflow `829a66b0-dc57-4b0a-b7e9-e57f0c14d1cf`) showed waiting No, approval Approved, and state `DEPLOYMENT`. `Task waiting check finished` (`0ee66c54-d487-4124-9676-c99f66a9151a`, task `29cbe296-6250-4196-8128-833e54267084`, workflow `e4dd40d8-c2eb-462e-9f45-300f2cd22a7e`) showed waiting No, approval Approved, and state `COMPLETED`. `Task waiting check rejected` (`2a844311-c3ab-47e2-adf9-e10058a6f8c0`, task `e3d22394-1360-4309-9e7b-93ca4e305a65`, workflow `dd7e2238-5599-4571-a0e5-7310d7f94975`) showed waiting No, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task waiting check missing` (`5927af8d-bf42-4f1f-9c24-5d86bc8daf6c`, task `f5b97674-7b49-4385-a38f-47446593aa95`) showed waiting No, approval None, state No workflow, and workflow None. `Task waiting check refresh` (`18fdafb3-e1dc-4b19-9c1e-02ece25a39ea`, task `70c38ff1-c759-48d4-8643-ea25c6d375cb`, workflow `39808455-e733-467a-b6be-cffe7e2c933c`) showed waiting Yes, approval Pending, and state `HUMAN_APPROVAL`, then waiting No and approval Approved after the workflow was approved and the panel was refreshed. `GET /projects/af807203-e5e1-4784-981b-ed2ef0a7f836/tasks/2ad13850-7c71-4846-a6a1-549fa4cc9186/workflow` returned state `TASK_CREATED` and approvalStatus `none`. `GET /projects/af807203-e5e1-4784-981b-ed2ef0a7f836/tasks/374bcab0-016a-480f-bf93-34fb73c7cbfa/workflow` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /projects/5927af8d-bf42-4f1f-9c24-5d86bc8daf6c/tasks/f5b97674-7b49-4385-a38f-47446593aa95/workflow` returned status 404. `GET /workflows/7a7268e4-80fc-4e67-9279-ab2f69d8c4f0` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/e4dd40d8-c2eb-462e-9f45-300f2cd22a7e` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/dd7e2238-5599-4571-a0e5-7310d7f94975` returned approvalStatus `rejected`. `GET /workflows/39808455-e733-467a-b6be-cffe7e2c933c` returned state `HUMAN_APPROVAL` and approvalStatus `approved` after approval. `GET /projects/66dd7f11-bb67-4150-9544-2d9379b45e9f/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/66dd7f11-bb67-4150-9544-2d9379b45e9f/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task waiting status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The approval status panel still showed approval Approved and state `HUMAN_APPROVAL` for the refresh task. The workflow state panel still showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Approved for the refresh task. The status panel still showed status Pending for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 299 of 299, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskWaitingApproval.ts`
  - `apps/dashboard/src/taskWaitingApproval.test.ts`
  - `apps/dashboard/src/TaskWaitingApprovalPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.64 — Show whether a selected task has been approved on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task has been approved, including the approval status, task status, current state, title, project id, task id, and workflow id. A task shows Yes when its workflow approval status is approved, including after deployment and completion. A created workflow, an advanced workflow, a pending workflow, and a rejected workflow show No. A second task on the same project shows its own approved status. A task without a workflow shows No, with state No workflow. After approval is recorded, refresh changes No to Yes.
- Evidence: The Workflows page showed `Select a task to view whether it has been approved.` before a task was selected. `Task approved check created` (`6e959366-8293-4868-8bf4-2bfc003e1446`, task `a1a6bcea-fabd-4504-a6d6-7feb4d9d0213`, workflow `ac3f06c7-1f18-482e-a917-5dfec66b714b`) showed approved No, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept No. The other task on the same project (`1a363f6f-6f53-4ab3-b7a3-048e7e26d12c`, workflow `a6896693-ab8e-4cbe-b8c2-870170903c2b`) showed approved Yes, approval Approved, and state `HUMAN_APPROVAL`. `Task approved check advanced` (`608309ab-3e09-4f03-aa7f-8a15a05ad7c1`, task `1d618277-5f3d-4c4a-9d1b-ce29335aea4c`, workflow `4389b96c-fd59-44b8-9cd9-f3eba07bea3f`) showed approved No, approval Not requested, status In progress, and state `ARCHITECTURE`. `Task approved check pending` (`95eb991d-30c2-47a7-beff-ebdca4342d32`, task `29440a64-ed0a-4f8e-b5fe-c3f8fe7ba10c`, workflow `dd851433-5765-4aff-ae52-ad9b60dfbbbe`) showed approved No, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task approved check approved` (`214ab693-2335-4446-acf0-d303c083cea2`, task `061a2217-c741-48ab-a1c7-cbbfe7a83da0`, workflow `48f39aca-c349-48ac-bd32-350e26111b50`) showed approved Yes, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task approved check deployment` (`e116af6a-8c61-491a-8305-7c3526ea0120`, task `1bf560a5-4f29-4496-8449-818525d7464e`, workflow `7a96bafd-25dd-457d-bb4c-1e37fd77b18c`) showed approved Yes, approval Approved, and state `DEPLOYMENT`. `Task approved check finished` (`c0e7f336-4533-43ea-a00d-64a7338f8634`, task `7c28d486-5618-4b48-9ea8-3a6956806ed3`, workflow `b73e4d1a-155e-4fc7-958d-3ca17224a65b`) showed approved Yes, approval Approved, and state `COMPLETED`. `Task approved check rejected` (`4891bbc9-151a-4fdf-ae6b-a804614d8c63`, task `0f5a02e7-96c5-437b-8773-512d25d7ddd5`, workflow `6cac4caa-4615-45e5-a079-ee31ed8c3c08`) showed approved No, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task approved check missing` (`6129d9fd-6939-4d4d-962c-34dd6ba3315b`, task `d896ad14-e4cf-4f01-b809-4f9cfd865d4b`) showed approved No, approval None, state No workflow, and workflow None. `Task approved check refresh` (`04b70cb4-4053-4490-9443-fb255ae064be`, task `fb0940d6-0d5f-44bf-bb4a-8902625be997`, workflow `e862d222-ac03-4ed9-aba1-c80394381e7f`) showed approved No, approval Pending, and state `HUMAN_APPROVAL`, then approved Yes and approval Approved after the workflow was approved and the panel was refreshed. `GET /projects/6e959366-8293-4868-8bf4-2bfc003e1446/tasks/a1a6bcea-fabd-4504-a6d6-7feb4d9d0213/workflow` returned state `TASK_CREATED` and approvalStatus `none`. `GET /projects/6e959366-8293-4868-8bf4-2bfc003e1446/tasks/1a363f6f-6f53-4ab3-b7a3-048e7e26d12c/workflow` returned state `HUMAN_APPROVAL` and approvalStatus `approved`. `GET /projects/6129d9fd-6939-4d4d-962c-34dd6ba3315b/tasks/d896ad14-e4cf-4f01-b809-4f9cfd865d4b/workflow` returned status 404. `GET /workflows/dd851433-5765-4aff-ae52-ad9b60dfbbbe` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/b73e4d1a-155e-4fc7-958d-3ca17224a65b` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/6cac4caa-4615-45e5-a079-ee31ed8c3c08` returned approvalStatus `rejected`. `GET /workflows/e862d222-ac03-4ed9-aba1-c80394381e7f` returned state `HUMAN_APPROVAL` and approvalStatus `approved` after approval. `GET /projects/95eb991d-30c2-47a7-beff-ebdca4342d32/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/95eb991d-30c2-47a7-beff-ebdca4342d32/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task approved status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The waiting approval panel still showed waiting No and approval Approved for the refresh task. The approval status panel still showed approval Approved and state `HUMAN_APPROVAL` for the refresh task. The status panel still showed status Pending for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 303 of 303, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskApproved.ts`
  - `apps/dashboard/src/taskApproved.test.ts`
  - `apps/dashboard/src/TaskApprovedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.65 — Show whether a selected task has been rejected on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task has been rejected, including the approval status, task status, current state, title, project id, task id, and workflow id. A task shows Yes when its workflow approval status is rejected. A created workflow, an advanced workflow, a pending workflow, an approved workflow, a deployment workflow, and a completed workflow show No. A second task on the same project shows its own rejected status. A task without a workflow shows No, with state No workflow. After rejection is recorded, refresh changes No to Yes.
- Evidence: The Workflows page showed `Select a task to view whether it has been rejected.` before a task was selected. `Task rejected check created` (`2abe0b19-ac53-4205-b381-6ece23a39b41`, task `4b565c60-802e-4c79-90fd-a9cd2b09334f`, workflow `dd547e12-1ac3-428d-b27b-d3fd3c065ead`) showed rejected No, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept No. The other task on the same project (`3f471ee1-5ed4-44df-990c-2f11b88c36a1`, workflow `b782c2d9-7d2b-47dd-9a57-43d8f595611f`) showed rejected Yes, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task rejected check advanced` (`5bf9714d-dc73-469a-af0b-27e068e860c1`, task `3ec324b1-ae13-47ae-bcf8-8c812c507911`, workflow `051c35eb-56cc-42af-be2c-d78d318a0500`) showed rejected No, approval Not requested, status In progress, and state `ARCHITECTURE`. `Task rejected check pending` (`1c648345-6e4a-477d-90cb-500f78aae504`, task `250ba4a9-60ef-4908-a4e6-764da6dbf56f`, workflow `872fa2cf-296e-4d75-bd32-a3e449794e6b`) showed rejected No, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task rejected check approved` (`220d113e-8ac4-47c1-905c-d18f4ee9e0ba`, task `dd13974b-9985-4a53-b5cb-8c8b8a296ac5`, workflow `76d44f32-0728-4a97-b593-85f3b340a601`) showed rejected No, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task rejected check deployment` (`72d394f8-8d99-4426-8951-4d3cf3a64212`, task `ae17bc12-29ab-43ed-a5bf-fc3911d8b126`, workflow `40806117-077d-46b2-8b20-80cb3bbe9b8c`) showed rejected No, approval Approved, and state `DEPLOYMENT`. `Task rejected check finished` (`f3410a80-a515-4e29-bd0b-80d796f70aa8`, task `81db15b3-8afb-4f5b-aa62-55644c636022`, workflow `6148351b-cc38-4690-a407-afa53255c82c`) showed rejected No, approval Approved, and state `COMPLETED`. `Task rejected check rejected` (`bbf75874-9b49-4f0a-bd87-84607c528e8d`, task `9e7e2ff9-2ffe-4d4f-9e9a-b14bc8100274`, workflow `ec5d7ba1-2b08-466d-bdd1-e85e96f6bc75`) showed rejected Yes, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task rejected check missing` (`6ff09efd-5ca5-41e0-9bf0-04286e2331b1`, task `549153ee-ba68-4120-86da-11d8414a4f81`) showed rejected No, approval None, state No workflow, and workflow None. `Task rejected check refresh` (`4d21c03d-4b57-4ad0-8298-372a4b8c529c`, task `395729aa-53c3-4036-98ee-4ad9ffd37188`, workflow `1ed8217d-006a-4bcb-8700-c7d13c7cf63f`) showed rejected No, approval Pending, status Pending, and state `HUMAN_APPROVAL`, then rejected Yes, approval Rejected, and status Blocked after the workflow was rejected and the panel was refreshed. `GET /projects/2abe0b19-ac53-4205-b381-6ece23a39b41/tasks/4b565c60-802e-4c79-90fd-a9cd2b09334f/workflow` returned state `TASK_CREATED` and approvalStatus `none`. `GET /projects/2abe0b19-ac53-4205-b381-6ece23a39b41/tasks/3f471ee1-5ed4-44df-990c-2f11b88c36a1/workflow` returned state `HUMAN_APPROVAL` and approvalStatus `rejected`. `GET /projects/6ff09efd-5ca5-41e0-9bf0-04286e2331b1/tasks/549153ee-ba68-4120-86da-11d8414a4f81/workflow` returned status 404. `GET /workflows/872fa2cf-296e-4d75-bd32-a3e449794e6b` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/6148351b-cc38-4690-a407-afa53255c82c` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/ec5d7ba1-2b08-466d-bdd1-e85e96f6bc75` returned approvalStatus `rejected`. `GET /workflows/1ed8217d-006a-4bcb-8700-c7d13c7cf63f` returned state `HUMAN_APPROVAL` and approvalStatus `rejected` after rejection. `GET /projects/1c648345-6e4a-477d-90cb-500f78aae504/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/1c648345-6e4a-477d-90cb-500f78aae504/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task rejected status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The approved panel still showed approved No and approval Rejected for the refresh task. The approval status panel still showed approval Rejected and state `HUMAN_APPROVAL` for the refresh task. The status panel still showed status Blocked for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 307 of 307, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskRejected.ts`
  - `apps/dashboard/src/taskRejected.test.ts`
  - `apps/dashboard/src/TaskRejectedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.66 — Show whether approval is required for a selected task on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether approval is required for a selected project task, including the approval status, task status, current state, title, project id, task id, and workflow id. A task shows Yes while its workflow is at `HUMAN_APPROVAL` and the approval status is not approved. A created workflow, an advanced workflow, an approved workflow, a deployment workflow, and a completed workflow show No. A rejected workflow still at `HUMAN_APPROVAL` shows Yes. A second task on the same project shows its own approval requirement. A task without a workflow shows No, with state No workflow. After approval is recorded, refresh changes Yes to No.
- Evidence: The Workflows page showed `Select a task to view whether approval is required.` before a task was selected. `Task approval required check created` (`1a0d3061-ba3d-4ba3-843e-b7a779ed2096`, task `8c9e9c0f-8c94-42fa-ad2b-7c107a05b6d1`, workflow `bc671c9a-7076-43d8-982f-ac59ca98e5a8`) showed approval required No, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept No. The other task on the same project (`5dc4097b-b57c-464b-b822-16f8c033a6f1`, workflow `4f3de6ff-6b5f-45c7-9679-a60a738f99bf`) showed approval required Yes, approval Pending, and state `HUMAN_APPROVAL`. `Task approval required check advanced` (`459219a3-8be3-43b5-a4aa-280ba2e7da90`, task `ec7202cb-cae7-4c72-ac5b-eaec633d4bb0`, workflow `6112ea88-ab0d-4407-979f-903db09530da`) showed approval required No, approval Not requested, status In progress, and state `ARCHITECTURE`. `Task approval required check pending` (`741c93b6-22e1-4382-bca1-216abb834439`, task `01b70a5a-9b80-433a-8465-2e615fb81e72`, workflow `5e1e3335-8cd4-419b-ad3e-f40ca95efdcc`) showed approval required Yes, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task approval required check approved` (`beacc92b-d0c0-4f1d-8133-5507f61431cf`, task `c4eff35c-0549-4425-8df5-48b841aac5e5`, workflow `565c4bf5-1e7d-498e-824a-32eef4ea03b4`) showed approval required No, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task approval required check deployment` (`6b856701-0b6a-4d65-bda6-fed4cafaaa95`, task `79660f14-136c-47e3-9f32-28be7519f3e2`, workflow `0cb42fe8-8a69-4e40-b53e-e243b1543f9e`) showed approval required No, approval Approved, and state `DEPLOYMENT`. `Task approval required check finished` (`3b5f2f1b-9839-4a65-85c5-0eaaf7334b56`, task `0e3b7fe1-77b7-4fae-a7d0-37e5e9fcfc3d`, workflow `cd129605-8ba3-4cd4-b162-99316ca12fd9`) showed approval required No, approval Approved, and state `COMPLETED`. `Task approval required check rejected` (`e72d8644-44c7-4e1f-8a95-45ee7290d8d2`, task `280a4128-fc63-4814-b0c3-2c3ba1528602`, workflow `3ad72cc0-e49c-4c40-85b1-1063ea8698a3`) showed approval required Yes, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task approval required check missing` (`8c046f3e-b021-4c84-9c3d-3b2d73f7fe69`, task `a386cd55-aefd-4c5f-940b-91bbf592ba32`) showed approval required No, approval None, state No workflow, and workflow None. `Task approval required check refresh` (`afb129a5-c13d-4a01-b020-809635520b11`, task `64845c9a-6cfa-41d1-93ba-dfbad924cd60`, workflow `45cad226-afb3-4692-acb4-c81538059c7f`) showed approval required Yes, approval Pending, and state `HUMAN_APPROVAL`, then approval required No and approval Approved after the workflow was approved and the panel was refreshed. `GET /projects/1a0d3061-ba3d-4ba3-843e-b7a779ed2096/tasks/8c9e9c0f-8c94-42fa-ad2b-7c107a05b6d1/workflow` returned state `TASK_CREATED` and approvalStatus `none`. `GET /projects/1a0d3061-ba3d-4ba3-843e-b7a779ed2096/tasks/5dc4097b-b57c-464b-b822-16f8c033a6f1/workflow` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /projects/8c046f3e-b021-4c84-9c3d-3b2d73f7fe69/tasks/a386cd55-aefd-4c5f-940b-91bbf592ba32/workflow` returned status 404. `GET /workflows/5e1e3335-8cd4-419b-ad3e-f40ca95efdcc` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /workflows/5e1e3335-8cd4-419b-ad3e-f40ca95efdcc/approval` returned approvalRequired true. `GET /workflows/cd129605-8ba3-4cd4-b162-99316ca12fd9` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/3ad72cc0-e49c-4c40-85b1-1063ea8698a3/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/45cad226-afb3-4692-acb4-c81538059c7f` returned state `HUMAN_APPROVAL` and approvalStatus `approved` after approval. `GET /workflows/45cad226-afb3-4692-acb4-c81538059c7f/approval` returned approvalRequired false after approval. `GET /projects/741c93b6-22e1-4382-bca1-216abb834439/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/741c93b6-22e1-4382-bca1-216abb834439/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task approval requirement without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The rejected panel still showed rejected No and approval Approved for the refresh task. The approved panel still showed approved Yes and approval Approved for the refresh task. The approval status panel still showed approval Approved and state `HUMAN_APPROVAL` for the refresh task. The status panel still showed status Pending for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests after one earlier run failed 1 of 204 and a rerun passed. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 311 of 311, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskApprovalRequired.ts`
  - `apps/dashboard/src/taskApprovalRequired.test.ts`
  - `apps/dashboard/src/TaskApprovalRequiredPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.67 — Show whether a selected task has no approval decision on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task has no approval decision, including the decision label, approval status, task status, current state, title, project id, task id, and workflow id. A task shows Yes when its workflow approval status is none, and when the task has no workflow. A pending workflow, an approved workflow, a rejected workflow, a deployment workflow, and a completed workflow show No. A second task on the same project shows its own decision status. After the workflow reaches human approval, refresh changes Yes to No.
- Evidence: The Workflows page showed `Select a task to view whether it has no approval decision.` before a task was selected. `Task no approval decision check created` (`923c4e8a-1542-4deb-b1a3-35795d8aa639`, task `e355fd9d-67a4-4634-990f-8c9f0ccb7c54`, workflow `83b97e05-f616-4004-9896-3ea2935999ee`) showed no approval decision Yes, decision No decision, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept Yes. The other task on the same project (`08bfd30e-94de-4625-87ed-77658d95fad7`, workflow `b478f8ef-5ecd-4f61-8c2e-ac5702a70bf6`) showed no approval decision No, decision Decision recorded, approval Pending, and state `HUMAN_APPROVAL`. `Task no approval decision check advanced` (`0d050f9a-23c0-4389-b378-d29ecad52058`, task `7b3f5fbb-021d-430e-86cf-6b71bbb772bc`, workflow `caf978fc-2bbd-4cf0-a74f-28589132226e`) showed no approval decision Yes, approval Not requested, status In progress, and state `ARCHITECTURE`. `Task no approval decision check pending` (`da0a662d-1b9b-4a95-a6ba-6a7d0226807b`, task `67b1e98d-52af-4505-b9be-2c0da80c5ece`, workflow `f9d51c2d-a576-429d-8c5f-22e176c245a5`) showed no approval decision No, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task no approval decision check approved` (`f1cfaf1d-0835-4974-a382-66efc7c8cdac`, task `f5966f1e-326a-4d85-ab0c-7e9417b913cf`, workflow `e2ede1bd-9206-404f-b3a0-a75daf456998`) showed no approval decision No, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task no approval decision check deployment` (`1ec763d5-f841-4f2d-93ae-a1189d1b741d`, task `22dcc2b5-3baa-4a53-b0c0-ebbc92a194ad`, workflow `941a7646-62e3-4589-b4cc-7376341f3e46`) showed no approval decision No, approval Approved, and state `DEPLOYMENT`. `Task no approval decision check finished` (`990c8ca7-e86a-4472-b528-5ff0984eae62`, task `97094470-1155-4920-843c-bcb67e1b01a3`, workflow `50ff9d5a-e5b7-4259-b238-fe7dea223939`) showed no approval decision No, approval Approved, and state `COMPLETED`. `Task no approval decision check rejected` (`30db511b-a699-4443-ad81-65fd0f4fa3a4`, task `8a23bd26-2893-4941-9567-1343ad65300d`, workflow `26b3a694-8c5e-4c94-b889-0c7910bd2a3c`) showed no approval decision No, approval Rejected, status Pending, and state `HUMAN_APPROVAL`. `Task no approval decision check missing` (`e7848e3e-0a9f-45b9-8497-5c7afc0a994e`, task `aca3515d-8cf5-4e51-8d04-2ef73542db0e`) showed no approval decision Yes, approval None, state No workflow, and workflow None. `Task no approval decision check refresh` (`86011d02-a9bf-4f69-80ce-6f4b92040736`, task `987b02ab-4d08-40c9-8fac-10b1cc1dfadb`, workflow `dc7dc1a4-50d4-426d-bd51-41ecd6a651b4`) showed no approval decision Yes, approval Not requested, and state `TASK_CREATED`, then no approval decision No, approval Pending, and state `HUMAN_APPROVAL` after the workflow reached human approval and the panel was refreshed. `GET /projects/923c4e8a-1542-4deb-b1a3-35795d8aa639/tasks/e355fd9d-67a4-4634-990f-8c9f0ccb7c54/workflow` returned state `TASK_CREATED` and approvalStatus `none`. `GET /projects/923c4e8a-1542-4deb-b1a3-35795d8aa639/tasks/08bfd30e-94de-4625-87ed-77658d95fad7/workflow` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /projects/e7848e3e-0a9f-45b9-8497-5c7afc0a994e/tasks/aca3515d-8cf5-4e51-8d04-2ef73542db0e/workflow` returned status 404. `GET /workflows/f9d51c2d-a576-429d-8c5f-22e176c245a5/approval` returned approvalStatus `pending` and approvalRequired true. `GET /workflows/50ff9d5a-e5b7-4259-b238-fe7dea223939` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/26b3a694-8c5e-4c94-b889-0c7910bd2a3c/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/dc7dc1a4-50d4-426d-bd51-41ecd6a651b4` returned state `HUMAN_APPROVAL` and approvalStatus `pending` after advance. `GET /workflows/dc7dc1a4-50d4-426d-bd51-41ecd6a651b4/approval` returned approvalRequired true. `GET /projects/da0a662d-1b9b-4a95-a6ba-6a7d0226807b/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/da0a662d-1b9b-4a95-a6ba-6a7d0226807b/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task no-approval-decision status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The approval required panel still showed approval required Yes and approval Pending for the refresh task. The approved panel still showed approved No and approval Pending for the refresh task. The approval status panel still showed approval Pending and state `HUMAN_APPROVAL` for the refresh task. The status panel still showed status Pending for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 315 of 315, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskNoApprovalDecision.ts`
  - `apps/dashboard/src/taskNoApprovalDecision.test.ts`
  - `apps/dashboard/src/TaskNoApprovalDecisionPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.68 — Show whether a selected task has a recorded approval decision on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task has a recorded approval decision, including the decision label, approval status, task status, current state, title, project id, task id, and workflow id. A task shows Yes when its workflow approval status is pending, approved, or rejected. A created workflow and an advanced workflow show No. A second task on the same project shows its own decision status. A task without a workflow shows No, with state No workflow. After the workflow reaches human approval, refresh changes No to Yes.
- Evidence: The Workflows page showed `Select a task to view whether it has a recorded approval decision.` before a task was selected. `Task recorded approval decision check created` (`78f7e324-03e3-4b4a-ad3d-bf47946bec6b`, task `55f82af3-b89b-4d11-87d3-588342ff2fe4`, workflow `a476af67-acae-4c75-996b-d358bbbd734f`) showed recorded approval decision No, decision No decision, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept No. The other task on the same project (`39728100-656f-4a27-a804-73697366ce56`, workflow `5e97b163-ff65-446f-a7b2-0bcfb4adce7c`) showed recorded approval decision Yes, decision Decision recorded, approval Pending, and state `HUMAN_APPROVAL`. `Task recorded approval decision check advanced` (`5334d166-8dd6-4ef1-93b5-f6cd0a296479`, task `b136d34e-22b4-49a2-ae6d-9c14a28d44ba`, workflow `a1eccdbe-c5ab-4fe5-90a1-3a6275fee6ea`) showed recorded approval decision No, approval Not requested, status In progress, and state `ARCHITECTURE`. `Task recorded approval decision check pending` (`ead5ca2f-adff-4764-a62c-439944e2e906`, task `3acb668d-aa4a-48d6-8e1b-719935be23ee`, workflow `12d14e7d-9f52-4a4c-af75-c79c3e21416a`) showed recorded approval decision Yes, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task recorded approval decision check approved` (`817d59a8-e43b-47f5-afc6-5d7ee7625c1e`, task `0e50cce9-fccc-4db8-ab22-a7f9405d6ec0`, workflow `6398b414-8c97-4790-96dc-ffba434b05a6`) showed recorded approval decision Yes, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task recorded approval decision check deployment` (`d7ff03fb-4a40-4d26-afb5-849e153d4844`, task `cba89358-1e99-4dbe-8eca-e6cba97ab073`, workflow `e3085155-cfcd-4b95-ba1d-ee11436220fd`) showed recorded approval decision Yes, approval Approved, and state `DEPLOYMENT`. `Task recorded approval decision check finished` (`17bb34be-2ed3-4aa0-aed2-e1ef85128670`, task `d38b23df-91a1-4443-8881-8cc040b10c44`, workflow `fd312503-b0cc-4046-b3ad-45b30967116a`) showed recorded approval decision Yes, approval Approved, and state `COMPLETED`. `Task recorded approval decision check rejected` (`cb0da815-330c-4899-967d-7265a19e7b86`, task `ddd37642-0ba4-4a54-b37d-eb68d863634f`, workflow `7c3e318e-30c0-44a5-ac7f-ae95d613e5b5`) showed recorded approval decision Yes, approval Rejected, status Pending, and state `HUMAN_APPROVAL`. `Task recorded approval decision check missing` (`53f0651e-b242-4a59-90b5-76aec0fd1c34`, task `8af5f5d4-a12b-4780-9434-a0ac624d8a90`) showed recorded approval decision No, approval None, state No workflow, and workflow None. `Task recorded approval decision check refresh` (`4c04299f-fe7a-48da-baeb-a80b56673929`, task `c2aad39e-7ba5-49a2-a7ea-62567bea06af`, workflow `b7eaa37f-634c-4ff7-8248-50ca150d4473`) showed recorded approval decision No, approval Not requested, and state `TASK_CREATED`, then recorded approval decision Yes, approval Pending, and state `HUMAN_APPROVAL` after the workflow reached human approval and the panel was refreshed. `GET /projects/78f7e324-03e3-4b4a-ad3d-bf47946bec6b/tasks/55f82af3-b89b-4d11-87d3-588342ff2fe4/workflow` returned state `TASK_CREATED` and approvalStatus `none`. `GET /projects/78f7e324-03e3-4b4a-ad3d-bf47946bec6b/tasks/39728100-656f-4a27-a804-73697366ce56/workflow` returned state `HUMAN_APPROVAL` and approvalStatus `pending`. `GET /projects/53f0651e-b242-4a59-90b5-76aec0fd1c34/tasks/8af5f5d4-a12b-4780-9434-a0ac624d8a90/workflow` returned status 404. `GET /workflows/12d14e7d-9f52-4a4c-af75-c79c3e21416a/approval` returned approvalStatus `pending` and approvalRequired true. `GET /workflows/fd312503-b0cc-4046-b3ad-45b30967116a` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/7c3e318e-30c0-44a5-ac7f-ae95d613e5b5/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/b7eaa37f-634c-4ff7-8248-50ca150d4473` returned state `HUMAN_APPROVAL` and approvalStatus `pending` after advance. `GET /workflows/b7eaa37f-634c-4ff7-8248-50ca150d4473/approval` returned approvalRequired true. `GET /projects/ead5ca2f-adff-4764-a62c-439944e2e906/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/ead5ca2f-adff-4764-a62c-439944e2e906/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task recorded approval decision without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The no approval decision panel still showed no approval decision No and approval Pending for the refresh task. The approval required panel still showed approval required Yes and approval Pending for the refresh task. The approval status panel still showed approval Pending and state `HUMAN_APPROVAL` for the refresh task. The status panel still showed status Pending for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 319 of 319, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskRecordedApprovalDecision.ts`
  - `apps/dashboard/src/taskRecordedApprovalDecision.test.ts`
  - `apps/dashboard/src/TaskRecordedApprovalDecisionPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.69 — Show whether a selected task can advance on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task can advance to its next workflow state, including the advance label, reason, next state, approval status, task status, current state, title, project id, task id, and workflow id. A task can advance when it has a next state, is not completed, is not timed out, and is not blocked by pending or rejected approval at `HUMAN_APPROVAL`. A created workflow, an advanced workflow, an approved workflow, and a deployment workflow show Yes. A pending workflow, a rejected workflow, and a completed workflow show No. A second task on the same project shows its own advance readiness. A task without a workflow shows No, with reason No workflow. After approval is recorded, refresh changes No to Yes.
- Evidence: The Workflows page showed `Select a task to view whether it can advance.` before a task was selected. `Task can advance check created` (`b7c9c541-4091-43eb-ab63-1ca20ee26594`, task `647d651c-7284-4328-8b88-d2b7acf14e71`, workflow `8c6a4e0d-a78b-45fe-ac5d-8f5b836e3956`) showed can advance Yes, advance Can advance, reason Ready to advance, next state `ARCHITECTURE`, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept Yes. The other task on the same project (`d0af4cb3-951e-4335-a3d6-d91425e6ebbb`, workflow `228acf97-09e3-435e-83d2-dab7e79f9d78`) showed can advance No, reason Approval required, approval Pending, and state `HUMAN_APPROVAL`. `Task can advance check advanced` (`d586ffdc-bedf-4129-bec1-b01d7a9a917a`, task `56596f9d-9e1d-4586-8cb2-241ecb6d184c`, workflow `57066ba0-5f9b-40ea-8fb8-8aae8f6438f1`) showed can advance Yes, next state `DEVELOPMENT`, status In progress, and state `ARCHITECTURE`. `Task can advance check pending` (`9e50579d-825d-4e36-b76c-a3588ce4540c`, task `b971ac08-4b0a-41b1-a410-7adac210c29b`, workflow `5232ec43-9d19-44ac-bd80-437143261cb7`) showed can advance No, reason Approval required, next state `DEPLOYMENT`, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task can advance check approved` (`8168fb87-9ac9-4e87-a270-d5fe42506e2f`, task `5913a2cd-26d4-4383-a6bc-94922dafcd11`, workflow `53e3b676-0a12-439d-9e8e-431ec1b46953`) showed can advance Yes, next state `DEPLOYMENT`, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task can advance check deployment` (`1ce5e2b7-e451-4d9f-8f9e-d5e1a4ed653d`, task `f52813e8-c448-41fa-8997-ea29217e4d2a`, workflow `88ca7fa9-843f-4d45-9720-a7cd975c7dbc`) showed can advance Yes, next state `COMPLETED`, approval Approved, and state `DEPLOYMENT`. `Task can advance check finished` (`5113f242-11e9-429c-a842-4a1cfdb7245a`, task `e655109b-2b6c-49e4-8e44-400c0e8376be`, workflow `a699d6c0-de29-4038-a9ca-5a433b9e5963`) showed can advance No, reason Completed, next state None, approval Approved, and state `COMPLETED`. `Task can advance check rejected` (`b3529456-dd08-4ae7-87e1-799ee62f8660`, task `4d7c3200-980b-4124-84ba-d8899529dc0d`, workflow `a3420894-efe9-453c-95fc-6108b85ebf7e`) showed can advance No, reason Approval required, approval Rejected, status Pending, and state `HUMAN_APPROVAL`. `Task can advance check missing` (`8e98ab8e-1dc1-4ce2-acf1-65c876589018`, task `ef5e9d30-de3b-4a0e-9500-e307562b0ccc`) showed can advance No, reason No workflow, approval None, state No workflow, and workflow None. `Task can advance check refresh` (`572327fb-6a0d-46d3-8868-1d543cdff418`, task `7e181984-45a6-4ba6-9352-6df15b586f81`, workflow `d68edee1-77c2-405c-8dde-a947ed9499fb`) showed can advance No, reason Approval required, approval Pending, and state `HUMAN_APPROVAL`, then can advance Yes, reason Ready to advance, next state `DEPLOYMENT`, and approval Approved after the workflow was approved and the panel was refreshed. `GET /projects/b7c9c541-4091-43eb-ab63-1ca20ee26594/tasks/647d651c-7284-4328-8b88-d2b7acf14e71/workflow` returned state `TASK_CREATED`, approvalStatus `none`, and timedOut false. `GET /workflows/8c6a4e0d-a78b-45fe-ac5d-8f5b836e3956/dependencies` returned nextState `ARCHITECTURE`. `GET /projects/8e98ab8e-1dc1-4ce2-acf1-65c876589018/tasks/ef5e9d30-de3b-4a0e-9500-e307562b0ccc/workflow` returned status 404. `GET /workflows/5232ec43-9d19-44ac-bd80-437143261cb7/approval` returned approvalStatus `pending` and approvalRequired true. `GET /workflows/5232ec43-9d19-44ac-bd80-437143261cb7/dependencies` returned nextState `DEPLOYMENT`. `GET /workflows/5232ec43-9d19-44ac-bd80-437143261cb7/timeout` returned timedOut false. `GET /workflows/a699d6c0-de29-4038-a9ca-5a433b9e5963` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/a699d6c0-de29-4038-a9ca-5a433b9e5963/dependencies` returned nextState null. `GET /workflows/a3420894-efe9-453c-95fc-6108b85ebf7e/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/d68edee1-77c2-405c-8dde-a947ed9499fb/approval` returned state `HUMAN_APPROVAL`, approvalStatus `approved`, and approvalRequired false after approval. `GET /projects/9e50579d-825d-4e36-b76c-a3588ce4540c/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/9e50579d-825d-4e36-b76c-a3588ce4540c/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task advance readiness without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The recorded approval decision panel still showed recorded approval decision Yes and approval Approved for the refresh task. The approval required panel still showed approval required No and approval Approved for the refresh task. The approval status panel still showed approval Approved and state `HUMAN_APPROVAL` for the refresh task. The status panel still showed status Pending for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 323 of 323, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskCanAdvance.ts`
  - `apps/dashboard/src/taskCanAdvance.test.ts`
  - `apps/dashboard/src/TaskCanAdvancePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.70 — Show whether a selected task is blocked from advancing on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task is blocked from advancing to its next workflow state, including the advance label, reason, next state, approval status, task status, current state, title, project id, task id, and workflow id. A task is blocked when it is completed, timed out, missing a workflow, or blocked by pending or rejected approval at `HUMAN_APPROVAL`. Created, advanced, approved, and deployment tasks are not blocked. Pending, rejected, and completed tasks are blocked. A second task on the same project shows its own blocked status. A task without a workflow shows Yes, with reason No workflow. After approval is recorded, refresh changes Yes to No.
- Evidence: The Workflows page showed `Select a task to view whether it is blocked from advancing.` before a task was selected. `Task blocked advance check created` (`c3ec6106-48d3-4409-aad4-94eb568c1304`, task `79d6d071-dccc-4ddb-a0d6-b25fe31013d2`, workflow `1790283e-7ad6-4510-a411-5cedba629863`) showed blocked advance No, advance Not blocked, reason Not blocked, next state `ARCHITECTURE`, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept No. The other task on the same project (`4791619b-7a72-4c43-a39e-ea5413e2a6a7`, workflow `2405d5d8-6b82-4dca-a3a3-bda27bc89694`) showed blocked advance Yes, reason Approval required, approval Pending, and state `HUMAN_APPROVAL`. `Task blocked advance check advanced` (`a8200a3b-28e2-4fb3-a279-3038aeb95e31`, task `3d163683-2574-4fbf-a751-391791d360d3`, workflow `1cc19400-0798-465c-9cf8-ca3f7e7ef767`) showed blocked advance No, next state `DEVELOPMENT`, status In progress, and state `ARCHITECTURE`. `Task blocked advance check pending` (`489e8f0a-da49-47e2-bfcc-323121681bba`, task `352ebae1-afec-446e-8994-985d670865c7`, workflow `772f4a91-a733-48c6-84c4-926f90f464fe`) showed blocked advance Yes, reason Approval required, next state `DEPLOYMENT`, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task blocked advance check approved` (`0a6d5645-7980-4d1a-931a-5b5a45a0a232`, task `9106290d-0f7b-4300-9b0b-dad5ce3c9673`, workflow `58e10e4f-7faf-4604-8959-1c24b7a33c43`) showed blocked advance No, next state `DEPLOYMENT`, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task blocked advance check deployment` (`15ed7817-5a2b-4842-a05d-28e8832e1769`, task `907c5f59-76f4-485e-bba9-1b85dcc70a06`, workflow `4cf63443-8256-4f21-a760-b9bf16fb6ebb`) showed blocked advance No, next state `COMPLETED`, approval Approved, and state `DEPLOYMENT`. `Task blocked advance check finished` (`414f2423-b0b1-4475-808e-7743704d4a96`, task `97568a57-e748-43f0-bcfc-4da5604e62ef`, workflow `22e7f2c2-8f9d-493a-b022-88dd78fefb57`) showed blocked advance Yes, reason Completed, next state None, approval Approved, and state `COMPLETED`. `Task blocked advance check rejected` (`1e76898d-f677-4cb2-a709-71eb17ffa9e5`, task `d3e36f48-1b5a-44f5-b585-56ac0c92d9b4`, workflow `8bbd2303-0ed3-4d27-8999-177ad8e63e18`) showed blocked advance Yes, reason Approval required, approval Rejected, status Pending, and state `HUMAN_APPROVAL`. `Task blocked advance check missing` (`7342946e-6a20-4411-b66a-34e58a6a9709`, task `89823004-d483-4ce9-999d-4908f460b05a`) showed blocked advance Yes, reason No workflow, approval None, state No workflow, and workflow None. `Task blocked advance check refresh` (`57d62e05-bf15-4a7c-8ebf-9139877e45b2`, task `aac2e229-22bf-43ae-9b79-7cae3b7252b8`, workflow `f698dd8b-bd43-4182-bc40-a1089b81a198`) showed blocked advance Yes, reason Approval required, approval Pending, and state `HUMAN_APPROVAL`, then blocked advance No, reason Not blocked, next state `DEPLOYMENT`, and approval Approved after the workflow was approved and the panel was refreshed. `GET /projects/c3ec6106-48d3-4409-aad4-94eb568c1304/tasks/79d6d071-dccc-4ddb-a0d6-b25fe31013d2/workflow` returned state `TASK_CREATED`, approvalStatus `none`, and timedOut false. `GET /workflows/1790283e-7ad6-4510-a411-5cedba629863/dependencies` returned nextState `ARCHITECTURE`. `GET /projects/7342946e-6a20-4411-b66a-34e58a6a9709/tasks/89823004-d483-4ce9-999d-4908f460b05a/workflow` returned status 404. `GET /workflows/772f4a91-a733-48c6-84c4-926f90f464fe/approval` returned approvalStatus `pending` and approvalRequired true. `GET /workflows/772f4a91-a733-48c6-84c4-926f90f464fe/dependencies` returned nextState `DEPLOYMENT`. `GET /workflows/772f4a91-a733-48c6-84c4-926f90f464fe/timeout` returned timedOut false. `GET /workflows/22e7f2c2-8f9d-493a-b022-88dd78fefb57` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/22e7f2c2-8f9d-493a-b022-88dd78fefb57/dependencies` returned nextState null. `GET /workflows/8bbd2303-0ed3-4d27-8999-177ad8e63e18/approval` returned approvalStatus `rejected` and approvalRequired true. `GET /workflows/f698dd8b-bd43-4182-bc40-a1089b81a198/approval` returned state `HUMAN_APPROVAL`, approvalStatus `approved`, and approvalRequired false after approval. `GET /projects/489e8f0a-da49-47e2-bfcc-323121681bba/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/489e8f0a-da49-47e2-bfcc-323121681bba/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task blocked advance status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The can advance panel still showed can advance Yes and approval Approved for the refresh task. The approval required panel still showed approval required No and approval Approved for the refresh task. The approval status panel still showed approval Approved and state `HUMAN_APPROVAL` for the refresh task. The status panel still showed status Pending for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 327 of 327, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskBlockedAdvance.ts`
  - `apps/dashboard/src/taskBlockedAdvance.test.ts`
  - `apps/dashboard/src/TaskBlockedAdvancePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.71 — Show whether a selected task workflow has timed out on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow has timed out, including the timeout state, human intervention, elapsed time, timeout, stage start time, approval status, task status, current state, title, project id, task id, and workflow id. Loading the status applies the timeout when the current stage has expired. A fresh workflow shows No. A task without a workflow shows No, with state No workflow. A second task on the same project shows its own timed-out status. After a stage exceeds the timeout, refresh changes No to Yes. Recovering a timed-out workflow clears the timed-out flag.
- Evidence: The Workflows page showed `Select a task to view whether its workflow has timed out.` before a task was selected. `Task timed out check created` (`df92b38b-c8e7-4077-8f4f-f556e692eda0`, task `eae40109-a6e9-4394-9150-032705e5b47f`, workflow `6dcc3624-725b-494b-a2c7-52d713c95aa6`) showed timed out No, timeout state Not timed out, human intervention No, elapsed 17937 ms, timeout 300000 ms, stage started `2026-12-11T06:51:58.120Z`, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept No with elapsed 66946 ms. The other task on the same project (`d9727146-f147-4307-8612-dfc92c1222e8`, workflow `d0c10671-c83d-425f-9cc5-f1fab31c4c65`) showed timed out No, approval Pending, and state `HUMAN_APPROVAL`. `Task timed out check advanced` (`939af2c5-06d1-4b84-a49b-e7d896cb2595`, task `21ba5076-4963-4ea6-8d07-c9e373353144`, workflow `ab87947a-b7e0-42b4-8426-78a5923bbd05`) showed timed out No, status In progress, and state `ARCHITECTURE`. `Task timed out check pending` (`cb3be889-7949-4f55-a85e-73388a00b921`, task `a3bf8123-9215-469d-af19-a9a0f4697bd6`, workflow `6e04ca0d-84d5-40a2-a203-f11e2244c361`) showed timed out No, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task timed out check approved` (`fde8ca45-5455-4fb2-a6e4-75b14fac9409`, task `678e9bdd-0066-4622-89be-62363b2c48f0`, workflow `59d64187-fa53-40b9-ab3b-a6433f1c2f57`) showed timed out No, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task timed out check deployment` (`da36d780-0f53-4ec9-9be6-c51d19f0f329`, task `2640b507-e6ce-49c4-b878-67caef645cce`, workflow `2a4d3bc7-50f9-487b-bf32-d2b90e49f93b`) showed timed out No, approval Approved, and state `DEPLOYMENT`. `Task timed out check finished` (`8fca62b9-1b06-4616-8f94-697d17d0ec4b`, task `7862b2e2-5bad-4578-b0cd-773e664b04a1`, workflow `93869309-37bd-4b02-9c3c-0d8f097d505a`) showed timed out No, approval Approved, and state `COMPLETED`. `Task timed out check rejected` (`d083b240-6f13-476f-ba0f-9a99dbf04089`, task `62d2c8d4-7bda-454a-a835-89e035bb3f02`, workflow `d997b8db-303d-4668-89ef-00df36d8e6a3`) showed timed out No, human intervention Yes, approval Rejected, status Pending, and state `HUMAN_APPROVAL`. `Task timed out check missing` (`488d91d6-0afa-4f40-b687-0860ed0a1df3`, task `8de36c78-c48b-4a1b-bb0a-f0dc0917616a`) showed timed out No, elapsed None, timeout None, approval None, state No workflow, and workflow None. `Task timed out check refresh` (`3be845d4-3c75-48a0-8f8b-df8e9122bc54`, task `71b85d85-0cad-485d-ad62-9b264706be16`, workflow `29a4ed16-e05b-4c73-8d76-8319391407fb`) showed timed out No, approval Not requested, and state `TASK_CREATED`, then timed out No and state `ARCHITECTURE` after the workflow advanced and the panel was refreshed. `Task timed out check expiry` (`1bcb02d0-70cc-42fd-ad19-5e45cd16d0d4`, task `32420ec3-2a4b-4154-be70-8b4782579cf7`, workflow `3dbcb41c-6233-4a67-8d7a-528bc95d4ce5`) showed timed out No, timeout state Not timed out, and elapsed 61317 ms, then timed out Yes, timeout state Timed out, human intervention Yes, and elapsed 540045 ms after the stage exceeded 300000 ms. Refresh kept Yes with elapsed 540149 ms. After recovery, the same task showed timed out No, timeout state Not timed out, human intervention No, and elapsed 8398 ms. After expiry, the created task showed timed out Yes and human intervention Yes, and refresh kept Yes. The sibling task then showed timed out Yes, approval Pending, and state `HUMAN_APPROVAL`. The finished task then showed timed out Yes and state `COMPLETED`. `GET /workflows/6dcc3624-725b-494b-a2c7-52d713c95aa6/timeout` returned timedOut false and timeoutMs 300000 before expiry, then timedOut true. `GET /projects/488d91d6-0afa-4f40-b687-0860ed0a1df3/tasks/8de36c78-c48b-4a1b-bb0a-f0dc0917616a/workflow` returned status 404. `GET /workflows/29a4ed16-e05b-4c73-8d76-8319391407fb/timeout` returned state `ARCHITECTURE`, timedOut false, and timeoutMs 300000 after advance. `GET /workflows/3dbcb41c-6233-4a67-8d7a-528bc95d4ce5/timeout` returned timedOut true, humanInterventionRequired true, elapsedMs 537783, and timeoutMs 300000 after expiry. `GET /workflows/3dbcb41c-6233-4a67-8d7a-528bc95d4ce5` returned timedOut true after expiry. `POST /workflows/3dbcb41c-6233-4a67-8d7a-528bc95d4ce5/recover` returned recovered true and reason `timed_out`. `GET /workflows/3dbcb41c-6233-4a67-8d7a-528bc95d4ce5/timeout` returned timedOut false after recovery. `GET /workflows/93869309-37bd-4b02-9c3c-0d8f097d505a/timeout` returned state `COMPLETED` and timedOut true after expiry. `GET /projects/cb3be889-7949-4f55-a85e-73388a00b921/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/cb3be889-7949-4f55-a85e-73388a00b921/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow timed-out status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The blocked advance panel still showed blocked advance No, reason Not blocked, and state `ARCHITECTURE` for the refresh task after advance, and later showed blocked advance Yes and reason Stage timed out for the expired created task. The can advance panel still showed can advance Yes, reason Ready to advance, and state `ARCHITECTURE` for the refresh task. The approval required panel still showed approval required No and approval Not requested for the refresh task. The approval status panel still showed approval Not requested and state `ARCHITECTURE` for the refresh task. The status panel still showed status Pending and state `ARCHITECTURE` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 331 of 331, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskTimedOut.ts`
  - `apps/dashboard/src/taskTimedOut.test.ts`
  - `apps/dashboard/src/TaskTimedOutPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.72 — Show whether a selected task workflow is completed on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow is completed, including the completion state, human intervention, timed-out flag, approval status, task status, current state, title, project id, task id, and workflow id. A workflow is completed when its state is `COMPLETED`. A created workflow, an advanced workflow, a pending workflow, an approved workflow, a deployment workflow, and a rejected workflow show No. A finished workflow shows Yes. A second task on the same project shows its own completed status. A task without a workflow shows No, with state No workflow. After the workflow reaches `COMPLETED`, refresh changes No to Yes.
- Evidence: The Workflows page showed `Select a task to view whether its workflow is completed.` before a task was selected. `Task completed check created` (`f6805592-d5d2-4b1f-9ea4-40762532c17d`, task `21b7a44f-9d9b-461b-9ffe-d6c5d08c4c7d`, workflow `246884e1-a146-4b2b-b3f5-4ace07c4ef8a`) showed completed No, completion Not completed, human intervention No, timed out No, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept No. The other task on the same project (`729ccce8-40a9-42d4-ab24-79d77635f725`, workflow `c0eaa311-7164-4ce1-8245-86c13009db70`) showed completed Yes, completion Completed, approval Approved, and state `COMPLETED`. `Task completed check advanced` (`bdb29372-4309-4eae-b4ea-a086ccb247c0`, task `3a6bb174-2ee8-48d1-aa9f-ca121bafbd7d`, workflow `a63e3885-d0e7-4b84-95cc-c0bd4b520505`) showed completed No, status In progress, and state `ARCHITECTURE`. `Task completed check pending` (`29d4db5e-9078-45f8-9b60-eb9f64e3540e`, task `520657d1-84d5-4b93-acc4-54aa3119d99e`, workflow `8e014fab-3505-4859-ba71-d088925976cc`) showed completed No, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task completed check approved` (`ba7a7f75-fd95-46ad-b965-e5f5e065a662`, task `92c88433-fe29-4cab-a015-c3ced43c8f6a`, workflow `ab96b2ee-2c8f-4b08-aa15-2caffb78d051`) showed completed No, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task completed check deployment` (`ada27259-14b9-4d93-bd4c-5bd377fcf0d1`, task `5e954f4f-75b3-4ed6-b96a-6038035452d1`, workflow `7791d06b-9dcc-4464-9245-ee2558a2475e`) showed completed No, approval Approved, and state `DEPLOYMENT`. `Task completed check finished` (`5958632f-e450-43dd-b4ea-def2cba031af`, task `542625c9-bd32-4cca-88ed-0e8628354d33`, workflow `b809ff94-5d70-420f-9e74-69780d372e90`) showed completed Yes, completion Completed, approval Approved, status Done, and state `COMPLETED`. `Task completed check rejected` (`40e98833-f0a8-49bf-8759-382bd64ab46e`, task `0c5dacbc-e570-49b0-8700-7de89d46e24f`, workflow `b897fd2f-5ed7-49a9-940a-a30b5f753530`) showed completed No, human intervention Yes, approval Rejected, status Pending, and state `HUMAN_APPROVAL`. `Task completed check missing` (`d4df44fa-b208-4eee-82e9-865e5ed7f763`, task `f30eff7c-06f3-43c6-a663-85a2d1847ed0`) showed completed No, approval None, state No workflow, and workflow None. `Task completed check refresh` (`5dc49977-4d72-42b5-8d93-5a3fbfe22a03`, task `6eda2bfd-a867-4ec4-b90b-dc0ac5da648c`, workflow `ed36368f-0dae-4cf5-9622-72ca8b71a7e5`) showed completed No, approval Approved, and state `DEPLOYMENT`, then completed Yes, completion Completed, approval Approved, and state `COMPLETED` after the workflow finished and the panel was refreshed. `GET /workflows/246884e1-a146-4b2b-b3f5-4ace07c4ef8a` returned state `TASK_CREATED` and approvalStatus `none`. `GET /projects/f6805592-d5d2-4b1f-9ea4-40762532c17d/tasks/21b7a44f-9d9b-461b-9ffe-d6c5d08c4c7d/workflow` returned state `TASK_CREATED`. `GET /projects/d4df44fa-b208-4eee-82e9-865e5ed7f763/tasks/f30eff7c-06f3-43c6-a663-85a2d1847ed0/workflow` returned status 404. `GET /workflows/7791d06b-9dcc-4464-9245-ee2558a2475e` returned state `DEPLOYMENT` and approvalStatus `approved`. `GET /workflows/b809ff94-5d70-420f-9e74-69780d372e90` returned state `COMPLETED` and approvalStatus `approved`. `GET /workflows/b897fd2f-5ed7-49a9-940a-a30b5f753530` returned state `HUMAN_APPROVAL`, approvalStatus `rejected`, and humanInterventionRequired true. `GET /workflows/ed36368f-0dae-4cf5-9622-72ca8b71a7e5` returned state `COMPLETED` and approvalStatus `approved` after advance. `GET /projects/29d4db5e-9078-45f8-9b60-eb9f64e3540e/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/29d4db5e-9078-45f8-9b60-eb9f64e3540e/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow completed status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The timed-out panel still showed timed out No and state `COMPLETED` for the refresh task. The blocked advance panel still showed blocked advance Yes, reason Completed, and state `COMPLETED` for the refresh task. The can advance panel still showed can advance No, reason Completed, and state `COMPLETED` for the refresh task. The approval status panel still showed approval Approved and state `COMPLETED` for the refresh task. The status panel still showed status Pending and state `COMPLETED` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 335 of 335, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskCompleted.ts`
  - `apps/dashboard/src/taskCompleted.test.ts`
  - `apps/dashboard/src/TaskCompletedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.73 — Show whether a selected task workflow requires human intervention on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether a selected project task workflow requires human intervention, including the intervention state, reason, retry count, timed-out flag, approval status, task status, current state, title, project id, task id, and workflow id. A retry limit reports Retry limit reached. A timed-out stage reports Stage timed out. A rejected approval reports Approval rejected. A created workflow, an advanced workflow, a pending workflow, an approved workflow, a deployment workflow, a completed workflow, and a workflow with one retry show No. A second task on the same project shows its own intervention status. A task without a workflow shows No, with state No workflow. After approval is rejected, refresh changes No to Yes.
- Evidence: The Workflows page showed `Select a task to view whether its workflow requires human intervention.` before a task was selected. `Task intervention check created` (`2ebe62fe-f27b-4855-b4ca-66c524826c17`, task `4bff9f03-d77e-4566-9b18-7b2bf91eee02`, workflow `0f24f3ab-8139-4529-8b02-6af70631e53e`) showed human intervention No, intervention Not required, reason None, retry count 0, timed out No, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept No. The other task on the same project (`f1b6423a-5ad3-4f0c-a72d-8544cb7f8382`, workflow `2f18e30b-ab07-4a41-93ed-b08725557962`) showed human intervention Yes, reason Approval rejected, approval Rejected, and state `HUMAN_APPROVAL`. `Task intervention check advanced` (`7d9d860f-afde-444a-9032-30ba4087fab5`, task `a85113e1-8cfe-4df6-8d41-142483acdaa3`, workflow `cafc5fd9-a05c-4b8d-9426-925cd5da03bc`) showed human intervention No, status In progress, and state `ARCHITECTURE`. `Task intervention check pending` (`0fda2ea7-e700-41fd-a493-6e9965f943c4`, task `30d184c7-0834-499d-9705-a7a79387e1df`, workflow `96e85e51-a3d3-4e45-9110-9a75c8802602`) showed human intervention No, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task intervention check approved` (`6359c1bf-61b0-4bd0-b538-58d14ac1bfe6`, task `d1223ad1-f985-4dd9-b6e6-d8033823b537`, workflow `0ec8cccb-7c2c-4565-abd9-e4d940f67172`) showed human intervention No, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task intervention check deployment` (`5d79cc75-5f47-4e61-b56b-2be72f05c52b`, task `ccc19a33-7149-470f-ae71-fca7802be653`, workflow `bb1f2555-dd08-4c0e-9d7f-94e369d88024`) showed human intervention No, approval Approved, and state `DEPLOYMENT`. `Task intervention check finished` (`4406f17a-0e4b-4798-b710-bbe70a2e13b2`, task `46c26648-958a-4089-9f09-1da9e9dd57c4`, workflow `b2b0ec6c-5718-40ab-87f6-fae8c8ffb844`) showed human intervention No, approval Approved, and state `COMPLETED`. `Task intervention check rejected` (`60f40a42-9202-473b-ae34-c16868aaa0ac`, task `6d8fa756-a838-4cfb-8a09-71ada6d5e982`, workflow `228db2bd-9b0e-47db-9818-93a672375ebb`) showed human intervention Yes, intervention Required, reason Approval rejected, approval Rejected, status Pending, and state `HUMAN_APPROVAL`. `Task intervention check limited` (`a7f712aa-7bef-464e-9a14-9523a692d252`, task `140d0f80-2e57-4c05-b33a-77c560f249e2`, workflow `2d63b1bf-ba64-498f-9089-11d2a99ee74f`) showed human intervention Yes, reason Retry limit reached, and retry count 3. `Task intervention check retried` (`6e531ccf-4c31-4e9f-a005-4f7574d08f3a`, task `42068da2-5666-4631-9b47-99ae01bf3e87`, workflow `70d19648-2480-43ee-8d77-ed352769e628`) showed human intervention No, reason None, and retry count 1. `Task intervention check missing` (`a4cd37cb-8bb3-40c7-bb86-e3d041cd955c`, task `882ceb98-51eb-441e-bd09-5ab3c7cc01f5`) showed human intervention No, retry count None, approval None, state No workflow, and workflow None. `Task timed out check created` (`df92b38b-c8e7-4077-8f4f-f556e692eda0`, task `eae40109-a6e9-4394-9150-032705e5b47f`, workflow `6dcc3624-725b-494b-a2c7-52d713c95aa6`) showed human intervention Yes, reason Stage timed out, timed out Yes, and state `TASK_CREATED`. `Task intervention check refresh` (`f5932b60-5eb8-4ca3-98db-f6a3b03438f0`, task `5204f896-f3b7-43a6-adf4-c3ebef58be11`, workflow `e8beb724-9064-4531-a096-640931df6f87`) showed human intervention No, approval Pending, and state `HUMAN_APPROVAL`, then human intervention Yes, reason Approval rejected, and approval Rejected after the workflow was rejected and the panel was refreshed. `GET /workflows/0f24f3ab-8139-4529-8b02-6af70631e53e` returned humanInterventionRequired false and retryCount 0. `GET /workflows/2d63b1bf-ba64-498f-9089-11d2a99ee74f` returned humanInterventionRequired true and retryCount 3. `POST /workflows/2d63b1bf-ba64-498f-9089-11d2a99ee74f/retry` returned status 409 and error `retry_limit_reached`. `GET /workflows/228db2bd-9b0e-47db-9818-93a672375ebb` returned humanInterventionRequired true and approvalStatus `rejected`. `GET /workflows/6dcc3624-725b-494b-a2c7-52d713c95aa6` returned timedOut true and humanInterventionRequired true. `GET /projects/a4cd37cb-8bb3-40c7-bb86-e3d041cd955c/tasks/882ceb98-51eb-441e-bd09-5ab3c7cc01f5/workflow` returned status 404. `GET /workflows/e8beb724-9064-4531-a096-640931df6f87` returned humanInterventionRequired true and approvalStatus `rejected` after rejection. `GET /projects/0fda2ea7-e700-41fd-a493-6e9965f943c4/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/0fda2ea7-e700-41fd-a493-6e9965f943c4/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow intervention status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The completed panel still showed completed No, human intervention Yes, and approval Rejected for the refresh task. The timed-out panel still showed timed out No, human intervention Yes, and approval Rejected for the refresh task. The approval status panel still showed approval Rejected and state `HUMAN_APPROVAL` for the refresh task. The rejected panel still showed rejected Yes and approval Rejected for the refresh task. The status panel still showed status Pending and state `HUMAN_APPROVAL` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 339 of 339, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskIntervention.ts`
  - `apps/dashboard/src/taskIntervention.test.ts`
  - `apps/dashboard/src/TaskInterventionPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.74 — Show the retry count of a selected task workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the retry count of a selected project task workflow, including the retry limit, used count, count status, approval status, task status, current state, title, project id, task id, and workflow id. A created workflow shows retry count 0, used 0 of 3, and count status Unused. One retry shows 1 of 3 and In use. Two retries show 2 of 3 and In use. Three retries show 3 of 3 and At limit. Advancing resets the retry count to 0. A second task on the same project shows its own retry count. A task without a workflow shows None, with state No workflow. After a retry, refresh changes 0 of 3 to 1 of 3.
- Evidence: The Workflows page showed `Select a task to view the retry count of its workflow.` before a task was selected. `Task retry count check created` (`b97813c7-b72b-4c47-bd1f-adfe18737ade`, task `87a9de25-64b8-44cc-baf1-bffc01542cda`, workflow `139445c4-469c-45e2-b12d-68896375f2a8`) showed retry count 0, retry limit 3, used 0 of 3, count status Unused, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept 0 of 3. The other task on the same project (`859726ea-b84e-42e4-b0d2-d9e0de6613f5`, workflow `960c3a31-3818-447e-8a27-064d86f3b717`) showed retry count 2, used 2 of 3, and count status In use. `Task retry count check advanced` (`32db62c8-9708-407f-8d5e-0bc008230986`, task `d91735d1-d6f9-42ba-a1ff-f5a3c1fb6364`, workflow `5caa4999-1683-4b30-94d4-fe6dfaca595c`) showed retry count 0, used 0 of 3, count status Unused, status In progress, and state `ARCHITECTURE` after one retry and an advance. `Task retry count check once` (`4263d289-63dc-46b5-96c2-9cbbc24a5ed1`, task `66e02d03-1308-461f-ae71-745af7fe9d11`, workflow `347db6d1-843a-47b1-80f2-27955a8a4cde`) showed retry count 1, used 1 of 3, and count status In use. `Task retry count check twice` (`44eaa02e-6674-46db-a6c4-cb3420bac9f7`, task `b333d166-4ca9-484d-87da-a1763230f68b`, workflow `357cf108-d8c9-4f84-84de-248022d499eb`) showed retry count 2, used 2 of 3, and count status In use. `Task retry count check limited` (`fc63bbc6-675f-4bb6-b32a-6da5530f17f1`, task `4c16d2dc-e2f2-49ec-a56f-ac99de1f869f`, workflow `8f4795b8-9e22-4f72-a7e6-8b5453e9a101`) showed retry count 3, used 3 of 3, and count status At limit. `Task retry count check pending` (`e8e6f09c-b62e-41a0-a2ac-0ea81769016a`, task `f33caf3d-cf2f-4d7f-a28e-98a0843e7bfc`, workflow `0fb78bd1-85d0-45b5-8b77-c84d99ea467a`) showed retry count 0, used 0 of 3, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task retry count check approved` (`dd979985-5fe8-4d9b-9061-96afe1882358`, task `816b500f-654b-45ce-95aa-e15170c7df8b`, workflow `be1aecd9-6614-42cc-b7b9-2932c8282da9`) showed retry count 0, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task retry count check deployment` (`34879c6b-3ad5-4adc-920d-f58bcf65c719`, task `a3195b23-51bd-41b3-96b9-d9112991cf63`, workflow `e67e6b4e-e3b7-4bf8-8835-28a7b18987ad`) showed retry count 0, approval Approved, and state `DEPLOYMENT`. `Task retry count check finished` (`71ab5bef-1a8d-4983-963b-d23dd0ae8f0f`, task `61d26cad-19ae-434d-8021-8c41e2f660ad`, workflow `15ea29a0-ea52-4cf8-9374-468dc96f123e`) showed retry count 0, approval Approved, and state `COMPLETED`. `Task retry count check rejected` (`0d7faada-69cc-490e-86b1-41dfd19b179d`, task `d2ebe3b9-af2b-49af-9f8d-6d8edf85adb9`, workflow `49225468-363b-4b3d-beb2-8656f00419c1`) showed retry count 0, approval Rejected, status Pending, and state `HUMAN_APPROVAL`. `Task retry count check missing` (`ec4f48d6-aff6-43a3-a421-83f1a9740780`, task `92c384ee-d85b-4939-a555-558b5d3ac04f`) showed retry count None, retry limit None, used None, count status None, approval None, state No workflow, and workflow None. `Task retry count check refresh once` (`881b4d50-103d-4760-9ca3-7a904aef1fe6`, task `e5064b5c-d783-4f65-948c-545d019edbb5`, workflow `947386ac-9807-4651-b0a9-53eabd2ca2c6`) showed retry count 0, used 0 of 3, and count status Unused, then retry count 1, used 1 of 3, and count status In use after one retry and a panel refresh. After advance, the same task showed retry count 0, used 0 of 3, count status Unused, and state `ARCHITECTURE`. `GET /workflows/139445c4-469c-45e2-b12d-68896375f2a8` returned retryCount 0 and state `TASK_CREATED`. `GET /workflows/347db6d1-843a-47b1-80f2-27955a8a4cde` returned retryCount 1. `GET /workflows/8f4795b8-9e22-4f72-a7e6-8b5453e9a101` returned retryCount 3 and humanInterventionRequired true. `POST /workflows/8f4795b8-9e22-4f72-a7e6-8b5453e9a101/retry` returned status 409 and error `retry_limit_reached`. `GET /projects/ec4f48d6-aff6-43a3-a421-83f1a9740780/tasks/92c384ee-d85b-4939-a555-558b5d3ac04f/workflow` returned status 404. `GET /workflows/947386ac-9807-4651-b0a9-53eabd2ca2c6` returned state `ARCHITECTURE` and retryCount 0 after advance. `GET /workflows/5caa4999-1683-4b30-94d4-fe6dfaca595c` returned state `ARCHITECTURE` and retryCount 0. `GET /projects/e8e6f09c-b62e-41a0-a2ac-0ea81769016a/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/e8e6f09c-b62e-41a0-a2ac-0ea81769016a/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow retry count without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The intervention panel still showed human intervention No, retry count 1, and state `TASK_CREATED` for the refresh task. The completed panel still showed completed No and state `TASK_CREATED` for the refresh task. The approval status panel still showed approval Not requested and state `TASK_CREATED` for the refresh task. The status panel still showed status Pending and state `TASK_CREATED` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 343 of 343, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskRetryCount.ts`
  - `apps/dashboard/src/taskRetryCount.test.ts`
  - `apps/dashboard/src/TaskRetryCountPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.75 — Show the stage start time of a selected task workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the stage start time of a selected project task workflow, including the elapsed time, created time, updated time, approval status, task status, current state, title, project id, task id, and workflow id. A created workflow shows the time the current stage began. An advanced workflow shows the later stage start time. A second task on the same project shows its own stage start time. A task without a workflow shows None, with state No workflow. Refresh keeps the same stage start time and updates the elapsed time. After the workflow advances, refresh shows the new stage start time.
- Evidence: The Workflows page showed `Select a task to view the stage start time of its workflow.` before a task was selected. `Task stage start check created` (`7f1f32e1-74da-4b5e-99ed-1914479b7a93`, task `3ca3566e-b33e-4dc8-b4fc-0d76d17e7a25`, workflow `b38d293d-ab62-4ab3-9e9f-9582deb68f8f`) showed stage started `2026-12-11T07:28:57.906Z`, elapsed 9905 ms, created `2026-12-11T07:28:57.906Z`, updated `2026-12-11T07:28:57.906Z`, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept that stage start time and showed elapsed 15756 ms. The other task on the same project (`115378c4-7902-4960-a33f-96eabf8b182d`, workflow `e9790582-c4e6-4343-b741-375506213286`) showed stage started `2026-12-11T07:28:57.932Z` and state `TASK_CREATED`. `Task stage start check advanced` (`97782040-93cd-4fcd-89bb-3e93826f985b`, task `7f5dd20a-bf07-4222-89ba-2e01e6a106be`, workflow `2579e778-530c-4bf7-b5d5-c1577cd853a3`) showed stage started `2026-12-11T07:28:57.983Z`, created `2026-12-11T07:28:57.965Z`, status In progress, and state `ARCHITECTURE`. `Task stage start check pending` (`767f44a1-6b65-4964-b35a-047a4063cebc`, task `b14c8773-2825-4bfb-81bd-ebbe6d64feda`, workflow `de4944e2-9bfa-40cf-a5ce-15e5c62e09fb`) showed stage started `2026-12-11T07:28:58.115Z`, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task stage start check approved` (`29e05d04-778d-4403-8a32-0119bcad0c13`, task `89469319-b318-4a9d-9e69-f7e5d9bebe10`, workflow `0f3ed16d-16b7-4e08-9920-99fe070c331d`) showed stage started `2026-12-11T07:28:58.235Z`, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task stage start check deployment` (`381d2920-5861-477b-ae03-84e053443bf4`, task `3f909541-8aa9-45b3-a98d-9615297f66ec`, workflow `486da678-28f9-4e25-acb7-bb6a702bccc4`) showed stage started `2026-12-11T07:28:58.416Z`, approval Approved, and state `DEPLOYMENT`. `Task stage start check finished` (`e3b533c2-74ae-4290-91ee-5b69768e01ad`, task `a6b1a70e-34f2-4ec8-bedb-a2ff9f65308c`, workflow `7e9089b4-7827-4073-b4e8-2cf9b08eecad`) showed stage started `2026-12-11T07:28:58.578Z`, approval Approved, and state `COMPLETED`. `Task stage start check rejected` (`b31ac601-4354-4237-8dca-38d9f8ef96a9`, task `0a1aa838-4403-4c9f-b3d9-872d9645f2c2`, workflow `ddf3b60a-4886-433b-b67c-4f7c0142b182`) showed stage started `2026-12-11T07:28:58.698Z`, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task stage start check missing` (`4689d6cf-ebe3-4595-bf08-50d9ca81653c`, task `96d4ab8b-6f8a-484c-a9b1-3b3c3b720230`) showed stage started None, elapsed None, created None, updated None, approval None, state No workflow, and workflow None. `Task stage start check refresh` (`87fb9c37-8068-4b83-a890-28b862e46cd7`, task `e85f7327-7f9c-4012-8164-273e5674230e`, workflow `74c98a54-2717-431d-be64-5e28e1811f69`) showed stage started `2026-12-11T07:28:58.775Z`, elapsed 15401 ms, and state `TASK_CREATED`. Refresh kept that stage start time and showed elapsed 15504 ms. After the workflow advanced, refresh showed stage started `2026-12-11T07:29:16.056Z`, elapsed 4095 ms, updated `2026-12-11T07:29:16.056Z`, and state `ARCHITECTURE`. `GET /workflows/b38d293d-ab62-4ab3-9e9f-9582deb68f8f` returned state `TASK_CREATED` and stageStartedAt `2026-12-11T07:28:57.906Z`. `GET /workflows/2579e778-530c-4bf7-b5d5-c1577cd853a3` returned state `ARCHITECTURE` and stageStartedAt `2026-12-11T07:28:57.983Z`. `GET /projects/4689d6cf-ebe3-4595-bf08-50d9ca81653c/tasks/96d4ab8b-6f8a-484c-a9b1-3b3c3b720230/workflow` returned status 404. `GET /workflows/74c98a54-2717-431d-be64-5e28e1811f69` returned state `ARCHITECTURE` and stageStartedAt `2026-12-11T07:29:16.056Z` after advance. `GET /projects/767f44a1-6b65-4964-b35a-047a4063cebc/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/767f44a1-6b65-4964-b35a-047a4063cebc/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow stage start time without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The retry count panel still showed retry count 0, used 0 of 3, and state `ARCHITECTURE` for the refresh task. The intervention panel still showed human intervention No and state `ARCHITECTURE` for the refresh task. The approval status panel still showed approval Not requested and state `ARCHITECTURE` for the refresh task. The status panel still showed status Pending and state `ARCHITECTURE` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 347 of 347, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskStageStart.ts`
  - `apps/dashboard/src/taskStageStart.test.ts`
  - `apps/dashboard/src/TaskStageStartPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.76 — Show the workflow retry status of a selected task on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the workflow retry status of a selected project task, including the retry count, retry limit, remaining retries, whether another retry is allowed, human intervention, timed-out flag, approval status, task status, current state, title, project id, task id, and workflow id. A created workflow shows retry count 0, remaining retries 3, and retry allowed Yes. One retry leaves 2 remaining. Two retries leave 1 remaining. A retry limit shows remaining retries 0, retry allowed No, and human intervention Yes. A rejected approval and a timed-out stage show retry allowed No. A second task on the same project shows its own retry status. A task without a workflow shows None, with state No workflow. After a retry, refresh changes remaining retries from 3 to 2. Advancing resets the retry count.
- Evidence: The Workflows page showed `Select a task to view the retry status of its workflow.` before a task was selected. `Task retry status check created` (`5512477a-8a05-44f1-990c-002a1d4f8e8a`, task `d8ae40f3-3331-4027-a038-e0884fc4156a`, workflow `69f307df-5539-4036-b557-39b7a6150221`) showed retry count 0, retry limit 3, remaining retries 3, retry allowed Yes, human intervention No, timed out No, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept retry allowed Yes. The other task on the same project (`3270b458-c870-4cb2-bdce-10f0f1cff1b1`, workflow `77f46d2f-2810-4f2b-ab36-2f222785c0de`) showed retry count 2, remaining retries 1, and retry allowed Yes. `Task retry status check advanced` (`d3544862-9a58-4352-9e0e-63a664e32ca1`, task `c96430f4-3972-46aa-947c-843ba79ed4df`, workflow `be2ce978-604d-4324-a546-0dbb602be8d5`) showed retry count 0, remaining retries 3, retry allowed Yes, status In progress, and state `ARCHITECTURE` after one retry and an advance. `Task retry status check once` (`5485b567-0c2a-4a11-9a43-f053f2fc6aec`, task `a139dafa-c927-449f-9656-ce4c70c2242f`, workflow `b64a5ebb-d189-433d-8dfb-6ea54f5577ce`) showed retry count 1, remaining retries 2, and retry allowed Yes. `Task retry status check twice` (`8b5212f2-4ca0-47e6-8862-d2f19ba3aa26`, task `fd099f16-6099-4d94-9525-f9598e4b9cbe`, workflow `0e1b9cf0-f342-41e2-8502-0ab38ded9f23`) showed retry count 2, remaining retries 1, and retry allowed Yes. `Task retry status check limited` (`391a83f5-562a-4131-9844-4da97fe3801e`, task `ffe2eb17-da19-4c39-91ea-c98b5411533e`, workflow `e4fbfaae-2e37-4cd9-ae49-1893d201a38d`) showed retry count 3, remaining retries 0, retry allowed No, and human intervention Yes. `Task retry status check pending` (`5d8e9f9c-a82b-4d94-b20e-5362f4a9196f`, task `786457ed-b7d8-4996-91b1-9f7fab1e9134`, workflow `ec2db747-3228-40ce-a56c-ec0249d5eb23`) showed retry count 0, remaining retries 3, retry allowed Yes, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task retry status check approved` (`4c4bd90b-5c51-4cd8-940b-39701f1fd0ef`, task `76215134-8106-4996-ab61-e3a1e9e2d62d`, workflow `41d35681-7fb3-4d6d-9195-fef990993d46`) showed retry allowed Yes, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task retry status check deployment` (`7b231590-a589-445b-9ef6-f13c2aebc7a8`, task `96ea51a0-256a-4146-9dc2-3ea84065592b`, workflow `3c2c5bf3-5d62-4c6c-b519-966a8003aa5e`) showed retry allowed Yes, approval Approved, and state `DEPLOYMENT`. `Task retry status check finished` (`2e11983b-bd88-42e5-a9e0-7c1f49b9cfe4`, task `c70e48f3-2363-4554-a33c-43feae82c296`, workflow `12b30c9c-eaa4-49af-8bc5-c69fc2b2d550`) showed retry allowed Yes, approval Approved, and state `COMPLETED`. `Task retry status check rejected` (`ac23b67e-dfb5-44e7-933c-c4c2b6e6c759`, task `b3f97b68-165c-40a8-8246-548073f14897`, workflow `d8eb8bbc-a8d2-4a17-b5ad-33423a1f1904`) showed retry allowed No, human intervention Yes, approval Rejected, status Pending, and state `HUMAN_APPROVAL`. `Task retry status check missing` (`6b4d1e20-86da-4b02-bb7a-634e156e8e18`, task `5fffdac0-4d73-4a8c-aeb6-7373be32dfa9`) showed retry count None, retry limit None, remaining retries None, retry allowed None, human intervention None, timed out None, approval None, state No workflow, and workflow None. `Task timed out check created` (`df92b38b-c8e7-4077-8f4f-f556e692eda0`, task `eae40109-a6e9-4394-9150-032705e5b47f`, workflow `6dcc3624-725b-494b-a2c7-52d713c95aa6`) showed retry allowed No, human intervention Yes, timed out Yes, and state `TASK_CREATED`. `Task retry status check refresh` (`2dd37263-288d-4df6-ba9b-a74ea907faaa`, task `92a670df-f172-4119-9da0-c89160c33cab`, workflow `bb8b90cc-1df4-444b-9067-0e7cfa5f151d`) showed retry count 0, remaining retries 3, and retry allowed Yes. Refresh kept that status. After one retry, refresh showed retry count 1, remaining retries 2, and retry allowed Yes. After advance, the same task showed retry count 0, remaining retries 3, retry allowed Yes, and state `ARCHITECTURE`. `GET /workflows/69f307df-5539-4036-b557-39b7a6150221` returned retryCount 0, humanInterventionRequired false, and timedOut false. `GET /workflows/e4fbfaae-2e37-4cd9-ae49-1893d201a38d` returned retryCount 3 and humanInterventionRequired true. `POST /workflows/e4fbfaae-2e37-4cd9-ae49-1893d201a38d/retry` returned status 409 and error `retry_limit_reached`. `GET /workflows/d8eb8bbc-a8d2-4a17-b5ad-33423a1f1904` returned approvalStatus `rejected` and humanInterventionRequired true. `GET /workflows/6dcc3624-725b-494b-a2c7-52d713c95aa6` returned timedOut true and humanInterventionRequired true. `GET /projects/6b4d1e20-86da-4b02-bb7a-634e156e8e18/tasks/5fffdac0-4d73-4a8c-aeb6-7373be32dfa9/workflow` returned status 404. `GET /workflows/bb8b90cc-1df4-444b-9067-0e7cfa5f151d` returned state `ARCHITECTURE` and retryCount 0 after advance. `GET /projects/5d8e9f9c-a82b-4d94-b20e-5362f4a9196f/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/5d8e9f9c-a82b-4d94-b20e-5362f4a9196f/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow retry status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The retry count panel still showed retry count 1, used 1 of 3, and state `TASK_CREATED` for the refresh task. The stage start panel still showed state `TASK_CREATED` for the refresh task. The intervention panel still showed human intervention No, retry count 1, and state `TASK_CREATED` for the refresh task. The approval status panel still showed approval Not requested and state `TASK_CREATED` for the refresh task. The status panel still showed status Pending and state `TASK_CREATED` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 351 of 351, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskRetryStatus.ts`
  - `apps/dashboard/src/taskRetryStatus.test.ts`
  - `apps/dashboard/src/TaskRetryStatusPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.77 — Show the workflow timeout status of a selected task on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the workflow timeout status of a selected project task, including whether the current stage is within the timeout or timed out, the timed-out flag, human intervention, elapsed time, timeout, remaining time, stage start time, approval status, task status, current state, title, project id, task id, and workflow id. A created workflow shows Within timeout while the stage is still inside the configured timeout. A timed-out stage shows Timed out, timed out Yes, human intervention Yes, and remaining 0 ms. A rejected approval can require human intervention while the stage is still within the timeout. A second task on the same project shows its own timeout status. A task without a workflow shows None, with state No workflow. Refresh and the automatic update increase elapsed time and reduce remaining time. After the workflow advances, the panel shows the new stage start time. Recovering a timed-out workflow returns the status to Within timeout.
- Evidence: The Workflows page showed `Select a task to view the timeout status of its workflow.` before a task was selected. `Task timeout status check created` (`032ee3ae-11e5-4f73-addc-560589583425`, task `9fc5392f-f092-426e-95dd-0b15510ef685`, workflow `406c6e98-7874-417d-beee-a48e63b9c36f`) showed timeout status Within timeout, timed out No, human intervention No, elapsed 12137 ms, timeout 300000 ms, remaining 287863 ms, stage started `2026-12-11T07:40:57.442Z`, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept Within timeout and showed elapsed 20499 ms with remaining 279501 ms. The automatic update then increased elapsed time from 20499 ms to 21519 ms. The other task on the same project (`67d43ac3-a9a6-4385-95a1-578d3be7b483`, workflow `50605e78-67ba-4145-9644-a848787c4658`) showed Within timeout, stage started `2026-12-11T07:40:57.564Z`, approval Pending, and state `HUMAN_APPROVAL`. `Task timeout status check advanced` (`8910c6b5-dcc0-4578-b79c-a82ed4dc2e5b`, task `96b62199-7de2-4158-9dd2-88d122d07510`, workflow `50d46eab-e85a-4a9c-a169-ffea81f8fc55`) showed Within timeout, stage started `2026-12-11T07:40:57.634Z`, status In progress, and state `ARCHITECTURE`. `Task timeout status check pending` (`5c8cdf7b-6faf-4c7d-ba24-a904a7527ad7`, task `ba53d646-f31c-4701-a47f-206f30e0b520`, workflow `6a4557f1-1cd5-49e9-969d-b679ef7fc9aa`) showed Within timeout, stage started `2026-12-11T07:40:57.759Z`, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task timeout status check approved` (`f1474e88-e66e-46f5-b2db-e12f4b8ef90a`, task `6e6f2cae-1c43-4205-a988-044381fb3d06`, workflow `d5da1233-2bda-49ce-a093-d3bdb6668260`) showed Within timeout, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task timeout status check deployment` (`65fe3616-fd00-4d0b-98b9-23a07004bff5`, task `861d60fd-c4c0-45df-81dc-c225ff880559`, workflow `4fb122ba-2e80-413a-b853-4b2153095416`) showed Within timeout, approval Approved, and state `DEPLOYMENT`. `Task timeout status check finished` (`e60e21d3-3c87-4178-a70d-744aa667b6f3`, task `2e940017-3158-4612-a54e-a970709ef3bb`, workflow `a1c9751d-5ab7-4236-8a25-3117ce7d7396`) showed Within timeout, approval Approved, and state `COMPLETED`. `Task timeout status check rejected` (`5d426b5e-d640-4863-ac5a-4d6e9e16f7d3`, task `46b6227a-cbb8-4617-800b-48c6978b6155`, workflow `b9c9deb1-5949-45eb-b0b5-444742f56794`) showed Within timeout, timed out No, human intervention Yes, approval Rejected, status Pending, and state `HUMAN_APPROVAL`. `Task timeout status check missing` (`0a52bab8-6e3f-4ed2-a6ba-2b771944c0c2`, task `fb60710f-16d7-4dad-8ee9-312a994aeb9d`) showed timeout status None, timed out None, human intervention None, elapsed None, timeout None, remaining None, stage started None, approval None, state No workflow, and workflow None. `Task timeout status check refresh` (`17a52deb-74c1-4b4b-bf17-df2361cdb4e1`, task `e8ec6a14-1f5e-473f-900c-e469047f2b4e`, workflow `cbaa5fce-1ddc-41c7-a313-a3b73f0ba725`) showed Within timeout, stage started `2026-12-11T07:40:58.462Z`, and state `TASK_CREATED`. After the workflow advanced, the panel showed stage started `2026-12-11T07:41:23.319Z`, elapsed 4598 ms, remaining 295402 ms, Within timeout, and state `ARCHITECTURE`. `Task timeout status check expiry` (`babf3cc7-744b-4932-aba9-d62875d156fb`, task `4787c58c-9993-4a03-8a44-099b90712a17`, workflow `67026e9d-e101-4fd5-9b5b-90ab8ba66a4c`) showed Within timeout, stage started `2026-12-11T07:40:58.492Z`, and state `TASK_CREATED`. `Task timed out check created` (`df92b38b-c8e7-4077-8f4f-f556e692eda0`, task `eae40109-a6e9-4394-9150-032705e5b47f`, workflow `6dcc3624-725b-494b-a2c7-52d713c95aa6`) showed timeout status Timed out, timed out Yes, human intervention Yes, elapsed 2953754 ms, timeout 300000 ms, remaining 0 ms, stage started `2026-12-11T06:51:58.120Z`, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept Timed out and remaining 0 ms. After recovery, the same task showed Within timeout, timed out No, human intervention No, stage started `2026-12-11T07:41:32.004Z`, elapsed 3375 ms, and remaining 296625 ms. `GET /workflows/406c6e98-7874-417d-beee-a48e63b9c36f/timeout` returned timedOut false, timeoutMs 300000, and state `TASK_CREATED`. `GET /workflows/cbaa5fce-1ddc-41c7-a313-a3b73f0ba725/timeout` returned state `ARCHITECTURE`, stageStartedAt `2026-12-11T07:41:23.319Z`, and timedOut false. `GET /workflows/b9c9deb1-5949-45eb-b0b5-444742f56794/timeout` returned timedOut false and humanInterventionRequired true. `GET /workflows/6dcc3624-725b-494b-a2c7-52d713c95aa6/timeout` returned timedOut false and stageStartedAt `2026-12-11T07:41:32.004Z` after recovery. `GET /projects/0a52bab8-6e3f-4ed2-a6ba-2b771944c0c2/tasks/fb60710f-16d7-4dad-8ee9-312a994aeb9d/workflow` returned status 404. `GET /projects/5c8cdf7b-6faf-4c7d-ba24-a904a7527ad7/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/5c8cdf7b-6faf-4c7d-ba24-a904a7527ad7/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow timeout status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The timed-out panel still showed timed out No, timeout state Not timed out, and state `ARCHITECTURE` for the refresh task. The retry status panel still showed retry count 0, remaining retries 3, retry allowed Yes, and state `ARCHITECTURE` for the refresh task. The stage start panel still showed stage started `2026-12-11T07:41:23.319Z` and state `ARCHITECTURE` for the refresh task. The approval status panel still showed approval Not requested and state `ARCHITECTURE` for the refresh task. The status panel still showed status Pending and state `ARCHITECTURE` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 355 of 355, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskTimeoutStatus.ts`
  - `apps/dashboard/src/taskTimeoutStatus.test.ts`
  - `apps/dashboard/src/TaskTimeoutStatusPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.78 — Show the workflow dependency status of a selected task on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the workflow dependency status of a selected project task, including the state it depends on, the next state, whether a next state exists, approval status, task status, current state, title, project id, task id, and workflow id. A created workflow depends on None, has next state `ARCHITECTURE`, and can advance Yes. An architecture workflow depends on `TASK_CREATED` and has next state `DEVELOPMENT`. A completed workflow depends on `DEPLOYMENT`, has next state None, and can advance No. A second task on the same project shows its own dependency status. A task without a workflow shows None, with state No workflow. Refresh keeps the current dependency status. After the workflow advances, refresh shows the new dependency and next state.
- Evidence: The Workflows page showed `Select a task to view the dependency status of its workflow.` before a task was selected. `Task dependency status check created` (`1b5cc3a0-a3fe-495f-acaa-87651b02f59e`, task `bccc66e0-c197-4f15-b9d2-1d375fb059e0`, workflow `d53a6a0c-ff19-4c90-871b-5093287acfab`) showed depends on None, next state `ARCHITECTURE`, can advance Yes, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept that dependency status. The other task on the same project (`ad03d1f5-2c13-4fa6-855a-826011d01ec2`, workflow `21f5d81b-095c-4733-ac9a-2c9c5bf44452`) showed depends on `CONTAINER_TEST`, next state `DEPLOYMENT`, can advance Yes, approval Pending, and state `HUMAN_APPROVAL`. `Task dependency status check advanced` (`7d24ae6d-b7b5-4dfc-88d9-7dc3a8bea04b`, task `d8b469be-641a-4435-8480-4b20ce7ec8db`, workflow `feb8b7c0-2372-485e-8294-5e3163f73b65`) showed depends on `TASK_CREATED`, next state `DEVELOPMENT`, can advance Yes, status In progress, and state `ARCHITECTURE`. `Task dependency status check development` (`ed0b3ce9-56db-4bbb-8e5c-de5736cea593`, task `0b025dd1-d153-4501-9662-44729d74263d`, workflow `e50e2811-4543-4a6c-bbd0-1949f16d8273`) showed depends on `ARCHITECTURE`, next state `TESTING`, can advance Yes, and state `DEVELOPMENT`. `Task dependency status check pending` (`80ed62ed-0cdd-4f03-b210-4e5126228287`, task `976dbfff-949d-4e48-b965-268011c12d4e`, workflow `5555d9cf-9878-43a2-967a-c12a4e565410`) showed depends on `CONTAINER_TEST`, next state `DEPLOYMENT`, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task dependency status check approved` (`6794dff0-e0c0-4463-85d9-aaf6154508c5`, task `ba2f0b18-e25f-4fe4-a4a8-04693fe1fba3`, workflow `516f6d26-e281-4a9a-8477-8d1e08fad2db`) showed depends on `CONTAINER_TEST`, next state `DEPLOYMENT`, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task dependency status check deployment` (`25e805ee-26d1-4713-bd21-9617bbb32cb8`, task `b5a6f859-f6e1-47e7-9e04-23b2fdac133f`, workflow `1e11da31-2833-4b6d-b0be-7efed74a787b`) showed depends on `HUMAN_APPROVAL`, next state `COMPLETED`, approval Approved, and state `DEPLOYMENT`. `Task dependency status check finished` (`45e1f248-3ea1-4519-9693-810090f5a000`, task `80a4896e-00b5-40bc-a349-c2df9c54555b`, workflow `975bf14b-58f4-483d-a3a7-f748fbf0cce5`) showed depends on `DEPLOYMENT`, next state None, can advance No, approval Approved, and state `COMPLETED`. `Task dependency status check rejected` (`de099e15-5649-4555-a5a2-1a65c2cf008d`, task `0091e389-53dc-439b-a5db-f5430794d396`, workflow `30decb43-bc02-4c12-9a83-7502f10f54b1`) showed depends on `CONTAINER_TEST`, next state `DEPLOYMENT`, can advance Yes, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task dependency status check missing` (`c35c3750-149f-422e-ab92-874782ec74eb`, task `daec4f94-e792-47c1-ae22-bee2195ac62e`) showed depends on None, next state None, can advance None, approval None, state No workflow, and workflow None. `Task dependency status check refresh` (`aa6ad29a-1637-4d76-bbbd-d601842c3026`, task `9b013c6f-8bdc-483b-8cd7-ad4ced3fb1a0`, workflow `36854cc5-2dda-43d5-97aa-0151f4ad5182`) showed depends on None, next state `ARCHITECTURE`, can advance Yes, and state `TASK_CREATED`. Refresh kept that dependency status. After the workflow advanced, refresh showed depends on `TASK_CREATED`, next state `DEVELOPMENT`, can advance Yes, and state `ARCHITECTURE`. `GET /workflows/d53a6a0c-ff19-4c90-871b-5093287acfab/dependencies` returned state `TASK_CREATED`, dependsOn null, and nextState `ARCHITECTURE`. `GET /workflows/e50e2811-4543-4a6c-bbd0-1949f16d8273/dependencies` returned state `DEVELOPMENT`, dependsOn `ARCHITECTURE`, and nextState `TESTING`. `GET /workflows/975bf14b-58f4-483d-a3a7-f748fbf0cce5/dependencies` returned state `COMPLETED`, dependsOn `DEPLOYMENT`, and nextState null. `GET /workflows/36854cc5-2dda-43d5-97aa-0151f4ad5182/dependencies` returned state `ARCHITECTURE`, dependsOn `TASK_CREATED`, and nextState `DEVELOPMENT` after advance. `GET /projects/c35c3750-149f-422e-ab92-874782ec74eb/tasks/daec4f94-e792-47c1-ae22-bee2195ac62e/workflow` returned status 404. `GET /projects/80ed62ed-0cdd-4f03-b210-4e5126228287/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/80ed62ed-0cdd-4f03-b210-4e5126228287/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow dependency status without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The timeout status panel still showed Within timeout and state `ARCHITECTURE` for the refresh task. The retry status panel still showed retry count 0, remaining retries 3, retry allowed Yes, and state `ARCHITECTURE` for the refresh task. The stage start panel still showed stage started `2026-12-11T07:47:17.496Z` and state `ARCHITECTURE` for the refresh task. The approval status panel still showed approval Not requested and state `ARCHITECTURE` for the refresh task. The status panel still showed status Pending and state `ARCHITECTURE` for the refresh task. The existing workflow dependency panel still showed depends on `TASK_CREATED`, next state `DEVELOPMENT`, and state `ARCHITECTURE` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 359 of 359, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskDependencyStatus.ts`
  - `apps/dashboard/src/taskDependencyStatus.test.ts`
  - `apps/dashboard/src/TaskDependencyStatusPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.79 — Advance a selected task workflow from the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now advances a selected project task workflow to the next state when that move is allowed. The panel shows whether the workflow can advance, the reason, the next state, approval status, task status, current state, title, project id, task id, and workflow id. A created workflow can advance to `ARCHITECTURE`. An approved workflow at `HUMAN_APPROVAL` can advance to `DEPLOYMENT`. A pending or rejected approval cannot advance. A completed workflow cannot advance. A timed-out stage cannot advance. A second task on the same project shows its own advance status. A task without a workflow shows None, with state No workflow, and the advance control stays unavailable. Refresh keeps the current advance status. After an advance, the panel shows the new state.
- Evidence: The Workflows page showed `Select a task to advance its workflow.` before a task was selected. `Task advance check created` (`29c2483c-33b3-4e10-ba51-220e54841a30`, task `07ea21ce-b20e-4f99-a8ca-9e68d8d34b73`, workflow `7c4b4885-dd44-4524-863a-d51e8261fff8`) showed can advance Yes, reason Ready to advance, next state `ARCHITECTURE`, approval Not requested, status Pending, and state `TASK_CREATED`. Advancing that task showed can advance Yes, next state `DEVELOPMENT`, and state `ARCHITECTURE`. Refresh kept state `ARCHITECTURE`. The other task on the same project (`c08c4aa3-f1ae-4c36-9630-d59cbba88755`, workflow `94e6b760-b984-4463-a818-d1fb090d55ba`) showed can advance Yes, next state `TESTING`, and state `DEVELOPMENT`. `Task advance check advanced` (`b7c6c6fd-9570-4fbf-b1cf-18210f8a9575`, task `2333c1a1-e512-40c8-b980-47db7318336b`, workflow `0c481f68-5f09-4a82-a997-878ff0ba564e`) showed can advance Yes, next state `DEVELOPMENT`, status In progress, and state `ARCHITECTURE`. `Task advance check pending` (`dfff502d-e01d-41c2-a0d4-ea5f4345d2f8`, task `48a75c1f-7c80-4b6e-b497-ded4528a7215`, workflow `d0dbb813-2ced-4549-bdca-cc6695ee17ba`) showed can advance No, reason Approval required, next state `DEPLOYMENT`, approval Pending, status Pending, and state `HUMAN_APPROVAL`. The advance control was unavailable. `Task advance check approved` (`65b8ba58-39e5-41b4-a901-a4e7f019212f`, task `0e8681e7-211a-4733-818c-0563163e767d`, workflow `7edbdaba-7737-430f-aaa2-83edcd01405b`) showed can advance Yes, next state `DEPLOYMENT`, approval Approved, status Done, and state `HUMAN_APPROVAL`. Advancing that task showed next state `COMPLETED` and state `DEPLOYMENT`. `Task advance check deployment` (`1e86368e-f9a9-4e6e-90dd-1bbe011b55a4`, task `c8e84156-970c-493f-afba-d13f5000f0ef`, workflow `4e2b656c-7fb5-4bce-b33d-b530d3d04427`) showed can advance Yes, next state `COMPLETED`, approval Approved, and state `DEPLOYMENT`. `Task advance check finished` (`c61d4bd2-433c-4cdf-a03a-262516246f1d`, task `5f5820d4-e3cd-43d9-8d5e-dec9361b5dbe`, workflow `1677f203-f561-4819-b180-201bae165338`) showed can advance No, reason Completed, next state None, approval Approved, and state `COMPLETED`. `Task advance check rejected` (`caabbb65-375a-49c2-8f7c-2fa774ed2186`, task `b42f1075-7b6a-4e9a-8c1a-35504791a9c3`, workflow `1b7f3628-e3a8-485e-b80c-06a7aec9d8c3`) showed can advance No, reason Approval required, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task advance check missing` (`868ad3bb-336e-4ecf-82ce-ee44ceed128e`, task `395ec6e7-4a08-40cb-9322-0e9587e43355`) showed can advance None, reason None, next state None, approval None, state No workflow, and workflow None. `Task timed out check created` (`df92b38b-c8e7-4077-8f4f-f556e692eda0`, task `eae40109-a6e9-4394-9150-032705e5b47f`, workflow `6dcc3624-725b-494b-a2c7-52d713c95aa6`) showed can advance No, reason Stage timed out, next state `ARCHITECTURE`, and state `TASK_CREATED`. `Task advance check refresh` (`6a945701-e6af-484f-a344-f7bfd1c24e79`, task `d5c1cd9b-2c37-4a0e-ab01-33add4c58c69`, workflow `95b69a17-0646-4070-9723-834460ffb724`) showed can advance Yes, next state `ARCHITECTURE`, and state `TASK_CREATED`. Refresh kept that status. Advancing that task showed next state `DEVELOPMENT` and state `ARCHITECTURE`. Refresh kept state `ARCHITECTURE`. `Task advance check once` (`ffa46e34-1825-49a0-ada6-e328a9dacbb2`, task `9a6c7a00-8b7c-4120-bcb7-d0dcece51236`, workflow `4d02b62b-9805-422a-963c-511fea2695ef`) showed state `TASK_CREATED`, then state `ARCHITECTURE` after one advance, then state `DEVELOPMENT` and next state `TESTING` after a second advance. `GET /workflows/7c4b4885-dd44-4524-863a-d51e8261fff8` returned state `ARCHITECTURE` after advance. `GET /workflows/7edbdaba-7737-430f-aaa2-83edcd01405b` returned state `DEPLOYMENT` after advance. `GET /workflows/95b69a17-0646-4070-9723-834460ffb724` returned state `ARCHITECTURE` after advance. `GET /workflows/4d02b62b-9805-422a-963c-511fea2695ef` returned state `DEVELOPMENT` after two advances. `GET /workflows/94e6b760-b984-4463-a818-d1fb090d55ba` returned state `DEVELOPMENT`. `POST /workflows/d0dbb813-2ced-4549-bdca-cc6695ee17ba/advance` returned status 409 and error `approval_required`. `GET /projects/868ad3bb-336e-4ecf-82ce-ee44ceed128e/tasks/395ec6e7-4a08-40cb-9322-0e9587e43355/workflow` returned status 404. `GET /projects/dfff502d-e01d-41c2-a0d4-ea5f4345d2f8/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/dfff502d-e01d-41c2-a0d4-ea5f4345d2f8/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow advance panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The dependency status panel still showed depends on `TASK_CREATED`, next state `DEVELOPMENT`, and state `ARCHITECTURE` for the refresh task. The timeout status panel still showed Within timeout and state `ARCHITECTURE` for the refresh task. The retry status panel still showed retry count 0, remaining retries 3, retry allowed Yes, and state `ARCHITECTURE` for the refresh task. The stage start panel still showed stage started `2026-12-11T07:52:36.339Z` and state `ARCHITECTURE` for the refresh task. The approval status panel still showed approval Not requested and state `ARCHITECTURE` for the refresh task. The status panel still showed status Pending and state `ARCHITECTURE` for the refresh task. The can advance panel still showed can advance Yes, next state `DEVELOPMENT`, and state `ARCHITECTURE` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 363 of 363, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskAdvance.ts`
  - `apps/dashboard/src/taskAdvance.test.ts`
  - `apps/dashboard/src/TaskAdvancePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.80 — Retry a selected task workflow from the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now retries a selected project task workflow when another retry is allowed. The panel shows the retry count, retry limit, remaining retries, whether another retry is allowed, human intervention, timed-out flag, approval status, task status, current state, title, project id, task id, and workflow id. A created workflow shows retry count 0, remaining retries 3, and retry allowed Yes. One retry leaves 2 remaining. Two retries leave 1 remaining. A retry limit shows remaining retries 0, retry allowed No, and human intervention Yes. A rejected approval and a timed-out stage show retry allowed No. A second task on the same project shows its own retry count. A task without a workflow shows None, with state No workflow, and the retry control stays unavailable. Refresh keeps the current retry count. After a retry, the panel shows the updated count. Advancing resets the retry count.
- Evidence: The Workflows page showed `Select a task to retry its workflow.` before a task was selected. `Task retry check created` (`59660a32-4e52-42c9-81cc-3d44292745ec`, task `43139f5c-863a-4006-b832-9f2bdb42f99d`, workflow `395ecf79-fadf-433c-9fc2-b125caaa7d6a`) showed retry count 0, retry limit 3, remaining retries 3, retry allowed Yes, human intervention No, timed out No, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept retry count 0. Retrying that task showed retry count 1, remaining retries 2, and retry allowed Yes. The other task on the same project (`0f3d210a-bd58-473d-8564-b38cbaa8de8f`, workflow `4c40a17f-5137-402c-b920-fc8421a44c4a`) showed retry count 2, remaining retries 1, and retry allowed Yes. `Task retry check advanced` (`af6c22af-295b-4809-9fd7-f0176b8517a4`, task `2b0b1e5a-b284-49ee-966b-5aa379a38796`, workflow `738fdecd-b0ed-4891-bfe6-eeef04bde450`) showed retry count 0, remaining retries 3, retry allowed Yes, status In progress, and state `ARCHITECTURE` after one retry and an advance. `Task retry check once` (`4f7a7fc2-a383-4682-8756-e9fdb1f06250`, task `2ed66cd0-2fe9-4131-b46a-e0e5c64dd1d6`, workflow `8b7d8fc4-013c-44c7-b850-93a10bd91680`) showed retry count 1, remaining retries 2, and retry allowed Yes. `Task retry check twice` (`15a6b59c-b290-4c18-9452-6f7ffeadf9df`, task `3b0588b1-59c8-4a5e-b681-3063c0b5917f`, workflow `c4c32f23-2b04-4622-9695-2978cb51d42b`) showed retry count 2, remaining retries 1, and retry allowed Yes. `Task retry check limited` (`e2964df5-6437-45ac-a04f-803deb5d266f`, task `7c59ebbe-a74e-433b-acba-4d577a188b09`, workflow `80d61bcb-9c14-4bef-9242-202c7eb84c01`) showed retry count 3, remaining retries 0, retry allowed No, and human intervention Yes. The retry control was unavailable. `Task retry check pending` (`484579cc-1eef-44ca-a184-46b4d32a9663`, task `123ca187-d844-4a47-932c-15d78410fcb0`, workflow `38213514-6a2d-4531-bc31-11fc55fcb765`) showed retry count 0, retry allowed Yes, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task retry check approved` (`d490fa85-bda2-4894-bec3-5a1770da0619`, task `cd944bc7-9290-4473-ad47-26b978cd04fa`, workflow `5064093c-ad2c-4cb0-9a2b-2e6a0e428de3`) showed retry allowed Yes, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task retry check deployment` (`4334c47f-4a95-4211-adc3-27285f7d985c`, task `8973ec04-ff08-4056-85c9-49f958a6e634`, workflow `c28d5657-3520-4883-a1fa-113f748ee6c4`) showed retry allowed Yes, approval Approved, and state `DEPLOYMENT`. `Task retry check finished` (`578de08d-6c18-47a9-8272-2278f7c15a90`, task `a86f5a41-0b48-4f4c-845a-22671f1cd8a9`, workflow `da23564e-549e-4426-827a-7880ffd663bb`) showed retry allowed Yes, approval Approved, and state `COMPLETED`. `Task retry check rejected` (`903a31dc-0e3c-4775-9b7f-2f48e1f75aa7`, task `3db7c615-16bd-4ca8-94a7-ea35e7252091`, workflow `eddd2127-1431-4033-bc6c-4fc0dd5d843e`) showed retry allowed No, human intervention Yes, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task retry check missing` (`254f4422-7bd4-4b5d-b510-d0097a98278a`, task `bdd90b64-ce29-44f5-83c3-0a67e982689e`) showed retry count None, retry limit None, remaining retries None, retry allowed None, human intervention None, timed out None, approval None, state No workflow, and workflow None. `Task timed out check created` (`df92b38b-c8e7-4077-8f4f-f556e692eda0`, task `eae40109-a6e9-4394-9150-032705e5b47f`, workflow `6dcc3624-725b-494b-a2c7-52d713c95aa6`) showed retry allowed No, human intervention Yes, timed out Yes, and state `TASK_CREATED`. `Task retry check refresh` (`10eac368-7bd2-48ff-9e97-c605d11205ab`, task `360ce930-3902-4d52-ae12-47eabee913a7`, workflow `3a773a56-53ec-4163-b516-01971207d781`) showed retry count 0, remaining retries 3, and retry allowed Yes. Refresh kept that status. Retrying that task showed retry count 1 and remaining retries 2. Refresh kept retry count 1. After advance, refresh showed retry count 0, remaining retries 3, retry allowed Yes, and state `ARCHITECTURE`. `Task retry check ui` (`d078f365-82db-44f8-9c01-493faeab5852`, task `cd0640e4-d265-4775-b4c2-995d75334278`, workflow `23fb753a-ddb1-4d90-8dc9-249baaeede2f`) showed retry count 0, then retry count 1 after one retry, then retry count 2 and remaining retries 1 after a second retry. `GET /workflows/395ecf79-fadf-433c-9fc2-b125caaa7d6a` returned retryCount 1 after retry. `GET /workflows/23fb753a-ddb1-4d90-8dc9-249baaeede2f` returned retryCount 2 after two retries. `GET /workflows/3a773a56-53ec-4163-b516-01971207d781` returned state `ARCHITECTURE` and retryCount 0 after advance. `GET /workflows/4c40a17f-5137-402c-b920-fc8421a44c4a` returned retryCount 2. `POST /workflows/80d61bcb-9c14-4bef-9242-202c7eb84c01/retry` returned status 409 and error `retry_limit_reached`. `GET /projects/254f4422-7bd4-4b5d-b510-d0097a98278a/tasks/bdd90b64-ce29-44f5-83c3-0a67e982689e/workflow` returned status 404. `GET /projects/484579cc-1eef-44ca-a184-46b4d32a9663/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/484579cc-1eef-44ca-a184-46b4d32a9663/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow retry panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The retry status panel still showed retry count 0, remaining retries 3, retry allowed Yes, and state `ARCHITECTURE` for the refresh task. The retry count panel still showed retry count 0, used 0 of 3, Unused, and state `ARCHITECTURE` for the refresh task. The advance panel still showed can advance Yes, next state `DEVELOPMENT`, and state `ARCHITECTURE` for the refresh task. The dependency status panel still showed depends on `TASK_CREATED`, next state `DEVELOPMENT`, and state `ARCHITECTURE` for the refresh task. The approval status panel still showed approval Not requested and state `ARCHITECTURE` for the refresh task. The status panel still showed status Pending and state `ARCHITECTURE` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 367 of 367, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskRetry.ts`
  - `apps/dashboard/src/taskRetry.test.ts`
  - `apps/dashboard/src/TaskRetryPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.81 — Recover a selected task workflow from the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now recovers a selected project task workflow when recovery is available. The panel shows whether the workflow is recoverable, the recovery action, the recovery reason, retry count, human intervention, timed-out flag, the latest recovery result, approval status, task status, current state, title, project id, task id, and workflow id. An unfinished workflow can be resumed from stored state. A workflow stopped by the retry limit, a rejected approval, or a timed-out stage can be restored. A completed workflow shows recoverable No, and the recovery control stays unavailable. A second task on the same project shows its own recovery status. A task without a workflow shows None, with state No workflow, and the recovery control stays unavailable. Refresh keeps the current recovery status. After recovery, the panel shows the restored state and clears human intervention and timeout when a stopped workflow is restored.
- Evidence: The Workflows page showed `Select a task to recover its workflow.` before a task was selected. `Task recovery check created` (`69f053de-4fad-4e39-8466-8c21fb6bd479`, task `834461fd-badb-454f-865f-93ede5c554f1`, workflow `af1cc7e2-4441-46d9-a183-7d95b53cd5c3`) showed recoverable Yes, action Resume, reason Stored state, retry count 0, human intervention No, timed out No, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept that status. Recovering that task showed recovered Yes, recovery action Resume, recovery reason Stored state, and restored state `TASK_CREATED`. The other task on the same project (`2d9620cc-0eaf-46a1-8faf-7dc1b92204b1`, workflow `56cb06b0-874e-49c1-9c2b-45fcee974959`) showed recoverable Yes, action Resume, reason Stored state, and retry count 2. `Task recovery check advanced` (`87751735-1f75-4e49-bd68-8ed320db065a`, task `43ce9a84-0ac3-4c72-9147-d028584db7e3`, workflow `e992e0b0-198a-4be0-97b4-64aafcfec9b7`) showed recoverable Yes, action Resume, reason Stored state, status In progress, and state `ARCHITECTURE`. `Task recovery check limited` (`7b8d1029-7c3f-45c3-8be5-fa731bc7b7f7`, task `8f9e7393-8d00-494d-a3d9-91440bc6762b`, workflow `629ac67f-3701-46f4-b73a-219709199134`) showed recoverable Yes, action Restore, reason Human intervention, retry count 3, and human intervention Yes. `Task recovery check limited ui` (`36be291a-69b4-4eab-9bbb-d7cabbe278b6`, task `0effa2b4-b253-43bf-a3cc-114a2a793aa8`, workflow `ad656e1b-426c-4e6e-82e5-93451545af52`) showed recoverable Yes, action Restore, reason Human intervention, retry count 3, and human intervention Yes. Recovering that task showed recovered Yes, recovery action Restore, recovery reason Human intervention, restored state `TASK_CREATED`, retry count 0, human intervention No, action Resume, and reason Stored state. `Task recovery check pending` (`55a0651e-4bd3-40bc-bbfd-8b597ae2c8c7`, task `d7a06e37-e9d4-41fe-a703-ee1e47a2136c`, workflow `cb998c36-173e-4554-853b-f86c60e6d05c`) showed recoverable Yes, action Resume, approval Pending, status Pending, and state `HUMAN_APPROVAL`. `Task recovery check approved` (`9c593db4-09dc-4154-9de2-8674e73e33aa`, task `9939d800-1a91-4c37-902b-cf018c9eb9cb`, workflow `34b1fc04-433d-48e1-8503-aaadeb134d2a`) showed recoverable Yes, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task recovery check deployment` (`78e47092-2542-40cb-bff2-f2c2a7943dd8`, task `1830c2c1-5091-4315-b4e5-6ba92efb4500`, workflow `09013bf4-9675-4180-9948-fdca335fd101`) showed recoverable Yes, approval Approved, and state `DEPLOYMENT`. `Task recovery check finished` (`d3b49ac0-0326-4ab0-ab8e-20cc6d6576e9`, task `aa146712-ac0f-43d2-903d-1760def2025e`, workflow `ded8e8a9-5122-4656-babb-ea096f6a123a`) showed recoverable No, action None, reason Completed, approval Approved, and state `COMPLETED`. The recovery control was unavailable. `Task recovery check rejected` (`bedc717d-a57f-415e-b41f-95d798167189`, task `cef0a6e4-48cf-4a7d-bcfd-b712418b7490`, workflow `4d0e3a1b-223a-42e4-a5db-17089e57cd4a`) showed recoverable Yes, action Restore, reason Human intervention, human intervention Yes, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. Recovering that task showed recovered Yes, recovery action Restore, recovery reason Human intervention, restored state `HUMAN_APPROVAL`, human intervention No, and approval Rejected. `Task recovery check missing` (`8c9857d9-d83e-4063-98c5-b809274bf0e3`, task `a8cfd064-fca2-4f6b-bb1c-b6cafaf6e618`) showed recoverable None, action None, reason None, retry count None, human intervention None, timed out None, approval None, state No workflow, and workflow None. The recovery control was unavailable. `Task recovery check timed out` (`bf89470e-3b27-48c1-be4a-e6e22d52ddfd`, task `abdfb374-90ba-4240-ac7f-d452f1e3454f`, workflow `d87acc1d-f179-4bf6-98da-3e9aafe72ef8`) showed recoverable Yes, action Restore, reason Timed out, human intervention Yes, timed out Yes, and state `TASK_CREATED`. `Task recovery check timeout ui` (`0858009a-b792-46cd-994b-9bd2987a12a6`, task `302e0e7c-cb95-4ba5-ab50-48f32eef9c8d`, workflow `eaa8a0cc-5fc9-4f33-8396-636abf2c41d7`) showed recoverable Yes, action Restore, reason Timed out, human intervention Yes, and timed out Yes. Recovering that task showed recovered Yes, recovery action Restore, recovery reason Timed out, restored state `TASK_CREATED`, human intervention No, timed out No, action Resume, and reason Stored state. `Task recovery check refresh` (`907b43de-09f9-4153-9dab-869dff27a2cf`, task `2a60be18-b563-41b4-91ea-eea40f685518`, workflow `67734338-926f-45f7-8792-2b8e8d6d3ff3`) showed recoverable Yes, action Resume, reason Stored state, and state `TASK_CREATED`. Refresh kept that status. Recovering that task showed recovered Yes, recovery action Resume, and restored state `TASK_CREATED`. Refresh kept recoverable Yes and state `TASK_CREATED`. After advance, refresh showed recoverable Yes, action Resume, reason Stored state, and state `ARCHITECTURE`. `Task recovery check ui` (`4076fe61-9164-4aa7-9d2d-69bedd285d18`, task `9f862fc2-79ab-4fec-b350-caf6f2b40805`, workflow `5a5e9f8e-5e8a-4c92-b797-b0e944cdb1b1`) showed recoverable Yes, action Resume, and reason Stored state, then recovered Yes, recovery action Resume, recovery reason Stored state, and restored state `TASK_CREATED`. `GET /workflows/af1cc7e2-4441-46d9-a183-7d95b53cd5c3/history` included recovered events. `GET /workflows/ad656e1b-426c-4e6e-82e5-93451545af52` returned retryCount 0 and humanInterventionRequired false after recovery. `GET /workflows/eaa8a0cc-5fc9-4f33-8396-636abf2c41d7` returned timedOut false and humanInterventionRequired false after recovery. `GET /workflows/67734338-926f-45f7-8792-2b8e8d6d3ff3` returned state `ARCHITECTURE` after advance. `POST /workflows/ded8e8a9-5122-4656-babb-ea096f6a123a/recover` returned status 409 and error `recovery_not_available`. `GET /workflows/missing-workflow/recovery` returned status 404. `GET /projects/8c9857d9-d83e-4063-98c5-b809274bf0e3/tasks/a8cfd064-fca2-4f6b-bb1c-b6cafaf6e618/workflow` returned status 404. `GET /projects/55a0651e-4bd3-40bc-bbfd-8b597ae2c8c7/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/55a0651e-4bd3-40bc-bbfd-8b597ae2c8c7/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow recovery panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The retry panel still showed retry count 0, remaining retries 3, retry allowed Yes, and state `ARCHITECTURE` for the refresh task. The retry status panel still showed retry count 0, remaining retries 3, retry allowed Yes, and state `ARCHITECTURE` for the refresh task. The retry count panel still showed retry count 0, used 0 of 3, Unused, and state `ARCHITECTURE` for the refresh task. The advance panel still showed can advance Yes, next state `DEVELOPMENT`, and state `ARCHITECTURE` for the refresh task. The dependency status panel still showed depends on `TASK_CREATED`, next state `DEVELOPMENT`, and state `ARCHITECTURE` for the refresh task. The timeout status panel still showed Within timeout, timed out No, and state `ARCHITECTURE` for the refresh task. The approval status panel still showed approval Not requested and state `ARCHITECTURE` for the refresh task. The status panel still showed status Pending and state `ARCHITECTURE` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 371 of 371, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskRecovery.ts`
  - `apps/dashboard/src/taskRecovery.test.ts`
  - `apps/dashboard/src/TaskRecoveryPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.82 — Approve a selected task workflow from the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now approves a selected project task workflow when approval can be recorded. The panel shows whether approval is available, whether approval is required, the approval decision, task status, current state, title, project id, task id, and workflow id. A workflow waiting at human approval can be approved. A rejected workflow at human approval can also be approved. A created workflow, an already approved workflow, a deployment workflow, and a completed workflow show can approve No, and the approval control stays unavailable. A timed-out workflow shows can approve No. A second task on the same project shows its own approval status. A task without a workflow shows None, with state No workflow, and the approval control stays unavailable. Refresh keeps the current approval status. After approval, the panel shows Approved and approval required No.
- Evidence: The Workflows page showed `Select a task to approve its workflow.` before a task was selected. `Task approve check pending` (`686a59bb-bff7-4dec-8e69-ea5cbb03bcdb`, task `ff89cc65-8b17-41db-9e96-7d0b90dc6e37`, workflow `4eb0a1cb-9c1a-42e5-82fb-26f97934f075`) showed can approve Yes, approval required Yes, approval Pending, status Pending, and state `HUMAN_APPROVAL`. Refresh kept that status. Approving that task showed can approve No, approval required No, approval Approved, and state `HUMAN_APPROVAL`. The approval control was then unavailable. The other task on the same project (`b266c6c4-93fd-4580-a388-d2ddc5144bfe`, workflow `3d272bbf-ddf5-4d63-a341-f8b18e7ab4bc`) showed can approve Yes, approval required Yes, approval Pending, and state `HUMAN_APPROVAL`. `Task approve check created` (`feab3546-ba97-41d7-a7cc-38e521047fd9`, task `bfb5d3cd-9017-421d-a809-98fd903ed9b5`, workflow `994dfb86-3b40-465e-80c7-fdea6754033a`) showed can approve No, approval required No, approval Not requested, and state `TASK_CREATED`. The approval control was unavailable. `Task approve check approved` (`24f7a7eb-63c5-450f-9433-4e671eab805f`, task `5025b5b8-ae1d-43f2-8bcc-12ab56aab8cf`, workflow `5541f17b-0636-46d3-8b5b-5c10ef0fdc22`) showed can approve No, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task approve check rejected` (`921c0bff-24a3-4b9e-95c5-5fa6e16c2a2f`, task `0e4335e1-26de-4a93-9161-f9ce66ef51ea`, workflow `ecd443d3-2a9d-49a9-8621-5b987f1a9630`) showed can approve Yes, approval required Yes, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task approve check deployment` (`b909ae1b-0f37-4f9a-be53-50fdbde30c22`, task `0ac41d29-8c8c-4edf-8f68-a71dba7f9003`, workflow `e4a2014e-b8e2-4c1b-abed-6314ce608ca0`) showed can approve No, approval Approved, and state `DEPLOYMENT`. `Task approve check finished` (`b4548190-1220-41d5-b68c-cd7a7fe15c58`, task `f3a948b6-ebdb-4993-aa69-4ba3cc7f45a8`, workflow `7939aa0a-9a7d-4fdc-8c49-d09dc2a4fad0`) showed can approve No, approval Approved, and state `COMPLETED`. `Task approve check missing` (`0f8b32ab-a245-49ac-9b6d-53e973b435d6`, task `60e0de37-ac05-4685-9fef-5f654d7778fa`) showed can approve None, approval required None, approval None, state No workflow, and workflow None. The approval control was unavailable. `Task recovery check timed out` (`bf89470e-3b27-48c1-be4a-e6e22d52ddfd`, task `abdfb374-90ba-4240-ac7f-d452f1e3454f`, workflow `d87acc1d-f179-4bf6-98da-3e9aafe72ef8`) showed can approve No, approval Not requested, and state `TASK_CREATED`. `Task approve check ui` (`3f66e807-9fd0-432b-b5ed-7a3104193f5e`, task `5cf410c2-644c-486a-abf6-d4bba2bad904`, workflow `977b7d6b-4442-4a4e-b8ac-6b863c92f7ae`) showed can approve Yes and approval Pending, then can approve No and approval Approved. `Task approve check rejected ui` (`e9689ac0-84b5-4bb2-9e34-0718b4cbc2b7`, task `71f56a3d-b0a0-48ea-8c40-7750e51d455e`, workflow `6a4b3232-954a-4507-83e0-ad9020f02b7a`) showed can approve Yes, approval Rejected, and status Blocked, then approval Approved and status Blocked. `Task approve check refresh` (`03d7d830-7859-4cb9-b381-5847a0f70ac8`, task `fc3b2ace-335c-49be-98c5-5b8a8ed7494e`, workflow `c8863469-810f-4872-a97b-87f524ba2b8d`) showed can approve Yes, approval required Yes, approval Pending, and state `HUMAN_APPROVAL`. Refresh kept that status. Approving that task showed approval Approved. Refresh kept approval Approved. After advance, refresh showed can approve No, approval Approved, and state `DEPLOYMENT`. `GET /workflows/4eb0a1cb-9c1a-42e5-82fb-26f97934f075` returned approvalStatus approved after approval. `GET /workflows/4eb0a1cb-9c1a-42e5-82fb-26f97934f075/approval` returned approvalRequired false. `GET /workflows/977b7d6b-4442-4a4e-b8ac-6b863c92f7ae/history` included an approved event. `GET /workflows/6a4b3232-954a-4507-83e0-ad9020f02b7a` returned approvalStatus approved after approval. `GET /workflows/c8863469-810f-4872-a97b-87f524ba2b8d` returned state `DEPLOYMENT` and approvalStatus approved after advance. `GET /workflows/3d272bbf-ddf5-4d63-a341-f8b18e7ab4bc/approval` returned approvalStatus pending and approvalRequired true. `POST /workflows/994dfb86-3b40-465e-80c7-fdea6754033a/approve` returned status 409 and error `approval_not_pending`. `POST /workflows/d87acc1d-f179-4bf6-98da-3e9aafe72ef8/approve` returned status 409 and error `workflow_timed_out`. `GET /projects/0f8b32ab-a245-49ac-9b6d-53e973b435d6/tasks/60e0de37-ac05-4685-9fef-5f654d7778fa/workflow` returned status 404. `GET /projects/686a59bb-bff7-4dec-8e69-ea5cbb03bcdb/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/686a59bb-bff7-4dec-8e69-ea5cbb03bcdb/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow approval panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The approval status panel still showed approval Approved and state `DEPLOYMENT` for the refresh task. The approved panel still showed approved Yes, approval Approved, and state `DEPLOYMENT` for the refresh task. The advance panel still showed can advance Yes, next state `COMPLETED`, approval Approved, and state `DEPLOYMENT` for the refresh task. The recovery panel still showed recoverable Yes, action Resume, approval Approved, and state `DEPLOYMENT` for the refresh task. The retry panel still showed retry count 0, remaining retries 3, retry allowed Yes, and state `DEPLOYMENT` for the refresh task. The dependency status panel still showed depends on `HUMAN_APPROVAL`, next state `COMPLETED`, and state `DEPLOYMENT` for the refresh task. The status panel still showed status Pending, approval Approved, and state `DEPLOYMENT` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 375 of 375, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskApprove.ts`
  - `apps/dashboard/src/taskApprove.test.ts`
  - `apps/dashboard/src/TaskApprovePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.83 — Reject a selected task workflow from the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now rejects a selected project task workflow when rejection can be recorded. The panel shows whether rejection is available, whether approval is required, the approval decision, task status, current state, title, project id, task id, and workflow id. A workflow waiting at human approval can be rejected. An approved workflow at human approval can also be rejected. A created workflow, an already rejected workflow, a deployment workflow, and a completed workflow show can reject No, and the rejection control stays unavailable. A timed-out workflow shows can reject No. A second task on the same project shows its own rejection status. A task without a workflow shows None, with state No workflow, and the rejection control stays unavailable. Refresh keeps the current rejection status. After rejection, the panel shows Rejected and approval required Yes.
- Evidence: The Workflows page showed `Select a task to reject its workflow.` before a task was selected. `Task reject check pending` (`73af5746-edf3-4256-baac-44fe1f173c36`, task `6cdf3a3b-5501-42a2-acf0-894924cdebe0`, workflow `ac67e84a-d18e-415f-9e5a-7616a11e7879`) showed can reject Yes, approval required Yes, approval Pending, status Pending, and state `HUMAN_APPROVAL`. Refresh kept that status. Rejecting that task showed can reject No, approval required Yes, approval Rejected, and state `HUMAN_APPROVAL`. The rejection control was then unavailable. The other task on the same project (`3a9a6ce7-1286-4aa1-b86d-5b29318806d5`, workflow `ec4b1cc3-b7c0-4bfd-82e3-268bc7aa205e`) showed can reject Yes, approval required Yes, approval Pending, and state `HUMAN_APPROVAL`. `Task reject check created` (`33c40010-8cf9-4cc8-a743-ec53c038a564`, task `d4c49876-a55f-4bb4-b39e-46df0929fc0f`, workflow `ba097e3b-95bc-4df7-9e7e-dbfacf676f52`) showed can reject No, approval required No, approval Not requested, and state `TASK_CREATED`. The rejection control was unavailable. `Task reject check approved` (`9444426d-40c9-465d-b1c3-c92c28bf087f`, task `a3dc5ed1-09b4-4181-b77a-0aee1bc00745`, workflow `ca052718-5f6b-4f63-8bf0-8b2c6441d2b7`) showed can reject Yes, approval required No, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task reject check rejected` (`2ccb52fd-44e2-444e-8af8-1ce002461876`, task `1bea3c94-5739-48c8-9ae0-1ab847750a8f`, workflow `ead83adb-4931-4fab-bd4b-601b99a21514`) showed can reject No, approval required Yes, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task reject check deployment` (`2e50df85-7e41-4531-8960-71b7e5a167b7`, task `1d7c53cb-dd4c-40ec-aeb3-e33b6821fd63`, workflow `bb996f07-a1ee-4555-8e04-bc9a331d4fda`) showed can reject No, approval Approved, and state `DEPLOYMENT`. `Task reject check finished` (`0ba59e67-a461-436b-b8a6-96de17f6316f`, task `f7de01c9-6cff-47e8-bfba-0987e99418fd`, workflow `990a2d17-bb95-4f7e-ba75-2d3a72c3ad34`) showed can reject No, approval Approved, and state `COMPLETED`. `Task reject check missing` (`43ecaf24-264a-422f-9f88-91d3cd5e8102`, task `1613bf52-1064-4b4e-8d1e-59276971c93a`) showed can reject None, approval required None, approval None, state No workflow, and workflow None. The rejection control was unavailable. `Task recovery check timed out` (`bf89470e-3b27-48c1-be4a-e6e22d52ddfd`, task `abdfb374-90ba-4240-ac7f-d452f1e3454f`, workflow `d87acc1d-f179-4bf6-98da-3e9aafe72ef8`) showed can reject No, approval Not requested, and state `TASK_CREATED`. `Task reject check ui` (`7260c472-f052-464f-a7d2-23a34fb78a30`, task `90194cee-af15-4adc-8c34-f78e21dc9e10`, workflow `2766cc22-01de-47bd-8d83-bf324bfe68da`) showed can reject Yes and approval Pending, then can reject No and approval Rejected. `Task reject check approved ui` (`abd8adf1-c55e-451d-b5bd-f576a451c935`, task `305ca38f-ba5d-475a-ac31-bb0efa423b3e`, workflow `42a176e6-ed47-4c34-8ac6-a574b8fca59f`) showed can reject Yes, approval Approved, and status Done, then approval Rejected and status Done. `Task reject check refresh` (`1477628e-8e26-43f0-8d0d-0ad2678f0c79`, task `acec2c0c-bb04-4fee-872d-2eba6590b30c`, workflow `91cbcaf9-9189-471a-bc3c-a72de2157a2f`) showed can reject Yes, approval required Yes, approval Pending, and state `HUMAN_APPROVAL`. Refresh kept that status. Rejecting that task showed approval Rejected. Refresh kept approval Rejected. After recovery, refresh showed can reject No, approval required Yes, approval Rejected, and state `HUMAN_APPROVAL`. `GET /workflows/ac67e84a-d18e-415f-9e5a-7616a11e7879` returned approvalStatus rejected and humanInterventionRequired true after rejection. `GET /workflows/ac67e84a-d18e-415f-9e5a-7616a11e7879/approval` returned approvalRequired true. `GET /workflows/2766cc22-01de-47bd-8d83-bf324bfe68da/history` included a rejected event. `GET /workflows/42a176e6-ed47-4c34-8ac6-a574b8fca59f` returned approvalStatus rejected after rejection. `GET /workflows/91cbcaf9-9189-471a-bc3c-a72de2157a2f` returned approvalStatus rejected and humanInterventionRequired false after recovery. `GET /workflows/ec4b1cc3-b7c0-4bfd-82e3-268bc7aa205e/approval` returned approvalStatus pending and approvalRequired true. `POST /workflows/ba097e3b-95bc-4df7-9e7e-dbfacf676f52/reject` returned status 409 and error `approval_not_pending`. `POST /workflows/d87acc1d-f179-4bf6-98da-3e9aafe72ef8/reject` returned status 409 and error `workflow_timed_out`. `GET /projects/43ecaf24-264a-422f-9f88-91d3cd5e8102/tasks/1613bf52-1064-4b4e-8d1e-59276971c93a/workflow` returned status 404. `GET /projects/73af5746-edf3-4256-baac-44fe1f173c36/tasks` returned status pending. Agents showed idle resource counts: Architect completed 198, Developer 157, QA 142, and DevOps 299. Projects listed isolated workspaces, and `GET /projects/73af5746-edf3-4256-baac-44fe1f173c36/workspaces` returned an empty list because that task has no generated workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow rejection panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The approval status panel still showed approval Rejected and state `HUMAN_APPROVAL` for the refresh task. The rejected panel still showed rejected Yes, approval Rejected, and state `HUMAN_APPROVAL` for the refresh task. The approval panel still showed can approve Yes, approval required Yes, approval Rejected, and state `HUMAN_APPROVAL` for the refresh task. The advance panel still showed can advance No, reason Approval required, next state `DEPLOYMENT`, and state `HUMAN_APPROVAL` for the refresh task. The recovery panel still showed recoverable Yes, action Resume, human intervention No, approval Rejected, and state `HUMAN_APPROVAL` for the refresh task. The status panel still showed status Pending, approval Rejected, and state `HUMAN_APPROVAL` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 379 of 379, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskReject.ts`
  - `apps/dashboard/src/taskReject.test.ts`
  - `apps/dashboard/src/TaskRejectPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.84 — Execute a selected task workflow from the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now executes a selected project task workflow when execution is allowed. The panel shows whether execution is available, the execution reason, execution status, step count, execution error, approval decision, task status, current state, title, project id, task id, and workflow id. A created workflow can execute and then waits for human approval. An approved workflow at human approval can execute and then completes. A workflow waiting for approval shows can execute No and the waiting reason, and the execution control stays unavailable. A rejected workflow and a timed-out workflow show can execute No and the stopped reason. A completed workflow shows can execute No and the completed reason. A second task on the same project shows its own execution status. A task without a workflow shows None, with state No workflow, and the execution control stays unavailable. Refresh keeps the current execution status. After execution, the panel shows the execution result and the resulting workflow state.
- Evidence: The Workflows page showed `Select a task to execute its workflow.` before a task was selected. `Task execute check created` (`d83da1d1-b6d2-4d81-a541-4cc452ab12e1`, task `289b5895-f18c-43a3-8a4e-981c67806d84`, workflow `21850e60-89a0-489d-9177-b9403d5aad95`) showed can execute Yes, reason Ready to execute, execution status None, steps None, execution error None, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept that status. Executing that task showed can execute No, reason Workflow execution is waiting for human approval., execution status Waiting for approval, steps 7, approval Pending, and state `HUMAN_APPROVAL`. The execution control was then unavailable. The other task on the same project (`3dbe2af4-cdbc-4041-bc9a-7025cc967aef`, workflow `7614b3b1-13f7-4c32-838a-dd28588d455c`) showed can execute Yes, reason Ready to execute, approval Not requested, status In progress, and state `ARCHITECTURE`. `Task execute check pending` (`7bc3ba64-5b84-405b-b165-cb68a8efb44e`, task `97787a51-f15d-4668-831a-5c5e097b00d2`, workflow `93690ac5-b8b4-4b02-b453-cb1376ea4677`) showed can execute No, reason Workflow execution is waiting for human approval., approval Pending, and state `HUMAN_APPROVAL`. The execution control was unavailable. `Task execute check approved` (`c66edbe0-429b-499a-80a5-fa04d159dba8`, task `8ba80cea-8468-44a8-a6b2-b0682f59a89f`, workflow `c90d7879-2316-4701-a94b-19ab9cd0794f`) showed can execute Yes, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task execute check rejected` (`8467ad09-d772-45c2-abdf-e8453f142c3d`, task `dcf389f4-5353-4a47-8c16-1e46c325506e`, workflow `8298a8dc-1158-4956-90d5-8f30ea09811d`) showed can execute No, reason Workflow execution is stopped until the workflow is recovered., approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task execute check deployment` (`429eed56-810f-4f26-9b37-99439498ee13`, task `98b480ab-6869-4195-8856-010e9f844f4c`, workflow `d170e5c6-0fbf-4bd9-abe3-740dd73b8929`) showed can execute Yes, approval Approved, and state `DEPLOYMENT`. `Task execute check finished` (`56e36fb2-18a7-4cc6-b412-f11552c8a368`, task `391ec43c-d9a5-4bb8-aa62-59becb70907f`, workflow `216d1d8f-57d9-4fdb-9e90-972b408cc31f`) showed can execute No, reason Workflow execution is already completed., approval Approved, and state `COMPLETED`. `Task execute check missing` (`8eda6927-6f9a-4d14-9833-014cb87467dc`, task `603a076f-b37e-4a43-b81d-c98014be82bd`) showed can execute None, reason None, approval None, state No workflow, and workflow None. The execution control was unavailable. `Task recovery check timed out` (`bf89470e-3b27-48c1-be4a-e6e22d52ddfd`, task `abdfb374-90ba-4240-ac7f-d452f1e3454f`, workflow `d87acc1d-f179-4bf6-98da-3e9aafe72ef8`) showed can execute No, reason Workflow execution is stopped until the workflow is recovered., and state `TASK_CREATED`. `Task execute check ui` (`07c543ec-1687-4596-8cc2-bb48477eb577`, task `f8994308-5e48-4798-be62-0cebd8f585a2`, workflow `81674f76-c02d-4290-b4b8-7a84bfa44a56`) showed can execute Yes and state `TASK_CREATED`, then execution status Waiting for approval, steps 7, approval Pending, and state `HUMAN_APPROVAL`. `Task execute check approved ui` (`9f38805f-7217-4992-8cbf-e85ea365fe18`, task `419780c6-9463-40df-b513-eb5400b5ed16`, workflow `4418331f-abd3-4835-b522-05e86ed02f72`) showed can execute Yes, approval Approved, and state `HUMAN_APPROVAL`, then execution status Completed, steps 2, and state `COMPLETED`. `Task execute check refresh` (`017d5e7d-ae85-4e6a-bc78-685053e37f7d`, task `e4f1aa4a-3ca5-4335-940f-ef17f1ad2640`, workflow `f264df03-ac36-4dab-8f0e-37ad180c35b5`) showed can execute Yes, reason Ready to execute, and state `TASK_CREATED`. Refresh kept that status. Executing that task showed execution status Waiting for approval, steps 7, approval Pending, and state `HUMAN_APPROVAL`. Refresh kept can execute No, approval Pending, and state `HUMAN_APPROVAL`. After approval, the panel showed can execute Yes, approval Approved, and state `HUMAN_APPROVAL`. Executing that task showed execution status Completed, steps 2, approval Approved, and state `COMPLETED`. `GET /workflows/21850e60-89a0-489d-9177-b9403d5aad95` returned state HUMAN_APPROVAL and approvalStatus pending after execution. `GET /workflows/21850e60-89a0-489d-9177-b9403d5aad95/history` included an approval_requested event. `GET /workflows/81674f76-c02d-4290-b4b8-7a84bfa44a56` returned state HUMAN_APPROVAL and approvalStatus pending after execution. `GET /workflows/4418331f-abd3-4835-b522-05e86ed02f72` returned state COMPLETED and approvalStatus approved after execution. `GET /workflows/4418331f-abd3-4835-b522-05e86ed02f72/history` included advances to DEPLOYMENT and COMPLETED. `GET /workflows/f264df03-ac36-4dab-8f0e-37ad180c35b5` returned state COMPLETED and approvalStatus approved after execution. `GET /workflows/f264df03-ac36-4dab-8f0e-37ad180c35b5/history` included an approved event and advances to DEPLOYMENT and COMPLETED. `GET /workflows/7614b3b1-13f7-4c32-838a-dd28588d455c` returned state ARCHITECTURE. `POST /workflows/93690ac5-b8b4-4b02-b453-cb1376ea4677/execute` returned status 200 and execution status waiting_for_approval. `POST /workflows/216d1d8f-57d9-4fdb-9e90-972b408cc31f/execute` returned status 200 and execution status completed. `POST /workflows/d170e5c6-0fbf-4bd9-abe3-740dd73b8929/execute` returned status 200, execution status completed, and state COMPLETED. `GET /projects/8eda6927-6f9a-4d14-9833-014cb87467dc/tasks/603a076f-b37e-4a43-b81d-c98014be82bd/workflow` returned status 404. `GET /projects/d83da1d1-b6d2-4d81-a541-4cc452ab12e1/tasks` returned status pending for the created task and in_progress for the sibling. Agents showed idle resource counts: Architect completed 201, Developer 160, QA 145, and DevOps 305. Projects listed isolated workspaces, and `GET /projects/d83da1d1-b6d2-4d81-a541-4cc452ab12e1/workspaces` returned one workspace with 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow execution panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The approval status panel still showed approval Approved and state `COMPLETED` for the refresh task. The approved panel still showed approved Yes, approval Approved, and state `COMPLETED` for the refresh task. The approval panel still showed can approve No, approval required No, approval Approved, and state `COMPLETED` for the refresh task. The rejection panel still showed can reject No, approval required No, approval Approved, and state `COMPLETED` for the refresh task. The advance panel still showed can advance No, reason Completed, next state None, and state `COMPLETED` for the refresh task. The recovery panel still showed recoverable No, action None, reason Completed, approval Approved, and state `COMPLETED` for the refresh task. The completed panel still showed completed Yes, approval Approved, and state `COMPLETED` for the refresh task. The workflow state panel still showed state `COMPLETED`, step 9 of 9, and approval Approved for the refresh task. The status panel still showed status Pending, approval Approved, and state `COMPLETED` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 383 of 383, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskExecute.ts`
  - `apps/dashboard/src/taskExecute.test.ts`
  - `apps/dashboard/src/TaskExecutePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.85 — Queue a selected task workflow from the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now queues a selected project task workflow when that workflow is not already queued or running. The panel shows whether queueing is available, the queue reason, whether the workflow is queued, queue status, result, queue error, queue item, approval decision, task status, current state, title, project id, task id, and workflow id. A created workflow can be queued. A queued workflow shows can queue No and Already queued or running, and the queue control stays unavailable. A completed queue item shows Completed and Waiting for approval, and the workflow can be queued again. A second task on the same project shows its own queue status. A task without a workflow shows None, with state No workflow, and the queue control stays unavailable. Refresh keeps the current queue status. After queueing, the panel shows Queued.
- Evidence: The Workflows page showed `Select a task to queue its workflow.` before a task was selected. `Task queue check created` (`f308bf4b-0db7-4f6e-82f1-88d9e47db183`, task `9dd2dd63-82ae-4c6e-ae16-2b05dc694730`, workflow `5696321f-503b-46dd-8a46-9135d7136217`) showed can queue Yes, reason Ready to queue, queued No, queue status None, result None, queue error None, queue item None, approval Not requested, status Pending, and state `TASK_CREATED`. Refresh kept that status. Queueing that task showed can queue No, reason Already queued or running, queued Yes, queue status Queued, and queue item `497dd605-056c-44f5-98cd-84b5eb7667bc`. The queue control was then unavailable. The other task on the same project (`46218258-9ed4-45c3-94d8-c2477528650d`, workflow `b75ab653-ef88-40ec-bd20-94a18b2d6214`) showed can queue Yes, reason Ready to queue, queued No, status In progress, and state `ARCHITECTURE`. `Task queue check queued` (`6f753a6c-17b7-4cff-a28e-8d12db7ce806`, task `ebaffdc0-77fa-4d7e-90a8-7515a0a62852`, workflow `dd7cfeb1-9a59-4875-b12a-853b88ac9496`) showed can queue No, reason Already queued or running, queued Yes, queue status Queued, and queue item `f9a21e2d-16f2-4fc6-92b2-b3737556dfa3`. The queue control was unavailable. `Task queue check processed` (`477bf01d-095b-4d0e-add7-a24165242bfc`, task `8327b4a3-d831-4ec7-a157-1477288d3033`, workflow `a4c41ce7-6423-4d4e-9c74-8a0549337ebc`) showed can queue Yes, reason Ready to queue, queued No, queue status Completed, result Waiting for approval, queue item `6e794e1e-4566-44bc-a593-2b7637b253c6`, approval Pending, and state `HUMAN_APPROVAL`. Queueing that task again showed can queue No, queued Yes, queue status Queued, and queue item `4790477d-9967-4c12-8824-ca1cb0a54632`. `Task queue check missing` (`96ece4ee-33f1-4304-876f-cd1e884851ec`, task `b4bf6254-4f01-4267-83f3-f70abe03b4c1`) showed can queue None, reason None, approval None, state No workflow, and workflow None. The queue control was unavailable. `Task recovery check timed out` (`bf89470e-3b27-48c1-be4a-e6e22d52ddfd`, task `abdfb374-90ba-4240-ac7f-d452f1e3454f`, workflow `d87acc1d-f179-4bf6-98da-3e9aafe72ef8`) showed can queue Yes, reason Ready to queue, and state `TASK_CREATED`. `Task execute check finished` (`56e36fb2-18a7-4cc6-b412-f11552c8a368`, task `391ec43c-d9a5-4bb8-aa62-59becb70907f`, workflow `216d1d8f-57d9-4fdb-9e90-972b408cc31f`) showed can queue Yes, approval Approved, and state `COMPLETED`. `Task execute check pending` (`7bc3ba64-5b84-405b-b165-cb68a8efb44e`, task `97787a51-f15d-4668-831a-5c5e097b00d2`, workflow `93690ac5-b8b4-4b02-b453-cb1376ea4677`) showed can queue Yes, approval Pending, and state `HUMAN_APPROVAL`. `Task queue check ui` (`7063490d-f900-4879-b0a3-0a2ce9c72115`, task `090bf55b-6a42-45c1-a1b8-1a964d158563`, workflow `764f60ec-4a3c-4c62-a5f9-1abb1ed3adda`) showed can queue Yes and state `TASK_CREATED`, then can queue No, queued Yes, queue status Queued, and queue item `deb30f24-a095-4c41-bad4-926bd71bc51a`. `Task queue check refresh` (`9d3ad1c7-f2d9-4047-86af-faebfdcbb3c0`, task `a1e4eaa9-495d-489e-97c0-beeca58a3f8f`, workflow `b2adf9ce-0093-4f9b-8eb4-06f5e14ffaa8`) showed can queue Yes, reason Ready to queue, and state `TASK_CREATED`. Refresh kept that status. Queueing that task showed queue status Queued and queue item `202f2818-532b-45cb-87b9-102fc525df84`. Refresh kept queued Yes and queue status Queued. `Task queue check process` (`66ed2377-ae13-42ce-ab92-5f0aa6c58533`, task `bd0f12e8-363f-4afb-8ef8-d3096fa35bdb`, workflow `550dd669-438a-470a-9f70-9dc36b72644a`) showed can queue Yes, then queue status Queued and queue item `9df1b637-cbee-41f5-b81a-a01b5b08c5a6`. After the queue was processed, the created task showed can queue Yes, queued No, queue status Completed, result Waiting for approval, approval Pending, and state `HUMAN_APPROVAL`. The process task showed the same completed queue status. The refresh task showed can queue Yes, queue status Completed, result Waiting for approval, approval Pending, and state `HUMAN_APPROVAL`. `GET /workflows/queue/497dd605-056c-44f5-98cd-84b5eb7667bc` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue/202f2818-532b-45cb-87b9-102fc525df84` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue/9df1b637-cbee-41f5-b81a-a01b5b08c5a6` returned status completed and resultStatus waiting_for_approval. `GET /workflows/5696321f-503b-46dd-8a46-9135d7136217` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/550dd669-438a-470a-9f70-9dc36b72644a` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/764f60ec-4a3c-4c62-a5f9-1abb1ed3adda` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/b75ab653-ef88-40ec-bd20-94a18b2d6214` returned state ARCHITECTURE. `POST /workflows/queue` for workflow `764f60ec-4a3c-4c62-a5f9-1abb1ed3adda` returned status 409 and error `queue_item_active` while that workflow was queued. `POST /workflows/queue` for `missing-workflow` returned status 404 and error `not_found`. `GET /projects/96ece4ee-33f1-4304-876f-cd1e884851ec/tasks/b4bf6254-4f01-4267-83f3-f70abe03b4c1/workflow` returned status 404. `GET /projects/f308bf4b-0db7-4f6e-82f1-88d9e47db183/tasks` returned status pending for the created task and in_progress for the sibling. Agents showed idle resource counts: Architect completed 207, Developer 166, QA 151, and DevOps 317. Projects listed isolated workspaces, and `GET /projects/f308bf4b-0db7-4f6e-82f1-88d9e47db183/workspaces` returned one workspace with 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow queue panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The approval status panel still showed approval Pending and state `HUMAN_APPROVAL` for the refresh task. The execution panel still showed can execute No, reason Workflow execution is waiting for human approval., approval Pending, and state `HUMAN_APPROVAL` for the refresh task. The workflow state panel still showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the refresh task. The status panel still showed status Pending, approval Pending, and state `HUMAN_APPROVAL` for the refresh task. The waiting for approval panel still showed waiting Yes, approval Pending, and state `HUMAN_APPROVAL` for the refresh task. The advance panel still showed can advance No, reason Approval required, next state `DEPLOYMENT`, and state `HUMAN_APPROVAL` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 387 of 387, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueue.ts`
  - `apps/dashboard/src/taskQueue.test.ts`
  - `apps/dashboard/src/TaskQueuePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.86 — Create a selected task workflow from the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now creates a selected project task workflow when that task does not already have a workflow. The panel shows whether creation is available, the creation reason, whether the task has a workflow, approval decision, task status, current state, title, project id, task id, and workflow id. A task without a workflow shows can create Yes and Ready to create. A task that already has a workflow shows can create No and Workflow already exists, and the creation control stays unavailable. A second task on the same project shows its own creation status. Refresh keeps the current creation status. After creation, the panel shows Has workflow Yes, approval Not requested, and state TASK_CREATED.
- Evidence: The Workflows page showed `Select a task to create its workflow.` before a task was selected. `Task create check missing` (`8a293eec-24b8-4939-82c3-111eea737687`, task `ca2285a2-572c-47ec-9d61-e2646f308b33`) showed can create Yes, reason Ready to create, has workflow No, approval None, status Pending, state No workflow, and workflow None. Refresh kept that status. Creating that task showed can create No, reason Workflow already exists, has workflow Yes, approval Not requested, state `TASK_CREATED`, and workflow `47e9ff5f-1df5-49b9-937a-a4169bb35804`. The creation control was then unavailable. Selecting that task again kept the created workflow. The other task on the same project (`8585230c-7cc7-4e25-bac1-7f943caae1f4`, workflow `04aab36d-150a-42f9-9cb0-5d651edd2694`) showed can create No, reason Workflow already exists, has workflow Yes, approval Not requested, status In progress, and state `ARCHITECTURE`. `Task create check created` (`c21ec7cd-b8e8-4220-b0e2-3bbec3b04904`, task `d1090406-5d35-4abc-99ca-c0ef0dfef6e2`, workflow `55090797-97f3-45dc-8058-865c39e023b3`) showed can create No, approval Not requested, and state `TASK_CREATED`. `Task create check pending` (`537e2960-0a98-4f68-ab60-9189ea15c30f`, task `797fee2d-538c-45c2-ab2a-4fa4a170a14f`, workflow `2484d837-db74-4504-9ec2-73aeb3f20f26`) showed can create No, approval Pending, and state `HUMAN_APPROVAL`. `Task create check approved` (`4ad8ebe6-c8bb-4a6e-a117-eac654a2d13c`, task `7c421b99-f68d-4da0-85ea-5d640e9227ca`, workflow `2cf2ef5a-d93f-4185-b9ef-fe2abcf9a581`) showed can create No, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task create check rejected` (`d725d8c7-0b02-4a48-b4a1-ca13c59ca007`, task `fe4ddc63-c2e9-4608-a2f2-7ca08e60ee9c`, workflow `057421de-26f4-44da-8867-8ee50029b6ae`) showed can create No, approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task create check finished` (`a96be40a-b508-42bc-82dc-63522a1c39da`, task `2edb4838-093a-4f75-b945-5776bbb9777c`, workflow `2cc6ea0d-71a9-47d4-b8a2-adee4722c369`) showed can create No, approval Approved, and state `COMPLETED`. `Task recovery check timed out` (`bf89470e-3b27-48c1-be4a-e6e22d52ddfd`, task `abdfb374-90ba-4240-ac7f-d452f1e3454f`, workflow `d87acc1d-f179-4bf6-98da-3e9aafe72ef8`) showed can create No, approval Not requested, and state `TASK_CREATED`. `Task create check ui` (`9338c4fa-d2b4-4d38-9e2d-b65e9e5c84de`, task `68ddb301-40ed-42e6-8bd3-de0b16e8904e`) showed can create Yes and state No workflow, then can create No, has workflow Yes, state `TASK_CREATED`, and workflow `344a23f6-d668-47a9-a548-a261343b905d`. `Task create check refresh` (`2ca6d1af-bc9e-4426-9c0c-d85ff6abb6ff`, task `294604db-eded-438d-b21a-414695e511a2`) showed can create Yes, reason Ready to create, and state No workflow. Refresh kept that status. Creating that task showed can create No, has workflow Yes, state `TASK_CREATED`, and workflow `8c1c08d5-7281-4b3e-a5ba-0935d95c8aaf`. Refresh kept has workflow Yes and state `TASK_CREATED`. `Task create check again` (`d770ca6f-df6b-435b-aa3b-6088407a1344`, task `7d9657bb-a194-4c05-86b5-556d98b21c03`) showed can create Yes, then can create No, state `TASK_CREATED`, and workflow `b8435014-f89d-4aa9-b749-e8e5e1f30a78`. `GET /projects/8a293eec-24b8-4939-82c3-111eea737687/tasks/ca2285a2-572c-47ec-9d61-e2646f308b33/workflow` returned state TASK_CREATED and approvalStatus none after creation. `GET /projects/9338c4fa-d2b4-4d38-9e2d-b65e9e5c84de/tasks/68ddb301-40ed-42e6-8bd3-de0b16e8904e/workflow` returned state TASK_CREATED after creation. `GET /projects/2ca6d1af-bc9e-4426-9c0c-d85ff6abb6ff/tasks/294604db-eded-438d-b21a-414695e511a2/workflow` returned state TASK_CREATED after creation. `GET /projects/d770ca6f-df6b-435b-aa3b-6088407a1344/tasks/7d9657bb-a194-4c05-86b5-556d98b21c03/workflow` returned state TASK_CREATED after creation. `POST /projects/d770ca6f-df6b-435b-aa3b-6088407a1344/tasks/7d9657bb-a194-4c05-86b5-556d98b21c03/workflow` returned status 200 and the existing workflow `b8435014-f89d-4aa9-b749-e8e5e1f30a78`. `POST /projects/missing-project/tasks/missing-task/workflow` returned status 404. `GET /workflows/47e9ff5f-1df5-49b9-937a-a4169bb35804/history` included a created event. `GET /workflows/04aab36d-150a-42f9-9cb0-5d651edd2694` returned state ARCHITECTURE. `GET /projects/8a293eec-24b8-4939-82c3-111eea737687/tasks` returned status pending for the created task and in_progress for the sibling. Agents showed idle resource counts: Architect completed 207, Developer 166, QA 151, and DevOps 317. Projects listed isolated workspaces, and `GET /projects/8a293eec-24b8-4939-82c3-111eea737687/workspaces` returned an empty list because the created workflow has not generated a workspace. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow creation panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The workflow presence panel still showed has workflow Yes, approval Not requested, and state `TASK_CREATED` for the refresh task. The workflow state panel still showed state `TASK_CREATED`, step 1 of 9, and approval Not requested for the refresh task. The execution panel still showed can execute Yes, reason Ready to execute, approval Not requested, and state `TASK_CREATED` for the refresh task. The queue panel still showed can queue Yes, reason Ready to queue, approval Not requested, and state `TASK_CREATED` for the refresh task. The status panel still showed status Pending, approval Not requested, and state `TASK_CREATED` for the refresh task. The approval status panel still showed approval Not requested and state `TASK_CREATED` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 391 of 391, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskCreate.ts`
  - `apps/dashboard/src/taskCreate.test.ts`
  - `apps/dashboard/src/TaskCreatePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.87 — Create and execute a selected task workflow from the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now creates and executes a selected project task workflow when creation or execution is allowed. The panel shows whether creation and execution are available, the reason, whether the task has a workflow, execution status, step count, execution error, approval decision, task status, current state, title, project id, task id, and workflow id. A task without a workflow can be created and executed, and then waits for human approval. An existing created workflow can be executed and then waits for human approval. An approved workflow can be executed and then completes. A workflow waiting for approval, a rejected workflow, a timed-out workflow, and a completed workflow keep the control unavailable. A second task on the same project shows its own status. Refresh keeps the current status. After execution, the panel shows the execution result and the resulting workflow state.
- Evidence: The Workflows page showed `Select a task to create and execute its workflow.` before a task was selected. `Task create execute check missing` (`73814c3a-631c-4f3f-98b7-d2aaa4563c38`, task `2e9c7587-c9b3-4cfd-a9cf-721b64aee5a2`) showed can create and execute Yes, reason Ready to create and execute, has workflow No, execution status None, steps None, execution error None, approval None, status Pending, state No workflow, and workflow None. Refresh kept that status. Creating and executing that task showed can create and execute No, reason Workflow execution is waiting for human approval., has workflow Yes, execution status Waiting for approval, steps 7, approval Pending, state `HUMAN_APPROVAL`, and workflow `f47aa648-fb96-4818-97da-415450c1b358`. The control was then unavailable. The other task on the same project (`60a161ac-5155-4439-b9d9-21a65b32001e`, workflow `4b01079e-7501-41d0-af61-5aec1c73e042`) showed can create and execute Yes, reason Ready to execute, has workflow Yes, status In progress, and state `ARCHITECTURE`. `Task create execute check created` (`752d0cd9-8076-4e5b-9cb6-6beab175619f`, task `c3a0d253-0acb-4495-b9cf-496d9684d6ce`, workflow `1fdaa267-83e5-4171-9b2d-e3bcd138b818`) showed can create and execute Yes, reason Ready to execute, approval Not requested, and state `TASK_CREATED`. `Task create execute check pending` (`b50d3c24-1569-47b9-a188-47037f879283`, task `29ad58e2-6f96-42df-b7d5-65ef26d058dd`, workflow `38837e66-8b36-4adb-9038-47b6df8e74b3`) showed can create and execute No, reason Workflow execution is waiting for human approval., approval Pending, and state `HUMAN_APPROVAL`. The control was unavailable. `Task create execute check approved` (`3bce10bd-dc01-4f66-af68-38342c9c5d64`, task `0324ecd5-e50e-4ae8-9008-723ba12667db`, workflow `f1ec1dc6-1cdd-4cdb-a8a7-68ec26cd6005`) showed can create and execute Yes, approval Approved, status Done, and state `HUMAN_APPROVAL`. `Task create execute check rejected` (`aa020be5-2a50-4cc7-8df1-4d8cd69298af`, task `7fb42368-4d06-4dc4-9ab3-629c194fa218`, workflow `056e5d13-7a36-46c7-a136-1457f1d59283`) showed can create and execute No, reason Workflow execution is stopped until the workflow is recovered., approval Rejected, status Blocked, and state `HUMAN_APPROVAL`. `Task create execute check finished` (`17b39918-5183-452e-b962-fd2adfa07011`, task `fb52f300-a8f6-4427-9ac4-bee4eb7f2a19`, workflow `06decc9c-469b-4098-b5e1-74c263969a45`) showed can create and execute No, reason Workflow execution is already completed., approval Approved, and state `COMPLETED`. `Task recovery check timed out` (`bf89470e-3b27-48c1-be4a-e6e22d52ddfd`, task `abdfb374-90ba-4240-ac7f-d452f1e3454f`, workflow `d87acc1d-f179-4bf6-98da-3e9aafe72ef8`) showed can create and execute No, reason Workflow execution is stopped until the workflow is recovered., and state `TASK_CREATED`. `Task create execute check existing` (`73646a37-6867-4ac8-b4e5-cf80566bb6a0`, task `b6ae283f-708b-4b54-b2b1-8acaae2b7e0e`, workflow `b49fc78d-8e21-4f72-8892-cc357d7cc73e`) showed can create and execute Yes, reason Ready to execute, and state `TASK_CREATED`, then execution status Waiting for approval, steps 7, approval Pending, and state `HUMAN_APPROVAL`. `Task create execute check ui` (`2d0dd4c2-c071-43fd-bd77-25c86154a6df`, task `adb29b3a-4944-40c7-9f94-526971cfa899`) showed can create and execute Yes and state No workflow, then execution status Waiting for approval, steps 7, approval Pending, state `HUMAN_APPROVAL`, and workflow `a8034e83-5bd2-47a8-8076-eaf829e58ddd`. `Task create execute check refresh` (`8eb3911c-ffe7-4469-b823-7f3c3a191082`, task `a4b55a9f-34af-4a9e-84df-640902c6feac`) showed can create and execute Yes, reason Ready to create and execute, and state No workflow. Refresh kept that status. Creating and executing that task showed execution status Waiting for approval, steps 7, approval Pending, state `HUMAN_APPROVAL`, and workflow `a9592293-6a20-43fd-b71a-4d3b8cf6027e`. Refresh kept can create and execute No, approval Pending, and state `HUMAN_APPROVAL`. After approval, the stage timed out before execution continued, and the panel showed can create and execute No, reason Workflow execution is stopped until the workflow is recovered., and approval Approved. The panel also showed the timeout message. After recovery, creating and executing that task showed execution status Completed, steps 2, approval Approved, and state `COMPLETED`. Refresh kept can create and execute No, reason Workflow execution is already completed., approval Approved, and state `COMPLETED`. `GET /projects/73814c3a-631c-4f3f-98b7-d2aaa4563c38/tasks/2e9c7587-c9b3-4cfd-a9cf-721b64aee5a2/workflow` returned state HUMAN_APPROVAL and approvalStatus pending after creation and execution. `GET /workflows/f47aa648-fb96-4818-97da-415450c1b358/history` included a created event and an approval_requested event. `GET /projects/2d0dd4c2-c071-43fd-bd77-25c86154a6df/tasks/adb29b3a-4944-40c7-9f94-526971cfa899/workflow` returned state HUMAN_APPROVAL and approvalStatus pending after creation and execution. `GET /workflows/b49fc78d-8e21-4f72-8892-cc357d7cc73e` returned state HUMAN_APPROVAL and approvalStatus pending after execution. `GET /workflows/4b01079e-7501-41d0-af61-5aec1c73e042` returned state ARCHITECTURE. `GET /workflows/a9592293-6a20-43fd-b71a-4d3b8cf6027e` returned state COMPLETED and approvalStatus approved after execution. `GET /workflows/a9592293-6a20-43fd-b71a-4d3b8cf6027e/history` included timed_out, recovered, and advances to DEPLOYMENT and COMPLETED. `POST /workflows/a9592293-6a20-43fd-b71a-4d3b8cf6027e/execute` returned status 409 and error `workflow_timed_out` while the stage was timed out. `POST /projects/missing-project/tasks/missing-task/workflow` returned status 404. `GET /projects/73814c3a-631c-4f3f-98b7-d2aaa4563c38/tasks` returned status pending for the created task and in_progress for the sibling. Agents showed idle resource counts: Architect completed 211, Developer 170, QA 155, and DevOps 325. Projects listed isolated workspaces, and `GET /projects/73814c3a-631c-4f3f-98b7-d2aaa4563c38/workspaces` returned one workspace with 18 files. `GET /projects/8eb3911c-ffe7-4469-b823-7f3c3a191082/workspaces` returned one workspace with 19 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow creation and execution panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. The creation panel still showed can create No, reason Workflow already exists, has workflow Yes, approval Approved, and state `COMPLETED` for the refresh task. The execution panel still showed can execute No, reason Workflow execution is already completed., approval Approved, and state `COMPLETED` for the refresh task. The completed panel still showed completed Yes, approval Approved, and state `COMPLETED` for the refresh task. The workflow state panel still showed state `COMPLETED`, step 9 of 9, and approval Approved for the refresh task. The status panel still showed status Pending, approval Approved, and state `COMPLETED` for the refresh task. The approval status panel still showed approval Approved and state `COMPLETED` for the refresh task. The workflow presence panel still showed has workflow Yes, approval Approved, and state `COMPLETED` for the refresh task. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 395 of 395, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskCreateExecute.ts`
  - `apps/dashboard/src/taskCreateExecute.test.ts`
  - `apps/dashboard/src/TaskCreateExecutePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.88 — Process the next queued workflow from the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now processes the next queued workflow in submission order when a queued workflow exists. The panel shows whether processing is available, the reason, the queued count, the next queue status, the next queue item, workflow, and task, and the processed status, result, error, queue item, workflow, and task. When queued workflows exist, processing runs the oldest queued item and records the result. Remaining queued items stay available for the next process. When no queued workflow remains, the control is unavailable. Refresh keeps the current queue status. A task that was not queued keeps its own workflow state.
- Evidence: The Workflows page showed can process Yes, reason Ready to process, queued count 4, next status Queued, next queue item `4790477d-9967-4c12-8824-ca1cb0a54632`, next workflow `a4c41ce7-6423-4d4e-9c74-8a0549337ebc`, next task `8327b4a3-d831-4ec7-a157-1477288d3033`, processed status None, processed result None, processed error None, processed queue item None, processed workflow None, and processed task None. Refresh kept that status. The related queue panel processed that oldest item, which completed with result waiting_for_approval. Refresh then showed can process Yes, queued count 3, next queue item `ffca614e-4f56-4dd6-99e6-7d673efc5483`, next workflow `a7768b26-8fa7-4a5f-8134-db6e03343f69`, and next task `3f2cda8b-eee1-4eb8-bdf3-a06770907fe9`. Processing the next queued workflow showed processed status Completed, processed result Waiting for approval, processed error None, processed queue item `ffca614e-4f56-4dd6-99e6-7d673efc5483`, processed workflow `a7768b26-8fa7-4a5f-8134-db6e03343f69`, processed task `3f2cda8b-eee1-4eb8-bdf3-a06770907fe9`, can process Yes, queued count 2, next queue item `911a5466-4736-4ce4-88f1-8c5618b7951c`, next workflow `fe406a94-32d9-4085-95bd-df18222ecf24`, and next task `f96e7d5a-21d4-4bda-81b9-a4a35e97759f`. Refresh kept queued count 2 and next queue item `911a5466-4736-4ce4-88f1-8c5618b7951c`. Processing the next queued workflow then showed processed status Completed, processed result Waiting for approval, processed queue item `911a5466-4736-4ce4-88f1-8c5618b7951c`, processed workflow `fe406a94-32d9-4085-95bd-df18222ecf24`, processed task `f96e7d5a-21d4-4bda-81b9-a4a35e97759f`, queued count 1, next queue item `0c9acd31-f27a-4d01-be6f-25367d68ae4c`, next workflow `1eff21fc-4d60-47bf-93c2-f32ebd6a0177`, and next task `c0609c4e-d1be-4ed9-91f1-0029dc52f14a`. Processing the last queued workflow showed processed status Completed, processed result Waiting for approval, processed queue item `0c9acd31-f27a-4d01-be6f-25367d68ae4c`, processed workflow `1eff21fc-4d60-47bf-93c2-f32ebd6a0177`, processed task `c0609c4e-d1be-4ed9-91f1-0029dc52f14a`, can process No, reason No queued workflow, queued count 0, next status None, and the control unavailable. Refresh kept can process No, reason No queued workflow, queued count 0, and processed fields None. `Task queue process check first` (`11057b27-3615-4c20-9489-ec90292b8fcf`, task `3f2cda8b-eee1-4eb8-bdf3-a06770907fe9`, workflow `a7768b26-8fa7-4a5f-8134-db6e03343f69`) was queued as `ffca614e-4f56-4dd6-99e6-7d673efc5483`. `Task queue process check second` (`b981f091-9778-4927-861c-c4a6f73ed831`, task `f96e7d5a-21d4-4bda-81b9-a4a35e97759f`, workflow `fe406a94-32d9-4085-95bd-df18222ecf24`) was queued as `911a5466-4736-4ce4-88f1-8c5618b7951c`. `Task queue process check third` (`d0c210eb-4797-4dcb-8de4-2e5eff930f8e`, task `c0609c4e-d1be-4ed9-91f1-0029dc52f14a`, workflow `1eff21fc-4d60-47bf-93c2-f32ebd6a0177`) was queued as `0c9acd31-f27a-4d01-be6f-25367d68ae4c`. `GET /workflows/a7768b26-8fa7-4a5f-8134-db6e03343f69` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/1eff21fc-4d60-47bf-93c2-f32ebd6a0177` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/fe406a94-32d9-4085-95bd-df18222ecf24` returned state TASK_CREATED before it was processed. `GET /workflows/11aa95c9-a847-4c8d-9e5d-41f6533f4b30` returned state ARCHITECTURE for the sibling task. `GET /projects/98f82711-5538-42bf-a265-fb15d4b17a3d/tasks/f9c2400a-b987-4bfd-afc0-1215d1f62c41/workflow` returned status 404. `POST /workflows/queue` for a missing workflow returned status 404 and error `not_found`. Queueing `a7768b26-8fa7-4a5f-8134-db6e03343f69` again while it was queued returned status 409 and error `queue_item_active`. `POST /workflows/queue/process` with `{ "all": false }` returned status 200 and an empty processed list after the queue was empty. `GET /workflows/queue` then showed the processed items as completed with result waiting_for_approval. The related queue panel showed Completed for the first, second, and third process fixtures after refresh. The task queue panel showed can queue Yes, queue status Completed, result Waiting for approval, queue item `ffca614e-4f56-4dd6-99e6-7d673efc5483`, approval Pending, and state `HUMAN_APPROVAL` for the first processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The execution panel showed can execute No, reason Workflow execution is waiting for human approval., approval Pending, and state `HUMAN_APPROVAL` for the first processed task. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for that task. The approval status panel showed approval Pending and state `HUMAN_APPROVAL` for that task. Agents showed idle resource counts: Architect completed 214, Developer 173, QA 158, and DevOps 331. `GET /projects/11057b27-3615-4c20-9489-ec90292b8fcf/workspaces` returned one workspace with 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the next queued workflow processing panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 399 of 399, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueProcess.ts`
  - `apps/dashboard/src/taskQueueProcess.test.ts`
  - `apps/dashboard/src/TaskQueueProcessPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.89 — Process all queued workflows from the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now processes every queued workflow in submission order when a queued workflow exists. The panel shows whether processing is available, the reason, the queued count, the next queue status, the next queue item, workflow, and task, and the processed count, last processed status, result, error, queue item, workflow, and task. When queued workflows exist, processing runs every queued item and records the last result. When no queued workflow remains, the control is unavailable. Refresh keeps the current queue status. A task that was not queued keeps its own workflow state.
- Evidence: The Workflows page showed can process Yes, reason Ready to process, queued count 2, next status Queued, next queue item `bf9e6f7b-c54a-44d3-b3ee-68544a77d754`, next workflow `36987af2-ed8b-4460-99e3-4c22fbc6ca14`, next task `740f1e16-89cf-477d-9b32-827551732b37`, processed count None, processed status None, processed result None, processed error None, processed queue item None, processed workflow None, and processed task None. Refresh kept that status. Processing every queued workflow showed processed count 2, processed status Completed, processed result Waiting for approval, processed error None, processed queue item `292b96bb-d980-4094-a138-f5711db35c93`, processed workflow `4089d53f-4bee-494e-bec0-eadcee0234a4`, processed task `761d0923-d456-4f28-a7a0-a66b865162b7`, can process No, reason No queued workflow, queued count 0, and the control unavailable. Refresh kept can process No, reason No queued workflow, queued count 0, and processed fields None. `Task queue process all check first` (`bd0df943-6c25-4d72-953d-9eefb06385de`, task `740f1e16-89cf-477d-9b32-827551732b37`, workflow `36987af2-ed8b-4460-99e3-4c22fbc6ca14`) was queued as `bf9e6f7b-c54a-44d3-b3ee-68544a77d754`. `Task queue process all check second` (`eeddd34c-e00b-4977-aab4-3a9e3db92b1f`, task `761d0923-d456-4f28-a7a0-a66b865162b7`, workflow `4089d53f-4bee-494e-bec0-eadcee0234a4`) was queued as `292b96bb-d980-4094-a138-f5711db35c93`. After a second batch was queued, refresh showed can process Yes, queued count 2, next queue item `cdf8d80f-a035-4e83-b2a1-dd1862f0151e`, next workflow `c6c4330f-49c5-4056-b04e-b3ba3736895b`, and next task `320568d1-1f35-4f64-b788-d58bf583467b`. Processing every queued workflow then showed processed count 2, processed status Completed, processed result Waiting for approval, processed queue item `1a4800e9-71bd-4cdd-adc6-827b7982d2b7`, processed workflow `dcce6f4d-f90d-4101-86f5-192a31859fd9`, processed task `b20c9f0a-f3a4-40fe-8cf4-586462de41d8`, can process No, and queued count 0. `Task queue process all check third` (`949c09c7-a0c5-4cb5-9e57-e8ae6d48f2d4`, task `320568d1-1f35-4f64-b788-d58bf583467b`, workflow `c6c4330f-49c5-4056-b04e-b3ba3736895b`) was queued as `cdf8d80f-a035-4e83-b2a1-dd1862f0151e`. `Task queue process all check fourth` (`2185c5d3-a367-4485-bff6-09b8699bc7b6`, task `b20c9f0a-f3a4-40fe-8cf4-586462de41d8`, workflow `dcce6f4d-f90d-4101-86f5-192a31859fd9`) was queued as `1a4800e9-71bd-4cdd-adc6-827b7982d2b7`. `GET /workflows/36987af2-ed8b-4460-99e3-4c22fbc6ca14` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/4089d53f-4bee-494e-bec0-eadcee0234a4` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/c6c4330f-49c5-4056-b04e-b3ba3736895b` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/dcce6f4d-f90d-4101-86f5-192a31859fd9` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/bf9e6f7b-c54a-44d3-b3ee-68544a77d754` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue/292b96bb-d980-4094-a138-f5711db35c93` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue/cdf8d80f-a035-4e83-b2a1-dd1862f0151e` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue/1a4800e9-71bd-4cdd-adc6-827b7982d2b7` returned status completed and resultStatus waiting_for_approval. `GET /workflows/c9ce5773-2cb1-41b2-aa2f-bf6c9c78c420` returned state ARCHITECTURE for the sibling task. `GET /projects/51c88309-620b-4fbc-b460-3de1393065e6/tasks/ed000ff8-95b7-43bb-8f04-5d886242e79a/workflow` returned status 404. `POST /workflows/queue/process` with `{ "all": true }` returned an empty processed list after the queue was empty. The related queue panel showed Completed for the first, second, third, and fourth process-all fixtures after refresh. The next queued workflow processing panel showed can process No, reason No queued workflow, queued count 0, and the control unavailable after refresh. The task queue panel showed can queue Yes, queue status Completed, result Waiting for approval, queue item `bf9e6f7b-c54a-44d3-b3ee-68544a77d754`, approval Pending, and state `HUMAN_APPROVAL` for the first processed task. The second processed task showed queue status Completed, result Waiting for approval, queue item `292b96bb-d980-4094-a138-f5711db35c93`, approval Pending, and state `HUMAN_APPROVAL`. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The execution panel showed can execute No, reason Workflow execution is waiting for human approval., approval Pending, and state `HUMAN_APPROVAL` for the first processed task. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the second processed task. The approval status panel showed approval Pending and state `HUMAN_APPROVAL` for the third processed task. Agents showed idle resource counts: Architect completed 218, Developer 177, QA 162, and DevOps 339. `GET /projects/bd0df943-6c25-4d72-953d-9eefb06385de/workspaces` returned one workspace with 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the all queued workflow processing panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 403 of 403, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueProcessAll.ts`
  - `apps/dashboard/src/taskQueueProcessAll.test.ts`
  - `apps/dashboard/src/TaskQueueProcessAllPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.90 — Show whether any workflow is queued on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether any workflow is queued. The panel shows whether a workflow is queued, the reason, the queued count, the running count, and the next queue status, item, workflow, and task. An empty queue reports that no workflow is queued. Queued workflows report that workflows are queued and identify the next item. Refresh keeps the current queue status. After queued workflows are processed, the panel reports the remaining queue and then reports that no workflow is queued.
- Evidence: The Workflows page showed queued No, reason No workflow is queued, queued count 0, running count 0, next status None, next queue item None, next workflow None, and next task None. Refresh kept that status. After two workflows were queued, refresh showed queued Yes, reason Workflows are queued, queued count 2, running count 0, next status Queued, next queue item `a57427a3-1f2a-425e-b42b-d16f52b076d1`, next workflow `cfa20da4-a5a1-4836-9c92-a512fd503558`, and next task `526c6f55-12b6-46ef-9716-7d1ccdd47bc6`. Refresh kept that status. After the next queued workflow was processed, refresh showed queued Yes, queued count 1, next queue item `53ee7e8a-19c8-4416-a819-cbcada84da15`, next workflow `154ad7eb-24f5-48a2-b13d-3da7c15a4ee3`, and next task `7a8a4809-c7d9-44ee-9203-5231d44f1cef`. After the remaining queued workflow was processed, refresh showed queued No, reason No workflow is queued, queued count 0, running count 0, and next fields None. `Task queue presence check first` (`38494bb2-8487-4f4e-87ee-58181a8871e1`, task `526c6f55-12b6-46ef-9716-7d1ccdd47bc6`, workflow `cfa20da4-a5a1-4836-9c92-a512fd503558`) was queued as `a57427a3-1f2a-425e-b42b-d16f52b076d1`. `Task queue presence check second` (`195f06c7-99d1-4989-93e1-761f98f95c2f`, task `7a8a4809-c7d9-44ee-9203-5231d44f1cef`, workflow `154ad7eb-24f5-48a2-b13d-3da7c15a4ee3`) was queued as `53ee7e8a-19c8-4416-a819-cbcada84da15`. `GET /workflows/cfa20da4-a5a1-4836-9c92-a512fd503558` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/154ad7eb-24f5-48a2-b13d-3da7c15a4ee3` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/a57427a3-1f2a-425e-b42b-d16f52b076d1` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue/53ee7e8a-19c8-4416-a819-cbcada84da15` returned status completed and resultStatus waiting_for_approval. `GET /workflows/2adfc428-1f94-4058-82d6-095e889079cb` returned state ARCHITECTURE for the sibling task. `GET /projects/cb632bfd-4c6a-4570-9d58-9f005eeca545/tasks/daaad91b-99df-4ce2-8e99-70611b8a3540/workflow` returned status 404. The task queue panel showed can queue Yes, queue status Completed, result Waiting for approval, queue item `a57427a3-1f2a-425e-b42b-d16f52b076d1`, approval Pending, and state `HUMAN_APPROVAL` for the first processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The execution panel showed can execute No, reason Workflow execution is waiting for human approval., approval Pending, and state `HUMAN_APPROVAL` for the first processed task. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the second processed task. The next queued workflow processing panel showed processed status Completed, processed result Waiting for approval, and the processed queue items for both workflows. Agents showed idle resource counts: Architect completed 220, Developer 179, QA 164, and DevOps 343. `GET /projects/38494bb2-8487-4f4e-87ee-58181a8871e1/workspaces` returned one workspace with 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the queued workflow presence panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 407 of 407, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueuePresence.ts`
  - `apps/dashboard/src/taskQueuePresence.test.ts`
  - `apps/dashboard/src/TaskQueuePresencePanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.91 — Show whether any workflow queue item is running on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether any workflow queue item is running. The panel shows whether a queue item is running, the reason, the running count, the queued count, and the running status, queue item, workflow, and task. An idle queue reports that no workflow queue item is running. A queued item that has not started still reports that no queue item is running. While a queued workflow is processing, the panel reports the running queue item. After processing finishes, the panel reports that no workflow queue item is running. Refresh keeps the current queue status.
- Evidence: The Workflows page showed running No, reason No workflow queue item is running, running count 0, queued count 0, running status None, running queue item None, running workflow None, and running task None. Refresh kept that status. After one workflow was queued, refresh showed running No, reason No workflow queue item is running, running count 0, queued count 1, and running fields None. Refresh kept that status. While that queued workflow was processing, refresh showed running Yes, reason A workflow queue item is running, running count 1, queued count 0, running status Running, running queue item `096ca87d-fb17-472d-abe8-60e38206f06f`, running workflow `5bc074ce-71ae-48b4-a394-787a59fe12d3`, and running task `bb6fc333-ce4a-4235-87a5-8d315924b429`. After processing finished, refresh showed running No, reason No workflow queue item is running, running count 0, queued count 0, and running fields None. `Task queue running check queued` (`abf20f23-d8c4-4622-a566-8e1dddbf4209`, task `bb6fc333-ce4a-4235-87a5-8d315924b429`, workflow `5bc074ce-71ae-48b4-a394-787a59fe12d3`) was queued as `096ca87d-fb17-472d-abe8-60e38206f06f`. `GET /workflows/5bc074ce-71ae-48b4-a394-787a59fe12d3` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/096ca87d-fb17-472d-abe8-60e38206f06f` returned status completed and resultStatus waiting_for_approval. `GET /workflows/e9d87c5a-3b45-46bb-8ccf-87fd69839a77` returned state ARCHITECTURE for the sibling task. `GET /projects/8e5f3804-687e-4e2a-b64a-e93698611af9/tasks/2708b25e-6dbd-4d26-a4a8-3bdeaf01ec1f/workflow` returned status 404. The next queued workflow processing panel showed processed status Completed, processed result Waiting for approval, processed queue item `096ca87d-fb17-472d-abe8-60e38206f06f`, processed workflow `5bc074ce-71ae-48b4-a394-787a59fe12d3`, and processed task `bb6fc333-ce4a-4235-87a5-8d315924b429`. The queued workflow presence panel showed queued No, reason No workflow is queued, queued count 0, and running count 0 after processing. The task queue panel showed can queue Yes, queue status Completed, result Waiting for approval, queue item `096ca87d-fb17-472d-abe8-60e38206f06f`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The execution panel showed can execute No, reason Workflow execution is waiting for human approval., approval Pending, and state `HUMAN_APPROVAL` for the processed task. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. Agents showed idle resource counts: Architect completed 221, Developer 180, QA 165, and DevOps 345. `GET /projects/abf20f23-d8c4-4622-a566-8e1dddbf4209/workspaces` returned one workspace with 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the running workflow queue status panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 411 of 411, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueRunning.ts`
  - `apps/dashboard/src/taskQueueRunning.test.ts`
  - `apps/dashboard/src/TaskQueueRunningPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.92 — Show whether any workflow queue item has completed on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether any workflow queue item has completed. The panel shows whether a queue item has completed, the reason, the completed count, the failed count, the queued count, and the latest completed status, result, queue item, workflow, and task. Completed queue items report that workflow queue items have completed and identify the latest completed item. A queued item that has not finished does not increase the completed count. After processing finishes, the completed count increases and the latest completed item updates. Refresh keeps the current queue status.
- Evidence: The Workflows page showed completed Yes, reason Workflow queue items have completed, completed count 20, failed count 0, queued count 0, completed status Completed, completed result Waiting for approval, completed queue item `096ca87d-fb17-472d-abe8-60e38206f06f`, completed workflow `5bc074ce-71ae-48b4-a394-787a59fe12d3`, and completed task `bb6fc333-ce4a-4235-87a5-8d315924b429`. Refresh kept that status. After one workflow was queued, refresh showed completed Yes, completed count 20, failed count 0, queued count 1, and the same latest completed item. Refresh kept that status. After that queued workflow was processed, refresh showed completed Yes, completed count 21, failed count 0, queued count 0, completed status Completed, completed result Waiting for approval, completed queue item `883a4e2a-0995-4984-9e0a-1146041da305`, completed workflow `9c972649-82a8-4c4f-9d7d-63c0619f4fcd`, and completed task `2509720b-6ebf-48de-9a87-13741e73445a`. Refresh kept that status. `Task queue completed check queued` (`cbed1474-f62a-4a86-b77c-9cde0baa8216`, task `2509720b-6ebf-48de-9a87-13741e73445a`, workflow `9c972649-82a8-4c4f-9d7d-63c0619f4fcd`) was queued as `883a4e2a-0995-4984-9e0a-1146041da305`. `GET /workflows/9c972649-82a8-4c4f-9d7d-63c0619f4fcd` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/883a4e2a-0995-4984-9e0a-1146041da305` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 21 completed items, 0 failed items, and 0 queued items after processing. `GET /workflows/ce23c6e4-6aaa-4f69-8732-65264a5498ac` returned state ARCHITECTURE for the sibling task. `GET /projects/ab0d1f6e-0171-4fcb-b803-4f4c991e788c/tasks/7d5b509c-05b0-4bd4-b2b3-761275465468/workflow` returned status 404. The next queued workflow processing panel showed processed status Completed, processed result Waiting for approval, processed queue item `883a4e2a-0995-4984-9e0a-1146041da305`, processed workflow `9c972649-82a8-4c4f-9d7d-63c0619f4fcd`, and processed task `2509720b-6ebf-48de-9a87-13741e73445a`. The running workflow queue status panel showed running No, running count 0, and queued count 0 after processing. The task queue panel showed can queue Yes, queue status Completed, result Waiting for approval, queue item `883a4e2a-0995-4984-9e0a-1146041da305`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The execution panel showed can execute No, reason Workflow execution is waiting for human approval., approval Pending, and state `HUMAN_APPROVAL` for the processed task. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. Agents showed idle resource counts: Architect completed 222, Developer 181, QA 166, and DevOps 347. `GET /projects/cbed1474-f62a-4a86-b77c-9cde0baa8216/workspaces` returned one workspace with 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the completed workflow queue status panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 415 of 415, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueCompleted.ts`
  - `apps/dashboard/src/taskQueueCompleted.test.ts`
  - `apps/dashboard/src/TaskQueueCompletedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.93 — Show whether any workflow queue item has failed on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether any workflow queue item has failed. The panel shows whether a queue item has failed, the reason, the failed count, the completed count, the queued count, and the latest failed status, result, error, queue item, workflow, and task. When no queue item has failed, the panel reports that no workflow queue item has failed. A queued item that has not finished does not increase the failed count. After a queued workflow fails, the failed count increases and the latest failed item, result, and error are shown. Refresh keeps the current queue status.
- Evidence: The Workflows page showed failed No, reason No workflow queue item has failed, failed count 0, completed count 21, queued count 0, failed status None, failed result None, failed error None, failed queue item None, failed workflow None, and failed task None. Refresh kept that status. After one workflow was queued, refresh showed failed No, failed count 0, completed count 21, queued count 1, and failed fields None. Refresh kept that status. The queued workflow `14140637-7781-4163-8182-9ca783ae3138` was at DEVELOPMENT without a successful Architect Agent run. Processing it recorded queue item `5dedd06e-4795-4b07-92d7-2557ca6f6de9` as failed. The process request returned status 502 because a processed item failed, and the next queued workflow processing panel showed the processing error. After processing, refresh showed failed Yes, reason Workflow queue items have failed, failed count 1, completed count 21, queued count 0, failed status Failed, failed result Failed, failed error A successful Architect Agent run is required., failed queue item `5dedd06e-4795-4b07-92d7-2557ca6f6de9`, failed workflow `14140637-7781-4163-8182-9ca783ae3138`, and failed task `b082f2b9-ec6d-48e4-a7d8-23f8e7ffc4e7`. Refresh kept that status. `Task queue failed check failed` (`b9140fbc-0846-43c5-bdb6-485081f0cdb9`, task `b082f2b9-ec6d-48e4-a7d8-23f8e7ffc4e7`, workflow `14140637-7781-4163-8182-9ca783ae3138`) was queued as `5dedd06e-4795-4b07-92d7-2557ca6f6de9`. `GET /workflows/14140637-7781-4163-8182-9ca783ae3138` returned state DEVELOPMENT and approvalStatus none after processing. `GET /workflows/queue/5dedd06e-4795-4b07-92d7-2557ca6f6de9` returned status failed, resultStatus failed, and error `A successful Architect Agent run is required.`. `GET /workflows/queue` returned 21 completed items, 1 failed item, and 0 queued items after processing. `GET /workflows/0f93b8a3-eaf3-4374-bd7e-b06857f09361` returned state ARCHITECTURE for the sibling task. `GET /projects/7cd65de8-e88b-44d9-8d96-13e74695190f/tasks/b2ff0401-075b-42a5-89ef-42fc15f20b96/workflow` returned status 404. The completed workflow queue status panel showed completed Yes, completed count 21, failed count 1, and queued count 0. The task queue panel showed can queue Yes, queue status Failed, result Failed, queue error A successful Architect Agent run is required., queue item `5dedd06e-4795-4b07-92d7-2557ca6f6de9`, approval Not requested, and state `DEVELOPMENT` for the failed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `DEVELOPMENT`, step 3 of 9, and approval Not requested for the failed task. Agents showed idle resource counts: Architect completed 222, Developer 182, QA 166, and DevOps 347. `GET /projects/b9140fbc-0846-43c5-bdb6-485081f0cdb9/workspaces` returned no workspaces. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the failed workflow queue status panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 419 of 419, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueFailed.ts`
  - `apps/dashboard/src/taskQueueFailed.test.ts`
  - `apps/dashboard/src/TaskQueueFailedPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.94 — Show the latest workflow queue item on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the latest workflow queue item. The panel shows whether a queue item is recorded, the reason, the item count, and the latest status, result, error, queue item, workflow, task, and project. The latest item is the recorded item with the most recent update. When no queue item is recorded, the panel reports that no workflow queue item is recorded. Queueing a workflow makes that item the latest item. After that item is processed, the latest status and result update to the processed item. Refresh keeps the current latest item.
- Evidence: The Workflows page showed has item Yes, reason A workflow queue item is recorded, item count 22, latest status Failed, latest result Failed, latest error A successful Architect Agent run is required., latest queue item `5dedd06e-4795-4b07-92d7-2557ca6f6de9`, latest workflow `14140637-7781-4163-8182-9ca783ae3138`, latest task `b082f2b9-ec6d-48e4-a7d8-23f8e7ffc4e7`, and latest project `b9140fbc-0846-43c5-bdb6-485081f0cdb9`. Refresh kept that status. After one workflow was queued, refresh showed has item Yes, item count 23, latest status Queued, latest result None, latest error None, latest queue item `b6136255-0d17-485f-bfa5-50631e242e04`, latest workflow `50096041-54e2-488c-96bd-b055dab98e75`, latest task `bff8ea78-0e67-49c8-aad0-e7b3ac1c2130`, and latest project `f4bc28f7-5176-4f9c-96bf-8cc41a79825e`. Refresh kept that status. After processing, refresh showed latest status Completed, latest result Waiting for approval, latest error None, and the same latest queue item, workflow, task, and project. Refresh kept that status. `Task queue latest check queued` (`f4bc28f7-5176-4f9c-96bf-8cc41a79825e`, task `bff8ea78-0e67-49c8-aad0-e7b3ac1c2130`, workflow `50096041-54e2-488c-96bd-b055dab98e75`) was queued as `b6136255-0d17-485f-bfa5-50631e242e04`. `GET /workflows/50096041-54e2-488c-96bd-b055dab98e75` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/b6136255-0d17-485f-bfa5-50631e242e04` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 23 items, including 22 completed items and 1 failed item. `GET /workflows/ea1bf654-615c-47f9-94d9-d649c4ce47da` returned state ARCHITECTURE for the sibling task. `GET /projects/e8aee9e6-0b90-43ab-91f4-153078af556a/tasks/6ff48b4f-cb95-4cb8-8a88-345a1d3fb3f6/workflow` returned status 404. The completed workflow queue status panel showed completed Yes, completed count 22, failed count 1, queued count 0, and completed queue item `b6136255-0d17-485f-bfa5-50631e242e04`. The failed workflow queue status panel showed failed Yes, failed count 1, completed count 22, and failed queue item `5dedd06e-4795-4b07-92d7-2557ca6f6de9`. The queued workflow presence panel showed queued No and queued count 0. The running workflow queue status panel showed running No and running count 0. The task queue panel showed can queue Yes, queue status Completed, result Waiting for approval, queue item `b6136255-0d17-485f-bfa5-50631e242e04`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. The task status panel showed status Pending and state `HUMAN_APPROVAL`. Agents showed idle resource counts: Architect completed 223, Developer 183, QA 167, and DevOps 349. `GET /projects/f4bc28f7-5176-4f9c-96bf-8cc41a79825e/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the latest workflow queue item panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 423 of 423, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueLatest.ts`
  - `apps/dashboard/src/taskQueueLatest.test.ts`
  - `apps/dashboard/src/TaskQueueLatestPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.95 — Show the oldest workflow queue item on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the oldest workflow queue item. The panel shows whether a queue item is recorded, the reason, the item count, and the oldest status, result, error, queue item, workflow, task, and project. The oldest item is the recorded item with the earliest creation time. When no queue item is recorded, the panel reports that no workflow queue item is recorded. Queueing a newer workflow increases the item count and leaves the oldest item unchanged. Processing that newer item also leaves the oldest item unchanged. Refresh keeps the current oldest item.
- Evidence: The Workflows page showed has item Yes, reason A workflow queue item is recorded, item count 23, oldest status Completed, oldest result Waiting for approval, oldest error None, oldest queue item `5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`, oldest workflow `ea9e0cd0-0ab0-4c0b-8e23-ac826a6d9a1a`, oldest task `545ba09e-194c-42e5-844b-a5b059863924`, and oldest project `6c0af10a-6eff-4b69-95e3-e48d1a3b6165`. Refresh kept that status. After one newer workflow was queued, refresh showed item count 24 and the same oldest queue item, workflow, task, project, status, and result. Refresh kept that status. After processing, refresh showed item count 24 and the same oldest item. Refresh kept that status. `Task queue oldest check queued` (`88522c35-868f-406f-96eb-322d680d8e67`, task `7a14eea6-ee1b-4953-951d-b5f4b2a59fde`, workflow `40531b8d-c6ec-4e86-9776-edd2ef520924`) was queued as `19e6f13e-3cf5-41f9-9e9d-75948a1f6977`. `GET /workflows/40531b8d-c6ec-4e86-9776-edd2ef520924` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/19e6f13e-3cf5-41f9-9e9d-75948a1f6977` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue/5f97d390-d60d-4e76-9fa2-1ac6cd91e47a` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 24 items, including 23 completed items and 1 failed item, and the earliest created item remained `5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`. `GET /workflows/ec6df979-e569-450d-9b81-f6e9b1498aa4` returned state ARCHITECTURE for the sibling task. `GET /projects/cdefcad7-1c22-4b34-9846-0075eedf46d6/tasks/4fb76356-2902-4234-a29a-2137b81f9c76/workflow` returned status 404. The latest workflow queue item panel showed item count 24, latest status Completed, latest result Waiting for approval, and latest queue item `19e6f13e-3cf5-41f9-9e9d-75948a1f6977`. The completed workflow queue status panel showed completed Yes, completed count 23, failed count 1, queued count 0, and completed queue item `19e6f13e-3cf5-41f9-9e9d-75948a1f6977`. The failed workflow queue status panel showed failed Yes, failed count 1, and completed count 23. The queued workflow presence panel showed queued No and queued count 0. The running workflow queue status panel showed running No and running count 0. The task queue panel showed can queue Yes, queue status Completed, result Waiting for approval, queue item `19e6f13e-3cf5-41f9-9e9d-75948a1f6977`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 224, Developer 184, QA 168, and DevOps 351. `GET /projects/88522c35-868f-406f-96eb-322d680d8e67/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the oldest workflow queue item panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 427 of 427, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueOldest.ts`
  - `apps/dashboard/src/taskQueueOldest.test.ts`
  - `apps/dashboard/src/TaskQueueOldestPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.96 — Show the workflow queue item count on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the workflow queue item count. The panel shows whether queue items are recorded, the reason, and the total, queued, running, completed, and failed counts. When no queue item is recorded, the panel reports that no workflow queue item is recorded. Queueing a workflow increases the total count and the queued count. After that item is processed, the queued count decreases and the completed count increases. Refresh keeps the current counts.
- Evidence: The Workflows page showed has items Yes, reason Workflow queue items are recorded, item count 24, queued count 0, running count 0, completed count 23, and failed count 1. Refresh kept those counts. After one workflow was queued, refresh showed item count 25, queued count 1, running count 0, completed count 23, and failed count 1. Refresh kept those counts. After processing, refresh showed item count 25, queued count 0, running count 0, completed count 24, and failed count 1. Refresh kept those counts. `Task queue count check queued` (`eb34f3f3-0040-49cc-bd0f-e85a4063bce3`, task `8babad9b-4c2e-406e-ae4b-d72e0271ac49`, workflow `18ed1bd0-50ce-43a4-a600-7f804ac95d91`) was queued as `f3712a25-8d38-4e53-b624-7d108597c9b5`. `GET /workflows/18ed1bd0-50ce-43a4-a600-7f804ac95d91` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/f3712a25-8d38-4e53-b624-7d108597c9b5` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 25 items, including 24 completed items and 1 failed item. `GET /workflows/5f283fe5-a049-4346-85fe-995311290175` returned state ARCHITECTURE for the sibling task. `GET /projects/778950a4-c1e1-4325-8050-94123677ff6e/tasks/0faffeb6-5dca-4bc0-9572-7a80058994e2/workflow` returned status 404. The latest workflow queue item panel showed item count 25, latest status Completed, latest result Waiting for approval, and latest queue item `f3712a25-8d38-4e53-b624-7d108597c9b5`. The oldest workflow queue item panel showed item count 25 and oldest queue item `5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`. The completed workflow queue status panel showed completed Yes, completed count 24, failed count 1, queued count 0, and completed queue item `f3712a25-8d38-4e53-b624-7d108597c9b5`. The failed workflow queue status panel showed failed Yes, failed count 1, and completed count 24. The queued workflow presence panel showed queued No and queued count 0. The running workflow queue status panel showed running No and running count 0. The task queue panel showed can queue Yes, queue status Completed, result Waiting for approval, queue item `f3712a25-8d38-4e53-b624-7d108597c9b5`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 225, Developer 185, QA 169, and DevOps 353. `GET /projects/eb34f3f3-0040-49cc-bd0f-e85a4063bce3/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the workflow queue item count panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 431 of 431, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueCount.ts`
  - `apps/dashboard/src/taskQueueCount.test.ts`
  - `apps/dashboard/src/TaskQueueCountPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.97 — Show whether the workflow queue is empty on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether the workflow queue is empty. The panel shows whether the queue is empty, the reason, and the total, queued, running, completed, and failed counts. The queue is empty when no queue item is queued or running. Completed and failed items do not keep the queue from being empty. Queueing a workflow reports that the queue is not empty. After that item is processed, the queue is empty again. Refresh keeps the current empty status.
- Evidence: The Workflows page showed empty Yes, reason The workflow queue is empty, item count 25, queued count 0, running count 0, completed count 24, and failed count 1. Refresh kept that status. After one workflow was queued, refresh showed empty No, reason The workflow queue is not empty, item count 26, queued count 1, running count 0, completed count 24, and failed count 1. Refresh kept that status. After processing, refresh showed empty Yes, reason The workflow queue is empty, item count 26, queued count 0, running count 0, completed count 25, and failed count 1. Refresh kept that status. `Task queue empty check queued` (`84b79d25-4608-42f4-979e-b81ddb16eea4`, task `8381d4f1-1f2c-4126-8931-03fbc729ab31`, workflow `b2d376ed-9595-4203-b4e6-5eb4c67fe779`) was queued as `e8a2c6b6-3a6d-4127-a648-90919c1f35d8`. `GET /workflows/b2d376ed-9595-4203-b4e6-5eb4c67fe779` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/e8a2c6b6-3a6d-4127-a648-90919c1f35d8` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 26 items, including 25 completed items and 1 failed item. `GET /workflows/91915578-2cf8-4fa8-a349-c445f2a09157` returned state ARCHITECTURE for the sibling task. `GET /projects/d9af0f02-b667-4ad9-8a19-60ff082248de/tasks/181ac878-541a-491b-aa0e-520fba60ce67/workflow` returned status 404. The workflow queue item count panel showed item count 26, queued count 0, running count 0, completed count 25, and failed count 1. The latest workflow queue item panel showed item count 26, latest status Completed, latest result Waiting for approval, and latest queue item `e8a2c6b6-3a6d-4127-a648-90919c1f35d8`. The completed workflow queue status panel showed completed Yes, completed count 25, failed count 1, queued count 0, and completed queue item `e8a2c6b6-3a6d-4127-a648-90919c1f35d8`. The failed workflow queue status panel showed failed Yes, failed count 1, and completed count 25. The queued workflow presence panel showed queued No and queued count 0. The running workflow queue status panel showed running No and running count 0. The task queue panel showed can queue Yes, queue status Completed, result Waiting for approval, queue item `e8a2c6b6-3a6d-4127-a648-90919c1f35d8`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 226, Developer 186, QA 170, and DevOps 355. `GET /projects/84b79d25-4608-42f4-979e-b81ddb16eea4/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the workflow queue empty status panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 436 of 436, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueEmpty.ts`
  - `apps/dashboard/src/taskQueueEmpty.test.ts`
  - `apps/dashboard/src/TaskQueueEmptyPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.98 — Show the next queued workflow item on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the next queued workflow item. The panel shows whether a queued workflow is next, the reason, the queued count, and the next status, result, error, queue item, workflow, task, and project. The next item is the first queued item in submission order. When no workflow is queued, the panel reports that no queued workflow is next. After the first queued item is processed, the next item becomes the remaining queued item. After the remaining item is processed, the panel reports that no queued workflow is next. Refresh keeps the current next item.
- Evidence: The Workflows page showed has next No, reason No queued workflow is next, queued count 0, next status None, next result None, next error None, next queue item None, next workflow None, next task None, and next project None. Refresh kept that status. After two workflows were queued, refresh showed has next Yes, reason A queued workflow is next, queued count 2, next status Queued, next result None, next error None, next queue item `bb961736-97b8-40fe-8afc-b1b65f9396f4`, next workflow `8fa81190-75dc-4345-b1c2-4051bb0a82fd`, next task `76ca18e2-e451-4324-9aab-fdb0636aac49`, and next project `e392f673-9459-42b2-92d6-9476b69f801d`. Refresh kept that status. After the first queued item was processed, refresh showed has next Yes, queued count 1, next queue item `98b7f02f-91d0-4109-b918-42a35cd0866e`, next workflow `6b9509ea-16a8-4eb6-9f21-d7557d1c40f4`, next task `2d4e5a79-9f5f-43f5-9ff1-e0655ad2cd63`, and next project `9aabead3-850a-411c-b994-494db6f28621`. After the remaining item was processed, refresh showed has next No, queued count 0, and next fields None. Refresh kept that status. `Task queue next check first` (`e392f673-9459-42b2-92d6-9476b69f801d`, task `76ca18e2-e451-4324-9aab-fdb0636aac49`, workflow `8fa81190-75dc-4345-b1c2-4051bb0a82fd`) was queued as `bb961736-97b8-40fe-8afc-b1b65f9396f4`. `Task queue next check second` (`9aabead3-850a-411c-b994-494db6f28621`, task `2d4e5a79-9f5f-43f5-9ff1-e0655ad2cd63`, workflow `6b9509ea-16a8-4eb6-9f21-d7557d1c40f4`) was queued as `98b7f02f-91d0-4109-b918-42a35cd0866e`. `GET /workflows/8fa81190-75dc-4345-b1c2-4051bb0a82fd` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/6b9509ea-16a8-4eb6-9f21-d7557d1c40f4` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/bb961736-97b8-40fe-8afc-b1b65f9396f4` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue/98b7f02f-91d0-4109-b918-42a35cd0866e` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 28 items, including 27 completed items and 1 failed item. `GET /workflows/57315c5c-2e7f-416c-bf28-cd5a71e3bf7c` returned state ARCHITECTURE for the sibling task. `GET /projects/2413f3f2-277a-4140-b22e-f587b4947d98/tasks/5fd38421-f571-40e5-b991-acf2a17413fe/workflow` returned status 404. The workflow queue empty status panel showed empty Yes, queued count 0, and item count 28. The workflow queue item count panel showed item count 28, queued count 0, completed count 27, and failed count 1. The queued workflow presence panel showed queued No, queued count 0, and next fields None. The latest workflow queue item panel showed latest queue item `98b7f02f-91d0-4109-b918-42a35cd0866e`. The completed workflow queue status panel showed completed count 27 and completed queue item `98b7f02f-91d0-4109-b918-42a35cd0866e`. The running workflow queue status panel showed running No and running count 0. The task queue panel showed queue status Completed, result Waiting for approval, queue item `bb961736-97b8-40fe-8afc-b1b65f9396f4`, approval Pending, and state `HUMAN_APPROVAL` for the first processed task. The second processed task showed queue status Completed, result Waiting for approval, queue item `98b7f02f-91d0-4109-b918-42a35cd0866e`, approval Pending, and state `HUMAN_APPROVAL`. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the second processed task. The approval panel showed Pending for the first processed task. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 228, Developer 188, QA 172, and DevOps 359. `GET /projects/e392f673-9459-42b2-92d6-9476b69f801d/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the next queued workflow item panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 440 of 440, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueNext.ts`
  - `apps/dashboard/src/taskQueueNext.test.ts`
  - `apps/dashboard/src/TaskQueueNextPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.99 — Show the running workflow queue item on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the running workflow queue item. The panel shows whether a queue item is running, the reason, the running count, the queued count, and the running status, result, error, queue item, workflow, task, and project. When no queue item is running, the panel reports that no workflow queue item is running. A queued item that has not started does not appear as running. While a queued workflow is processing, the panel shows that item as running. After processing finishes, the panel reports that no workflow queue item is running. Refresh keeps the current running item.
- Evidence: The Workflows page showed has running No, reason No workflow queue item is running, running count 0, queued count 0, running status None, running result None, running error None, running queue item None, running workflow None, running task None, and running project None. Refresh kept that status. After one workflow was queued, refresh showed has running No, running count 0, queued count 1, and running fields None. Refresh kept that status. While that queued workflow was processing, refresh showed has running Yes, reason A workflow queue item is running, running count 1, queued count 0, running status Running, running result None, running error None, running queue item `190d82d3-c57a-4111-90f8-cf3d9c06d051`, running workflow `bc654b1d-6011-473c-8d0c-031442f485e9`, running task `0060ef8c-d09b-40b1-aedd-1a6ccad45bd7`, and running project `0570f707-b12c-44be-8c62-808916378280`. After processing finished, refresh showed has running No, running count 0, queued count 0, and running fields None. Refresh kept that status. `Task queue running item check queued` (`0570f707-b12c-44be-8c62-808916378280`, task `0060ef8c-d09b-40b1-aedd-1a6ccad45bd7`, workflow `bc654b1d-6011-473c-8d0c-031442f485e9`) was queued as `190d82d3-c57a-4111-90f8-cf3d9c06d051`. `GET /workflows/bc654b1d-6011-473c-8d0c-031442f485e9` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/190d82d3-c57a-4111-90f8-cf3d9c06d051` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 29 items, including 28 completed items and 1 failed item. `GET /workflows/1bb1d234-f8c5-4647-b294-41baff7f06fd` returned state ARCHITECTURE for the sibling task. `GET /projects/dc274322-0e7a-4144-8bcc-3f3892bf284b/tasks/548b7006-7def-43c1-a1db-65da875cf308/workflow` returned status 404. The running workflow queue status panel showed running No and running count 0 after processing. The next queued workflow item panel showed has next No and queued count 0. The workflow queue empty status panel showed empty Yes, item count 29, and running count 0. The latest workflow queue item panel showed latest queue item `190d82d3-c57a-4111-90f8-cf3d9c06d051`. The completed workflow queue status panel showed completed count 28 and completed queue item `190d82d3-c57a-4111-90f8-cf3d9c06d051`. The workflow queue item count panel showed item count 29, running count 0, completed count 28, and failed count 1. The task queue panel showed queue status Completed, result Waiting for approval, queue item `190d82d3-c57a-4111-90f8-cf3d9c06d051`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 229, Developer 189, QA 173, and DevOps 361. `GET /projects/0570f707-b12c-44be-8c62-808916378280/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the running workflow queue item panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 444 of 444, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueRunningItem.ts`
  - `apps/dashboard/src/taskQueueRunningItem.test.ts`
  - `apps/dashboard/src/TaskQueueRunningItemPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.100 — Show the latest failed workflow queue error on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the latest failed workflow queue error. The panel shows whether a failed queue error is recorded, the reason, the failed count, and the latest failed error, status, result, queue item, workflow, task, and project. The latest failed error comes from the most recently failed queue item. When no failed queue error is recorded, the panel reports that no failed workflow queue error is recorded. A queued item that has not failed leaves the latest failed error unchanged. After another queued workflow fails, the latest failed error and item update. Refresh keeps the current failed error.
- Evidence: The Workflows page showed has error Yes, reason A failed workflow queue error is recorded, failed count 1, failed error A successful Architect Agent run is required., failed status Failed, failed result Failed, failed queue item `5dedd06e-4795-4b07-92d7-2557ca6f6de9`, failed workflow `14140637-7781-4163-8182-9ca783ae3138`, failed task `b082f2b9-ec6d-48e4-a7d8-23f8e7ffc4e7`, and failed project `b9140fbc-0846-43c5-bdb6-485081f0cdb9`. Refresh kept that status. After one workflow was queued, refresh showed failed count 1 and the same latest failed error and item. Refresh kept that status. The queued workflow `0ad87aa8-fa5b-4051-bd56-2265f700cc9d` was at DEVELOPMENT without a successful Architect Agent run. Processing it recorded queue item `f403c90f-137c-42d6-8992-a2b0faf5f9f9` as failed. The process request returned status 502 because a processed item failed. After processing, refresh showed has error Yes, failed count 2, failed error A successful Architect Agent run is required., failed status Failed, failed result Failed, failed queue item `f403c90f-137c-42d6-8992-a2b0faf5f9f9`, failed workflow `0ad87aa8-fa5b-4051-bd56-2265f700cc9d`, failed task `baf3909d-7c01-4dbd-8944-163385fafcf7`, and failed project `5e47d388-e0f8-44ea-b623-9f63fcd96dfe`. Refresh kept that status. `Task queue failed error check failed` (`5e47d388-e0f8-44ea-b623-9f63fcd96dfe`, task `baf3909d-7c01-4dbd-8944-163385fafcf7`, workflow `0ad87aa8-fa5b-4051-bd56-2265f700cc9d`) was queued as `f403c90f-137c-42d6-8992-a2b0faf5f9f9`. `GET /workflows/0ad87aa8-fa5b-4051-bd56-2265f700cc9d` returned state DEVELOPMENT and approvalStatus none after processing. `GET /workflows/queue/f403c90f-137c-42d6-8992-a2b0faf5f9f9` returned status failed, resultStatus failed, and error `A successful Architect Agent run is required.`. `GET /workflows/queue` returned 30 items, including 28 completed items and 2 failed items. `GET /workflows/54a3e07b-b41d-45df-92d2-7256da1841e6` returned state ARCHITECTURE for the sibling task. `GET /projects/2cd6da0a-28fc-42f3-844d-fc6492d1bba9/tasks/6fd48680-0841-458d-8f23-6883d7d277ed/workflow` returned status 404. The failed workflow queue status panel showed failed Yes, failed count 2, completed count 28, and failed queue item `f403c90f-137c-42d6-8992-a2b0faf5f9f9`. The workflow queue item count panel showed item count 30, completed count 28, and failed count 2. The latest workflow queue item panel showed latest status Failed, latest error A successful Architect Agent run is required., and latest queue item `f403c90f-137c-42d6-8992-a2b0faf5f9f9`. The workflow queue empty status panel showed empty Yes and failed count 2. The task queue panel showed can queue Yes, queue status Failed, result Failed, queue error A successful Architect Agent run is required., queue item `f403c90f-137c-42d6-8992-a2b0faf5f9f9`, approval Not requested, and state `DEVELOPMENT` for the failed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `DEVELOPMENT`, step 3 of 9, and approval Not requested for the failed task. Agents showed idle resource counts: Architect completed 229, Developer 190, QA 173, and DevOps 361. `GET /projects/5e47d388-e0f8-44ea-b623-9f63fcd96dfe/workspaces` returned no workspaces. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the latest failed workflow queue error panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 448 of 448, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueFailedError.ts`
  - `apps/dashboard/src/taskQueueFailedError.test.ts`
  - `apps/dashboard/src/TaskQueueFailedErrorPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.101 — Show the latest completed workflow queue result on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the latest completed workflow queue result. The panel shows whether a completed queue result is recorded, the reason, the completed count, and the latest completed result, status, error, queue item, workflow, task, and project. The latest completed result comes from the most recently completed queue item. When no completed queue result is recorded, the panel reports that no completed workflow queue result is recorded. A queued item that has not finished leaves the latest completed result unchanged. After another queued workflow completes, the latest completed result and item update. Refresh keeps the current completed result.
- Evidence: The Workflows page showed has result Yes, reason A completed workflow queue result is recorded, completed count 28, completed result Waiting for approval, completed status Completed, completed error None, completed queue item `190d82d3-c57a-4111-90f8-cf3d9c06d051`, completed workflow `bc654b1d-6011-473c-8d0c-031442f485e9`, completed task `0060ef8c-d09b-40b1-aedd-1a6ccad45bd7`, and completed project `0570f707-b12c-44be-8c62-808916378280`. Refresh kept that status. After one workflow was queued, refresh showed completed count 28 and the same latest completed result and item. Refresh kept that status. After processing, refresh showed has result Yes, completed count 29, completed result Waiting for approval, completed status Completed, completed error None, completed queue item `5fbb0200-5250-4798-8d49-dbd2254c40eb`, completed workflow `880962b1-0534-42cb-b43e-5dc6ca2ba53f`, completed task `cdadc2be-282a-454d-a219-3adf7b1b1e35`, and completed project `e20fdafe-87d5-4644-b36c-b52f5c146807`. Refresh kept that status. `Task queue completed result check queued` (`e20fdafe-87d5-4644-b36c-b52f5c146807`, task `cdadc2be-282a-454d-a219-3adf7b1b1e35`, workflow `880962b1-0534-42cb-b43e-5dc6ca2ba53f`) was queued as `5fbb0200-5250-4798-8d49-dbd2254c40eb`. `GET /workflows/880962b1-0534-42cb-b43e-5dc6ca2ba53f` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/5fbb0200-5250-4798-8d49-dbd2254c40eb` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 31 items, including 29 completed items and 2 failed items. `GET /workflows/ce646d5b-6b1d-4827-bc7a-3f5b438767e4` returned state ARCHITECTURE for the sibling task. `GET /projects/57203bf9-3710-407d-a241-98e624e424d3/tasks/cc86bd91-6a61-48b4-9ad8-bd342e4f5536/workflow` returned status 404. The completed workflow queue status panel showed completed Yes, completed count 29, failed count 2, and completed queue item `5fbb0200-5250-4798-8d49-dbd2254c40eb`. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `5fbb0200-5250-4798-8d49-dbd2254c40eb`. The workflow queue item count panel showed item count 31, completed count 29, and failed count 2. The latest failed workflow queue error panel showed failed count 2 and failed queue item `f403c90f-137c-42d6-8992-a2b0faf5f9f9`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `5fbb0200-5250-4798-8d49-dbd2254c40eb`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 230, Developer 191, QA 174, and DevOps 363. `GET /projects/e20fdafe-87d5-4644-b36c-b52f5c146807/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the latest completed workflow queue result panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 452 of 452, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueCompletedResult.ts`
  - `apps/dashboard/src/taskQueueCompletedResult.test.ts`
  - `apps/dashboard/src/TaskQueueCompletedResultPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.102 — Show workflow queue items in submission order on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows workflow queue items in submission order. The panel shows whether queue items are recorded, the reason, the item count, the first queue item, the last queue item, and each item status and identifier in the order the items were submitted. When no queue item is recorded, the panel reports that no workflow queue item is recorded. Newly queued items appear at the end of the list. Processing an item updates its status and leaves its place in submission order unchanged. Refresh keeps the current order.
- Evidence: The Workflows page showed has items Yes, reason Workflow queue items are listed in submission order, item count 31, first queue item `5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`, last queue item `5fbb0200-5250-4798-8d49-dbd2254c40eb`, first listed item `1. Completed 5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`, and last listed item `31. Completed 5fbb0200-5250-4798-8d49-dbd2254c40eb`. Refresh kept that status, including `30. Failed f403c90f-137c-42d6-8992-a2b0faf5f9f9`. After two workflows were queued, refresh showed item count 33, last queue item `67128662-280e-4c86-a750-91ddfa3e1a93`, and the last listed items `32. Queued 173fb3d5-9b7c-4950-821a-1ec1c9c20b28` and `33. Queued 67128662-280e-4c86-a750-91ddfa3e1a93`. Refresh kept that status. After the first queued item was processed, refresh showed item count 33, last queue item `67128662-280e-4c86-a750-91ddfa3e1a93`, and the last listed items `32. Completed 173fb3d5-9b7c-4950-821a-1ec1c9c20b28` and `33. Queued 67128662-280e-4c86-a750-91ddfa3e1a93`. After the remaining queued item was processed, refresh showed item count 33, first queue item `5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`, last queue item `67128662-280e-4c86-a750-91ddfa3e1a93`, and the last listed items `32. Completed 173fb3d5-9b7c-4950-821a-1ec1c9c20b28` and `33. Completed 67128662-280e-4c86-a750-91ddfa3e1a93`. Refresh kept that status. `Task queue order check first` (`ce8f2979-1f66-4190-915f-66dbb1a4cccc`, task `61069f96-949c-4816-aae8-17b106f341b1`, workflow `1cd3c6c6-2c39-41d4-b18c-87fbf03c08f1`) was queued as `173fb3d5-9b7c-4950-821a-1ec1c9c20b28`. `Task queue order check second` (`4c622518-c382-4e2c-b186-cb14e9c6c1a8`, task `d15c046f-9468-4674-b419-578bc8663c67`, workflow `1bdf5939-8621-4637-9676-fac209999b18`) was queued as `67128662-280e-4c86-a750-91ddfa3e1a93`. `GET /workflows/1cd3c6c6-2c39-41d4-b18c-87fbf03c08f1` and `GET /workflows/1bdf5939-8621-4637-9676-fac209999b18` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/173fb3d5-9b7c-4950-821a-1ec1c9c20b28` and `GET /workflows/queue/67128662-280e-4c86-a750-91ddfa3e1a93` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 33 items, including 31 completed items and 2 failed items. `GET /workflows/5dd9ff22-57bc-4206-a876-b4bfe8f09173` returned state ARCHITECTURE for the sibling task. `GET /projects/a372c0de-913c-49f8-abc9-e93b1547270a/tasks/112a61da-5885-43cc-a884-b55b9ee5249a/workflow` returned status 404. The completed workflow queue status panel showed completed Yes, completed count 31, failed count 2, and completed queue item `67128662-280e-4c86-a750-91ddfa3e1a93`. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `67128662-280e-4c86-a750-91ddfa3e1a93`. The oldest workflow queue item panel showed oldest queue item `5f97d390-d60d-4e76-9fa2-1ac6cd91e47a` and item count 33. The workflow queue item count panel showed item count 33, completed count 31, and failed count 2. The workflow queue empty status panel showed empty Yes and queued count 0. The next queued workflow item panel showed has next No and queued count 0. The latest failed workflow queue error panel showed failed count 2 and failed queue item `f403c90f-137c-42d6-8992-a2b0faf5f9f9`. The latest completed workflow queue result panel showed completed count 31, completed result Waiting for approval, and completed queue item `67128662-280e-4c86-a750-91ddfa3e1a93`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `173fb3d5-9b7c-4950-821a-1ec1c9c20b28`, approval Pending, and state `HUMAN_APPROVAL` for the processed first task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed first task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 232, Developer 193, QA 176, and DevOps 367. `GET /projects/ce8f2979-1f66-4190-915f-66dbb1a4cccc/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the workflow queue submission order panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 456 of 456, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueOrder.ts`
  - `apps/dashboard/src/taskQueueOrder.test.ts`
  - `apps/dashboard/src/TaskQueueOrderPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.103 — Show queued workflow queue items on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows queued workflow queue items. The panel shows whether queued items are recorded, the reason, the item count, the queued count, the first queued item, the last queued item, and each queued item identifier in submission order. When no queued item is recorded, the panel reports that no queued workflow queue item is recorded. Newly queued items appear in submission order. Processing the first queued item removes it from the queued list and leaves later queued items. After the remaining queued item is processed, the panel reports that no queued workflow queue item is recorded. Refresh keeps the current queued items.
- Evidence: The Workflows page showed has queued No, reason No queued workflow queue item is recorded, item count 33, queued count 0, first queued item None, last queued item None, and queued items None. Refresh kept that status. After two workflows were queued, refresh showed has queued Yes, reason Queued workflow queue items are recorded, item count 35, queued count 2, first queued item `79d693b6-18d2-4ebd-adfc-608af3b61e4f`, last queued item `b1aefb1a-d1a1-4e36-8395-95520c6acf12`, and queued items `1. Queued 79d693b6-18d2-4ebd-adfc-608af3b61e4f` and `2. Queued b1aefb1a-d1a1-4e36-8395-95520c6acf12`. Refresh kept that status. After the first queued item was processed, refresh showed has queued Yes, item count 35, queued count 1, first queued item `b1aefb1a-d1a1-4e36-8395-95520c6acf12`, last queued item `b1aefb1a-d1a1-4e36-8395-95520c6acf12`, and queued items `1. Queued b1aefb1a-d1a1-4e36-8395-95520c6acf12`. After the remaining queued item was processed, refresh showed has queued No, reason No queued workflow queue item is recorded, item count 35, queued count 0, and queued items None. Refresh kept that status. `Task queue queued items check first` (`b09c1eb8-0fa2-4711-b518-7c0bb272b400`, task `9c075b9d-a5a2-4bf3-98a8-b010d7f2f68c`, workflow `d77ee3ea-878a-4806-8b02-0e911c1bbe84`) was queued as `79d693b6-18d2-4ebd-adfc-608af3b61e4f`. `Task queue queued items check second` (`5aae2ee2-5d26-402c-b4ce-d162f22195f8`, task `084c4ed9-6e67-434a-9760-34468af960fd`, workflow `7fd13857-3074-4072-ae58-b51adb9ce1e5`) was queued as `b1aefb1a-d1a1-4e36-8395-95520c6acf12`. `GET /workflows/d77ee3ea-878a-4806-8b02-0e911c1bbe84` and `GET /workflows/7fd13857-3074-4072-ae58-b51adb9ce1e5` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/79d693b6-18d2-4ebd-adfc-608af3b61e4f` and `GET /workflows/queue/b1aefb1a-d1a1-4e36-8395-95520c6acf12` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 35 items, including 33 completed items and 2 failed items. `GET /workflows/ed8936c3-0fb0-4287-8ce1-5a8f3be5393b` returned state ARCHITECTURE for the sibling task. `GET /projects/2551701d-0e69-4908-8007-d28d0c0e526f/tasks/a4ca06e2-15c1-4171-bbf9-736cf5501f73/workflow` returned status 404. The queued workflow presence panel showed queued No, reason No workflow is queued, and queued count 0. The completed workflow queue status panel showed completed Yes, completed count 33, failed count 2, and completed queue item `b1aefb1a-d1a1-4e36-8395-95520c6acf12`. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `b1aefb1a-d1a1-4e36-8395-95520c6acf12`. The workflow queue item count panel showed item count 35, completed count 33, and failed count 2. The workflow queue empty status panel showed empty Yes and queued count 0. The next queued workflow item panel showed has next No and queued count 0. The latest failed workflow queue error panel showed failed count 2 and failed queue item `f403c90f-137c-42d6-8992-a2b0faf5f9f9`. The latest completed workflow queue result panel showed completed count 33, completed result Waiting for approval, and completed queue item `b1aefb1a-d1a1-4e36-8395-95520c6acf12`. The workflow queue submission order panel showed item count 35, first queue item `5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`, and last queue item `b1aefb1a-d1a1-4e36-8395-95520c6acf12`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `79d693b6-18d2-4ebd-adfc-608af3b61e4f`, approval Pending, and state `HUMAN_APPROVAL` for the processed first task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed first task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 234, Developer 195, QA 178, and DevOps 371. `GET /projects/b09c1eb8-0fa2-4711-b518-7c0bb272b400/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the queued workflow queue items panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 460 of 460, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueQueuedItems.ts`
  - `apps/dashboard/src/taskQueueQueuedItems.test.ts`
  - `apps/dashboard/src/TaskQueueQueuedItemsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.104 — Show completed workflow queue items on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows completed workflow queue items. The panel shows whether completed items are recorded, the reason, the item count, the completed count, the first completed item, the last completed item, and each completed item status, result, and identifier in submission order. When no completed item is recorded, the panel reports that no completed workflow queue item is recorded. A queued item that has not finished leaves the completed list unchanged. After that queued workflow completes, the completed list includes the new item at the end. Refresh keeps the current completed items.
- Evidence: The Workflows page showed has completed Yes, reason Completed workflow queue items are recorded, item count 35, completed count 33, first completed item `5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`, last completed item `b1aefb1a-d1a1-4e36-8395-95520c6acf12`, first listed item `1. Completed Waiting for approval 5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`, and last listed item `33. Completed Waiting for approval b1aefb1a-d1a1-4e36-8395-95520c6acf12`. Refresh kept that status. After one workflow was queued, refresh showed item count 36, completed count 33, and the same last completed item `b1aefb1a-d1a1-4e36-8395-95520c6acf12`. The queued item `b279ab17-b5eb-4b92-821e-a97e53a3c7aa` was not listed among completed items. Refresh kept that status. After processing, refresh showed has completed Yes, item count 36, completed count 34, first completed item `5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`, last completed item `b279ab17-b5eb-4b92-821e-a97e53a3c7aa`, and last listed item `34. Completed Waiting for approval b279ab17-b5eb-4b92-821e-a97e53a3c7aa`. Refresh kept that status. `Task queue completed items check queued` (`033f0222-99ec-49fc-9c03-a67bff90abc7`, task `40954204-eea1-4284-a1f3-ead24ad11f13`, workflow `d12eeac2-903a-4d72-bfd1-f7a41d73160b`) was queued as `b279ab17-b5eb-4b92-821e-a97e53a3c7aa`. `GET /workflows/d12eeac2-903a-4d72-bfd1-f7a41d73160b` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/b279ab17-b5eb-4b92-821e-a97e53a3c7aa` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 36 items, including 34 completed items and 2 failed items. `GET /workflows/9f8643fd-c016-465d-952c-5000fc47e6e0` returned state ARCHITECTURE for the sibling task. `GET /projects/8fc4a365-da1e-4ed9-8682-a29411db9bc7/tasks/91a6ee6a-8f2d-4d6b-8c5a-92d197c35bf8/workflow` returned status 404. The completed workflow queue status panel showed completed Yes, completed count 34, failed count 2, and completed queue item `b279ab17-b5eb-4b92-821e-a97e53a3c7aa`. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `b279ab17-b5eb-4b92-821e-a97e53a3c7aa`. The workflow queue item count panel showed item count 36, completed count 34, and failed count 2. The workflow queue empty status panel showed empty Yes and queued count 0. The latest completed workflow queue result panel showed completed count 34, completed result Waiting for approval, and completed queue item `b279ab17-b5eb-4b92-821e-a97e53a3c7aa`. The queued workflow queue items panel showed has queued No and queued count 0. The workflow queue submission order panel showed item count 36, first queue item `5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`, and last queue item `b279ab17-b5eb-4b92-821e-a97e53a3c7aa`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `b279ab17-b5eb-4b92-821e-a97e53a3c7aa`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 235, Developer 196, QA 179, and DevOps 373. `GET /projects/033f0222-99ec-49fc-9c03-a67bff90abc7/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the completed workflow queue items panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 464 of 464, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueCompletedItems.ts`
  - `apps/dashboard/src/taskQueueCompletedItems.test.ts`
  - `apps/dashboard/src/TaskQueueCompletedItemsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.105 — Show failed workflow queue items on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows failed workflow queue items. The panel shows whether failed items are recorded, the reason, the item count, the failed count, the first failed item, the last failed item, and each failed item status, error, and identifier in submission order. When no failed item is recorded, the panel reports that no failed workflow queue item is recorded. A queued item that has not finished leaves the failed list unchanged. After that queued workflow fails, the failed list includes the new item at the end. Refresh keeps the current failed items.
- Evidence: The Workflows page showed has failed Yes, reason Failed workflow queue items are recorded, item count 36, failed count 2, first failed item `5dedd06e-4795-4b07-92d7-2557ca6f6de9`, last failed item `f403c90f-137c-42d6-8992-a2b0faf5f9f9`, and failed items `1. Failed A successful Architect Agent run is required. 5dedd06e-4795-4b07-92d7-2557ca6f6de9` and `2. Failed A successful Architect Agent run is required. f403c90f-137c-42d6-8992-a2b0faf5f9f9`. Refresh kept that status. After one workflow was queued, refresh showed item count 37, failed count 2, and the same last failed item `f403c90f-137c-42d6-8992-a2b0faf5f9f9`. The queued item `bad637a1-f836-44d3-9048-baaedfd88d4f` was not listed among failed items. Refresh kept that status. After processing, refresh showed has failed Yes, item count 37, failed count 3, first failed item `5dedd06e-4795-4b07-92d7-2557ca6f6de9`, last failed item `bad637a1-f836-44d3-9048-baaedfd88d4f`, and failed items ending with `3. Failed A successful Architect Agent run is required. bad637a1-f836-44d3-9048-baaedfd88d4f`. Refresh kept that status. `Task queue failed items check failed` (`dd20d510-479e-46d8-b296-8e2192023034`, task `a6ae82ea-357a-4d6d-80d8-7b8448b03d41`, workflow `db38be95-79c0-4943-bf67-98a65337dec2`) was advanced to DEVELOPMENT and queued as `bad637a1-f836-44d3-9048-baaedfd88d4f`. Processing returned status 502. `GET /workflows/db38be95-79c0-4943-bf67-98a65337dec2` returned state DEVELOPMENT and approvalStatus none after processing. `GET /workflows/queue/bad637a1-f836-44d3-9048-baaedfd88d4f` returned status failed, resultStatus failed, and error `A successful Architect Agent run is required.` `GET /workflows/queue` returned 37 items, including 34 completed items and 3 failed items. `GET /workflows/ff9435f8-dd6c-4072-8286-5c2c6f47f497` returned state ARCHITECTURE for the sibling task. `GET /projects/28137397-07e2-455c-b774-7fc869a3be83/tasks/07793342-d0f1-4fcd-86ac-eba49b1b1989/workflow` returned status 404. The failed workflow queue status panel showed failed Yes, failed count 3, completed count 34, and failed queue item `bad637a1-f836-44d3-9048-baaedfd88d4f`. The latest failed workflow queue error panel showed failed count 3, failed error `A successful Architect Agent run is required.`, and failed queue item `bad637a1-f836-44d3-9048-baaedfd88d4f`. The latest workflow queue item panel showed latest status Failed, latest result Failed, and latest queue item `bad637a1-f836-44d3-9048-baaedfd88d4f`. The workflow queue item count panel showed item count 37, completed count 34, and failed count 3. The completed workflow queue items panel showed completed count 34 and last completed item `b279ab17-b5eb-4b92-821e-a97e53a3c7aa`. The queued workflow queue items panel showed has queued No and queued count 0. The task queue panel showed queue status Failed, result Failed, queue error `A successful Architect Agent run is required.`, queue item `bad637a1-f836-44d3-9048-baaedfd88d4f`, approval Not requested, and state `DEVELOPMENT` for the failed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `DEVELOPMENT`, step 3 of 9, and approval Not requested for the failed task. The approval panel showed Not requested. Agents showed idle resource counts: Architect completed 235, Developer 197, QA 179, and DevOps 373. `GET /projects/dd20d510-479e-46d8-b296-8e2192023034/workspaces` returned an empty list. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the failed workflow queue items panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 468 of 468, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueFailedItems.ts`
  - `apps/dashboard/src/taskQueueFailedItems.test.ts`
  - `apps/dashboard/src/TaskQueueFailedItemsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.106 — Show running workflow queue items on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows running workflow queue items. The panel shows whether running items are recorded, the reason, the item count, the running count, the first running item, the last running item, and each running item identifier in submission order. When no running item is recorded, the panel reports that no running workflow queue item is recorded. A queued item that has not started leaves the running list empty. While that queued workflow is processing, the running list includes the running item. After processing finishes, the panel reports that no running workflow queue item is recorded. Refresh keeps the current running items.
- Evidence: The Workflows page showed has running No, reason No running workflow queue item is recorded, item count 37, running count 0, first running item None, last running item None, and running items None. Refresh kept that status. After one workflow was queued, refresh showed item count 38, running count 0, and running items None. While processing, refresh showed has running Yes, reason Running workflow queue items are recorded, item count 38, running count 1, first running item `ed60aea1-ed18-4f0b-8896-ddac7153c308`, last running item `ed60aea1-ed18-4f0b-8896-ddac7153c308`, and running items `1. Running ed60aea1-ed18-4f0b-8896-ddac7153c308`. After processing, refresh showed has running No, reason No running workflow queue item is recorded, item count 38, running count 0, and running items None. Refresh kept that status. `Task queue running items check queued` (`4932611e-14f7-466d-b037-97547b4e098b`, task `e42f9f54-4fdc-463e-82fd-be6f8f3329ab`, workflow `90b2d557-ba92-4e05-be40-ef7cce006e26`) was queued as `ed60aea1-ed18-4f0b-8896-ddac7153c308`. `GET /workflows/90b2d557-ba92-4e05-be40-ef7cce006e26` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/ed60aea1-ed18-4f0b-8896-ddac7153c308` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 38 items, including 35 completed items and 3 failed items. `GET /workflows/4618e550-6e37-43a3-8c9a-af366d419428` returned state ARCHITECTURE for the sibling task. `GET /projects/25748f9c-0e2b-4612-b6bf-3549577caac6/tasks/fefed673-257e-4aaa-a831-bb98930b3edd/workflow` returned status 404. The running workflow queue item panel showed has running No, running count 0, and queued count 0. The running workflow queue status panel showed running No and running count 0. The workflow queue item count panel showed item count 38, completed count 35, failed count 3, and running count 0. The completed workflow queue items panel showed completed count 35 and last completed item `ed60aea1-ed18-4f0b-8896-ddac7153c308`. The failed workflow queue items panel showed failed count 3 and last failed item `bad637a1-f836-44d3-9048-baaedfd88d4f`. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `ed60aea1-ed18-4f0b-8896-ddac7153c308`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `ed60aea1-ed18-4f0b-8896-ddac7153c308`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 236, Developer 198, QA 180, and DevOps 375. `GET /projects/4932611e-14f7-466d-b037-97547b4e098b/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the running workflow queue items panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 472 of 472, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueRunningItems.ts`
  - `apps/dashboard/src/taskQueueRunningItems.test.ts`
  - `apps/dashboard/src/TaskQueueRunningItemsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.107 — Show one workflow queue item by id on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows one workflow queue item by id. The panel loads the latest queue item by id on open, and it can load another item when a queue item id is entered. The panel shows whether the item is recorded, the reason, the requested id, status, result, error, queue item, workflow, task, and project. A missing queue item id reports that the item was not found. A newly queued item loads with status Queued. After that item is processed, refresh shows status Completed and result Waiting for approval. Refresh keeps the current queue item.
- Evidence: The Workflows page showed has item Yes, reason A workflow queue item is recorded for this id, requested id `ed60aea1-ed18-4f0b-8896-ddac7153c308`, queue item `ed60aea1-ed18-4f0b-8896-ddac7153c308`, status Completed, result Waiting for approval, error None, workflow `90b2d557-ba92-4e05-be40-ef7cce006e26`, task `e42f9f54-4fdc-463e-82fd-be6f8f3329ab`, and project `4932611e-14f7-466d-b037-97547b4e098b`. Refresh kept that status. Loading queue item `bad637a1-f836-44d3-9048-baaedfd88d4f` showed status Failed, result Failed, error `A successful Architect Agent run is required.`, workflow `db38be95-79c0-4943-bf67-98a65337dec2`, task `a6ae82ea-357a-4d6d-80d8-7b8448b03d41`, and project `dd20d510-479e-46d8-b296-8e2192023034`. Loading queue item `00000000-0000-4000-8000-000000000000` showed `not_found`. `GET /workflows/queue/00000000-0000-4000-8000-000000000000` returned status 404. After one workflow was queued, loading queue item `008c7162-5a71-4355-bdb9-85a0df047eb9` showed status Queued, result None, error None, workflow `a6fde9d2-d37c-4dd4-a399-1779f2074082`, task `adc8886c-d193-4feb-80e1-767169b4f5e0`, and project `b998aa24-06d8-44e9-80fe-0bc1f30d1748`. Refresh kept that status. After processing, refresh showed status Completed, result Waiting for approval, and the same queue item, workflow, task, and project. Refresh kept that status. `Task queue item by id check queued` (`b998aa24-06d8-44e9-80fe-0bc1f30d1748`, task `adc8886c-d193-4feb-80e1-767169b4f5e0`, workflow `a6fde9d2-d37c-4dd4-a399-1779f2074082`) was queued as `008c7162-5a71-4355-bdb9-85a0df047eb9`. `GET /workflows/a6fde9d2-d37c-4dd4-a399-1779f2074082` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/008c7162-5a71-4355-bdb9-85a0df047eb9` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 39 items, including 36 completed items and 3 failed items. `GET /workflows/b5b8cb01-122c-4d3f-a69e-c378636f0bc8` returned state ARCHITECTURE for the sibling task. `GET /projects/a3736cae-a125-4842-bf6b-99f591a579b2/tasks/d6ce7c99-4bbe-4a8f-93c7-b11ce5a2586c/workflow` returned status 404. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `008c7162-5a71-4355-bdb9-85a0df047eb9`. The workflow queue item count panel showed item count 39, completed count 36, and failed count 3. The running workflow queue items panel showed has running No and running count 0. The completed workflow queue items panel showed completed count 36 and last completed item `008c7162-5a71-4355-bdb9-85a0df047eb9`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `008c7162-5a71-4355-bdb9-85a0df047eb9`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 237, Developer 199, QA 181, and DevOps 377. `GET /projects/b998aa24-06d8-44e9-80fe-0bc1f30d1748/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the workflow queue item by id panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 476 of 476, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueItemById.ts`
  - `apps/dashboard/src/taskQueueItemById.test.ts`
  - `apps/dashboard/src/TaskQueueItemByIdPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.108 — Show workflow queue items for a selected project on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows workflow queue items for a selected project. The panel shows whether queue items are recorded for the selected project, the reason, the project, the item count, and the queued, running, completed, and failed counts, plus each item status and identifier in submission order. When the selected project has no queue item, the panel reports that no workflow queue item is recorded for this project. After a workflow for that project is queued, the project list includes the queued item. After that item is processed, the project list shows the completed item. Refresh keeps the current project queue items.
- Evidence: Selecting `Task queue project items check queued` showed has items No, reason No workflow queue item is recorded for this project, project `7c01ec4b-53ab-402e-8c34-bc891699116f`, item count 0, queued count 0, running count 0, completed count 0, failed count 0, and queue items None. Refresh kept that status. After the workflow was queued, refresh showed has items Yes, reason Workflow queue items are recorded for this project, item count 1, queued count 1, completed count 0, and queue items `1. Queued 9cbf318d-c597-4793-a197-f907864b97ce`. Refresh kept that status. After processing, refresh showed item count 1, queued count 0, completed count 1, and queue items `1. Completed 9cbf318d-c597-4793-a197-f907864b97ce`. Refresh kept that status. Selecting `Task queue project items check sibling` showed has items No, project `2fa6d635-f2b7-43b9-928a-501228f136a6`, item count 0, and queue items None. Selecting `Task queue project items check missing` showed has items No, project `d0351753-910a-467f-86cf-4315793e2990`, item count 0, and queue items None. Selecting `Task queue project items check queued` again showed item count 1 and queue items `1. Completed 9cbf318d-c597-4793-a197-f907864b97ce`. `Task queue project items check queued` (`7c01ec4b-53ab-402e-8c34-bc891699116f`, task `d25b2862-5ebc-46f1-9a7e-02e8396c6e32`, workflow `281d1601-ad87-4a11-8649-e3ed07121639`) was queued as `9cbf318d-c597-4793-a197-f907864b97ce`. `GET /workflows/281d1601-ad87-4a11-8649-e3ed07121639` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/9cbf318d-c597-4793-a197-f907864b97ce` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 40 items, including 37 completed items and 3 failed items, with 1 item for the selected project. `GET /workflows/e54fa61f-6826-43cd-adab-5c9ba9ce8530` returned state ARCHITECTURE for the sibling task. `GET /projects/d0351753-910a-467f-86cf-4315793e2990/tasks/7b7e2bb3-1d7b-4ab9-be62-da425e99b222/workflow` returned status 404. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `9cbf318d-c597-4793-a197-f907864b97ce`. The workflow queue item count panel showed item count 40, completed count 37, and failed count 3. The completed workflow queue items panel showed completed count 37 and last completed item `9cbf318d-c597-4793-a197-f907864b97ce`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `9cbf318d-c597-4793-a197-f907864b97ce`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 238, Developer 200, QA 182, and DevOps 379. `GET /projects/7c01ec4b-53ab-402e-8c34-bc891699116f/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the project workflow queue items panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 480 of 480, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueProjectItems.ts`
  - `apps/dashboard/src/taskQueueProjectItems.test.ts`
  - `apps/dashboard/src/TaskQueueProjectItemsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.109 — Show workflow queue items for a selected task on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows workflow queue items for a selected task. The panel shows whether queue items are recorded for the selected task, the reason, the project, the task, the item count, and the queued, running, completed, and failed counts, plus each item status and identifier in submission order. When the selected task has no queue item, the panel reports that no workflow queue item is recorded for this task. After a workflow for that task is queued, the task list includes the queued item. After that item is processed, the task list shows the completed item. Refresh keeps the current task queue items.
- Evidence: Selecting `Task queue task items queued task` showed has items No, reason No workflow queue item is recorded for this task, project `8c8496c5-e088-4463-b71a-0daace4e0c45`, task `e5ead69d-d60e-4645-9333-97cb80190aea`, item count 0, queued count 0, running count 0, completed count 0, failed count 0, and queue items None. Refresh kept that status. After the workflow was queued, refresh showed has items Yes, reason Workflow queue items are recorded for this task, item count 1, queued count 1, completed count 0, and queue items `1. Queued 486ead32-e6b2-45d0-a0e8-28781e2021fa`. Refresh kept that status. After processing, refresh showed item count 1, queued count 0, completed count 1, and queue items `1. Completed 486ead32-e6b2-45d0-a0e8-28781e2021fa`. Refresh kept that status. Selecting `Task queue task items other task` showed has items No, task `345e99ed-d18f-41e0-add9-0c47f6c9ee69`, item count 0, and queue items None. Selecting `Task queue task items sibling task` showed has items No, project `eaa0fd79-0944-44c0-b1fc-85745f9978df`, task `979a989a-093b-4916-865f-69e00ef276a3`, item count 0, and queue items None. Selecting `Task queue task items missing task` showed has items No, project `cc2568d3-997a-4996-a2e9-f9de1616bebd`, task `f9a7abba-acb5-4c61-b42a-8d6f87572a2c`, item count 0, and queue items None. Selecting `Task queue task items queued task` again showed item count 1 and queue items `1. Completed 486ead32-e6b2-45d0-a0e8-28781e2021fa`. `Task queue task items check queued` (`8c8496c5-e088-4463-b71a-0daace4e0c45`, task `e5ead69d-d60e-4645-9333-97cb80190aea`, workflow `e69d8e72-a148-482b-abd1-b0a868e232b7`) was queued as `486ead32-e6b2-45d0-a0e8-28781e2021fa`. `GET /workflows/e69d8e72-a148-482b-abd1-b0a868e232b7` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/486ead32-e6b2-45d0-a0e8-28781e2021fa` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 41 items, including 38 completed items and 3 failed items, with 1 item for the selected task. `GET /workflows/e06585bd-de2b-4cff-bd87-a88a7cdac486` returned state ARCHITECTURE for the sibling task. `GET /workflows/9ba370a0-3a7f-4916-b1ce-3c2a2dc1cf61` returned state ARCHITECTURE for the other task. `GET /projects/cc2568d3-997a-4996-a2e9-f9de1616bebd/tasks/f9a7abba-acb5-4c61-b42a-8d6f87572a2c/workflow` returned status 404. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `486ead32-e6b2-45d0-a0e8-28781e2021fa`. The workflow queue item count panel showed item count 41, completed count 38, and failed count 3. The completed workflow queue items panel showed completed count 38 and last completed item `486ead32-e6b2-45d0-a0e8-28781e2021fa`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `486ead32-e6b2-45d0-a0e8-28781e2021fa`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 239, Developer 201, QA 183, and DevOps 381. `GET /projects/8c8496c5-e088-4463-b71a-0daace4e0c45/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the task workflow queue items panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 484 of 484, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueTaskItems.ts`
  - `apps/dashboard/src/taskQueueTaskItems.test.ts`
  - `apps/dashboard/src/TaskQueueTaskItemsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.110 — Show workflow queue items for a selected workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows workflow queue items for a selected workflow. The panel shows whether queue items are recorded for the selected workflow, the reason, the project, the task, the workflow, the item count, and the queued, running, completed, and failed counts, plus each item status and identifier in submission order. When the selected workflow has no queue item, the panel reports that no workflow queue item is recorded for this workflow. When the selected task has no workflow, the panel reports that no workflow is recorded for this task. After a workflow is queued, the list includes the queued item. After that item is processed, the list shows the completed item. Refresh keeps the current workflow queue items.
- Evidence: Selecting `Task queue workflow items queued task` showed has items No, reason No workflow queue item is recorded for this workflow, project `53667e1f-44aa-4620-9d74-ba641b0aa149`, task `bbd9bb15-637f-4c21-9871-bea23407941b`, workflow `ed911c54-fcef-492e-b9ba-c831f1393f48`, item count 0, queued count 0, running count 0, completed count 0, failed count 0, and queue items None. Refresh kept that status. After the workflow was queued, refresh showed has items Yes, reason Workflow queue items are recorded for this workflow, item count 1, queued count 1, completed count 0, and queue items `1. Queued 84b397cb-d915-42ec-b790-417e8b8211d0`. Refresh kept that status. After processing, refresh showed item count 1, queued count 0, completed count 1, and queue items `1. Completed 84b397cb-d915-42ec-b790-417e8b8211d0`. Refresh kept that status. Selecting `Task queue workflow items sibling task` showed has items No, reason No workflow queue item is recorded for this workflow, project `908779b4-f423-4a61-bdaf-5f02dd477d1f`, task `74f26ad4-b875-40b6-8632-6269102c3f30`, workflow `ec787d0a-dda4-4517-8448-ff0a75733a48`, item count 0, and queue items None. Selecting `Task queue workflow items missing task` showed has items No, reason No workflow is recorded for this task, project `ddf857b9-5fd4-4721-ae90-475033b4e5f8`, task `a8ae7642-c8c1-45b3-8596-1443d5ffb7dd`, workflow None, item count 0, and queue items None. Selecting `Task queue workflow items queued task` again showed item count 1 and queue items `1. Completed 84b397cb-d915-42ec-b790-417e8b8211d0`. `Task queue workflow items check queued` (`53667e1f-44aa-4620-9d74-ba641b0aa149`, task `bbd9bb15-637f-4c21-9871-bea23407941b`, workflow `ed911c54-fcef-492e-b9ba-c831f1393f48`) was queued as `84b397cb-d915-42ec-b790-417e8b8211d0`. `GET /workflows/ed911c54-fcef-492e-b9ba-c831f1393f48` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/84b397cb-d915-42ec-b790-417e8b8211d0` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 42 items, including 39 completed items and 3 failed items, with 1 item for the selected workflow. `GET /workflows/ec787d0a-dda4-4517-8448-ff0a75733a48` returned state ARCHITECTURE for the sibling task. `GET /projects/ddf857b9-5fd4-4721-ae90-475033b4e5f8/tasks/a8ae7642-c8c1-45b3-8596-1443d5ffb7dd/workflow` returned status 404. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `84b397cb-d915-42ec-b790-417e8b8211d0`. The workflow queue item count panel showed item count 42, completed count 39, and failed count 3. The completed workflow queue items panel showed completed count 39 and last completed item `84b397cb-d915-42ec-b790-417e8b8211d0`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `84b397cb-d915-42ec-b790-417e8b8211d0`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 240, Developer 202, QA 184, and DevOps 383. `GET /projects/53667e1f-44aa-4620-9d74-ba641b0aa149/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the selected workflow queue items panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 489 of 489, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueWorkflowItems.ts`
  - `apps/dashboard/src/taskQueueWorkflowItems.test.ts`
  - `apps/dashboard/src/TaskQueueWorkflowItemsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.111 — Show the latest workflow queue item for a selected workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the latest workflow queue item for a selected workflow. The panel shows whether a queue item is recorded for the selected workflow, the reason, the project, the task, the workflow, the item count, and the latest queue item, status, result, error, workflow, task, and project. When the selected workflow has no queue item, the panel reports that no workflow queue item is recorded for this workflow. When the selected task has no workflow, the panel reports that no workflow is recorded for this task. After a workflow is queued, the latest item is the queued item. After that item is processed, the latest item is the completed item. Refresh keeps the current latest queue item.
- Evidence: Selecting `Task queue workflow latest queued task` showed has item No, reason No workflow queue item is recorded for this workflow, project `3ea0905f-7e45-46d4-a83d-39a5fd9967ce`, task `88bf10af-2ca7-42f3-8618-a94d70c9e9d9`, workflow `06c2bb12-f2c2-4965-9fe4-3413ccf49baa`, item count 0, latest queue item None, latest status None, latest result None, and latest error None. Refresh kept that status. After the workflow was queued, refresh showed has item Yes, reason A workflow queue item is recorded for this workflow, item count 1, latest queue item `5f431e4f-e6e5-4701-a950-a4d9228ff953`, latest status Queued, and latest result None. Refresh kept that status. After processing, refresh showed latest status Completed, latest result Waiting for approval, and latest queue item `5f431e4f-e6e5-4701-a950-a4d9228ff953`. Refresh kept that status. Selecting `Task queue workflow latest sibling task` showed has item No, reason No workflow queue item is recorded for this workflow, project `4680cf80-750c-4fa9-9116-beffc512bafa`, task `9f4f8f20-e6dc-4d09-92ae-04abdaf6386e`, workflow `d813f5b3-ace2-436b-a8d2-677648cedd7d`, item count 0, and latest queue item None. Selecting `Task queue workflow latest missing task` showed has item No, reason No workflow is recorded for this task, project `75afe78a-6788-4ef8-8803-61fa5ac1d959`, task `2bfcb7d7-1a56-49be-a4b1-9fab055328c4`, workflow None, item count 0, and latest queue item None. Selecting `Task queue workflow latest queued task` again showed latest queue item `5f431e4f-e6e5-4701-a950-a4d9228ff953` and latest status Completed. `Task queue workflow latest check queued` (`3ea0905f-7e45-46d4-a83d-39a5fd9967ce`, task `88bf10af-2ca7-42f3-8618-a94d70c9e9d9`, workflow `06c2bb12-f2c2-4965-9fe4-3413ccf49baa`) was queued as `5f431e4f-e6e5-4701-a950-a4d9228ff953`. `GET /workflows/06c2bb12-f2c2-4965-9fe4-3413ccf49baa` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/5f431e4f-e6e5-4701-a950-a4d9228ff953` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 43 items, including 40 completed items and 3 failed items, with 1 item for the selected workflow. `GET /workflows/d813f5b3-ace2-436b-a8d2-677648cedd7d` returned state ARCHITECTURE for the sibling task. `GET /projects/75afe78a-6788-4ef8-8803-61fa5ac1d959/tasks/2bfcb7d7-1a56-49be-a4b1-9fab055328c4/workflow` returned status 404. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `5f431e4f-e6e5-4701-a950-a4d9228ff953`. The workflow queue item count panel showed item count 43, completed count 40, and failed count 3. The completed workflow queue items panel showed completed count 40 and last completed item `5f431e4f-e6e5-4701-a950-a4d9228ff953`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `5f431e4f-e6e5-4701-a950-a4d9228ff953`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 241, Developer 203, QA 185, and DevOps 385. `GET /projects/3ea0905f-7e45-46d4-a83d-39a5fd9967ce/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the latest selected workflow queue item panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 494 of 494, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueWorkflowLatest.ts`
  - `apps/dashboard/src/taskQueueWorkflowLatest.test.ts`
  - `apps/dashboard/src/TaskQueueWorkflowLatestPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.112 — Show the oldest workflow queue item for a selected workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the oldest workflow queue item for a selected workflow. The panel shows whether a queue item is recorded for the selected workflow, the reason, the project, the task, the workflow, the item count, and the oldest queue item, status, result, error, workflow, task, and project. When the selected workflow has no queue item, the panel reports that no workflow queue item is recorded for this workflow. When the selected task has no workflow, the panel reports that no workflow is recorded for this task. After a workflow is queued, the oldest item is the queued item. After that item is processed, the oldest item is the completed item. Refresh keeps the current oldest queue item.
- Evidence: Selecting `Task queue workflow oldest queued task` showed has item No, reason No workflow queue item is recorded for this workflow, project `ecb14a47-27c7-47e9-b48a-c7508670289f`, task `8e5b9ee4-7227-4da9-91d5-57e7785a4e5d`, workflow `6702a89d-12b3-4d62-b8c5-d5bdcdbde7ce`, item count 0, oldest queue item None, oldest status None, oldest result None, and oldest error None. Refresh kept that status. After the workflow was queued, refresh showed has item Yes, reason A workflow queue item is recorded for this workflow, item count 1, oldest queue item `461041d7-2d3d-4e8b-8b69-fd4d7e5dd620`, oldest status Queued, and oldest result None. Refresh kept that status. After processing, refresh showed oldest status Completed, oldest result Waiting for approval, and oldest queue item `461041d7-2d3d-4e8b-8b69-fd4d7e5dd620`. Refresh kept that status. Selecting `Task queue workflow oldest sibling task` showed has item No, reason No workflow queue item is recorded for this workflow, project `4c730100-70be-417a-a2a6-4a9775d9a0e8`, task `a2565f12-19f0-4f5e-9d66-6f4c3c7f0c4f`, workflow `cde5359a-2a6a-4121-803c-b213f528fc50`, item count 0, and oldest queue item None. Selecting `Task queue workflow oldest missing task` showed has item No, reason No workflow is recorded for this task, project `fe276e4a-bf16-49cd-a4cf-e7efbdd639c0`, task `e9539024-0b5e-4d6f-a7a8-98e638eb0345`, workflow None, item count 0, and oldest queue item None. Selecting `Task queue workflow oldest queued task` again showed oldest queue item `461041d7-2d3d-4e8b-8b69-fd4d7e5dd620` and oldest status Completed. `Task queue workflow oldest check queued` (`ecb14a47-27c7-47e9-b48a-c7508670289f`, task `8e5b9ee4-7227-4da9-91d5-57e7785a4e5d`, workflow `6702a89d-12b3-4d62-b8c5-d5bdcdbde7ce`) was queued as `461041d7-2d3d-4e8b-8b69-fd4d7e5dd620`. `GET /workflows/6702a89d-12b3-4d62-b8c5-d5bdcdbde7ce` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/461041d7-2d3d-4e8b-8b69-fd4d7e5dd620` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 44 items, including 41 completed items and 3 failed items, with 1 item for the selected workflow. `GET /workflows/cde5359a-2a6a-4121-803c-b213f528fc50` returned state ARCHITECTURE for the sibling task. `GET /projects/fe276e4a-bf16-49cd-a4cf-e7efbdd639c0/tasks/e9539024-0b5e-4d6f-a7a8-98e638eb0345/workflow` returned status 404. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `461041d7-2d3d-4e8b-8b69-fd4d7e5dd620`. The oldest workflow queue item panel showed oldest queue item `5f97d390-d60d-4e76-9fa2-1ac6cd91e47a`. The workflow queue item count panel showed item count 44, completed count 41, and failed count 3. The completed workflow queue items panel showed completed count 41 and last completed item `461041d7-2d3d-4e8b-8b69-fd4d7e5dd620`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `461041d7-2d3d-4e8b-8b69-fd4d7e5dd620`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 242, Developer 204, QA 186, and DevOps 387. `GET /projects/ecb14a47-27c7-47e9-b48a-c7508670289f/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the oldest selected workflow queue item panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 499 of 499, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueWorkflowOldest.ts`
  - `apps/dashboard/src/taskQueueWorkflowOldest.test.ts`
  - `apps/dashboard/src/TaskQueueWorkflowOldestPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.113 — Show the workflow queue item count for a selected workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the workflow queue item count for a selected workflow. The panel shows whether queue items are recorded for the selected workflow, the reason, the project, the task, the workflow, the item count, and the queued, running, completed, and failed counts. When the selected workflow has no queue item, the panel reports that no workflow queue item is recorded for this workflow. When the selected task has no workflow, the panel reports that no workflow is recorded for this task. After a workflow is queued, the item count is 1 and the queued count is 1. After that item is processed, the queued count is 0 and the completed count is 1. Refresh keeps the current queue item count.
- Evidence: Selecting `Task queue workflow count queued task` showed has items No, reason No workflow queue item is recorded for this workflow, project `52a288dd-c8cc-46fa-93b7-c63cd6bdf66f`, task `49dafb4c-0cad-4baf-8c2c-af48261fbb6d`, workflow `cb80456a-8e50-49ec-b234-ab2288ebeb5a`, item count 0, queued count 0, running count 0, completed count 0, and failed count 0. Refresh kept that status. After the workflow was queued, refresh showed has items Yes, reason Workflow queue items are recorded for this workflow, item count 1, queued count 1, and completed count 0. Refresh kept that status. After processing, refresh showed item count 1, queued count 0, and completed count 1. Refresh kept that status. Selecting `Task queue workflow count sibling task` showed has items No, reason No workflow queue item is recorded for this workflow, project `ab3167e7-6159-4aa9-aab3-68db5a4a82fe`, task `72de1a3a-8bc2-4521-9077-46878086237d`, workflow `66c2d171-a71e-486f-81b9-05ba46e688e7`, and item count 0. Selecting `Task queue workflow count missing task` showed has items No, reason No workflow is recorded for this task, project `0e666ded-5c14-4f76-bbe0-dc21817d43dd`, task `5f9782df-8446-4610-9d64-c4f28f06f660`, workflow None, and item count 0. Selecting `Task queue workflow count queued task` again showed item count 1 and completed count 1. `Task queue workflow count check queued` (`52a288dd-c8cc-46fa-93b7-c63cd6bdf66f`, task `49dafb4c-0cad-4baf-8c2c-af48261fbb6d`, workflow `cb80456a-8e50-49ec-b234-ab2288ebeb5a`) was queued as `e1936459-5236-42a0-814f-7f46d581df88`. `GET /workflows/cb80456a-8e50-49ec-b234-ab2288ebeb5a` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/e1936459-5236-42a0-814f-7f46d581df88` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 45 items, including 42 completed items and 3 failed items, with 1 item for the selected workflow. `GET /workflows/66c2d171-a71e-486f-81b9-05ba46e688e7` returned state ARCHITECTURE for the sibling task. `GET /projects/0e666ded-5c14-4f76-bbe0-dc21817d43dd/tasks/5f9782df-8446-4610-9d64-c4f28f06f660/workflow` returned status 404. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `e1936459-5236-42a0-814f-7f46d581df88`. The workflow queue item count panel showed item count 45, completed count 42, and failed count 3. The completed workflow queue items panel showed completed count 42 and last completed item `e1936459-5236-42a0-814f-7f46d581df88`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `e1936459-5236-42a0-814f-7f46d581df88`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 243, Developer 205, QA 187, and DevOps 389. `GET /projects/52a288dd-c8cc-46fa-93b7-c63cd6bdf66f/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the selected workflow queue item count panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 504 of 504, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueWorkflowCount.ts`
  - `apps/dashboard/src/taskQueueWorkflowCount.test.ts`
  - `apps/dashboard/src/TaskQueueWorkflowCountPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.114 — Show whether a selected workflow has no queue items on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows whether a selected workflow has no queue items. The panel shows whether the selected workflow queue is empty, the reason, the project, the task, the workflow, the item count, and the queued, running, completed, and failed counts. A selected workflow queue is empty when no item for that workflow is queued or running. When the selected task has no workflow, the panel reports that no workflow is recorded for this task. After a workflow is queued, the selected workflow queue is not empty. After that item is processed, the selected workflow queue is empty. Refresh keeps the current empty status.
- Evidence: Selecting `Task queue workflow empty queued task` showed empty Yes, reason The selected workflow queue is empty, project `e5b2cb51-8ea7-483b-8df8-c336f3f0359c`, task `0b5b10fb-69a3-4d95-940c-9a522bbd783d`, workflow `79efee4b-00bc-4aa2-a38b-b0e6079b5bef`, item count 0, queued count 0, running count 0, completed count 0, and failed count 0. Refresh kept that status. After the workflow was queued, refresh showed empty No, reason The selected workflow queue is not empty, item count 1, and queued count 1. Refresh kept that status. After processing, refresh showed empty Yes, reason The selected workflow queue is empty, item count 1, queued count 0, and completed count 1. Refresh kept that status. Selecting `Task queue workflow empty sibling task` showed empty Yes, reason The selected workflow queue is empty, project `d25fc98a-0102-4869-9de0-68bafb830f12`, task `fb2697d7-c82e-4442-8e7e-21f47bc89667`, workflow `acc481a8-4166-4c24-9793-f51d68f2a115`, and item count 0. Selecting `Task queue workflow empty missing task` showed empty Yes, reason No workflow is recorded for this task, project `4531ed51-0a32-4437-a472-7cfda583029f`, task `58e298ec-dfec-405d-b116-d4c8b4c09390`, workflow None, and item count 0. Selecting `Task queue workflow empty queued task` again showed empty Yes, item count 1, and completed count 1. `Task queue workflow empty check queued` (`e5b2cb51-8ea7-483b-8df8-c336f3f0359c`, task `0b5b10fb-69a3-4d95-940c-9a522bbd783d`, workflow `79efee4b-00bc-4aa2-a38b-b0e6079b5bef`) was queued as `786b5309-6ef0-46d8-bf36-6f181dca64e5`. `GET /workflows/79efee4b-00bc-4aa2-a38b-b0e6079b5bef` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/786b5309-6ef0-46d8-bf36-6f181dca64e5` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 46 items, including 43 completed items and 3 failed items, with 1 item for the selected workflow, 0 queued items, and 0 running items. `GET /workflows/acc481a8-4166-4c24-9793-f51d68f2a115` returned state ARCHITECTURE for the sibling task. `GET /projects/4531ed51-0a32-4437-a472-7cfda583029f/tasks/58e298ec-dfec-405d-b116-d4c8b4c09390/workflow` returned status 404. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `786b5309-6ef0-46d8-bf36-6f181dca64e5`. The workflow queue item count panel showed item count 46, completed count 43, and failed count 3. The workflow queue empty status panel showed empty Yes, reason The workflow queue is empty, queued count 0, and running count 0. The completed workflow queue items panel showed completed count 43 and last completed item `786b5309-6ef0-46d8-bf36-6f181dca64e5`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `786b5309-6ef0-46d8-bf36-6f181dca64e5`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status None, status In progress, and state `ARCHITECTURE`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 244, Developer 206, QA 188, and DevOps 391. `GET /projects/e5b2cb51-8ea7-483b-8df8-c336f3f0359c/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the selected workflow queue empty status panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 509 of 509, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueWorkflowEmpty.ts`
  - `apps/dashboard/src/taskQueueWorkflowEmpty.test.ts`
  - `apps/dashboard/src/TaskQueueWorkflowEmptyPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.115 — Show the next queued workflow item for a selected workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the next queued workflow item for a selected workflow. The panel shows whether a queued item is next, the reason, the project, the task, the workflow, the queued count, and the next status, result, error, queue item, workflow, task, and project. The next item is the first queued item for that workflow in submission order. When the selected task has no workflow, the panel reports that no workflow is recorded for this task. After a sibling workflow is queued first and the selected workflow is queued, the selected workflow shows its own queued item. After the sibling item is processed, the selected next item remains. After the selected item is processed, no queued item is next. Refresh keeps the current next item.
- Evidence: Selecting `Task queue workflow next queued task` showed has next No, reason No queued workflow item is next for this workflow, project `13541c5a-ddd9-4afd-9f54-b6b2979d28d1`, task `185247b1-62de-417e-ad36-da06007f5078`, workflow `512d0593-200d-4ea7-b6df-1dd147f133c8`, queued count 0, and next queue item None. After sibling workflow `94ffdbff-7e10-4390-8413-e2c6d99f7b1f` was queued as `c55ba0d7-8ded-42a3-8122-441c2a21feaf` and the selected workflow was queued as `c7d61bec-1437-46b0-bd81-6d44ed660bb0`, refresh showed has next Yes, reason A queued workflow item is next for this workflow, queued count 1, next status Queued, next result None, next queue item `c7d61bec-1437-46b0-bd81-6d44ed660bb0`, next workflow `512d0593-200d-4ea7-b6df-1dd147f133c8`, next task `185247b1-62de-417e-ad36-da06007f5078`, and next project `13541c5a-ddd9-4afd-9f54-b6b2979d28d1`. Refresh kept that next item. After the sibling item was processed, refresh showed the same selected next item. After the selected item was processed, refresh showed has next No, reason No queued workflow item is next for this workflow, queued count 0, and next queue item None. Refresh kept that status. Selecting `Task queue workflow next sibling task` showed has next No, reason No queued workflow item is next for this workflow, project `24365546-eb4c-49d4-83ed-5b66f225a3b2`, task `9d04b9a5-cafe-4c88-ba80-bd0c34459e96`, workflow `94ffdbff-7e10-4390-8413-e2c6d99f7b1f`, and queued count 0. Selecting `Task queue workflow next missing task` showed has next No, reason No workflow is recorded for this task, project `276ee6ac-434d-4997-b7b4-f671981f232b`, task `1ade0b53-d940-4ad2-966f-de54681acb54`, workflow None, and queued count 0. Selecting `Task queue workflow next queued task` again showed has next No and queued count 0. `GET /workflows/512d0593-200d-4ea7-b6df-1dd147f133c8` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/c7d61bec-1437-46b0-bd81-6d44ed660bb0` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 48 items, including 45 completed items and 3 failed items, with 0 queued items and 0 running items. `GET /workflows/94ffdbff-7e10-4390-8413-e2c6d99f7b1f` returned state HUMAN_APPROVAL and approvalStatus pending for the sibling task. `GET /projects/276ee6ac-434d-4997-b7b4-f671981f232b/tasks/1ade0b53-d940-4ad2-966f-de54681acb54/workflow` returned status 404. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `c7d61bec-1437-46b0-bd81-6d44ed660bb0`. The workflow queue item count panel showed item count 48, completed count 45, and failed count 3. The workflow queue empty status panel showed empty Yes, reason The workflow queue is empty, queued count 0, and running count 0. The completed workflow queue items panel showed completed count 45 and last completed item `c7d61bec-1437-46b0-bd81-6d44ed660bb0`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `c7d61bec-1437-46b0-bd81-6d44ed660bb0`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status Completed, status In progress, and state `HUMAN_APPROVAL`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 246, Developer 208, QA 190, and DevOps 395. `GET /projects/13541c5a-ddd9-4afd-9f54-b6b2979d28d1/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the next queued selected workflow item panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 514 of 514, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueWorkflowNext.ts`
  - `apps/dashboard/src/taskQueueWorkflowNext.test.ts`
  - `apps/dashboard/src/TaskQueueWorkflowNextPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.116 — Show the running workflow queue item for a selected workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the running workflow queue item for a selected workflow. The panel shows whether a queue item is running for that workflow, the reason, the project, the task, the workflow, the running count, the queued count, and the running status, result, error, queue item, workflow, task, and project. A queued item that has not started does not appear as running. A running item for another workflow does not appear as the selected workflow running item. While the selected workflow queue item is processing, the panel shows that item as running. After processing finishes, the panel reports that no workflow queue item is running for this workflow. When the selected task has no workflow, the panel reports that no workflow is recorded for this task. Refresh keeps the current running item.
- Evidence: Selecting `Task queue workflow running queued task` showed has running No, reason No workflow queue item is running for this workflow, project `0d29a3c3-5bc6-49dc-b213-0c5705dd4346`, task `f51096a0-8b93-48d7-a68c-39e70382c118`, workflow `ca842c9b-22ff-49a4-9c81-af20d9f07bd6`, running count 0, queued count 0, and running queue item None. Refresh kept that status. After sibling workflow `b3d9046a-7607-4285-932e-c6e896419464` was queued as `d44356b8-7200-4113-8885-08d5274061cd` and the selected workflow was queued as `a0427b94-844d-4a6b-9d02-8dd7454b4466`, refresh showed has running No, running count 0, queued count 1, and running fields None. Refresh kept that status. While the sibling item was running, refresh showed has running No, running count 0, queued count 1, and running queue item None for the selected workflow. After the sibling item finished, refresh showed has running No and queued count 1. While the selected item was processing, refresh showed has running Yes, reason A workflow queue item is running for this workflow, running count 1, queued count 0, running status Running, running result None, running error None, running queue item `a0427b94-844d-4a6b-9d02-8dd7454b4466`, running workflow `ca842c9b-22ff-49a4-9c81-af20d9f07bd6`, running task `f51096a0-8b93-48d7-a68c-39e70382c118`, and running project `0d29a3c3-5bc6-49dc-b213-0c5705dd4346`. After processing finished, refresh showed has running No, running count 0, queued count 0, and running fields None. Refresh kept that status. Selecting `Task queue workflow running sibling task` showed has running No, reason No workflow queue item is running for this workflow, project `466ae4cc-b082-4250-b3ae-8ca91263d7fa`, task `cd63567d-ffcc-48b7-bb59-19f22aaeccbb`, workflow `b3d9046a-7607-4285-932e-c6e896419464`, and running count 0. Selecting `Task queue workflow running missing task` showed has running No, reason No workflow is recorded for this task, project `45b96d91-a342-4eb3-85e2-c5a2bca1bc09`, task `b5141f8e-2563-4316-97e4-a2ece7424ae4`, workflow None, and running count 0. Selecting `Task queue workflow running queued task` again showed has running No and queued count 0. `GET /workflows/ca842c9b-22ff-49a4-9c81-af20d9f07bd6` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/a0427b94-844d-4a6b-9d02-8dd7454b4466` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 50 items, including 47 completed items and 3 failed items, with 0 queued items and 0 running items. `GET /workflows/b3d9046a-7607-4285-932e-c6e896419464` returned state HUMAN_APPROVAL and approvalStatus pending for the sibling task. `GET /projects/45b96d91-a342-4eb3-85e2-c5a2bca1bc09/tasks/b5141f8e-2563-4316-97e4-a2ece7424ae4/workflow` returned status 404. The running workflow queue item panel showed has running No and running count 0 after processing. The next queued workflow item panel showed has next No and queued count 0. The workflow queue empty status panel showed empty Yes, reason The workflow queue is empty, item count 50, and running count 0. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `a0427b94-844d-4a6b-9d02-8dd7454b4466`. The workflow queue item count panel showed item count 50, completed count 47, and failed count 3. The completed workflow queue items panel showed completed count 47 and last completed item `a0427b94-844d-4a6b-9d02-8dd7454b4466`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `a0427b94-844d-4a6b-9d02-8dd7454b4466`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status Completed, status In progress, and state `HUMAN_APPROVAL`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 248, Developer 210, QA 192, and DevOps 399. `GET /projects/0d29a3c3-5bc6-49dc-b213-0c5705dd4346/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the running selected workflow queue item panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 519 of 519, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueWorkflowRunning.ts`
  - `apps/dashboard/src/taskQueueWorkflowRunning.test.ts`
  - `apps/dashboard/src/TaskQueueWorkflowRunningPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.117 — Show the latest failed workflow queue error for a selected workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the latest failed workflow queue error for a selected workflow. The panel shows whether a failed queue error is recorded for that workflow, the reason, the project, the task, the workflow, the failed count, and the latest failed error, status, result, queue item, workflow, task, and project. The latest failed error comes from the most recently failed queue item for that workflow. A queued item that has not failed leaves the latest failed error unchanged. After another queue item for the same workflow fails, the latest failed error and item update. A later failure for another workflow does not replace the selected workflow error. When the selected task has no workflow, the panel reports that no workflow is recorded for this task. Refresh keeps the current failed error.
- Evidence: Selecting `Task queue workflow failed error failed task` showed has error No, reason No failed workflow queue error is recorded for this workflow, project `48c8c7a1-f622-4396-bb38-c7e6ff46bdd4`, task `1ccfc7f3-6094-415c-aadf-eb37bc5ac4fd`, workflow `7e76da6c-c7c7-4b24-8f40-8adf43f703e4`, failed count 0, and failed queue item None. Refresh kept that status. After the workflow was queued as `7dcd294b-2554-4737-aef7-9794a9fbe2f3`, refresh showed has error No and failed count 0. Refresh kept that status. The queued workflow was at DEVELOPMENT without a successful Architect Agent run. Processing it recorded that queue item as failed. The process request returned status 502 because a processed item failed. After processing, refresh showed has error Yes, reason A failed workflow queue error is recorded for this workflow, failed count 1, failed error A successful Architect Agent run is required., failed status Failed, failed result Failed, failed queue item `7dcd294b-2554-4737-aef7-9794a9fbe2f3`, failed workflow `7e76da6c-c7c7-4b24-8f40-8adf43f703e4`, failed task `1ccfc7f3-6094-415c-aadf-eb37bc5ac4fd`, and failed project `48c8c7a1-f622-4396-bb38-c7e6ff46bdd4`. Refresh kept that status. After the workflow was queued again as `d662cec0-151e-4732-85e8-a38abd792582` and processed, refresh showed failed count 2 and failed queue item `d662cec0-151e-4732-85e8-a38abd792582`. Refresh kept that status. After sibling workflow `e92f4aef-9ffb-4090-a4fb-df724b76d370` failed as `1ac73458-977e-4a91-be27-ab0e5ea4dab9`, refresh kept failed count 2 and failed queue item `d662cec0-151e-4732-85e8-a38abd792582` for the selected workflow. Selecting `Task queue workflow failed error sibling task` showed has error Yes, failed count 1, failed queue item `1ac73458-977e-4a91-be27-ab0e5ea4dab9`, project `302e8880-3211-4246-835e-56496a5575cf`, task `9ea818c3-8085-4697-bad7-5a71eacfe6a3`, and workflow `e92f4aef-9ffb-4090-a4fb-df724b76d370`. Selecting `Task queue workflow failed error missing task` showed has error No, reason No workflow is recorded for this task, project `182c3af9-e16c-49e2-ab1a-8aa1c9be2672`, task `224ff746-990d-4499-ba9b-6f5a9bc6367b`, workflow None, and failed count 0. Selecting `Task queue workflow failed error failed task` again showed failed count 2 and failed queue item `d662cec0-151e-4732-85e8-a38abd792582`. `GET /workflows/7e76da6c-c7c7-4b24-8f40-8adf43f703e4` returned state DEVELOPMENT and approvalStatus none after processing. `GET /workflows/queue/d662cec0-151e-4732-85e8-a38abd792582` returned status failed, resultStatus failed, and error `A successful Architect Agent run is required.`. `GET /workflows/queue` returned 53 items, including 47 completed items and 6 failed items, with 0 queued items and 0 running items. `GET /workflows/e92f4aef-9ffb-4090-a4fb-df724b76d370` returned state DEVELOPMENT and approvalStatus none for the sibling task. `GET /projects/182c3af9-e16c-49e2-ab1a-8aa1c9be2672/tasks/224ff746-990d-4499-ba9b-6f5a9bc6367b/workflow` returned status 404. The latest failed workflow queue error panel showed has error Yes, failed count 6, and failed queue item `1ac73458-977e-4a91-be27-ab0e5ea4dab9`. The failed workflow queue status panel showed failed Yes, failed count 6, and failed queue item `1ac73458-977e-4a91-be27-ab0e5ea4dab9`. The workflow queue item count panel showed item count 53, completed count 47, and failed count 6. The latest workflow queue item panel showed latest status Failed, latest error A successful Architect Agent run is required., and latest queue item `1ac73458-977e-4a91-be27-ab0e5ea4dab9`. The workflow queue empty status panel showed empty Yes, reason The workflow queue is empty, and failed count 6. The task queue panel showed can queue Yes, queue status Failed, result Failed, queue error A successful Architect Agent run is required., queue item `d662cec0-151e-4732-85e8-a38abd792582`, approval Not requested, and state `DEVELOPMENT` for the failed task. The sibling task showed can queue Yes, queue status Failed, status In progress, and state `DEVELOPMENT`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `DEVELOPMENT`, step 3 of 9, and approval Not requested for the failed task. Agents showed idle resource counts: Architect completed 248, Developer 213, QA 192, and DevOps 399. `GET /projects/48c8c7a1-f622-4396-bb38-c7e6ff46bdd4/workspaces` returned no workspaces. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the latest failed selected workflow queue error panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 524 of 524, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueWorkflowFailedError.ts`
  - `apps/dashboard/src/taskQueueWorkflowFailedError.test.ts`
  - `apps/dashboard/src/TaskQueueWorkflowFailedErrorPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.118 — Show the latest completed workflow queue result for a selected workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows the latest completed workflow queue result for a selected workflow. The panel shows whether a completed queue result is recorded for that workflow, the reason, the project, the task, the workflow, the completed count, and the latest completed result, status, error, queue item, workflow, task, and project. The latest completed result comes from the most recently completed queue item for that workflow. A queued item that has not finished leaves the latest completed result unchanged. After another queue item for the same workflow completes, the latest completed result and item update. A later completion for another workflow does not replace the selected workflow result. When the selected task has no workflow, the panel reports that no workflow is recorded for this task. Refresh keeps the current completed result.
- Evidence: Selecting `Task queue workflow completed result queued task` showed has result No, reason No completed workflow queue result is recorded for this workflow, project `82037637-0d43-4af7-8804-99b52f744084`, task `a0dd0373-edee-41dd-b85a-e7bdf259a7ca`, workflow `2f743031-902c-4e4c-bd39-3bd612df1fb6`, completed count 0, and completed queue item None. Refresh kept that status. After the workflow was queued as `81822ef6-ff77-47c0-8b1b-64f4a93d112c`, refresh showed has result No and completed count 0. Refresh kept that status. After processing, refresh showed has result Yes, reason A completed workflow queue result is recorded for this workflow, completed count 1, completed result Waiting for approval, completed status Completed, completed error None, completed queue item `81822ef6-ff77-47c0-8b1b-64f4a93d112c`, completed workflow `2f743031-902c-4e4c-bd39-3bd612df1fb6`, completed task `a0dd0373-edee-41dd-b85a-e7bdf259a7ca`, and completed project `82037637-0d43-4af7-8804-99b52f744084`. Refresh kept that status. After the workflow was queued again as `1280c125-ecab-4d5f-9275-5fb4f2a24f24`, refresh kept completed count 1 and completed queue item `81822ef6-ff77-47c0-8b1b-64f4a93d112c`. After that item was processed, refresh showed completed count 2, completed result Waiting for approval, and completed queue item `1280c125-ecab-4d5f-9275-5fb4f2a24f24`. Refresh kept that status. After sibling workflow `e569c14d-6739-46c4-ad22-1a2c540fb921` completed as `b3d34747-9ed5-4a8c-bfb3-4f016d7a133e`, refresh kept completed count 2 and completed queue item `1280c125-ecab-4d5f-9275-5fb4f2a24f24` for the selected workflow. Selecting `Task queue workflow completed result sibling task` showed has result Yes, completed count 1, completed result Waiting for approval, completed queue item `b3d34747-9ed5-4a8c-bfb3-4f016d7a133e`, project `4c54c430-7833-4de2-b3e2-58c6a69af3c5`, task `fe82036a-e66b-431c-8b7f-4c26a8e33cc9`, and workflow `e569c14d-6739-46c4-ad22-1a2c540fb921`. Selecting `Task queue workflow completed result missing task` showed has result No, reason No workflow is recorded for this task, project `21bf68f6-42ae-429f-b4ac-0768ec88b4b5`, task `d0b03e8a-2163-440b-a4f6-c3a12cb01e6b`, workflow None, and completed count 0. Selecting `Task queue workflow completed result queued task` again showed completed count 2 and completed queue item `1280c125-ecab-4d5f-9275-5fb4f2a24f24`. `GET /workflows/2f743031-902c-4e4c-bd39-3bd612df1fb6` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/1280c125-ecab-4d5f-9275-5fb4f2a24f24` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 56 items, including 50 completed items and 6 failed items, with 0 queued items and 0 running items. `GET /workflows/e569c14d-6739-46c4-ad22-1a2c540fb921` returned state HUMAN_APPROVAL and approvalStatus pending for the sibling task. `GET /projects/21bf68f6-42ae-429f-b4ac-0768ec88b4b5/tasks/d0b03e8a-2163-440b-a4f6-c3a12cb01e6b/workflow` returned status 404. The latest completed workflow queue result panel showed has result Yes, completed count 50, completed result Waiting for approval, and completed queue item `b3d34747-9ed5-4a8c-bfb3-4f016d7a133e`. The completed workflow queue status panel showed completed Yes, completed count 50, and completed queue item `b3d34747-9ed5-4a8c-bfb3-4f016d7a133e`. The workflow queue item count panel showed item count 56, completed count 50, and failed count 6. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `b3d34747-9ed5-4a8c-bfb3-4f016d7a133e`. The workflow queue empty status panel showed empty Yes, reason The workflow queue is empty, and completed count 50. The latest failed workflow queue error panel showed failed count 6 and failed queue item `1ac73458-977e-4a91-be27-ab0e5ea4dab9`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `1280c125-ecab-4d5f-9275-5fb4f2a24f24`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status Completed, status In progress, and state `HUMAN_APPROVAL`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 250, Developer 215, QA 194, and DevOps 403. `GET /projects/82037637-0d43-4af7-8804-99b52f744084/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the latest completed selected workflow queue result panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 529 of 529, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueWorkflowCompletedResult.ts`
  - `apps/dashboard/src/taskQueueWorkflowCompletedResult.test.ts`
  - `apps/dashboard/src/TaskQueueWorkflowCompletedResultPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.119 — Show queued workflow queue items for a selected workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows queued workflow queue items for a selected workflow. The panel shows whether queued items are recorded for that workflow, the reason, the project, the task, the workflow, the item count, the queued count, the first queued item, the last queued item, and each queued item identifier in submission order. When no queued item is recorded for the workflow, the panel reports that no queued workflow queue item is recorded for this workflow. A queued item for another workflow does not appear in the selected workflow list. After the selected queued item is processed, the panel reports that no queued workflow queue item is recorded for this workflow. When the selected task has no workflow, the panel reports that no workflow is recorded for this task. Refresh keeps the current queued items.
- Evidence: Selecting `Task queue workflow queued items queued task` showed has queued No, reason No queued workflow queue item is recorded for this workflow, project `91b0f59d-9f79-4917-9f7f-dd5a7984f5ff`, task `ca31edda-6a88-4988-88fb-c28662c84fcc`, workflow `667d9dc3-8ed7-412a-95b8-3a92f929f0bc`, item count 0, queued count 0, first queued item None, last queued item None, and queued items None. Refresh kept that status. After sibling workflow `4c2717da-83a8-4314-ac86-c4cbe6e89028` was queued as `f41c058d-2fbf-429c-ab38-dcf35e611624` and the selected workflow was queued as `bc2249fd-b8da-43c5-b78f-1f07a8d1bdea`, refresh showed has queued Yes, reason Queued workflow queue items are recorded for this workflow, item count 1, queued count 1, first queued item `bc2249fd-b8da-43c5-b78f-1f07a8d1bdea`, last queued item `bc2249fd-b8da-43c5-b78f-1f07a8d1bdea`, and queued items `1. Queued bc2249fd-b8da-43c5-b78f-1f07a8d1bdea`. Refresh kept that status. After the sibling item was processed, refresh kept the selected queued item. After the selected item was processed, refresh showed has queued No, reason No queued workflow queue item is recorded for this workflow, item count 1, queued count 0, and queued items None. Refresh kept that status. Selecting `Task queue workflow queued items sibling task` showed has queued No, item count 1, queued count 0, project `9ca69c4a-ac59-4707-8652-da75a07d2c04`, task `cfd611d3-2be1-4f54-b489-4318747b02d9`, and workflow `4c2717da-83a8-4314-ac86-c4cbe6e89028`. Selecting `Task queue workflow queued items missing task` showed has queued No, reason No workflow is recorded for this task, project `480adfa6-4fd4-4f97-b457-59c5c440c9d5`, task `b95f1934-7086-482f-b712-8f4f10633996`, workflow None, and item count 0. Selecting `Task queue workflow queued items queued task` again showed has queued No, item count 1, and queued count 0. `GET /workflows/667d9dc3-8ed7-412a-95b8-3a92f929f0bc` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/bc2249fd-b8da-43c5-b78f-1f07a8d1bdea` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 58 items, including 52 completed items and 6 failed items, with 0 queued items and 0 running items. `GET /workflows/4c2717da-83a8-4314-ac86-c4cbe6e89028` returned state HUMAN_APPROVAL and approvalStatus pending for the sibling task. `GET /projects/480adfa6-4fd4-4f97-b457-59c5c440c9d5/tasks/b95f1934-7086-482f-b712-8f4f10633996/workflow` returned status 404. The queued workflow queue items panel showed has queued No, queued count 0, and queued items None. The queued workflow presence panel showed queued No, reason No workflow is queued, and queued count 0. The workflow queue item count panel showed item count 58, completed count 52, and failed count 6. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `bc2249fd-b8da-43c5-b78f-1f07a8d1bdea`. The workflow queue empty status panel showed empty Yes, reason The workflow queue is empty, and queued count 0. The next queued workflow item panel showed has next No and queued count 0. The latest completed workflow queue result panel showed completed count 52, completed result Waiting for approval, and completed queue item `bc2249fd-b8da-43c5-b78f-1f07a8d1bdea`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `bc2249fd-b8da-43c5-b78f-1f07a8d1bdea`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status Completed, status In progress, and state `HUMAN_APPROVAL`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 252, Developer 217, QA 196, and DevOps 407. `GET /projects/91b0f59d-9f79-4917-9f7f-dd5a7984f5ff/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the selected workflow queued items panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 533 of 533, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueWorkflowQueuedItems.ts`
  - `apps/dashboard/src/taskQueueWorkflowQueuedItems.test.ts`
  - `apps/dashboard/src/TaskQueueWorkflowQueuedItemsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 12.120 — Show completed workflow queue items for a selected workflow on the dashboard

- Date: 2026-12-11
- Result: Passed
- Summary: The Workflows page now shows completed workflow queue items for a selected workflow. The panel shows whether completed items are recorded for that workflow, the reason, the project, the task, the workflow, the item count, the completed count, the first completed item, the last completed item, and each completed item identifier in submission order. When no completed item is recorded for the workflow, the panel reports that no completed workflow queue item is recorded for this workflow. A completed item for another workflow does not appear in the selected workflow list. After the selected workflow is queued again, the completed list stays unchanged until that item finishes. When the selected task has no workflow, the panel reports that no workflow is recorded for this task. Refresh keeps the current completed items.
- Evidence: Selecting `Task queue workflow completed items queued task` showed has completed No, reason No completed workflow queue item is recorded for this workflow, project `e8b83930-fb48-42a8-ad0c-a6347eaa42b4`, task `a07b3c6b-e54d-41ba-a67d-22c9fa35862c`, workflow `3f288844-e434-4140-9be3-ee9b8e1b4bcf`, item count 0, completed count 0, first completed item None, last completed item None, and completed items None. Refresh kept that status. After sibling workflow `fefb2454-72a0-46b1-aa98-f33cc355580d` was queued as `2f308141-4b2a-434e-84b6-9ca6684d113e` and the selected workflow was queued as `955f7d8b-61b0-4dd4-b905-d52222897c69`, refresh showed has completed No, reason No completed workflow queue item is recorded for this workflow, item count 1, completed count 0, and completed items None. After the sibling item was processed, refresh kept has completed No and completed items None. After the selected item was processed, refresh showed has completed Yes, reason Completed workflow queue items are recorded for this workflow, item count 1, completed count 1, first completed item `955f7d8b-61b0-4dd4-b905-d52222897c69`, last completed item `955f7d8b-61b0-4dd4-b905-d52222897c69`, and completed items `1. Completed Waiting for approval 955f7d8b-61b0-4dd4-b905-d52222897c69`. After the selected workflow was queued again as `03194d41-1451-40dc-82c0-d0813529c6c3`, refresh kept completed count 1, item count 2, and completed items `1. Completed Waiting for approval 955f7d8b-61b0-4dd4-b905-d52222897c69`. After that item was processed, refresh showed completed count 2, first completed item `955f7d8b-61b0-4dd4-b905-d52222897c69`, last completed item `03194d41-1451-40dc-82c0-d0813529c6c3`, and completed items `1. Completed Waiting for approval 955f7d8b-61b0-4dd4-b905-d52222897c69` and `2. Completed Waiting for approval 03194d41-1451-40dc-82c0-d0813529c6c3`. After the sibling workflow was queued again as `3dfade39-b2ae-4ee2-82d4-9baa2fcdcb7a` and processed, the selected list stayed at those two completed items. Selecting `Task queue workflow completed items sibling task` showed has completed Yes, completed count 2, first completed item `2f308141-4b2a-434e-84b6-9ca6684d113e`, last completed item `3dfade39-b2ae-4ee2-82d4-9baa2fcdcb7a`, project `0e5e4435-5c63-4759-9c40-d9c83bd6dfc6`, task `b1537ad4-0a7c-48e7-a471-03dc9e36701a`, and workflow `fefb2454-72a0-46b1-aa98-f33cc355580d`. Selecting `Task queue workflow completed items missing task` showed has completed No, reason No workflow is recorded for this task, project `d103644b-5136-4911-9bfa-bb343fd520c4`, task `22e28b02-20b4-4676-ac53-540095617f5f`, workflow None, and item count 0. Selecting `Task queue workflow completed items queued task` again showed has completed Yes, completed count 2, and item count 2. `GET /workflows/3f288844-e434-4140-9be3-ee9b8e1b4bcf` returned state HUMAN_APPROVAL and approvalStatus pending after processing. `GET /workflows/queue/03194d41-1451-40dc-82c0-d0813529c6c3` returned status completed and resultStatus waiting_for_approval. `GET /workflows/queue` returned 62 items, including 56 completed items and 6 failed items, with 0 queued items and 0 running items. `GET /workflows/fefb2454-72a0-46b1-aa98-f33cc355580d` returned state HUMAN_APPROVAL and approvalStatus pending for the sibling task. `GET /projects/d103644b-5136-4911-9bfa-bb343fd520c4/tasks/22e28b02-20b4-4676-ac53-540095617f5f/workflow` returned status 404. The completed workflow queue items panel showed has completed Yes, completed count 56, and last completed item `3dfade39-b2ae-4ee2-82d4-9baa2fcdcb7a`. The queued workflow presence panel showed queued No, reason No workflow is queued, and queued count 0. The workflow queue item count panel showed item count 62, completed count 56, and failed count 6. The latest workflow queue item panel showed latest status Completed, latest result Waiting for approval, and latest queue item `3dfade39-b2ae-4ee2-82d4-9baa2fcdcb7a`. The workflow queue empty status panel showed empty Yes, reason The workflow queue is empty, and queued count 0. The next queued workflow item panel showed has next No and queued count 0. The latest completed workflow queue result panel showed completed count 56, completed result Waiting for approval, and completed queue item `3dfade39-b2ae-4ee2-82d4-9baa2fcdcb7a`. The selected workflow queued items panel showed has queued No, item count 2, queued count 0, and queued items None. The latest completed selected workflow queue result panel showed completed count 2, completed result Waiting for approval, and completed queue item `03194d41-1451-40dc-82c0-d0813529c6c3`. The selected workflow queue items panel showed item count 2, completed count 2, and queue items `1. Completed 955f7d8b-61b0-4dd4-b905-d52222897c69` and `2. Completed 03194d41-1451-40dc-82c0-d0813529c6c3`. The task queue panel showed queue status Completed, result Waiting for approval, queue item `03194d41-1451-40dc-82c0-d0813529c6c3`, approval Pending, and state `HUMAN_APPROVAL` for the processed task. The sibling task showed can queue Yes, queue status Completed, status In progress, and state `HUMAN_APPROVAL`. The missing task showed queue status None, state No workflow, and workflow None. The workflow state panel showed state `HUMAN_APPROVAL`, step 7 of 9, and approval Pending for the processed task. The approval panel showed Pending. The execution panel showed can execute No and that workflow execution is waiting for human approval. Agents showed idle resource counts: Architect completed 254, Developer 219, QA 198, and DevOps 411. `GET /projects/e8b83930-fb48-42a8-ad0c-a6347eaa42b4/workspaces` returned 18 files. GitHub showed owner `MaighaInc`. Settings showed provider `mock`, model `mock-model`, and workflow timeout 300000 ms. Dashboard health showed status `ok`. The mobile layout at 390×844 showed Workflows with the selected workflow completed items panel without horizontal overflow. Related pages Dashboard, Projects, Agents, Workflows, Logs, Artifacts, Tests, Docker, Deployments, GitHub, Usage, Settings, and Manual loaded. `npm run typecheck` passed. `npm test` passed 204 of 204 tests. `npm run build` passed. Dashboard typecheck passed, dashboard tests passed 537 of 537, and the dashboard build passed.
- Files changed:
  - `apps/dashboard/src/taskQueueWorkflowCompletedItems.ts`
  - `apps/dashboard/src/taskQueueWorkflowCompletedItems.test.ts`
  - `apps/dashboard/src/TaskQueueWorkflowCompletedItemsPanel.tsx`
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Not committed. Waiting for the requested commit.

## TASK 13.1 — Add an OIDC/BFF login flow with PKCE and a session cookie

- Date: 2026-12-22
- Result: Passed
- Summary: The API now has an OIDC/BFF login flow with PKCE S256 and a session cookie. `GET /auth/login` redirects to the configured OpenID Connect provider with a one-time state, a nonce, and an S256 code challenge, and sets a short-lived `maf_auth_state` cookie. `GET /auth/callback` checks the state against the state cookie and the stored login, exchanges the code with the PKCE verifier, checks the ID token signature and claims, creates an opaque session, sets the `maf_session` cookie, clears the state cookie, and redirects to the dashboard. `GET /auth/session` reports whether login is configured, whether the caller is signed in, the user claims, and the session expiry. `POST /auth/logout` removes the session and clears the cookie. Without `OIDC_ISSUER` and `OIDC_CLIENT_ID`, `/auth/session` reports `configured: false` and `/auth/login` returns `auth_not_configured`. API routes are not protected yet; TASK 13.2 adds route authentication.
- Evidence: `npm run typecheck` and `npm run build` passed. `npx tsx --test src/auth/sessions.test.ts src/auth/oidc.test.ts src/auth/auth.test.ts src/config.test.ts` passed 36 tests, including the full login flow against a local test identity provider: `GET /auth/login` returned 302 with `response_type=code`, `code_challenge_method=S256`, state, nonce, and a `maf_auth_state` cookie with `HttpOnly`, `SameSite=Lax`, `Max-Age=600`, and no `Secure` on HTTP; `GET /auth/callback` returned 302 to the dashboard with a cleared state cookie and a `maf_session` cookie with `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Max-Age=60`; the token request included the PKCE verifier whose S256 hash matched the challenge; `GET /auth/session` returned subject `user-1`, email `operator@example.test`, name `Test Operator`, and a future expiry; `POST /auth/logout` returned `authenticated: false` and cleared the cookie; the old cookie then returned `authenticated: false`; a reused state returned 400 `invalid_auth`; a missing or different state cookie returned 400 `invalid_auth`; a provider error returned 400 `invalid_auth`; a wrong ID token nonce and a rejected token request returned 502 `auth_failed`; an unconfigured server returned `configured: false` and 503 `auth_not_configured`. The RFC 7636 S256 test vector matched. `npm test` passed 223 tests with 0 failures.
- Files changed:
  - `src/auth/sessions.ts`
  - `src/auth/sessions.test.ts`
  - `src/auth/oidc.ts`
  - `src/auth/oidc.test.ts`
  - `src/auth/flow.ts`
  - `src/auth/auth.test.ts`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/server.ts`
  - `package.json`
  - `.env.example`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/SECURITY_MODEL.md`
  - `docs/TROUBLESHOOTING.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed on branch `freebuff/task-13-1-oidc-login` and opened as a pull request to `main`.

## TASK 13.2 — Require an authenticated identity on every API route except /health

- Date: 2026-12-22
- Result: Passed
- Summary: When OIDC login is configured, the API now checks the `maf_session` cookie before routing. Every API route except `GET /health` and the four `/auth/...` routes returns 401 `authentication_required` when the session is missing, unknown, or expired. A valid session continues to the route as before. Without OIDC login, the API stays open on loopback as in the local baseline. Roles and actor audit follow in later Milestone 13 tasks.
- Evidence: `npm run typecheck` passed. `npx tsx --test src/auth/auth.test.ts` passed 9 tests. With OIDC configured, unauthenticated requests to `/projects`, `/settings`, `/agents`, `/llm/status`, `/workflows/queue`, `/unknown`, and `POST /projects` returned 401 `authentication_required`; a bogus `maf_session` cookie returned 401; `GET /health`, `GET /auth/session`, and `GET /auth/login` stayed open. After sign-in, `GET /projects` returned 200 with an empty list, `POST /projects` returned 201, and `GET /settings` returned 200. After `POST /auth/logout`, the old cookie returned 401 `authentication_required`. Without OIDC configuration, `GET /projects` and `GET /settings` returned 200, `POST /projects` returned 201, and `GET /auth/session` reported `configured: false`. The full `npm test` passed 225 tests with 0 failures, and `npm run build` passed.
- Files changed:
  - `src/server.ts`
  - `src/auth/auth.test.ts`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/SECURITY_MODEL.md`
  - `docs/TROUBLESHOOTING.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed on branch `freebuff/task-13-2-authenticated-routes` and opened as a pull request to `main`. Depends on TASK 13.1 in PR #14.

## TASK 13.3 — Add the roles Viewer, Operator, Approver, Release manager, and Administrator, and enforce them in the API

- Date: 2026-12-22
- Result: Passed
- Summary: The API now reads factory roles from the ID token claim named by `OIDC_ROLES_CLAIM` (default `roles`). The claim can be a list or a space- or comma-separated string. Accepted values are `viewer`, `operator`, `approver`, `release_manager` (also `release-manager`), and `administrator` (also `admin`). Unknown values are ignored. When OIDC login is configured, the API checks the route permission against the session roles before routing and returns 403 `role_required` when the role is not allowed. Viewer can read. Operator can read, run agents and workflows, and queue, retry, or recover. Approver can read and approve or reject. Release manager can read, approve or reject, and deploy or verify staging. Administrator can use every route, including linking or creating a GitHub repository. A signed-in user with no accepted role is denied every API route except `/health` and the `/auth/...` routes. The session response now includes the user's roles.
- Evidence: `npm run typecheck` passed. `npx tsx --test src/auth/roles.test.ts src/auth/sessions.test.ts src/auth/oidc.test.ts src/auth/auth.test.ts src/config.test.ts` passed 44 tests. Role tests covered claim parsing, aliases, unknown values, the permission matrix for all five roles, and route-permission mapping. Integration tests used a local OIDC provider: Viewer got 200 on `GET /projects` and 403 `role_required` with `required: operate` on `POST /projects` and on approve; Operator got 201 on `POST /projects` and 403 on approve, staging deploy, and GitHub link; Approver got 404 (role allowed, record missing) on approve and 403 on `POST /projects` and staging deploy; Release manager got 404 on reject and staging deploy and 403 on `POST /projects`; Administrator got 404 on GitHub link for a missing project and 201 on `POST /projects`; a user with no roles claim got 403 `role_required` on `GET /projects` and `roles: []` in `/auth/session`. The full `npm test` passed 231 tests with 0 failures, and `npm run build` passed.
- Files changed:
  - `src/auth/roles.ts`
  - `src/auth/roles.test.ts`
  - `src/auth/sessions.ts`
  - `src/auth/sessions.test.ts`
  - `src/auth/oidc.ts`
  - `src/auth/oidc.test.ts`
  - `src/auth/flow.ts`
  - `src/auth/auth.test.ts`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/server.ts`
  - `package.json`
  - `.env.example`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/SECURITY_MODEL.md`
  - `docs/TROUBLESHOOTING.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed on branch `freebuff/task-13-3-roles` and opened as a pull request to `main`. Depends on TASK 13.1 and TASK 13.2 in PR #14 and PR #15.

## TASK 13.4 — Add separation of duties for approval

- Date: 2026-12-22
- Result: Passed
- Summary: A workflow now records the subject of the signed-in user who created it as `submittedBy`, and the database stores it in `workflows.submitted_by`. Without OIDC login, the value is `local`. The `APPROVAL_SEPARATION_OF_DUTIES` setting defaults to `true`. When OIDC login is configured and this setting is `true`, the signed-in user who created the workflow cannot approve it. The API returns 403 `separation_of_duties`. Rejection stays allowed. The approval status response also returns `submittedBy`.
- Evidence: `npm run typecheck` passed. `npx tsx --test src/auth/auth.test.ts src/projects/store.test.ts src/config.test.ts` passed 42 tests. The new integration test used a local OIDC provider with two subjects: an administrator created a project, a task, and a workflow, and advanced the workflow to `HUMAN_APPROVAL`; `GET /workflows/:id/approval` reported `submittedBy: user-admin`; `POST /workflows/:id/approve` by the same administrator returned 403 `separation_of_duties`; a different user with the approver role then approved it and got 200 with approval status `approved` and `submittedBy: user-admin`. The store test confirmed that `submittedBy` survives a database reopen. Configuration tests covered the default `true`, the `false` value, and an invalid value.
- Files changed:
  - `src/auth/auth.test.ts`
  - `src/config.ts`
  - `src/config.test.ts`
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/server.ts`
  - `src/workflow/graph.test.ts`
  - `.env.example`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/SECURITY_MODEL.md`
  - `docs/TROUBLESHOOTING.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed on branch `freebuff/task-13-4-separation-of-duties` and opened as a pull request to `main`. Depends on TASK 13.1, TASK 13.2, and TASK 13.3, which are merged to `main`.

## TASK 13.5 — Record actor, role, request ID, source IP, and reason in approval history

- Date: 2026-12-22
- Result: Passed
- Summary: Approval and rejection history events now record `actorSubject`, `actorEmail`, `actorRole`, `requestId`, `sourceIp`, and `reason`. The database stores them in new `workflow_history` columns, with migration for existing databases. The API reuses a valid incoming `x-request-id` header (1 to 128 characters from letters, digits, `.`, `_`, `:`, and `-`) or generates a new UUID, and returns it in the `x-request-id` response header. `POST /workflows/:id/approve` and `POST /workflows/:id/reject` accept an optional JSON body `{ "reason": "..." }` with up to 500 characters; an invalid reason returns 400 `invalid_approval_reason`. Without OIDC login, `actorSubject` and `actorRole` are `local`.
- Evidence: `npm run typecheck` passed. `npx tsx --test src/audit.test.ts src/workflow/approval.test.ts src/projects/store.test.ts src/auth/auth.test.ts` passed 30 tests. The audit tests covered the request ID header, generated fallback IDs, IPv4-mapped source IP removal, and role joining. The approval tests covered empty, trimmed, non-object, non-text, and too-long reasons. The store test confirmed that the audit fields survive a database reopen. The integration test used a local OIDC provider: an invalid reason returned 400 `invalid_approval_reason`; approval with `x-request-id: req-approval-1` and reason `"  Looks good to deploy.  "` returned 200 and the same `x-request-id` header; `GET /workflows/:id/history` showed the approved event with actor subject `user-approver`, email `operator@example.test`, role `approver`, request ID `req-approval-1`, source IP `127.0.0.1`, and reason `Looks good to deploy.`; the created event had empty audit fields. A response without an incoming request ID returned a generated UUID in `x-request-id`. The full `npm test` passed 221 tests with 17 failures. All 17 failures need Docker and failed because the Docker Desktop daemon was not running, the same as in TASK 13.4.
- Files changed:
  - `src/audit.ts`
  - `src/audit.test.ts`
  - `src/workflow/approval.ts`
  - `src/workflow/approval.test.ts`
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/server.ts`
  - `src/auth/auth.test.ts`
  - `package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/SECURITY_MODEL.md`
  - `docs/TROUBLESHOOTING.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed on branch `freebuff/task-13-5-approval-audit-history` and opened as a pull request to `main`. Depends on TASK 13.4 in PR #17.

## TASK 13.6 — Record actor and request ID in workflow and deployment history

- Date: 2026-12-22
- Result: Passed
- Summary: Workflow history events caused by an HTTP request (created, advanced, approval requested, retried, timed out, recovered) now record `actorSubject`, `actorEmail`, `actorRole`, `requestId`, and `sourceIp`. Deployment history events (registry pushed, staging deployed, deployment verified) now record the same five fields in new `deployment_history` columns, with migration for existing databases. Without OIDC login, `actorSubject` and `actorRole` are `local`. Automated workflow execution events have empty actor fields.
- Evidence: `npm run typecheck` passed. `npx tsx --test src/projects/store.test.ts src/auth/auth.test.ts` passed 24 tests. The store test created, advanced, and retried a workflow, saved a staging deployment, reopened the database, and confirmed the actor fields and request IDs on the workflow history events and the deployment history event. The integration test used a local OIDC provider: an administrator created a workflow with `x-request-id: req-create`, advanced it with `req-advance`, and retried it with `req-retry`; `GET /workflows/:id/history` showed `actorSubject: user-admin`, email `operator@example.test`, role `administrator`, source IP `127.0.0.1`, and the matching request IDs on the created, advanced, and retried events. The full `npm test` passed 223 tests with 17 failures. All 17 failures need Docker and failed because the Docker Desktop daemon was not running, the same as in TASK 13.4 and TASK 13.5. The Docker-dependent deployment routes could not be tested.
- Files changed:
  - `src/projects/store.ts`
  - `src/projects/store.test.ts`
  - `src/server.ts`
  - `src/auth/auth.test.ts`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/SECURITY_MODEL.md`
  - `docs/TROUBLESHOOTING.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed on branch `freebuff/task-13-6-workflow-deployment-audit` and opened as a pull request to `main`. Depends on TASK 13.5 in PR #18.

## TASK 13.7 — Add CSRF protection, strict CORS, session expiry, and logout

- Date: 2026-12-22
- Result: Passed
- Summary: Each session now has a `csrfToken` (returned by `GET /auth/session`, which also sends `Cache-Control: no-store`). While signed in, every state-changing request must send the token in `x-csrf-token`, or the API returns 403 `csrf_token_invalid`. This includes `POST /auth/logout`. CORS headers go only to the origin of `DASHBOARD_URL` (`Access-Control-Allow-Origin`, `Access-Control-Allow-Credentials`, `Vary: Origin`). State-changing requests and preflight `OPTIONS` requests from other origins return 403 `origin_not_allowed`; `GET` requests from other origins get no CORS headers. An expired session returns 401 `authentication_required` and clears the session cookie. `POST /auth/logout` removes the server-side session, clears the cookie, and the old cookie then gets 401. `createFactoryServer` and `startFactoryServer` accept an optional clock for tests.
- Evidence: `npm run typecheck` passed. `npx tsx --test src/auth/sessions.test.ts src/auth/auth.test.ts` passed 21 tests. Unit tests check `csrfTokenValid`, the unique CSRF token on each session, and session expiry. Integration tests with the local OIDC provider check: an expired session gets 401 with a cleared cookie and `/auth/session` shows signed out; a state-changing request with no token or a wrong token gets 403 `csrf_token_invalid`; a request from `http://evil.example` gets 403 `origin_not_allowed` and no CORS header; a request from the dashboard origin with the token succeeds and gets the CORS headers; allowed and rejected preflight `OPTIONS` requests; logout without the token gets 403 and keeps the session, and logout with the token ends it. The full `npm test` passed 227 tests with 17 failures. All 17 failures need Docker and failed because the Docker Desktop daemon was not running, the same as in TASK 13.4 to TASK 13.6.
- Files changed:
  - `src/auth/sessions.ts`
  - `src/auth/sessions.test.ts`
  - `src/auth/auth.test.ts`
  - `src/server.ts`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/SECURITY_MODEL.md`
  - `docs/TROUBLESHOOTING.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed on branch `freebuff/task-13-7-csrf-cors-session-logout` and opened as a pull request to `main`. Depends on TASK 13.6 in PR #19.

## TASK 13.8 — Add sign-in, sign-out, and role-aware controls to the dashboard

- Date: 2026-12-22
- Result: Passed
- Summary: The dashboard now loads `GET /api/auth/session` on start. When OIDC login is configured and no session exists, it shows a sign-in gate with a link to `/api/auth/login` and hides the dashboard panels. The header shows the signed-in user, roles, allowed actions, and session end time, plus a Sign out button that calls `POST /api/auth/logout` with the CSRF token. A new `apps/dashboard/src/auth.ts` module parses the session, mirrors the server role permission matrix, keeps the CSRF token in memory, and provides `apiFetch`, which sends `credentials: "same-origin"` and adds `x-csrf-token` to state-changing requests. All 64 dashboard data modules now use `apiFetch`. Role-aware controls: Projects hides create forms and disables task status changes without `operate`; Deployments hides approve/reject without `approve` and hides Continue deployment without `operate`; Manual requests disables run buttons without a non-read permission and hides the Manual nav item for viewers; workflow action panels (advance, retry, recover, execute, queue, task create/execute/queue/process) need `operate`, and task approve/reject panels need `approve`. The API still enforces every route permission. Without OIDC login, the dashboard stays open as before.
- Evidence: `npm run typecheck` passed. `npm run typecheck:dashboard` passed. `npx tsx --test apps/dashboard/src/auth.test.ts` passed 6 tests: session parsing and invalid input, the role permission matrix, local mode and signed-out permissions, `apiFetch` CSRF header on POST and PATCH only, keeping an explicit header, and session fetch plus logout clearing the token. `npm run test:dashboard` passed 543 tests with 0 failures. `npm run build:dashboard` passed. The full `npm test` passed 227 tests with 17 failures. All 17 failures need Docker and failed because the Docker Desktop daemon was not running, the same as in TASK 13.4 to TASK 13.7. The dashboard UI was not opened in a browser, so the sign-in gate, header, and role-aware controls were not viewed.
- Files changed:
  - `apps/dashboard/src/auth.ts` (new)
  - `apps/dashboard/src/auth.test.ts` (new)
  - `apps/dashboard/src/AuthPanel.tsx` (new)
  - `apps/dashboard/src/App.tsx`
  - `apps/dashboard/src/ProjectsPanel.tsx`
  - `apps/dashboard/src/DeploymentsPanel.tsx`
  - `apps/dashboard/src/ManualRequestsPanel.tsx`
  - 64 dashboard data modules now import and call `apiFetch`
  - `apps/dashboard/package.json`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/SECURITY_MODEL.md`
  - `docs/TROUBLESHOOTING.md`
  - `docs/CHANGELOG.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed on branch `freebuff/task-13-8-dashboard-auth-controls` and opened as a pull request to `main`. Depends on TASK 13.7 in PR #20.

## TASK 13.9 — Update the security model and architecture documents

- Date: 2026-12-22
- Result: Passed
- Summary: Updated the Architecture Design Document to version 1.1 for Milestone 13. The header, baseline note, scope, constraint and decision D10 now describe optional OIDC/BFF sign-in with RBAC. Sections 4.1, 4.2, 5.1, 5.3, 5.8 and the data model include the auth modules, request pipeline steps, auth routes, OIDC environment variables and audit columns. Section 8 now describes the implemented authentication, role permission matrix, separation of duties, audit actor fields, auth controls, risks and the implemented Section 8.9 design, with remaining work listed. The roadmap, conformance checklist, error-code appendix, scenario guidance, dashboard map, safety rules, source map and glossary are updated. The diagram generator is updated for Figures 9, 11, 17, 25 and 30, and the diagrams are regenerated. The Hello World tutorial note is updated for optional OIDC sign-in. The architecture design HTML and PDF and tutorial HTML and PDF are rebuilt from Markdown.
- Evidence: `python docs/architecture/tools/generate_diagrams.py` ran and the committed diagrams match its output. `MAF_PDF_PY=python node docs/architecture/tools/build_pdf.mjs` built a 91-page PDF with 86 of 86 headings mapped. `MAF_PDF_PY=python node docs/architecture/tools/build_tutorial_pdf.mjs` built a 19-page tutorial PDF with 15 of 15 headings mapped. PDF text checks found the implemented Section 8.9 heading, the new error rows and the updated auth sentences, and found no stale "proposed, not implemented", "Inbound authentication: none", "No host authentication in the baseline" or "no user sign-in" text. Only documents, diagrams and generated HTML/PDF files changed in this task. The temporary `marked` and `playwright` packages used for the rebuild were installed with `--no-save --package-lock=false`; `package.json` and `package-lock.json` are unchanged.
- Files changed:
  - `docs/architecture/MAF_Architecture_Design.md`
  - `docs/architecture/MAF_Architecture_Design.html`
  - `docs/architecture/MAF_Architecture_Design.pdf`
  - `docs/architecture/tools/generate_diagrams.py`
  - `docs/architecture/assets/diagrams/09-security-boundaries.svg`
  - `docs/architecture/assets/diagrams/11-http-request-pipeline.svg`
  - `docs/architecture/assets/diagrams/17-oidc-bff-rbac.svg`
  - `docs/architecture/assets/diagrams/25-usage-scenarios.svg`
  - `docs/architecture/assets/diagrams/30-tutorial-staging.svg`
  - `docs/HELLO_WORLD_TUTORIAL.md`
  - `docs/HELLO_WORLD_TUTORIAL.html`
  - `docs/HELLO_WORLD_TUTORIAL.pdf`
  - `docs/SECURITY_MODEL.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/CHANGELOG.md`
  - `README.md`
  - `docs/TASK_HISTORY.md`
- Note: Committed on branch `freebuff/task-13-9-security-architecture-docs` and opened as a pull request to `main`. Depends on TASK 13.8 in PR #21. Milestone 13 is complete with this task.


## TASK 14.1 — Add a cost budget cap that stops model calls when estimated spend reaches a limit

- Date: 2026-12-23
- Result: Passed
- Summary: Added a model cost budget cap with `LLM_COST_BUDGET_USD`, default 10.00 USD and required to be greater than 0. Before each model call, `createMonitoredLlmProvider` sums the stored estimated cost across all usage events. When the total is at or above the budget, it throws `LlmError` with code `llm_budget_exceeded`, does not call the provider, and records no usage event. The API returns 429 `llm_budget_exceeded`. Direct completions and agent runs are blocked; agents rethrow the budget error so workflow and agent routes report it. `GET /usage` now reports `costBudgetUsd`, `budgetReached`, and `remainingBudgetUsd`; `GET /settings` and `GET /llm/status` report `costBudgetUsd`. Updated environment example, README, architecture, security model, troubleshooting, changelog, implementation plan, current status, and this task history.
- Evidence: `npm run typecheck` passed. `npx tsx --test src/config.test.ts src/llm/usage.test.ts src/llm/provider.test.ts` passed 34 tests. `npx tsx --test --test-name-pattern "POST /llm/complete|GET /settings|GET /llm/status|cost and token usage" src/server.test.ts` passed 6 tests, including the new budget test: first `POST /llm/complete` returned 200, second returned 429 `llm_budget_exceeded`, `/usage` reported one request with `costBudgetUsd` 0.000001, `budgetReached` true, and `remainingBudgetUsd` 0, `/settings` and `/llm/status` reported the budget, and a requirement submission after the budget was reached returned 429 `llm_budget_exceeded` with no new usage event. Full `npm test` passed 248 tests with 0 failures. `python docs/architecture/tools/generate_diagrams.py` ran and the committed diagrams match its output.
- Files changed:
  - `.env.example`
  - `README.md`
  - `docs/ARCHITECTURE.md`
  - `docs/CHANGELOG.md`
  - `docs/CURRENT_STATUS.md`
  - `docs/IMPLEMENTATION_PLAN.md`
  - `docs/SECURITY_MODEL.md`
  - `docs/TASK_HISTORY.md`
  - `docs/TROUBLESHOOTING.md`
  - `src/agents/architect.ts`
  - `src/agents/developer.ts`
  - `src/agents/devops.ts`
  - `src/agents/qa.ts`
  - `src/config.test.ts`
  - `src/config.ts`
  - `src/llm/create-provider.ts`
  - `src/llm/provider.test.ts`
  - `src/llm/types.ts`
  - `src/llm/usage.test.ts`
  - `src/llm/usage.ts`
  - `src/server.test.ts`
  - `src/server.ts`
  - `src/settings.ts`
- Note: Committed on branch `freebuff/task-14-1-cost-budget-cap` and opened as a pull request to `main`. Milestone 14 is complete with this task.
