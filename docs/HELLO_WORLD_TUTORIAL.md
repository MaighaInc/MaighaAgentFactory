# Hello World tutorial: build, test, approve, deploy

This guide shows you how to use Maigha AI Agent Factory (MAF) to build a small web application from scratch. The application shows the text **Hello Maigha AI Factory**.

You will use the factory to:

1. create a project;
2. submit a requirement in plain English;
3. run the workflow: design, code, test, Docker build and container check;
4. review the results and approve the release;
5. deploy the application to local staging and verify it.

The guide uses Git Bash on Windows. Each step has a dashboard path and a `curl` command. Use one of them. The `curl` command is the fastest way to learn the full flow.

## What you need

| Item | Check | Notes |
|---|---|---|
| Node.js 22 or later | `node --version` | The factory needs Node.js 22 or later. |
| npm | `npm --version` | Comes with Node.js. |
| Git | `git --version` | The factory makes local Git commits in each task workspace. |
| Docker Desktop with Compose | `docker version` and `docker compose version` | Docker Desktop must be open and running before you execute the workflow. The workflow builds and starts a container. |
| Git Bash | `bash --version` | You can also use WSL. On Windows, `curl` in PowerShell is not the same tool, so use Git Bash for this guide. |
| LLM provider (optional) | `curl http://127.0.0.1:3800/llm/status` | The default is `mock`. It works offline and builds a fixed Hello World application. No API key is needed. For a real model, set `LLM_PROVIDER=openai-compatible` and `LLM_API_KEY` in the shell before you start the API. |

Start Docker Desktop and wait until it says it is running. The workflow fails at the Docker build step when Docker is not running.

The factory reads settings from environment variables in the shell. It does not read a `.env` file by itself. The default settings work for this guide.

## Step 1 — Get the code and build the API

Open Git Bash in the folder where you keep your code:

```bash
git clone https://github.com/MaighaInc/MaighaAgentFactory.git
cd MaighaAgentFactory
npm install
npm run build
```

`npm run build` compiles the TypeScript source into the `dist` folder. If you make source changes later, run this command again.

## Step 2 — Start the API

In the same terminal, start the API:

```bash
npm start
```

Keep this terminal open. The API listens on `http://127.0.0.1:3800`. It prints a JSON log line that says `factory foundation ready`.

Open a second Git Bash terminal. Check that the API is healthy:

```bash
curl http://127.0.0.1:3800/health
```

The response contains `"status":"ok"`. You can also read the limits and provider state:

```bash
curl http://127.0.0.1:3800/settings
curl http://127.0.0.1:3800/llm/status
```

## Step 3 — Start the dashboard (optional)

The dashboard gives you the same steps as buttons. In the second terminal, start it:

```bash
npm run dev:dashboard
```

Open `http://127.0.0.1:3801` in your browser. The dashboard calls the API on port 3800. Start the API first.

Use these dashboard pages in the following steps: **Projects**, **Workflows**, **QA**, **Docker**, **Deployments**.

## Step 4 — Create a project

A project holds your tasks. Send a project name and a short description:

```bash
curl -X POST http://127.0.0.1:3800/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"Hello Factory","description":"Build a Hello World web application."}'
```

The response has status `201` and looks like this:

```json
{
  "id": "0efe4edc-bf95-4ee6-9835-c5a6ea6e8ce9",
  "name": "Hello Factory",
  "description": "Build a Hello World web application.",
  "status": "draft"
}
```

Copy the `id` value. This guide calls it `PROJECT_ID`. In Git Bash you can save it in a variable so you do not need to copy it:

```bash
PROJECT_ID="paste-your-project-id-here"
```

Dashboard: open **Projects**, enter the name and description, then create the project.

## Step 5 — Submit the requirement

A requirement is a sentence in plain English. When you submit it, the factory creates a task and runs the Architect Agent at once.

```bash
curl -X POST http://127.0.0.1:3800/projects/$PROJECT_ID/requirements \
  -H "Content-Type: application/json" \
  -d '{"requirement":"Build a Hello World web application displaying Hello Maigha AI Factory."}'
```

The response has status `201` and contains `project`, `task` and `run`. The Architect Agent writes three files to the task workspace:

- `requirements.md`
- `architecture.md`
- `acceptance-criteria.md`

Copy `task.id` from the response. This guide calls it `TASK_ID`:

```bash
TASK_ID="paste-your-task-id-here"
```

Read the stored architecture later with:

```bash
curl http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/architect
```

Dashboard: open **Projects**, open the project, then create a task or submit the requirement.

## Step 6 — Create the workflow

The workflow is the state machine for the task. A task has at most one workflow. A new workflow starts in `TASK_CREATED`.

```bash
curl -X POST http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/workflow
```

The response has status `201` (or `200` if the workflow already exists). Copy the `id` value:

```bash
WORKFLOW_ID="paste-your-workflow-id-here"
```

The workflow has nine states:

```text
TASK_CREATED -> ARCHITECTURE -> DEVELOPMENT -> TESTING -> DOCKER_BUILD
-> CONTAINER_TEST -> HUMAN_APPROVAL -> DEPLOYMENT -> COMPLETED
```

