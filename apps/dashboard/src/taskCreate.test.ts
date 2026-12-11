import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskCreateApproval,
  formatTaskCreateFlag,
  formatTaskCreateLabel,
  formatTaskCreateTaskStatus,
  formatTaskCreateWorkflowState,
  parseTaskCreateView,
  toTaskCreateView,
} from "./taskCreate";
import { parseTask } from "./tasks";
import { parseWorkflow } from "./workflows";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task create missing task",
  description: "Task create missing details",
  status: "pending",
  createdAt: "2026-12-11T08:45:00.000Z",
  updatedAt: "2026-12-11T08:45:00.000Z",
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
  createdAt: "2026-12-11T08:45:00.000Z",
  updatedAt: "2026-12-11T08:45:00.000Z",
};

test("parseTaskCreateView reports a task without a workflow that can be created", () => {
  const view = parseTaskCreateView(task, null);
  assert.equal(view.canCreate, true);
  assert.equal(formatTaskCreateFlag(view.canCreate), "Yes");
  assert.equal(view.reason, "Ready to create");
  assert.equal(formatTaskCreateFlag(view.hasWorkflow), "No");
  assert.equal(formatTaskCreateApproval(view.approvalStatus), "None");
  assert.equal(formatTaskCreateWorkflowState(view.state), "No workflow");
  assert.equal(view.workflowId, null);
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(formatTaskCreateTaskStatus(view.status), "Pending");
  assert.equal(formatTaskCreateLabel(view.workflowId), "None");
});

test("parseTaskCreateView reports created, pending, approved, and completed workflows", () => {
  const created = parseTaskCreateView(task, workflow);
  const pending = parseTaskCreateView(task, { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" });
  const approved = parseTaskCreateView(
    { ...task, status: "done" },
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" },
  );
  const finished = parseTaskCreateView(task, { ...workflow, state: "COMPLETED", approvalStatus: "approved" });
  const rejected = parseTaskCreateView(
    { ...task, status: "blocked" },
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected" },
  );
  assert.equal(created.canCreate, false);
  assert.equal(created.reason, "Workflow already exists");
  assert.equal(formatTaskCreateFlag(created.hasWorkflow), "Yes");
  assert.equal(formatTaskCreateApproval(created.approvalStatus), "Not requested");
  assert.equal(created.state, "TASK_CREATED");
  assert.equal(created.workflowId, "workflow-1");
  assert.equal(pending.canCreate, false);
  assert.equal(formatTaskCreateApproval(pending.approvalStatus), "Pending");
  assert.equal(approved.canCreate, false);
  assert.equal(formatTaskCreateApproval(approved.approvalStatus), "Approved");
  assert.equal(formatTaskCreateTaskStatus(approved.status), "Done");
  assert.equal(finished.canCreate, false);
  assert.equal(finished.state, "COMPLETED");
  assert.equal(rejected.canCreate, false);
  assert.equal(formatTaskCreateApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskCreateTaskStatus(rejected.status), "Blocked");
});

test("parseTaskCreateView reads sibling tasks and a newly created workflow", () => {
  const sibling = parseTaskCreateView(
    { ...task, id: "task-3", title: "Task create other task", status: "in_progress" },
    { ...workflow, id: "workflow-3", taskId: "task-3", state: "ARCHITECTURE" },
  );
  const created = toTaskCreateView(parseTask(task), parseWorkflow(workflow));
  assert.equal(sibling.canCreate, false);
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.state, "ARCHITECTURE");
  assert.equal(formatTaskCreateTaskStatus(sibling.status), "In progress");
  assert.equal(created.canCreate, false);
  assert.equal(created.hasWorkflow, true);
  assert.equal(created.state, "TASK_CREATED");
});

test("parseTaskCreateView rejects an invalid payload", () => {
  assert.throws(() => parseTaskCreateView({ id: "task-1" }, workflow), /invalid/);
  assert.throws(() => parseTaskCreateView(task, { id: "workflow-1" }), /invalid/);
});
