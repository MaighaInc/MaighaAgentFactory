import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskRecoveryApproval,
  formatTaskRecoveryFlag,
  formatTaskRecoveryLabel,
  formatTaskRecoveryNumber,
  formatTaskRecoveryTaskStatus,
  formatTaskRecoveryWorkflowState,
  parseTaskRecoveryView,
  toTaskRecoveryView,
} from "./taskRecovery";
import { parseTask } from "./tasks";
import { parseWorkflow } from "./workflows";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task recovery created task",
  description: "Task recovery created details",
  status: "pending",
  createdAt: "2026-12-11T08:05:00.000Z",
  updatedAt: "2026-12-11T08:05:00.000Z",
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
  createdAt: "2026-12-11T08:05:00.000Z",
  updatedAt: "2026-12-11T08:05:00.000Z",
};

const storedPlan = {
  workflowId: "workflow-1",
  state: "TASK_CREATED",
  recoverable: true,
  action: "resume",
  reason: "stored_state",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
};

test("parseTaskRecoveryView reports a created task workflow that can resume", () => {
  const view = parseTaskRecoveryView(task, workflow, storedPlan);
  assert.equal(view.recoverable, true);
  assert.equal(formatTaskRecoveryFlag(view.recoverable), "Yes");
  assert.equal(view.action, "Resume");
  assert.equal(view.reason, "Stored state");
  assert.equal(view.retryCount, 0);
  assert.equal(formatTaskRecoveryNumber(view.retryCount), "0");
  assert.equal(formatTaskRecoveryFlag(view.humanInterventionRequired), "No");
  assert.equal(formatTaskRecoveryFlag(view.timedOut), "No");
  assert.equal(formatTaskRecoveryApproval(view.approvalStatus), "Not requested");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskRecoveryTaskStatus(view.status), "Pending");
  assert.equal(formatTaskRecoveryWorkflowState(view.state), "TASK_CREATED");
  assert.equal(formatTaskRecoveryLabel(view.recovered), "None");
});

test("parseTaskRecoveryView reports timeout, intervention, and completed recovery plans", () => {
  const timedOut = parseTaskRecoveryView(task, { ...workflow, timedOut: true, humanInterventionRequired: true }, {
    ...storedPlan,
    action: "restore",
    reason: "timed_out",
    humanInterventionRequired: true,
    timedOut: true,
  });
  const limited = parseTaskRecoveryView(task, { ...workflow, retryCount: 3, humanInterventionRequired: true }, {
    ...storedPlan,
    action: "restore",
    reason: "human_intervention",
    retryCount: 3,
    humanInterventionRequired: true,
  });
  const finished = parseTaskRecoveryView(
    task,
    { ...workflow, state: "COMPLETED", approvalStatus: "approved" },
    {
      ...storedPlan,
      state: "COMPLETED",
      recoverable: false,
      action: "none",
      reason: "completed",
    },
  );
  const advanced = parseTaskRecoveryView(
    { ...task, status: "in_progress" },
    { ...workflow, state: "ARCHITECTURE" },
    { ...storedPlan, state: "ARCHITECTURE" },
  );
  const restored = toTaskRecoveryView(parseTask(task), parseWorkflow(workflow), {
    workflowId: "workflow-1",
    state: "TASK_CREATED",
    recoverable: true,
    action: "resume",
    reason: "stored_state",
    retryCount: 0,
    humanInterventionRequired: false,
    timedOut: false,
  }, {
    workflowId: "workflow-1",
    recovered: true,
    action: "restore",
    reason: "timed_out",
    state: "TASK_CREATED",
    retryCount: 0,
    humanInterventionRequired: false,
    timedOut: false,
  });
  assert.equal(timedOut.action, "Restore");
  assert.equal(timedOut.reason, "Timed out");
  assert.equal(formatTaskRecoveryFlag(timedOut.timedOut), "Yes");
  assert.equal(limited.reason, "Human intervention");
  assert.equal(limited.retryCount, 3);
  assert.equal(formatTaskRecoveryFlag(limited.humanInterventionRequired), "Yes");
  assert.equal(finished.recoverable, false);
  assert.equal(finished.action, "None");
  assert.equal(finished.reason, "Completed");
  assert.equal(formatTaskRecoveryApproval(finished.approvalStatus), "Approved");
  assert.equal(advanced.state, "ARCHITECTURE");
  assert.equal(formatTaskRecoveryTaskStatus(advanced.status), "In progress");
  assert.equal(restored.recovered, true);
  assert.equal(formatTaskRecoveryFlag(restored.recovered), "Yes");
  assert.equal(restored.recoveryAction, "Restore");
  assert.equal(restored.recoveryReason, "Timed out");
  assert.equal(restored.restoredState, "TASK_CREATED");
});

test("parseTaskRecoveryView reads pending, sibling, and missing-workflow tasks", () => {
  const pending = parseTaskRecoveryView(
    task,
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" },
    { ...storedPlan, state: "HUMAN_APPROVAL" },
  );
  const sibling = parseTaskRecoveryView(
    {
      ...task,
      id: "task-3",
      title: "Task recovery other task",
      status: "done",
    },
    {
      ...workflow,
      id: "workflow-3",
      taskId: "task-3",
      state: "DEVELOPMENT",
    },
    { ...storedPlan, workflowId: "workflow-3", state: "DEVELOPMENT" },
  );
  const rejected = parseTaskRecoveryView(
    { ...task, status: "blocked" },
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected", humanInterventionRequired: true },
    {
      ...storedPlan,
      state: "HUMAN_APPROVAL",
      action: "restore",
      reason: "human_intervention",
      humanInterventionRequired: true,
    },
  );
  const missing = parseTaskRecoveryView(task, null, null);
  assert.equal(formatTaskRecoveryApproval(pending.approvalStatus), "Pending");
  assert.equal(pending.state, "HUMAN_APPROVAL");
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.state, "DEVELOPMENT");
  assert.equal(formatTaskRecoveryTaskStatus(sibling.status), "Done");
  assert.equal(formatTaskRecoveryApproval(rejected.approvalStatus), "Rejected");
  assert.equal(formatTaskRecoveryTaskStatus(rejected.status), "Blocked");
  assert.equal(rejected.reason, "Human intervention");
  assert.equal(missing.recoverable, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskRecoveryFlag(missing.recoverable), "None");
  assert.equal(formatTaskRecoveryLabel(missing.action), "None");
  assert.equal(formatTaskRecoveryLabel(missing.reason), "None");
  assert.equal(formatTaskRecoveryNumber(missing.retryCount), "None");
  assert.equal(formatTaskRecoveryFlag(missing.humanInterventionRequired), "None");
  assert.equal(formatTaskRecoveryFlag(missing.timedOut), "None");
  assert.equal(formatTaskRecoveryApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskRecoveryWorkflowState(missing.state), "No workflow");
  assert.equal(formatTaskRecoveryApproval("approved"), "Approved");
});

test("parseTaskRecoveryView rejects an invalid payload", () => {
  assert.throws(() => parseTaskRecoveryView({ id: "task-1" }, workflow, storedPlan), /invalid/);
  assert.throws(() => parseTaskRecoveryView(task, { id: "workflow-1" }, storedPlan), /invalid/);
  assert.throws(() => parseTaskRecoveryView(task, workflow, { workflowId: "workflow-1" }), /invalid/);
});
