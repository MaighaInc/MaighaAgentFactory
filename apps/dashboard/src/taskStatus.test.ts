import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskStatusApproval,
  formatTaskStatusDescription,
  formatTaskStatusLabel,
  formatTaskStatusState,
  parseTaskStatusView,
} from "./taskStatus";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task status created task",
  description: "Task status created details",
  status: "pending",
  createdAt: "2026-12-11T04:30:00.000Z",
  updatedAt: "2026-12-11T04:30:00.000Z",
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
  createdAt: "2026-12-11T04:30:00.000Z",
  updatedAt: "2026-12-11T04:30:00.000Z",
};

test("parseTaskStatusView reads a created task status", () => {
  const view = parseTaskStatusView(task, workflow);
  assert.equal(view.status, "pending");
  assert.equal(view.title, "Task status created task");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskStatusLabel(view.status), "Pending");
  assert.equal(formatTaskStatusState(view.state), "TASK_CREATED");
  assert.equal(formatTaskStatusApproval(view.approvalStatus), "Not requested");
});

test("parseTaskStatusView keeps status after the workflow advances and reads later statuses", () => {
  const advanced = parseTaskStatusView(task, {
    ...workflow,
    state: "ARCHITECTURE",
  });
  const inProgress = parseTaskStatusView(
    { ...task, status: "in_progress" },
    {
      ...workflow,
      state: "HUMAN_APPROVAL",
      approvalStatus: "pending",
    },
  );
  assert.equal(advanced.status, "pending");
  assert.equal(formatTaskStatusState(advanced.state), "ARCHITECTURE");
  assert.equal(inProgress.status, "in_progress");
  assert.equal(formatTaskStatusLabel(inProgress.status), "In progress");
  assert.equal(formatTaskStatusApproval(inProgress.approvalStatus), "Pending");
});

test("parseTaskStatusView reads done, blocked, rejected, empty, and missing-workflow tasks", () => {
  const done = parseTaskStatusView(
    {
      ...task,
      id: "task-2",
      projectId: "project-2",
      title: "Task status done task",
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
  const sibling = parseTaskStatusView(
    {
      ...task,
      id: "task-3",
      title: "Task status other task",
      status: "blocked",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
    },
  );
  const missing = parseTaskStatusView(task, null);
  const empty = parseTaskStatusView({ ...task, description: "" }, workflow);
  const rejected = parseTaskStatusView(task, {
    ...workflow,
    state: "HUMAN_APPROVAL",
    approvalStatus: "rejected",
  });
  assert.equal(done.status, "done");
  assert.equal(formatTaskStatusLabel(done.status), "Done");
  assert.equal(formatTaskStatusApproval(done.approvalStatus), "Approved");
  assert.equal(sibling.status, "blocked");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskStatusLabel(sibling.status), "Blocked");
  assert.equal(missing.status, "pending");
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskStatusState(missing.state), "No workflow");
  assert.equal(formatTaskStatusApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskStatusDescription(empty.description), "No description");
  assert.equal(formatTaskStatusApproval(rejected.approvalStatus), "Rejected");
});

test("parseTaskStatusView rejects an invalid payload", () => {
  assert.throws(() => parseTaskStatusView({ id: "task-1" }, workflow), /invalid/);
});
