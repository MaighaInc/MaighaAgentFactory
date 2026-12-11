import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskTimedOut,
  formatTaskTimedOutDuration,
  formatTaskTimedOutFlag,
  formatTaskTimedOutStageStarted,
  formatTaskTimedOutStateLabel,
  formatTaskTimedOutStatus,
  formatTaskTimedOutTaskStatus,
  formatTaskTimedOutWorkflowState,
  parseTaskTimedOutView,
} from "./taskTimedOut";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task timed out created task",
  description: "Task timed out created details",
  status: "pending",
  createdAt: "2026-12-11T08:40:00.000Z",
  updatedAt: "2026-12-11T08:40:00.000Z",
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
  createdAt: "2026-12-11T08:40:00.000Z",
  updatedAt: "2026-12-11T08:40:00.000Z",
};

const timeout = {
  workflowId: "workflow-1",
  state: "TASK_CREATED",
  stageStartedAt: "2026-12-11T08:40:00.000Z",
  timedOut: false,
  humanInterventionRequired: false,
  elapsedMs: 1200,
  timeoutMs: 300000,
};

test("parseTaskTimedOutView reports that a created task workflow has not timed out", () => {
  const view = parseTaskTimedOutView(task, workflow, timeout);
  assert.equal(view.timedOut, false);
  assert.equal(formatTaskTimedOut(view.timedOut), "No");
  assert.equal(formatTaskTimedOutStateLabel(view.timedOut), "Not timed out");
  assert.equal(view.humanInterventionRequired, false);
  assert.equal(formatTaskTimedOutFlag(view.humanInterventionRequired), "No");
  assert.equal(view.elapsedMs, 1200);
  assert.equal(formatTaskTimedOutDuration(view.elapsedMs), "1200 ms");
  assert.equal(view.timeoutMs, 300000);
  assert.equal(formatTaskTimedOutDuration(view.timeoutMs), "300000 ms");
  assert.equal(formatTaskTimedOutStageStarted(view.stageStartedAt), "2026-12-11T08:40:00.000Z");
  assert.equal(view.approvalStatus, "none");
  assert.equal(formatTaskTimedOutStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskTimedOutTaskStatus(view.status), "Pending");
  assert.equal(formatTaskTimedOutWorkflowState(view.state), "TASK_CREATED");
});

test("parseTaskTimedOutView reports a timed-out workflow and an advanced workflow", () => {
  const advanced = parseTaskTimedOutView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
    {
      ...timeout,
      state: "ARCHITECTURE",
      elapsedMs: 2400,
    },
  );
  const expired = parseTaskTimedOutView(
    task,
    {
      ...workflow,
      timedOut: true,
      humanInterventionRequired: true,
    },
    {
      ...timeout,
      timedOut: true,
      humanInterventionRequired: true,
      elapsedMs: 300120,
    },
  );
  assert.equal(advanced.timedOut, false);
  assert.equal(advanced.state, "ARCHITECTURE");
  assert.equal(formatTaskTimedOutTaskStatus(advanced.status), "In progress");
  assert.equal(expired.timedOut, true);
  assert.equal(formatTaskTimedOut(expired.timedOut), "Yes");
  assert.equal(formatTaskTimedOutStateLabel(expired.timedOut), "Timed out");
  assert.equal(expired.humanInterventionRequired, true);
  assert.equal(formatTaskTimedOutFlag(expired.humanInterventionRequired), "Yes");
  assert.equal(formatTaskTimedOutDuration(expired.elapsedMs), "300120 ms");
});

test("parseTaskTimedOutView reads pending, completed, sibling, and missing-workflow tasks", () => {
  const pending = parseTaskTimedOutView(
    task,
    {
      ...workflow,
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
    },
    {
      ...timeout,
      state: "HUMAN_APPROVAL",
    },
  );
  const completed = parseTaskTimedOutView(
    task,
    {
      ...workflow,
      state: "COMPLETED",
      approvalStatus: "approved",
    },
    {
      ...timeout,
      state: "COMPLETED",
      elapsedMs: 4000,
    },
  );
  const sibling = parseTaskTimedOutView(
    {
      ...task,
      id: "task-3",
      title: "Task timed out other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
      timedOut: true,
      humanInterventionRequired: true,
    },
    {
      ...timeout,
      workflowId: "workflow-3",
      state: "HUMAN_APPROVAL",
      timedOut: true,
      humanInterventionRequired: true,
      elapsedMs: 301000,
    },
  );
  const missing = parseTaskTimedOutView(task, null, null);
  assert.equal(pending.timedOut, false);
  assert.equal(formatTaskTimedOutStatus(pending.approvalStatus), "Pending");
  assert.equal(completed.timedOut, false);
  assert.equal(formatTaskTimedOutWorkflowState(completed.state), "COMPLETED");
  assert.equal(formatTaskTimedOutStatus(completed.approvalStatus), "Approved");
  assert.equal(sibling.timedOut, true);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(formatTaskTimedOutTaskStatus(sibling.status), "Done");
  assert.equal(missing.timedOut, false);
  assert.equal(missing.workflowId, null);
  assert.equal(missing.elapsedMs, null);
  assert.equal(formatTaskTimedOutDuration(missing.elapsedMs), "None");
  assert.equal(formatTaskTimedOutStageStarted(missing.stageStartedAt), "None");
  assert.equal(formatTaskTimedOutStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskTimedOutWorkflowState(missing.state), "No workflow");
});

test("parseTaskTimedOutView rejects an invalid payload", () => {
  assert.throws(() => parseTaskTimedOutView({ id: "task-1" }, workflow, timeout), /invalid/);
  assert.throws(() => parseTaskTimedOutView(task, workflow, { workflowId: "workflow-1" }), /invalid/);
});
