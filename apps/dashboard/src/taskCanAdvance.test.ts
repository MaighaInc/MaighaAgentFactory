import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskCanAdvance,
  formatTaskCanAdvanceNextState,
  formatTaskCanAdvanceReason,
  formatTaskCanAdvanceStateLabel,
  formatTaskCanAdvanceStatus,
  formatTaskCanAdvanceTaskStatus,
  formatTaskCanAdvanceWorkflowState,
  nextTaskWorkflowState,
  parseTaskCanAdvanceView,
  taskCanAdvanceReason,
} from "./taskCanAdvance";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task can advance created task",
  description: "Task can advance created details",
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

test("parseTaskCanAdvanceView reports that a created task can advance", () => {
  const view = parseTaskCanAdvanceView(task, workflow);
  assert.equal(view.canAdvance, true);
  assert.equal(formatTaskCanAdvance(view.canAdvance), "Yes");
  assert.equal(formatTaskCanAdvanceStateLabel(view.canAdvance), "Can advance");
  assert.equal(view.reason, "ready");
  assert.equal(formatTaskCanAdvanceReason(view.reason), "Ready to advance");
  assert.equal(view.nextState, "ARCHITECTURE");
  assert.equal(formatTaskCanAdvanceNextState(view.nextState), "ARCHITECTURE");
  assert.equal(view.approvalStatus, "none");
  assert.equal(formatTaskCanAdvanceStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskCanAdvanceTaskStatus(view.status), "Pending");
  assert.equal(formatTaskCanAdvanceWorkflowState(view.state), "TASK_CREATED");
  assert.equal(nextTaskWorkflowState("ARCHITECTURE"), "DEVELOPMENT");
});

test("parseTaskCanAdvanceView reports pending and rejected tasks as blocked by approval", () => {
  const advanced = parseTaskCanAdvanceView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskCanAdvanceView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const rejected = parseTaskCanAdvanceView(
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
  assert.equal(advanced.canAdvance, true);
  assert.equal(advanced.nextState, "DEVELOPMENT");
  assert.equal(formatTaskCanAdvanceTaskStatus(advanced.status), "In progress");
  assert.equal(pending.canAdvance, false);
  assert.equal(formatTaskCanAdvance(pending.canAdvance), "No");
  assert.equal(pending.reason, "approval_required");
  assert.equal(formatTaskCanAdvanceReason(pending.reason), "Approval required");
  assert.equal(pending.nextState, "DEPLOYMENT");
  assert.equal(formatTaskCanAdvanceStatus(pending.approvalStatus), "Pending");
  assert.equal(rejected.canAdvance, false);
  assert.equal(rejected.reason, "approval_required");
  assert.equal(formatTaskCanAdvanceStatus(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskCanAdvanceTaskStatus(rejected.status), "Blocked");
});

test("parseTaskCanAdvanceView reads approved, deployment, completed, timed-out, sibling, and missing-workflow tasks", () => {
  const approved = parseTaskCanAdvanceView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  const deployment = parseTaskCanAdvanceView(task, {
    ...workflow,
    state: "DEPLOYMENT",
    approvalStatus: "approved",
  });
  const completed = parseTaskCanAdvanceView(task, {
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const timedOut = parseTaskCanAdvanceView(task, {
    ...workflow,
    timedOut: true,
  });
  const sibling = parseTaskCanAdvanceView(
    {
      ...task,
      id: "task-3",
      title: "Task can advance other task",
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
  const missing = parseTaskCanAdvanceView(task, null);
  assert.equal(approved.canAdvance, true);
  assert.equal(approved.nextState, "DEPLOYMENT");
  assert.equal(formatTaskCanAdvanceStatus(approved.approvalStatus), "Approved");
  assert.equal(deployment.canAdvance, true);
  assert.equal(formatTaskCanAdvanceNextState(deployment.nextState), "COMPLETED");
  assert.equal(completed.canAdvance, false);
  assert.equal(completed.reason, "completed");
  assert.equal(formatTaskCanAdvanceReason(completed.reason), "Completed");
  assert.equal(formatTaskCanAdvanceNextState(completed.nextState), "None");
  assert.equal(formatTaskCanAdvanceWorkflowState(completed.state), "COMPLETED");
  assert.equal(timedOut.canAdvance, false);
  assert.equal(timedOut.reason, "timed_out");
  assert.equal(formatTaskCanAdvanceReason(timedOut.reason), "Stage timed out");
  assert.equal(sibling.canAdvance, false);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskCanAdvanceTaskStatus(sibling.status), "Done");
  assert.equal(missing.canAdvance, false);
  assert.equal(missing.reason, "missing");
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskCanAdvanceReason(missing.reason), "No workflow");
  assert.equal(formatTaskCanAdvanceStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskCanAdvanceWorkflowState(missing.state), "No workflow");
  assert.equal(taskCanAdvanceReason(null, null, false), "missing");
  assert.equal(taskCanAdvanceReason("HUMAN_APPROVAL", "approved", false), "ready");
});

test("parseTaskCanAdvanceView rejects an invalid payload", () => {
  assert.throws(() => parseTaskCanAdvanceView({ id: "task-1" }, workflow), /invalid/);
});
