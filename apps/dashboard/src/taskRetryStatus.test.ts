import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskRetryStatusApproval,
  formatTaskRetryStatusFlag,
  formatTaskRetryStatusNumber,
  formatTaskRetryStatusTaskStatus,
  formatTaskRetryStatusWorkflowState,
  parseTaskRetryStatusView,
} from "./taskRetryStatus";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task retry status created task",
  description: "Task retry status created details",
  status: "pending",
  createdAt: "2026-12-11T07:35:00.000Z",
  updatedAt: "2026-12-11T07:35:00.000Z",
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
  createdAt: "2026-12-11T07:35:00.000Z",
  updatedAt: "2026-12-11T07:35:00.000Z",
};

test("parseTaskRetryStatusView reports unused retries for a created task workflow", () => {
  const view = parseTaskRetryStatusView(task, workflow);
  assert.equal(view.retryCount, 0);
  assert.equal(view.retryLimit, 3);
  assert.equal(view.remainingRetries, 3);
  assert.equal(view.retryAllowed, true);
  assert.equal(formatTaskRetryStatusFlag(view.retryAllowed), "Yes");
  assert.equal(formatTaskRetryStatusFlag(view.humanInterventionRequired), "No");
  assert.equal(formatTaskRetryStatusFlag(view.timedOut), "No");
  assert.equal(formatTaskRetryStatusApproval(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskRetryStatusTaskStatus(view.status), "Pending");
  assert.equal(formatTaskRetryStatusWorkflowState(view.state), "TASK_CREATED");
  assert.equal(formatTaskRetryStatusNumber(view.retryCount), "0");
});

test("parseTaskRetryStatusView reports remaining retries and blocked retry states", () => {
  const once = parseTaskRetryStatusView(task, { ...workflow, retryCount: 1 });
  const twice = parseTaskRetryStatusView(
    { ...task, status: "in_progress" },
    { ...workflow, state: "ARCHITECTURE", retryCount: 2 },
  );
  const limited = parseTaskRetryStatusView(task, {
    ...workflow,
    retryCount: 3,
    humanInterventionRequired: true,
  });
  const timedOut = parseTaskRetryStatusView(task, {
    ...workflow,
    state: "ARCHITECTURE",
    timedOut: true,
    humanInterventionRequired: true,
  });
  const rejected = parseTaskRetryStatusView(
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
  assert.equal(formatTaskRetryStatusTaskStatus(twice.status), "In progress");
  assert.equal(limited.retryCount, 3);
  assert.equal(limited.remainingRetries, 0);
  assert.equal(limited.retryAllowed, false);
  assert.equal(formatTaskRetryStatusFlag(limited.retryAllowed), "No");
  assert.equal(formatTaskRetryStatusFlag(limited.humanInterventionRequired), "Yes");
  assert.equal(timedOut.retryAllowed, false);
  assert.equal(formatTaskRetryStatusFlag(timedOut.timedOut), "Yes");
  assert.equal(rejected.retryAllowed, false);
  assert.equal(formatTaskRetryStatusApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskRetryStatusTaskStatus(rejected.status), "Blocked");
});

test("parseTaskRetryStatusView reads pending, sibling, and missing-workflow tasks", () => {
  const pending = parseTaskRetryStatusView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const sibling = parseTaskRetryStatusView(
    {
      ...task,
      id: "task-3",
      title: "Task retry status other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      retryCount: 2,
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
    },
  );
  const missing = parseTaskRetryStatusView(task, null);
  assert.equal(pending.retryAllowed, true);
  assert.equal(formatTaskRetryStatusApproval(pending.approvalStatus), "Pending");
  assert.equal(sibling.retryCount, 2);
  assert.equal(sibling.remainingRetries, 1);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(formatTaskRetryStatusTaskStatus(sibling.status), "Done");
  assert.equal(missing.retryCount, null);
  assert.equal(missing.retryLimit, null);
  assert.equal(missing.remainingRetries, null);
  assert.equal(missing.retryAllowed, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskRetryStatusNumber(missing.retryCount), "None");
  assert.equal(formatTaskRetryStatusNumber(missing.retryLimit), "None");
  assert.equal(formatTaskRetryStatusNumber(missing.remainingRetries), "None");
  assert.equal(formatTaskRetryStatusFlag(missing.retryAllowed), "None");
  assert.equal(formatTaskRetryStatusFlag(missing.humanInterventionRequired), "None");
  assert.equal(formatTaskRetryStatusFlag(missing.timedOut), "None");
  assert.equal(formatTaskRetryStatusApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskRetryStatusWorkflowState(missing.state), "No workflow");
  assert.equal(formatTaskRetryStatusApproval("approved"), "Approved");
});

test("parseTaskRetryStatusView rejects an invalid payload", () => {
  assert.throws(() => parseTaskRetryStatusView({ id: "task-1" }, workflow), /invalid/);
  assert.throws(() => parseTaskRetryStatusView(task, { id: "workflow-1" }), /invalid/);
});
