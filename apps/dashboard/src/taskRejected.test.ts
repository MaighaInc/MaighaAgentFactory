import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskRejected,
  formatTaskRejectedState,
  formatTaskRejectedStatus,
  formatTaskRejectedTaskStatus,
  isTaskRejected,
  parseTaskRejectedView,
} from "./taskRejected";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task rejected created task",
  description: "Task rejected created details",
  status: "pending",
  createdAt: "2026-12-11T06:30:00.000Z",
  updatedAt: "2026-12-11T06:30:00.000Z",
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
  createdAt: "2026-12-11T06:30:00.000Z",
  updatedAt: "2026-12-11T06:30:00.000Z",
};

test("parseTaskRejectedView reports that a created task has not been rejected", () => {
  const view = parseTaskRejectedView(task, workflow);
  assert.equal(view.rejected, false);
  assert.equal(formatTaskRejected(view.rejected), "No");
  assert.equal(view.approvalStatus, "none");
  assert.equal(formatTaskRejectedStatus(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskRejectedTaskStatus(view.status), "Pending");
  assert.equal(formatTaskRejectedState(view.state), "TASK_CREATED");
});

test("parseTaskRejectedView reports rejection only after the workflow is rejected", () => {
  const advanced = parseTaskRejectedView(
    {
      ...task,
      status: "in_progress",
    },
    {
      ...workflow,
      state: "ARCHITECTURE",
    },
  );
  const pending = parseTaskRejectedView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "pending",
  });
  const rejected = parseTaskRejectedView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(advanced.rejected, false);
  assert.equal(formatTaskRejected(advanced.rejected), "No");
  assert.equal(formatTaskRejectedState(advanced.state), "ARCHITECTURE");
  assert.equal(formatTaskRejectedTaskStatus(advanced.status), "In progress");
  assert.equal(pending.rejected, false);
  assert.equal(isTaskRejected("pending"), false);
  assert.equal(formatTaskRejectedStatus(pending.approvalStatus), "Pending");
  assert.equal(rejected.rejected, true);
  assert.equal(formatTaskRejected(rejected.rejected), "Yes");
  assert.equal(isTaskRejected("rejected"), true);
  assert.equal(formatTaskRejectedStatus(rejected.approvalStatus), "Rejected");
});

test("parseTaskRejectedView reads approved, completed, sibling, and missing-workflow tasks", () => {
  const approved = parseTaskRejectedView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task rejected approved task",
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
  const completed = parseTaskRejectedView(task, {
    ...workflow,
    state: "COMPLETED",
    approvalStatus: "approved",
  });
  const sibling = parseTaskRejectedView(
    {
      ...task,
      id: "task-3",
      title: "Task rejected other task",
      status: "blocked",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "HUMAN_APPROVAL",
      approvalStatus: "rejected",
    },
  );
  const missing = parseTaskRejectedView(task, null);
  assert.equal(approved.rejected, false);
  assert.equal(formatTaskRejectedStatus(approved.approvalStatus), "Approved");
  assert.equal(formatTaskRejectedTaskStatus(approved.status), "Done");
  assert.equal(completed.rejected, false);
  assert.equal(formatTaskRejectedState(completed.state), "COMPLETED");
  assert.equal(sibling.rejected, true);
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskRejectedTaskStatus(sibling.status), "Blocked");
  assert.equal(missing.rejected, false);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskRejectedStatus(missing.approvalStatus), "None");
  assert.equal(formatTaskRejectedState(missing.state), "No workflow");
  assert.equal(isTaskRejected(null), false);
});

test("parseTaskRejectedView rejects an invalid payload", () => {
  assert.throws(() => parseTaskRejectedView({ id: "task-1" }, workflow), /invalid/);
});
