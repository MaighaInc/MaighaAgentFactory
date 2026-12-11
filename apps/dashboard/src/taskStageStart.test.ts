import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskStageElapsed,
  formatTaskStageStartStatus,
  formatTaskStageStartTaskStatus,
  formatTaskStageStartWorkflowState,
  formatTaskStageStarted,
  formatTaskStageTime,
  parseTaskStageStartView,
} from "./taskStageStart";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task stage start created task",
  description: "Task stage start created details",
  status: "pending",
  createdAt: "2026-12-11T07:30:00.000Z",
  updatedAt: "2026-12-11T07:30:00.000Z",
};

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  stageStartedAt: "2026-12-11T07:30:00.000Z",
  createdAt: "2026-12-11T07:30:00.000Z",
  updatedAt: "2026-12-11T07:30:00.000Z",
};

const now = Date.parse("2026-12-11T07:30:02.500Z");

test("parseTaskStageStartView reports the stage start time of a created task workflow", () => {
  const view = parseTaskStageStartView(task, workflow, now);
  assert.equal(view.stageStartedAt, "2026-12-11T07:30:00.000Z");
  assert.equal(formatTaskStageStarted(view.stageStartedAt), "2026-12-11T07:30:00.000Z");
  assert.equal(view.elapsedMs, 2500);
  assert.equal(formatTaskStageElapsed(view.elapsedMs), "2500 ms");
  assert.equal(formatTaskStageTime(view.createdAt), "2026-12-11T07:30:00.000Z");
  assert.equal(formatTaskStageTime(view.updatedAt), "2026-12-11T07:30:00.000Z");
  assert.equal(formatTaskStageStartStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskStageStartTaskStatus(view.status), "Pending");
  assert.equal(formatTaskStageStartWorkflowState(view.state), "TASK_CREATED");
});

test("parseTaskStageStartView reports a later stage start time after advance", () => {
  const view = parseTaskStageStartView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
      stageStartedAt: "2026-12-11T07:31:00.000Z",
      updatedAt: "2026-12-11T07:31:00.000Z",
    },
    Date.parse("2026-12-11T07:31:01.000Z"),
  );
  assert.equal(view.stageStartedAt, "2026-12-11T07:31:00.000Z");
  assert.equal(view.elapsedMs, 1000);
  assert.equal(view.state, "ARCHITECTURE");
  assert.equal(formatTaskStageStartTaskStatus(view.status), "In progress");
  assert.equal(formatTaskStageTime(view.updatedAt), "2026-12-11T07:31:00.000Z");
});

test("parseTaskStageStartView reads pending, sibling, and missing-workflow tasks", () => {
  const pending = parseTaskStageStartView(
    task,
    {
      ...workflow,
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
    },
    now,
  );
  const sibling = parseTaskStageStartView(
    {
      ...task,
      id: "task-3",
      title: "Task stage start other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
      stageStartedAt: "2026-12-11T07:29:00.000Z",
    },
    now,
  );
  const missing = parseTaskStageStartView(task, null, now);
  assert.equal(formatTaskStageStartStatus(pending.approvalStatus), "Pending");
  assert.equal(pending.state, "HUMAN_APPROVAL");
  assert.equal(sibling.stageStartedAt, "2026-12-11T07:29:00.000Z");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(formatTaskStageStartTaskStatus(sibling.status), "Done");
  assert.equal(missing.stageStartedAt, null);
  assert.equal(missing.elapsedMs, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskStageStarted(missing.stageStartedAt), "None");
  assert.equal(formatTaskStageElapsed(missing.elapsedMs), "None");
  assert.equal(formatTaskStageTime(missing.createdAt), "None");
  assert.equal(formatTaskStageTime(missing.updatedAt), "None");
  assert.equal(formatTaskStageStartStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskStageStartWorkflowState(missing.state), "No workflow");
  assert.equal(formatTaskStageStartStatus("approved"), "Approved");
  assert.equal(formatTaskStageStartStatus("rejected"), "Rejected");
  assert.equal(formatTaskStageStartTaskStatus("blocked"), "Blocked");
});

test("parseTaskStageStartView rejects an invalid payload", () => {
  assert.throws(() => parseTaskStageStartView({ id: "task-1" }, workflow, now), /invalid/);
  assert.throws(() => parseTaskStageStartView(task, { id: "workflow-1" }, now), /invalid/);
  assert.throws(() => parseTaskStageStartView(task, { ...workflow, stageStartedAt: "" }, now), /invalid/);
});
