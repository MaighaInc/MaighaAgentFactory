import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskApprovalRequired,
  formatTaskApprovalRequiredState,
  formatTaskApprovalRequiredStatus,
  formatTaskApprovalRequiredTaskStatus,
  isTaskApprovalRequired,
  parseTaskApprovalRequiredView,
} from "./taskApprovalRequired";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task approval required created task",
  description: "Task approval required created details",
  status: "pending",
  createdAt: "2026-12-11T06:40:00.000Z",
  updatedAt: "2026-12-11T06:40:00.000Z",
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
  createdAt: "2026-12-11T06:40:00.000Z",
  updatedAt: "2026-12-11T06:40:00.000Z",
};

test("parseTaskApprovalRequiredView reports that a created task does not require approval", () => {
  const view = parseTaskApprovalRequiredView(task, workflow);
  assert.equal(view.required, false);
  assert.equal(formatTaskApprovalRequired(view.required), "No");
  assert.equal(view.approvalStatus, "none");
  assert.equal(formatTaskApprovalRequiredStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskApprovalRequiredTaskStatus(view.status), "Pending");
  assert.equal(formatTaskApprovalRequiredState(view.state), "TASK_CREATED");
});

test("parseTaskApprovalRequiredView reports approval required while human approval is undecided", () => {
  const advanced = parseTaskApprovalRequiredView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskApprovalRequiredView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const approved = parseTaskApprovalRequiredView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  assert.equal(advanced.required, false);
  assert.equal(formatTaskApprovalRequired(advanced.required), "No");
  assert.equal(formatTaskApprovalRequiredState(advanced.state), "ARCHITECTURE");
  assert.equal(formatTaskApprovalRequiredTaskStatus(advanced.status), "In progress");
  assert.equal(pending.required, true);
  assert.equal(formatTaskApprovalRequired(pending.required), "Yes");
  assert.equal(isTaskApprovalRequired("HUMAN_APPROVAL", "pending"), true);
  assert.equal(formatTaskApprovalRequiredStatus(pending.approvalStatus), "Pending");
  assert.equal(approved.required, false);
  assert.equal(isTaskApprovalRequired("HUMAN_APPROVAL", "approved"), false);
  assert.equal(formatTaskApprovalRequiredStatus(approved.approvalStatus), "Approved");
});

test("parseTaskApprovalRequiredView reads rejected, completed, sibling, and missing-workflow tasks", () => {
  const rejected = parseTaskApprovalRequiredView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task approval required rejected task",
      status: "blocked",
    },
    {
      ...workflow,
      id: "workflow-2",
      projectId: "project-2",
      taskId: "task-2",
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
    },
  );
  const completed = parseTaskApprovalRequiredView(task, {
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const sibling = parseTaskApprovalRequiredView(
    {
      ...task,
      id: "task-3",
      title: "Task approval required other task",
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
  const missing = parseTaskApprovalRequiredView(task, null);
  assert.equal(rejected.required, true);
  assert.equal(formatTaskApprovalRequiredStatus(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskApprovalRequiredTaskStatus(rejected.status), "Blocked");
  assert.equal(completed.required, false);
  assert.equal(formatTaskApprovalRequiredState(completed.state), "COMPLETED");
  assert.equal(sibling.required, true);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskApprovalRequiredTaskStatus(sibling.status), "Done");
  assert.equal(missing.required, false);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskApprovalRequiredStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskApprovalRequiredState(missing.state), "No workflow");
  assert.equal(isTaskApprovalRequired(null, null), false);
  assert.equal(isTaskApprovalRequired("DEPLOYMENT", "approved"), false);
});

test("parseTaskApprovalRequiredView rejects an invalid payload", () => {
  assert.throws(() => parseTaskApprovalRequiredView({ id: "task-1" }, workflow), /invalid/);
});
