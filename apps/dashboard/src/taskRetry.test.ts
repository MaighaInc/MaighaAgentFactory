import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskRetryApproval,
  formatTaskRetryFlag,
  formatTaskRetryNumber,
  formatTaskRetryTaskStatus,
  formatTaskRetryWorkflowState,
  parseTaskRetryView,
} from "./taskRetry";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task retry created task",
  description: "Task retry created details",
  status: "pending",
  createdAt: "2026-12-11T08:00:00.000Z",
  updatedAt: "2026-12-11T08:00:00.000Z",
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
  createdAt: "2026-12-11T08:00:00.000Z",
  updatedAt: "2026-12-11T08:00:00.000Z",
};

test("parseTaskRetryView reports a created task workflow that can be retried", () => {
  const view = parseTaskRetryView(task, workflow);
  assert.equal(view.retryCount, 0);
  assert.equal(view.retryLimit, 3);
  assert.equal(view.remainingRetries, 3);
  assert.equal(view.retryAllowed, true);
  assert.equal(formatTaskRetryFlag(view.retryAllowed), "Yes");
  assert.equal(formatTaskRetryFlag(view.humanInterventionRequired), "No");
  assert.equal(formatTaskRetryFlag(view.timedOut), "No");
  assert.equal(formatTaskRetryApproval(view.approvalStatus), "Not requested");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskRetryTaskStatus(view.status), "Pending");
  assert.equal(formatTaskRetryWorkflowState(view.state), "TASK_CREATED");
  assert.equal(formatTaskRetryNumber(view.retryCount), "0");
});

test("parseTaskRetryView reports recorded retries and blocked retry states", () => {
  const once = parseTaskRetryView(task, { ...workflow, retryCount: 1 });
  const twice = parseTaskRetryView(
    { ...task, status: "in_progress" },
    { ...workflow, state: "ARCHITECTURE", retryCount: 2 },
  );
  const limited = parseTaskRetryView(task, {
    ...workflow,
    retryCount: 3,
    humanInterventionRequired: true,
  });
  const timedOut = parseTaskRetryView(task, {
    ...workflow,
    timedOut: true,
    humanInterventionRequired: true,
  });
  const rejected = parseTaskRetryView(
    { ...task, status: "blocked" },
    {
      ...workflow,
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
      humanInterventionRequired: true,
    },
  );
  assert.equal(once.retryCount, 1);
  assert.equal(once.remainingRetries, 2);
  assert.equal(once.retryAllowed, true);
  assert.equal(twice.retryCount, 2);
  assert.equal(twice.remainingRetries, 1);
  assert.equal(formatTaskRetryTaskStatus(twice.status), "In progress");
  assert.equal(limited.retryCount, 3);
  assert.equal(limited.remainingRetries, 0);
  assert.equal(limited.retryAllowed, false);
  assert.equal(formatTaskRetryFlag(limited.retryAllowed), "No");
  assert.equal(formatTaskRetryFlag(limited.humanInterventionRequired), "Yes");
  assert.equal(timedOut.retryAllowed, false);
  assert.equal(formatTaskRetryFlag(timedOut.timedOut), "Yes");
  assert.equal(rejected.retryAllowed, false);
  assert.equal(formatTaskRetryApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskRetryTaskStatus(rejected.status), "Blocked");
});

test("parseTaskRetryView reads pending, sibling, and missing-workflow tasks", () => {
  const pending = parseTaskRetryView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const sibling = parseTaskRetryView(
    {
      ...task,
      id: "task-3",
      title: "Task retry other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      retryCount: 2,
      state: "DEVELOPMENT",
    },
  );
  const missing = parseTaskRetryView(task, null);
  assert.equal(pending.retryAllowed, true);
  assert.equal(formatTaskRetryApproval(pending.approvalStatus), "Pending");
  assert.equal(sibling.retryCount, 2);
  assert.equal(sibling.remainingRetries, 1);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(formatTaskRetryTaskStatus(sibling.status), "Done");
  assert.equal(missing.retryCount, null);
  assert.equal(missing.retryAllowed, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskRetryNumber(missing.retryCount), "None");
  assert.equal(formatTaskRetryNumber(missing.retryLimit), "None");
  assert.equal(formatTaskRetryNumber(missing.remainingRetries), "None");
  assert.equal(formatTaskRetryFlag(missing.retryAllowed), "None");
  assert.equal(formatTaskRetryFlag(missing.humanInterventionRequired), "None");
  assert.equal(formatTaskRetryFlag(missing.timedOut), "None");
  assert.equal(formatTaskRetryApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskRetryWorkflowState(missing.state), "No workflow");
  assert.equal(formatTaskRetryApproval("approved"), "Approved");
});

test("parseTaskRetryView rejects an invalid payload", () => {
  assert.throws(() => parseTaskRetryView({ id: "task-1" }, workflow), /invalid/);
  assert.throws(() => parseTaskRetryView(task, { id: "workflow-1" }), /invalid/);
});
