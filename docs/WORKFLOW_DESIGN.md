# Workflow design

The orchestrator owns workflow state. Agents return results to the orchestrator. A project task has at most one workflow.

## States

A workflow starts at `TASK_CREATED` and finishes at `COMPLETED`.

```text
TASK_CREATED
→ ARCHITECTURE
→ DEVELOPMENT
→ TESTING
→ DOCKER_BUILD
→ CONTAINER_TEST
→ HUMAN_APPROVAL
→ DEPLOYMENT
→ COMPLETED
```

| State | Depends on | Next state | Work performed during execution |
|---|---|---|---|
| `TASK_CREATED` | none | `ARCHITECTURE` | The workflow is created for a project task |
| `ARCHITECTURE` | `TASK_CREATED` | `DEVELOPMENT` | Architect Agent produces architecture |
| `DEVELOPMENT` | `ARCHITECTURE` | `TESTING` | Developer Agent generates source files |
| `TESTING` | `DEVELOPMENT` | `DOCKER_BUILD` | QA plans, executes, reports, and repairs defects |
| `DOCKER_BUILD` | `TESTING` | `CONTAINER_TEST` | DevOps Agent generates Docker files and the backend builds the image |
| `CONTAINER_TEST` | `DOCKER_BUILD` | `HUMAN_APPROVAL` | The backend starts the container with Docker Compose when `docker-compose.yml` is present, checks health, and captures logs |
| `HUMAN_APPROVAL` | `CONTAINER_TEST` | `DEPLOYMENT` | Execution waits until a human approves deployment |
| `DEPLOYMENT` | `HUMAN_APPROVAL` | `COMPLETED` | An approved workflow continues through deployment |
| `COMPLETED` | `DEPLOYMENT` | none | The workflow is finished |

`POST /projects/:id/tasks/:taskId/workflow` creates the workflow. `GET /projects/:id/tasks/:taskId/workflow` and `GET /workflows/:id` return it. `GET /workflows/:id/dependencies` returns the current dependency.

## Advance rules

A workflow advances only to the next state. A skipped or backward target is blocked. `COMPLETED` has no next state.

`POST /workflows/:id/advance` moves the workflow to the next state when the transition is allowed. Advancing away from `HUMAN_APPROVAL` is blocked until the workflow is approved. That condition returns `approval_required`.

## Execution

`POST /workflows/:id/execute` runs the software development workflow from its stored state. Execution is orchestrated by a LangGraph `StateGraph` in `src/workflow/graph.ts`. Each stage is a graph node, and conditional edges choose the next node from the current workflow state. A waiting or failed result routes to the finish node.

Execution advances into `ARCHITECTURE` when the workflow is at `TASK_CREATED`, then runs each stage in order:

1. Architecture produces and stores the Architect Agent result.
2. Development generates source files, writes them to the task workspace, and commits them.
3. Testing creates the QA plan, executes it, writes a failure report, and runs controlled repair cycles when needed. Successful QA steps write `test-plan.md`, `test-report.json`, and `defect-report.md` into the task workspace.
4. Docker build generates Docker files, writes them to the workspace, commits them, builds the image, and writes `docker-build-report.json`.
5. Container test starts the generated application with Docker Compose when `docker-compose.yml` is present, verifies health, and captures logs.
6. Human approval waits while approval is pending or rejected.
7. After approval, execution continues through `DEPLOYMENT`, writes `deployment-report.md`, and finishes in `COMPLETED`.

A successful run that reaches approval returns status `waiting_for_approval`. A finished approved workflow returns status `completed`. A stage failure returns status `failed`.

`POST /workflows/execute` accepts a non-empty list of unique workflow ids and runs those workflows at the same time. `GET /workflows/executions` returns the workflow ids that are currently running. A workflow that is already executing returns `execution_in_progress`.

## Approval

When a workflow enters `HUMAN_APPROVAL`, approval status becomes `pending` and history records `approval_requested`.

`GET /workflows/:id/approval` returns the approval state. `POST /workflows/:id/approve` records approval. `POST /workflows/:id/reject` records rejection. A decision is accepted only while the workflow is at `HUMAN_APPROVAL`.

Approval allows the workflow to continue to deployment. Rejection keeps deployment blocked. Staging deployment is also rejected until the workflow is approved.

## Retries

`POST /workflows/:id/retry` records a retry for the current stage. Three retries are allowed. A further retry is refused, marks the workflow as requiring human intervention, and records `retry_limit_reached`. An allowed retry records `retried`.

`maxWorkflowRetries` is 3.

## Timeouts

`WORKFLOW_TIMEOUT_MS` defaults to 300000 and accepts an integer from 1 to 3600000. `GET /workflows/:id/timeout` reports elapsed time for the current stage. When elapsed time reaches the timeout, the stage is marked timed out and history records `timed_out`. A timed-out workflow cannot advance or retry until it is recovered.

## History

`GET /workflows/:id/history` returns workflow events in recorded order.

| Event | When it is recorded |
|---|---|
| `created` | The workflow is created |
| `advanced` | The workflow moves to the next state |
| `approval_requested` | The workflow enters `HUMAN_APPROVAL` |
| `approved` | A human approves deployment |
| `rejected` | A human rejects deployment |
| `retried` | A retry is accepted |
| `retry_limit_reached` | A retry is refused after three retries |
| `timed_out` | The current stage exceeds the timeout |
| `recovered` | The workflow is recovered |

## Recovery

`GET /workflows/recovery` lists workflows that need recovery. `GET /workflows/:id/recovery` returns the recovery plan for one workflow. `POST /workflows/:id/recover` applies that plan.

| Condition | Action | Reason |
|---|---|---|
| State is `COMPLETED` | none | `completed` |
| Stage is timed out | restore | `timed_out` |
| Human intervention is required | restore | `human_intervention` |
| Workflow is unfinished | resume | `stored_state` |

Recovery keeps the stored state and records `recovered`. A completed workflow is not recovered.

## Queue and concurrency

`POST /workflows/queue` accepts one workflow id or a list of unique workflow ids and stores them as queued. `GET /workflows/queue` returns the queue in submission order. `GET /workflows/queue/:id` returns one item. `POST /workflows/queue/process` runs the next queued workflow. `{ "all": true }` runs the remaining queued workflows in submission order.

An empty list returns `invalid_workflow_queue`. A workflow that is already queued or running returns `queue_item_active`. Queue items left running by a previous process return to queued when the store opens.

`MAX_CONCURRENT_WORKFLOWS` defaults to 2 and accepts an integer from 1 to 32. `GET /workflows/concurrency` returns the limit, the number of running workflows, the available slots, and the running workflow ids. Starting work that would exceed the limit returns `concurrency_limit_reached`. Queue processing that cannot start because the limit is reached leaves the item queued.

## Failure handling

- Architecture failure stops execution and asks for correction.
- Development failure stops execution so the stage can be retried with diagnostic context.
- Test failure sends the defect report to the Developer Agent through controlled repair cycles.
- Docker failure stops execution and keeps the build result available for diagnosis.
- Container health failure stops execution.
- Automated repair cycles stop after three attempts and request human intervention.
- A persistent failure stops the workflow and requests human intervention.
