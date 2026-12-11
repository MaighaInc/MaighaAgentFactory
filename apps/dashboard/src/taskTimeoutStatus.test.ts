import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskTimeoutStatusApproval,
  formatTaskTimeoutStatusDuration,
  formatTaskTimeoutStatusFlag,
  formatTaskTimeoutStatusLabel,
  formatTaskTimeoutStatusStageStarted,
  formatTaskTimeoutStatusTaskStatus,
  formatTaskTimeoutStatusWorkflowState,
  parseTaskTimeoutStatusView,
} from "./taskTimeoutStatus";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task timeout status created task",
  description: "Task timeout status created details",
  status: "pending",
  createdAt: "2026-12-11T07:40:00.000Z",
  updatedAt: "2026-12-11T07:40:00.000Z",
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
  createdAt: "2026-12-11T07:40:00.000Z",
  updatedAt: "2026-12-11T07:40:00.000Z",
};

const timeout = {
  workflowId: "workflow-1",
  state: "TASK_CREATED",
  stageStartedAt: "2026-12-11T07:40:00.000Z",
  timedOut: false,
  humanInterventionRequired: false,
  elapsedMs: 1200,
  timeoutMs: 300000,
};

test("parseTaskTimeoutStatusView reports a created task workflow within the timeout", () => {
  const view = parseTaskTimeoutStatusView(task, workflow, timeout);
  assert.equal(view.timeoutState, "Within timeout");
  assert.equal(formatTaskTimeoutStatusLabel(view.timeoutState), "Within timeout");
  assert.equal(view.timedOut, false);
  assert.equal(formatTaskTimeoutStatusFlag(view.timedOut), "No");
  assert.equal(formatTaskTimeoutStatusFlag(view.humanInterventionRequired), "No");
  assert.equal(view.elapsedMs, 1200);
  assert.equal(formatTaskTimeoutStatusDuration(view.elapsedMs), "1200 ms");
  assert.equal(view.timeoutMs, 300000);
  assert.equal(formatTaskTimeoutStatusDuration(view.timeoutMs), "300000 ms");
  assert.equal(view.remainingMs, 298800);
  assert.equal(formatTaskTimeoutStatusDuration(view.remainingMs), "298800 ms");
  assert.equal(formatTaskTimeoutStatusStageStarted(view.stageStartedAt), "2026-12-11T07:40:00.000Z");
  assert.equal(formatTaskTimeoutStatusApproval(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskTimeoutStatusTaskStatus(view.status), "Pending");
  assert.equal(formatTaskTimeoutStatusWorkflowState(view.state), "TASK_CREATED");
});

test("parseTaskTimeoutStatusView reports a timed-out stage and later workflow states", () => {
  const expired = parseTaskTimeoutStatusView(task, workflow, {
    ...timeout,
    timedOut: true,
    humanInterventionRequired: true,
    elapsedMs: 300500,
  });
  const advanced = parseTaskTimeoutStatusView(
    { ...task, status: "in_progress" },
    { ...workflow, state: "ARCHITECTURE" },
    {
      ...timeout,
      state: "ARCHITECTURE",
      elapsedMs: 800,
      stageStartedAt: "2026-12-11T07:41:00.000Z",
    },
  );
  assert.equal(expired.timeoutState, "Timed out");
  assert.equal(expired.timedOut, true);
  assert.equal(formatTaskTimeoutStatusFlag(expired.timedOut), "Yes");
  assert.equal(formatTaskTimeoutStatusFlag(expired.humanInterventionRequired), "Yes");
  assert.equal(expired.remainingMs, 0);
  assert.equal(advanced.timeoutState, "Within timeout");
  assert.equal(advanced.remainingMs, 299200);
  assert.equal(advanced.state, "ARCHITECTURE");
  assert.equal(formatTaskTimeoutStatusTaskStatus(advanced.status), "In progress");
  assert.equal(formatTaskTimeoutStatusStageStarted(advanced.stageStartedAt), "2026-12-11T07:41:00.000Z");
});

test("parseTaskTimeoutStatusView reads pending, sibling, and missing-workflow tasks", () => {
  const pending = parseTaskTimeoutStatusView(
    task,
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" },
    { ...timeout, state: "HUMAN_APPROVAL" },
  );
  const sibling = parseTaskTimeoutStatusView(
    {
      ...task,
      id: "task-3",
      title: "Task timeout status other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
    },
    {
      ...timeout,
      workflowId: "workflow-3",
      state: "HUMAN_APPROVAL",
    },
  );
  const rejected = parseTaskTimeoutStatusView(
    { ...task, status: "blocked" },
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected", humanInterventionRequired: true },
    { ...timeout, state: "HUMAN_APPROVAL", humanInterventionRequired: true },
  );
  const missing = parseTaskTimeoutStatusView(task, null, null);
  assert.equal(formatTaskTimeoutStatusApproval(pending.approvalStatus), "Pending");
  assert.equal(pending.state, "HUMAN_APPROVAL");
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskTimeoutStatusApproval(sibling.approvalStatus), "Approved");
  assert.equal(formatTaskTimeoutStatusTaskStatus(sibling.status), "Done");
  assert.equal(formatTaskTimeoutStatusApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskTimeoutStatusTaskStatus(rejected.status), "Blocked");
  assert.equal(formatTaskTimeoutStatusFlag(rejected.humanInterventionRequired), "Yes");
  assert.equal(missing.timeoutState, null);
  assert.equal(missing.timedOut, null);
  assert.equal(missing.elapsedMs, null);
  assert.equal(missing.remainingMs, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskTimeoutStatusLabel(missing.timeoutState), "None");
  assert.equal(formatTaskTimeoutStatusFlag(missing.timedOut), "None");
  assert.equal(formatTaskTimeoutStatusFlag(missing.humanInterventionRequired), "None");
  assert.equal(formatTaskTimeoutStatusDuration(missing.elapsedMs), "None");
  assert.equal(formatTaskTimeoutStatusDuration(missing.timeoutMs), "None");
  assert.equal(formatTaskTimeoutStatusDuration(missing.remainingMs), "None");
  assert.equal(formatTaskTimeoutStatusStageStarted(missing.stageStartedAt), "None");
  assert.equal(formatTaskTimeoutStatusApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskTimeoutStatusWorkflowState(missing.state), "No workflow");
});

test("parseTaskTimeoutStatusView rejects an invalid payload", () => {
  assert.throws(() => parseTaskTimeoutStatusView({ id: "task-1" }, workflow, timeout), /invalid/);
  assert.throws(() => parseTaskTimeoutStatusView(task, { id: "workflow-1" }, timeout), /invalid/);
  assert.throws(() => parseTaskTimeoutStatusView(task, workflow, { workflowId: "workflow-1" }), /invalid/);
});
