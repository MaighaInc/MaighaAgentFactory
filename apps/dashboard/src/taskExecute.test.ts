import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskExecuteApproval,
  formatTaskExecuteFlag,
  formatTaskExecuteLabel,
  formatTaskExecuteNumber,
  formatTaskExecuteStatus,
  formatTaskExecuteTaskStatus,
  formatTaskExecuteWorkflowState,
  parseTaskExecuteView,
  toTaskExecuteView,
} from "./taskExecute";
import { parseTask } from "./tasks";
import { parseWorkflow } from "./workflows";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task execute created task",
  description: "Task execute created details",
  status: "pending",
  createdAt: "2026-12-11T08:30:00.000Z",
  updatedAt: "2026-12-11T08:30:00.000Z",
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
  createdAt: "2026-12-11T08:30:00.000Z",
  updatedAt: "2026-12-11T08:30:00.000Z",
};

test("parseTaskExecuteView reports a created task workflow that can execute", () => {
  const view = parseTaskExecuteView(task, workflow);
  assert.equal(view.canExecute, true);
  assert.equal(formatTaskExecuteFlag(view.canExecute), "Yes");
  assert.equal(view.reason, "Ready to execute");
  assert.equal(formatTaskExecuteStatus(view.executionStatus), "None");
  assert.equal(formatTaskExecuteNumber(view.stepCount), "None");
  assert.equal(formatTaskExecuteLabel(view.executionError), "None");
  assert.equal(formatTaskExecuteApproval(view.approvalStatus), "Not requested");
  assert.equal(view.state, "TASK_CREATED");
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(view.workflowId, "workflow-1");
  assert.equal(formatTaskExecuteTaskStatus(view.status), "Pending");
});

test("parseTaskExecuteView reports waiting, approved, stopped, and completed workflows", () => {
  const pending = parseTaskExecuteView(task, { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" });
  const approved = parseTaskExecuteView(
    { ...task, status: "done" },
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" },
  );
  const rejected = parseTaskExecuteView(
    { ...task, status: "blocked" },
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected", humanInterventionRequired: true },
  );
  const timedOut = parseTaskExecuteView(task, { ...workflow, timedOut: true, humanInterventionRequired: true });
  const finished = parseTaskExecuteView(task, { ...workflow, state: "COMPLETED", approvalStatus: "approved" });
  const executed = toTaskExecuteView(parseTask(task), parseWorkflow({ ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" }), {
    workflow: parseWorkflow({ ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" }),
    status: "waiting_for_approval",
    steps: [
      { state: "ARCHITECTURE", action: "advance", status: "succeeded" },
      { state: "HUMAN_APPROVAL", action: "wait-for-approval", status: "waiting" },
    ],
    error: null,
  });
  const failed = toTaskExecuteView(parseTask(task), parseWorkflow(workflow), {
    workflow: parseWorkflow(workflow),
    status: "failed",
    steps: [{ state: "ARCHITECTURE", action: "advance", status: "failed" }],
    error: "Architecture failed.",
  });
  assert.equal(pending.canExecute, false);
  assert.equal(pending.reason, "Workflow execution is waiting for human approval.");
  assert.equal(formatTaskExecuteApproval(pending.approvalStatus), "Pending");
  assert.equal(approved.canExecute, true);
  assert.equal(approved.reason, "Ready to execute");
  assert.equal(formatTaskExecuteTaskStatus(approved.status), "Done");
  assert.equal(rejected.canExecute, false);
  assert.equal(rejected.reason, "Workflow execution is stopped until the workflow is recovered.");
  assert.equal(formatTaskExecuteTaskStatus(rejected.status), "Blocked");
  assert.equal(timedOut.canExecute, false);
  assert.equal(finished.canExecute, false);
  assert.equal(finished.reason, "Workflow execution is already completed.");
  assert.equal(executed.executionStatus, "waiting_for_approval");
  assert.equal(formatTaskExecuteStatus(executed.executionStatus), "Waiting for approval");
  assert.equal(executed.stepCount, 2);
  assert.equal(executed.canExecute, false);
  assert.equal(failed.executionStatus, "failed");
  assert.equal(formatTaskExecuteStatus(failed.executionStatus), "Failed");
  assert.equal(failed.executionError, "Architecture failed.");
  assert.equal(formatTaskExecuteStatus("completed"), "Completed");
});

test("parseTaskExecuteView reads sibling and missing-workflow tasks", () => {
  const sibling = parseTaskExecuteView(
    { ...task, id: "task-3", title: "Task execute other task", status: "in_progress" },
    { ...workflow, id: "workflow-3", taskId: "task-3", state: "ARCHITECTURE" },
  );
  const missing = parseTaskExecuteView(task, null);
  assert.equal(sibling.canExecute, true);
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.state, "ARCHITECTURE");
  assert.equal(formatTaskExecuteTaskStatus(sibling.status), "In progress");
  assert.equal(missing.canExecute, null);
  assert.equal(missing.workflowId, null);
  assert.equal(formatTaskExecuteFlag(missing.canExecute), "None");
  assert.equal(formatTaskExecuteLabel(missing.reason), "None");
  assert.equal(formatTaskExecuteApproval(missing.approvalStatus), "None");
  assert.equal(formatTaskExecuteWorkflowState(missing.state), "No workflow");
});

test("parseTaskExecuteView rejects an invalid payload", () => {
  assert.throws(() => parseTaskExecuteView({ id: "task-1" }, workflow), /invalid/);
  assert.throws(() => parseTaskExecuteView(task, { id: "workflow-1" }), /invalid/);
  assert.throws(() => parseTaskExecuteView(task, workflow, { status: "completed" }), /invalid/);
});
