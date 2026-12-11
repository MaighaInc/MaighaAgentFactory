import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskRejectApproval,
  formatTaskRejectFlag,
  formatTaskRejectTaskStatus,
  formatTaskRejectWorkflowState,
  parseTaskRejectView,
  taskCanReject,
} from "./taskReject";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task reject pending task",
  description: "Task reject pending details",
  status: "pending",
  createdAt: "2026-12-11T08:25:00.000Z",
  updatedAt: "2026-12-11T08:25:00.000Z",
};

const workflow = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "HUMAN_APPROVAL",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "pending",
  createdAt: "2026-12-11T08:25:00.000Z",
  updatedAt: "2026-12-11T08:25:00.000Z",
};

const pendingApproval = {
  workflowId: "workflow-1",
  state: "HUMAN_APPROVAL",
  approvalStatus: "pending",
  approvalRequired: true,
};

test("parseTaskRejectView reports a pending approval that can be rejected", () => {
  const view = parseTaskRejectView(task, workflow, pendingApproval);
  assert.equal(view.canReject, true);
  assert.equal(formatTaskRejectFlag(view.canReject), "Yes");
  assert.equal(formatTaskRejectFlag(view.approvalRequired), "Yes");
  assert.equal(formatTaskRejectApproval(view.approvalStatus), "Pending");
  assert.equal(view.state, "HUMAN_APPROVAL");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskRejectTaskStatus(view.status), "Pending");
  assert.equal(taskCanReject("HUMAN_APPROVAL", "pending", false), true);
});

test("parseTaskRejectView reports created, approved, rejected, and timed-out workflows", () => {
  const created = parseTaskRejectView(task, { ...workflow, state: "TASK_CREATED", approvalStatus: "none" }, {
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    approvalStatus: "none",
    approvalRequired: false,
  });
  const approved = parseTaskRejectView(
    { ...task, status: "done" },
    { ...workflow, approvalStatus: "approved" },
    { ...pendingApproval, approvalStatus: "approved", approvalRequired: false },
  );
  const rejected = parseTaskRejectView(
    { ...task, status: "blocked" },
    { ...workflow, approvalStatus: "rejected", humanInterventionRequired: true },
    { ...pendingApproval, approvalStatus: "rejected", approvalRequired: true },
  );
  const timedOut = parseTaskRejectView(task, { ...workflow, timedOut: true }, pendingApproval);
  const finished = parseTaskRejectView(task, { ...workflow, state: "COMPLETED", approvalStatus: "approved" }, {
    workflowId: "workflow-1",
    state: "COMPLETED",
    approvalStatus: "approved",
    approvalRequired: false,
  });
  assert.equal(created.canReject, false);
  assert.equal(formatTaskRejectApproval(created.approvalStatus), "Not requested");
  assert.equal(created.state, "TASK_CREATED");
  assert.equal(approved.canReject, true);
  assert.equal(formatTaskRejectApproval(approved.approvalStatus), "Approved");
  assert.equal(formatTaskRejectTaskStatus(approved.status), "Done");
  assert.equal(rejected.canReject, false);
  assert.equal(formatTaskRejectApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskRejectTaskStatus(rejected.status), "Blocked");
  assert.equal(timedOut.canReject, false);
  assert.equal(finished.canReject, false);
  assert.equal(finished.state, "COMPLETED");
});

test("parseTaskRejectView reads sibling and missing-workflow tasks", () => {
  const sibling = parseTaskRejectView(
    { ...task, id: "task-3", title: "Task reject other task", status: "in_progress" },
    { ...workflow, id: "workflow-3", taskId: "task-3", state: "DEVELOPMENT", approvalStatus: "none" },
    { workflowId: "workflow-3", state: "DEVELOPMENT", approvalStatus: "none", approvalRequired: false },
  );
  const missing = parseTaskRejectView(task, null, null);
  assert.equal(sibling.canReject, false);
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.state, "DEVELOPMENT");
  assert.equal(formatTaskRejectTaskStatus(sibling.status), "In progress");
  assert.equal(missing.canReject, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskRejectFlag(missing.canReject), "None");
  assert.equal(formatTaskRejectFlag(missing.approvalRequired), "None");
  assert.equal(formatTaskRejectApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskRejectWorkflowState(missing.state), "No workflow");
});

test("parseTaskRejectView rejects an invalid payload", () => {
  assert.throws(() => parseTaskRejectView({ id: "task-1" }, workflow, pendingApproval), /invalid/);
  assert.throws(() => parseTaskRejectView(task, { id: "workflow-1" }, pendingApproval), /invalid/);
  assert.throws(() => parseTaskRejectView(task, workflow, { workflowId: "workflow-1" }), /invalid/);
});
