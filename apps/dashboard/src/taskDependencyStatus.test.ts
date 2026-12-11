import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskDependencyStatusApproval,
  formatTaskDependencyStatusLabel,
  formatTaskDependencyStatusTaskStatus,
  formatTaskDependencyStatusWorkflowState,
  parseTaskDependencyStatusView,
} from "./taskDependencyStatus";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task dependency status created task",
  description: "Task dependency status created details",
  status: "pending",
  createdAt: "2026-12-11T07:50:00.000Z",
  updatedAt: "2026-12-11T07:50:00.000Z",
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
  createdAt: "2026-12-11T07:50:00.000Z",
  updatedAt: "2026-12-11T07:50:00.000Z",
};

const dependencies = {
  workflowId: "workflow-1",
  state: "TASK_CREATED",
  dependsOn: null,
  nextState: "ARCHITECTURE",
};

test("parseTaskDependencyStatusView reports the first state of a created task workflow", () => {
  const view = parseTaskDependencyStatusView(task, workflow, dependencies);
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.dependsOn, "None");
  assert.equal(view.nextState, "ARCHITECTURE");
  assert.equal(view.canAdvance, "Yes");
  assert.equal(formatTaskDependencyStatusLabel(view.dependsOn), "None");
  assert.equal(formatTaskDependencyStatusApproval(view.approvalStatus), "Not requested");
  assert.equal(view.status, "pending");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskDependencyStatusTaskStatus(view.status), "Pending");
  assert.equal(formatTaskDependencyStatusWorkflowState(view.state), "TASK_CREATED");
});

test("parseTaskDependencyStatusView reports later states and a completed workflow", () => {
  const advanced = parseTaskDependencyStatusView(
    { ...task, status: "in_progress" },
    { ...workflow, state: "ARCHITECTURE" },
    {
      workflowId: "workflow-1",
      state: "ARCHITECTURE",
      dependsOn: "TASK_CREATED",
      nextState: "DEVELOPMENT",
    },
  );
  const finished = parseTaskDependencyStatusView(
    task,
    { ...workflow, state: "COMPLETED", approvalStatus: "approved" },
    {
      workflowId: "workflow-1",
      state: "COMPLETED",
      dependsOn: "DEPLOYMENT",
      nextState: null,
    },
  );
  assert.equal(advanced.dependsOn, "TASK_CREATED");
  assert.equal(advanced.nextState, "DEVELOPMENT");
  assert.equal(advanced.canAdvance, "Yes");
  assert.equal(formatTaskDependencyStatusTaskStatus(advanced.status), "In progress");
  assert.equal(finished.dependsOn, "DEPLOYMENT");
  assert.equal(finished.nextState, "None");
  assert.equal(finished.canAdvance, "No");
  assert.equal(formatTaskDependencyStatusApproval(finished.approvalStatus), "Approved");
});

test("parseTaskDependencyStatusView reads pending, sibling, and missing-workflow tasks", () => {
  const pending = parseTaskDependencyStatusView(
    task,
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      dependsOn: "CONTAINER_TEST",
      nextState: "DEPLOYMENT",
    },
  );
  const sibling = parseTaskDependencyStatusView(
    {
      ...task,
      id: "task-3",
      title: "Task dependency status other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "HUMAN_APPROVAL",
      approvalStatus: "approved",
    },
    {
      workflowId: "workflow-3",
      state: "HUMAN_APPROVAL",
      dependsOn: "CONTAINER_TEST",
      nextState: "DEPLOYMENT",
    },
  );
  const rejected = parseTaskDependencyStatusView(
    { ...task, status: "blocked" },
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected" },
    {
      workflowId: "workflow-1",
      state: "HUMAN_APPROVAL",
      dependsOn: "CONTAINER_TEST",
      nextState: "DEPLOYMENT",
    },
  );
  const missing = parseTaskDependencyStatusView(task, null, null);
  assert.equal(pending.dependsOn, "CONTAINER_TEST");
  assert.equal(pending.nextState, "DEPLOYMENT");
  assert.equal(formatTaskDependencyStatusApproval(pending.approvalStatus), "Pending");
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(formatTaskDependencyStatusApproval(sibling.approvalStatus), "Approved");
  assert.equal(formatTaskDependencyStatusTaskStatus(sibling.status), "Done");
  assert.equal(formatTaskDependencyStatusApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskDependencyStatusTaskStatus(rejected.status), "Blocked");
  assert.equal(missing.dependsOn, null);
  assert.equal(missing.nextState, null);
  assert.equal(missing.canAdvance, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskDependencyStatusLabel(missing.dependsOn), "None");
  assert.equal(formatTaskDependencyStatusLabel(missing.nextState), "None");
  assert.equal(formatTaskDependencyStatusLabel(missing.canAdvance), "None");
  assert.equal(formatTaskDependencyStatusApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskDependencyStatusWorkflowState(missing.state), "No workflow");
});

test("parseTaskDependencyStatusView rejects an invalid payload", () => {
  assert.throws(() => parseTaskDependencyStatusView({ id: "task-1" }, workflow, dependencies), /invalid/);
  assert.throws(() => parseTaskDependencyStatusView(task, { id: "workflow-1" }, dependencies), /invalid/);
  assert.throws(() => parseTaskDependencyStatusView(task, workflow, { workflowId: "workflow-1" }), /invalid/);
});
