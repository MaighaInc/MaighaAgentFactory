import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskApproveApproval,
  formatTaskApproveFlag,
  formatTaskApproveTaskStatus,
  formatTaskApproveWorkflowState,
  parseTaskApproveView,
  taskCanApprove,
} from "./taskApprove";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task approve pending task",
  description: "Task approve pending details",
  status: "pending",
  createdAt: "2026-12-11T08:20:00.000Z",
  updatedAt: "2026-12-11T08:20:00.000Z",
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
  createdAt: "2026-12-11T08:20:00.000Z",
  updatedAt: "2026-12-11T08:20:00.000Z",
};

const pendingApproval = {
  workflowId: "workflow-1",
  state: "HUMAN_APPROVAL",
  approvalStatus: "pending",
  approvalRequired: true,
};

test("parseTaskApproveView reports a pending approval that can be approved", () => {
  const view = parseTaskApproveView(task, workflow, pendingApproval);
  assert.equal(view.canApprove, true);
  assert.equal(formatTaskApproveFlag(view.canApprove), "Yes");
  assert.equal(formatTaskApproveFlag(view.approvalRequired), "Yes");
  assert.equal(formatTaskApproveApproval(view.approvalStatus), "Pending");
  assert.equal(view.state, "HUMAN_APPROVAL");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskApproveTaskStatus(view.status), "Pending");
  assert.equal(taskCanApprove("HUMAN_APPROVAL", "pending", false), true);
});

test("parseTaskApproveView reports created, approved, rejected, and timed-out workflows", () => {
  const created = parseTaskApproveView(task, { ...workflow, state: "TASK_CREATED", approvalStatus: "none" }, {
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    approvalStatus: "none",
    approvalRequired: false,
  });
  const approved = parseTaskApproveView(
    { ...task, status: "done" },
    { ...workflow, approvalStatus: "approved" },
    { ...pendingApproval, approvalStatus: "approved", approvalRequired: false },
  );
  const rejected = parseTaskApproveView(
    { ...task, status: "blocked" },
    { ...workflow, approvalStatus: "rejected", humanInterventionRequired: true },
    { ...pendingApproval, approvalStatus: "rejected", approvalRequired: true },
  );
  const timedOut = parseTaskApproveView(task, { ...workflow, timedOut: true }, pendingApproval);
  const finished = parseTaskApproveView(task, { ...workflow, state: "COMPLETED", approvalStatus: "approved" }, {
    workflowId: "workflow-1",
    state: "COMPLETED",
    approvalStatus: "approved",
    approvalRequired: false,
  });
  assert.equal(created.canApprove, false);
  assert.equal(formatTaskApproveApproval(created.approvalStatus), "Not requested");
  assert.equal(created.state, "TASK_CREATED");
  assert.equal(approved.canApprove, false);
  assert.equal(formatTaskApproveApproval(approved.approvalStatus), "Approved");
  assert.equal(formatTaskApproveTaskStatus(approved.status), "Done");
  assert.equal(rejected.canApprove, true);
  assert.equal(formatTaskApproveApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskApproveTaskStatus(rejected.status), "Blocked");
  assert.equal(timedOut.canApprove, false);
  assert.equal(finished.canApprove, false);
  assert.equal(finished.state, "COMPLETED");
});

test("parseTaskApproveView reads sibling and missing-workflow tasks", () => {
  const sibling = parseTaskApproveView(
    { ...task, id: "task-3", title: "Task approve other task", status: "in_progress" },
    { ...workflow, id: "workflow-3", taskId: "task-3", state: "DEVELOPMENT", approvalStatus: "none" },
    { workflowId: "workflow-3", state: "DEVELOPMENT", approvalStatus: "none", approvalRequired: false },
  );
  const missing = parseTaskApproveView(task, null, null);
  assert.equal(sibling.canApprove, false);
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.state, "DEVELOPMENT");
  assert.equal(formatTaskApproveTaskStatus(sibling.status), "In progress");
  assert.equal(missing.canApprove, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskApproveFlag(missing.canApprove), "None");
  assert.equal(formatTaskApproveFlag(missing.approvalRequired), "None");
  assert.equal(formatTaskApproveApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskApproveWorkflowState(missing.state), "No workflow");
});

test("parseTaskApproveView rejects an invalid payload", () => {
  assert.throws(() => parseTaskApproveView({ id: "task-1" }, workflow, pendingApproval), /invalid/);
  assert.throws(() => parseTaskApproveView(task, { id: "workflow-1" }, pendingApproval), /invalid/);
  assert.throws(() => parseTaskApproveView(task, workflow, { workflowId: "workflow-1" }), /invalid/);
});
