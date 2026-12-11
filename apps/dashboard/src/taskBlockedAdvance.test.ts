import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskBlockedAdvance,
  formatTaskBlockedAdvanceNextState,
  formatTaskBlockedAdvanceReason,
  formatTaskBlockedAdvanceStateLabel,
  formatTaskBlockedAdvanceStatus,
  formatTaskBlockedAdvanceTaskStatus,
  formatTaskBlockedAdvanceWorkflowState,
  parseTaskBlockedAdvanceView,
} from "./taskBlockedAdvance";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task blocked advance created task",
  description: "Task blocked advance created details",
  status: "pending",
  createdAt: "2026-12-11T08:20:00.000Z",
  updatedAt: "2026-12-11T08:20:00.000Z",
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
  createdAt: "2026-12-11T08:20:00.000Z",
  updatedAt: "2026-12-11T08:20:00.000Z",
};

test("parseTaskBlockedAdvanceView reports that a created task is not blocked", () => {
  const view = parseTaskBlockedAdvanceView(task, workflow);
  assert.equal(view.blocked, false);
  assert.equal(formatTaskBlockedAdvance(view.blocked), "No");
  assert.equal(formatTaskBlockedAdvanceStateLabel(view.blocked), "Not blocked");
  assert.equal(view.reason, "ready");
  assert.equal(formatTaskBlockedAdvanceReason(view.blocked, view.reason), "Not blocked");
  assert.equal(view.nextState, "ARCHITECTURE");
  assert.equal(formatTaskBlockedAdvanceNextState(view.nextState), "ARCHITECTURE");
  assert.equal(view.approvalStatus, "none");
  assert.equal(formatTaskBlockedAdvanceStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskBlockedAdvanceTaskStatus(view.status), "Pending");
  assert.equal(formatTaskBlockedAdvanceWorkflowState(view.state), "TASK_CREATED");
});

test("parseTaskBlockedAdvanceView reports pending and rejected tasks as blocked by approval", () => {
  const advanced = parseTaskBlockedAdvanceView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskBlockedAdvanceView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const rejected = parseTaskBlockedAdvanceView(
    {
      ...task,
      status: "blocked",
    },
    {
      ...workflow,
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
    },
  );
  assert.equal(advanced.blocked, false);
  assert.equal(advanced.nextState, "DEVELOPMENT");
  assert.equal(formatTaskBlockedAdvanceTaskStatus(advanced.status), "In progress");
  assert.equal(pending.blocked, true);
  assert.equal(formatTaskBlockedAdvance(pending.blocked), "Yes");
  assert.equal(formatTaskBlockedAdvanceStateLabel(pending.blocked), "Blocked");
  assert.equal(pending.reason, "approval_required");
  assert.equal(formatTaskBlockedAdvanceReason(pending.blocked, pending.reason), "Approval required");
  assert.equal(pending.nextState, "DEPLOYMENT");
  assert.equal(formatTaskBlockedAdvanceStatus(pending.approvalStatus), "Pending");
  assert.equal(rejected.blocked, true);
  assert.equal(rejected.reason, "approval_required");
  assert.equal(formatTaskBlockedAdvanceStatus(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskBlockedAdvanceTaskStatus(rejected.status), "Blocked");
});

test("parseTaskBlockedAdvanceView reads approved, deployment, completed, timed-out, sibling, and missing-workflow tasks", () => {
  const approved = parseTaskBlockedAdvanceView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  const deployment = parseTaskBlockedAdvanceView(task, {
    ...workflow,
    state: "DEPLOYMENT",
    approvalStatus: "approved",
  });
  const completed = parseTaskBlockedAdvanceView(task, {
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const timedOut = parseTaskBlockedAdvanceView(task, {
    ...workflow,
    timedOut: true,
  });
  const sibling = parseTaskBlockedAdvanceView(
    {
      ...task,
      id: "task-3",
      title: "Task blocked advance other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
    },
  );
  const missing = parseTaskBlockedAdvanceView(task, null);
  assert.equal(approved.blocked, false);
  assert.equal(approved.nextState, "DEPLOYMENT");
  assert.equal(formatTaskBlockedAdvanceStatus(approved.approvalStatus), "Approved");
  assert.equal(deployment.blocked, false);
  assert.equal(formatTaskBlockedAdvanceNextState(deployment.nextState), "COMPLETED");
  assert.equal(completed.blocked, true);
  assert.equal(completed.reason, "completed");
  assert.equal(formatTaskBlockedAdvanceReason(completed.blocked, completed.reason), "Completed");
  assert.equal(formatTaskBlockedAdvanceNextState(completed.nextState), "None");
  assert.equal(formatTaskBlockedAdvanceWorkflowState(completed.state), "COMPLETED");
  assert.equal(timedOut.blocked, true);
  assert.equal(timedOut.reason, "timed_out");
  assert.equal(formatTaskBlockedAdvanceReason(timedOut.blocked, timedOut.reason), "Stage timed out");
  assert.equal(sibling.blocked, true);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskBlockedAdvanceTaskStatus(sibling.status), "Done");
  assert.equal(missing.blocked, true);
  assert.equal(missing.reason, "missing");
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskBlockedAdvanceReason(missing.blocked, missing.reason), "No workflow");
  assert.equal(formatTaskBlockedAdvanceStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskBlockedAdvanceWorkflowState(missing.state), "No workflow");
});

test("parseTaskBlockedAdvanceView rejects an invalid payload", () => {
  assert.throws(() => parseTaskBlockedAdvanceView({ id: "task-1" }, workflow), /invalid/);
});