Dashboard: open **Workflows**, select the project task, then create the workflow.

## Step 7 — Execute the workflow

![Figure 28. The full tutorial path from clone to a verified local staging site.](architecture/assets/diagrams/28-tutorial-flow.svg)

Start the workflow:

```bash
curl -X POST http://127.0.0.1:3800/workflows/$WORKFLOW_ID/execute
```

The request stays open while the stages run. The workflow does these steps in order:

| State | What happens |
|---|---|
| `ARCHITECTURE` | The Architect Agent creates the design and acceptance criteria. |
| `DEVELOPMENT` | The Developer Agent writes `package.json`, `server.js` and `README.md` into the task workspace. MAF commits them on branch `feature/generated-application`. |
| `TESTING` | The QA Agent creates a test plan, runs the generated application on a local port, records the results and runs repair cycles if a test fails. |
| `DOCKER_BUILD` | The DevOps Agent writes `Dockerfile`, `.dockerignore` and `docker-compose.yml`. MAF builds the image `maigha-factory-<taskId>:latest` and writes `docker-build-report.json`. |
| `CONTAINER_TEST` | MAF starts the application with Docker Compose, checks that it returns **Hello Maigha AI Factory**, and captures the container logs. |
| `HUMAN_APPROVAL` | Execution stops and waits for your decision. |

A successful first run returns status `200` with `status` equal to `waiting_for_approval`. The workflow state is `HUMAN_APPROVAL` and the approval status is `pending`. The response also has a `steps` list that shows what ran.

If the response is `502`, the response has `status: "failed"` and an `error` message. The workflow stays at the failed stage. Correct the cause, then call execute again. For example, start Docker Desktop when `DOCKER_BUILD` failed.

> The mock LLM provider runs offline and always produces the same Hello World application. With a real model, stay at `HUMAN_APPROVAL` and check the generated code and test results more closely.

## Step 8 — Review the results

Do not approve before you look at the evidence. The files are stored under `data/workspaces/<PROJECT_ID>/<TASK_ID>`.

List the workspace files through the API:

```bash
curl http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/workspace
```

The workspace contains the source files (`package.json`, `server.js`) and these evidence files:

| File | Content |
|---|---|
| `test-plan.md`, `test-plan.json` | Test cases from the QA Agent. |
| `test-results.md`, `test-results.json` | Result of each test case. For the mock provider, both cases pass. |
| `failure-report.md`, `defect-report.md` | Defects found, or a statement that no defects were found. |
| `docker-build-report.json` | Image tag, image id and build result. |
| `deployment-report.md` | Deployment report (written after deployment). |
| `architecture.md`, `acceptance-criteria.md` | Design records from the Architect Agent. |

Read the workflow record, history and approval state:

```bash
curl http://127.0.0.1:3800/workflows/$WORKFLOW_ID
curl http://127.0.0.1:3800/workflows/$WORKFLOW_ID/history
curl http://127.0.0.1:3800/workflows/$WORKFLOW_ID/approval
```

Read the container health and logs from the container test stage. Each call returns the stored agent runs for that step:

```bash
curl http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/docker/health
curl http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/docker/logs
```

To see the application before you approve, open `http://127.0.0.1:3802` in your browser. The container test starts the application with Docker Compose in a container named `maigha-compose-<taskId>`. It uses port 3802 when the port is free; otherwise MAF picks a free loopback port. Read the `hostPort` value from the compose start record to find the port:

```bash
curl http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/docker/compose/start
```

Dashboard: open **Workflows** to see the state, steps, history and approval panel. Open **QA**, **Docker** and **Deployments** to see the test and container details.

## Step 9 — Approve the release

When the design, tests and container health satisfy you, record your approval:

```bash
curl -X POST http://127.0.0.1:3800/workflows/$WORKFLOW_ID/approve
```

Approval is accepted only while the workflow is at `HUMAN_APPROVAL`. If you are not satisfied, record a rejection instead:

```bash
curl -X POST http://127.0.0.1:3800/workflows/$WORKFLOW_ID/reject
```

A rejection keeps the workflow at the gate and blocks deployment. You can approve later while the workflow is still at `HUMAN_APPROVAL`.

![Figure 29. The approval gate: approve, reject, or no decision.](architecture/assets/diagrams/29-tutorial-approval-gate.svg)

Dashboard: open **Workflows**, then use **Approve** or **Reject**.

## Step 10 — Execute again to finish deployment

Call execute a second time. The workflow uses the stored approval and continues:

```bash
curl -X POST http://127.0.0.1:3800/workflows/$WORKFLOW_ID/execute
```

The workflow moves through `DEPLOYMENT`, writes `deployment-report.md` into the workspace, and ends in `COMPLETED`. The response has status `200` with `status: "completed"`.

Check the final state:

```bash
curl http://127.0.0.1:3800/workflows/$WORKFLOW_ID
```

The `state` is `COMPLETED`. The `deployment-report.md` file is in the task workspace.

The deployment stage writes the report only. It does not start the staging container. Do that in the next step.

