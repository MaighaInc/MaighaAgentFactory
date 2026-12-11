import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskApproved,
  formatTaskApprovedState,
  formatTaskApprovedStatus,
  formatTaskApprovedTaskStatus,
  isTaskApproved,
  parseTaskApprovedView,
} from "./taskApproved";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task approved created task",
  description: "Task approved created details",
  status: "pending",
  createdAt: "2026-12-11T06:20:00.000Z",
  updatedAt: "2026-12-11T06:20:00.000Z",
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
  createdAt: "2026-12-11T06:20:00.000Z",
  updatedAt: "2026-12-11T06:20:00.000Z",
};

test("parseTaskApprovedView reports that a created task has not been approved", () => {
  const view = parseTaskApprovedView(task, workflow);
  assert.equal(view.approved, false);
  assert.equal(formatTaskApproved(view.approved), "No");
  assert.equal(view.approvalStatus, "none");
  assert.equal(formatTaskApprovedStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskApprovedTaskStatus(view.status), "Pending");
  assert.equal(formatTaskApprovedState(view.state), "TASK_CREATED");
});

test("parseTaskApprovedView reports approval only after the workflow is approved", () => {
  const advanced = parseTaskApprovedView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskApprovedView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const approved = parseTaskApprovedView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "approved",
  });
  assert.equal(advanced.approved, false);
  assert.equal(formatTaskApproved(advanced.approved), "No");
  assert.equal(formatTaskApprovedState(advanced.state), "ARCHITECTURE");
  assert.equal(formatTaskApprovedTaskStatus(advanced.status), "In progress");
  assert.equal(pending.approved, false);
  assert.equal(isTaskApproved("pending"), false);
  assert.equal(formatTaskApprovedStatus(pending.approvalStatus), "Pending");
  assert.equal(approved.approved, true);
  assert.equal(formatTaskApproved(approved.approved), "Yes");
  assert.equal(isTaskApproved("approved"), true);
  assert.equal(formatTaskApprovedStatus(approved.approvalStatus), "Approved");
});

test("parseTaskApprovedView reads completed, rejected, sibling, and missing-workflow tasks", () => {
  const approved = parseTaskApprovedView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task approved approved task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-2",
      projectId: "project-2",
      taskId: "task-2",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
    },
  );
  const completed = parseTaskApprovedView(task, {
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const sibling = parseTaskApprovedView(
    {
      ...task,
      id: "task-3",
      title: "Task approved other task",
      status: "blocked",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
    },
  );
  const missing = parseTaskApprovedView(task, null);
  const rejected = parseTaskApprovedView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(approved.approved, true);
  assert.equal(formatTaskApprovedTaskStatus(approved.status), "Done");
  assert.equal(completed.approved, true);
  assert.equal(formatTaskApprovedState(completed.state), "COMPLETED");
  assert.equal(sibling.approved, true);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskApprovedTaskStatus(sibling.status), "Blocked");
  assert.equal(missing.approved, false);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskApprovedStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskApprovedState(missing.state), "No workflow");
  assert.equal(rejected.approved, false);
  assert.equal(formatTaskApprovedStatus(rejected.approvalStatus), "Rejected");
  assert.equal(isTaskApproved(null), false);
});

test("parseTaskApprovedView rejects an invalid payload", () => {
  assert.throws(() => parseTaskApprovedView({ id: "task-1" }, workflow), /invalid/);
});