## Step 11 — Deploy to local staging and verify

Staging deployment needs two things: an approved workflow and a built image. Both exist after Step 10. Start the staging container:

```bash
curl -X POST http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/deploy/staging
```

MAF starts a container named `maigha-factory-staging-<taskId>` and publishes it on `127.0.0.1` at port 3804 by default. Set `STAGING_APP_PORT` in the shell before you start the API to use another port. The call writes `deployment-report.md` into the workspace.

Verify the deployment:

```bash
curl -X POST http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/deploy/staging/verify
```

A healthy result has status `200` and shows that the container is running and serves **Hello Maigha AI Factory**. Now open the application in your browser:

```text
http://127.0.0.1:3804
```

You should see the text **Hello Maigha AI Factory**.

![Figure 30. Staging deploy, verify and browser check.](architecture/assets/diagrams/30-tutorial-staging.svg)

Read the stored staging record and the deployment history:

```bash
curl http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/deploy/staging
curl http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/deploy/history
```

Dashboard: open **Deployments**, select the project and task, then use the staging deploy and verify actions.

> Staging is local only. The factory has no production deployment. OIDC sign-in and role checks are optional: set `OIDC_ISSUER` and `OIDC_CLIENT_ID` to require sign-in. Without them, keep the API and dashboard on loopback. See Section 8.9 of the [Architecture Design Document](architecture/MAF_Architecture_Design.pdf) for the sign-in design.

## Step 12 — Optional: publish the code to GitHub

The local workflow does not need GitHub. To publish the generated work, set `GITHUB_TOKEN` (or `GH_TOKEN`) in the shell before you start the API. The token needs access to the target repository.

Create or link a repository for the project, then publish the task branch and open a pull request:

```bash
curl -X POST http://127.0.0.1:3800/projects/$PROJECT_ID/github \
  -H "Content-Type: application/json" \
  -d '{"owner":"MaighaInc","name":"hello-factory"}'
curl -X POST http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/github/branch
curl -X POST http://127.0.0.1:3800/projects/$PROJECT_ID/tasks/$TASK_ID/github/pull-request
```

The remote branch is `feature/<taskId>`. The local branch stays `feature/generated-application`.

Dashboard: open **GitHub** to check the connection, link or create a repository, publish the branch and open the pull request.

## Step 13 — Stop and clean up

1. Stop the staging container and the test container when you are done:

   ```bash
   docker rm -f maigha-factory-staging-$TASK_ID
   docker rm -f maigha-compose-$TASK_ID
   ```

   The workflow container test uses the name `maigha-compose-<taskId>`. The name `maigha-factory-<taskId>` is used only when you start the container by hand with `POST /projects/PROJECT_ID/tasks/TASK_ID/docker/start`.

2. Stop the dashboard and the API with `Ctrl+C` in their terminals.

3. Keep `data/factory.sqlite` and `data/workspaces` if you want to keep your records. Delete the `data` folder to start again with an empty factory.

## Common problems

| Problem | Cause | Action |
|---|---|---|
| Execute returns `502` at `DOCKER_BUILD` with a Docker connection error | Docker Desktop is not running. | Start Docker Desktop, wait until it is ready, then call execute again. The workflow stays at `DOCKER_BUILD`. |
| `409 approval_required` | You called staging deploy or a later step before approval. | Approve the workflow at `HUMAN_APPROVAL` first. |
| `409 approval_not_pending` | You sent approve or reject outside `HUMAN_APPROVAL`. | Wait until the workflow reaches the gate. |
| `409 workflow_timed_out` | The current stage is older than `WORKFLOW_TIMEOUT_MS` (default 300000 ms). | Call `POST /workflows/WORKFLOW_ID/recover`, then execute again. |
| `409 retry_limit_reached` | Four retry calls were made for one stage. | Call `POST /workflows/WORKFLOW_ID/recover`, then execute again. |
| `409 dependency_not_met` | You tried to skip a workflow state. | Advance only to the next state, or call execute. |
| `409 execution_in_progress` | The workflow is already running. | Wait for the current call to finish. |
| `409 concurrency_limit_reached` | Too many workflows run at the same time (default limit 2). | Wait for a slot, or raise `MAX_CONCURRENT_WORKFLOWS` and restart the API. |
| `llm_unavailable` | `LLM_PROVIDER=openai-compatible` is set, but `LLM_API_KEY` is empty. | Set `LLM_API_KEY` in the shell and restart the API. |
| Port 3800, 3802 or 3804 is busy | Another program uses the port. | Stop that program, or set `API_PORT`, `GENERATED_APP_PORT` or `STAGING_APP_PORT` before you start the API. |
| Container health fails | The container did not start, or it did not return the greeting. | Read the Docker health record, the container logs and the workspace files, then correct the cause and execute again. |

For the full error list, see [TROUBLESHOOTING.md](TROUBLESHOOTING.md). For all API commands, see [README.md](../README.md). For the operator path and safety rules, see Appendix H of the [Architecture Design Document](architecture/MAF_Architecture_Design.pdf).
