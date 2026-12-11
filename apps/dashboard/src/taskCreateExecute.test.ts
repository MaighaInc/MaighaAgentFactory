import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTaskCreateExecuteApproval,
  formatTaskCreateExecuteFlag,
  formatTaskCreateExecuteLabel,
  formatTaskCreateExecuteNumber,
  formatTaskCreateExecuteStatus,
  formatTaskCreateExecuteTaskStatus,
  formatTaskCreateExecuteWorkflowState,
  parseTaskCreateExecuteView,
  toTaskCreateExecuteView,
} from "./taskCreateExecute";
import { parseTask } from "./tasks";
import { parseWorkflow } from "./workflows";

const task = {
  id: "task-1",
  projectId: "project-1",
  title: "Task create execute missing task",
  description: "Task create execute missing details",
  status: "pending",
  createdAt: "2026-12-11T08:50:00.000Z",
  updatedAt: "2026-12-11T08:50:00.000Z",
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
  createdAt: "2026-12-11T08:50:00.000Z",
  updatedAt: "2026-12-11T08:50:00.000Z",
};

test("parseTaskCreateExecuteView reports a task without a workflow that can be created and executed", () => {
  const view = parseTaskCreateExecuteView(task, null);
  assert.equal(view.canCreateExecute, true);
  assert.equal(formatTaskCreateExecuteFlag(view.canCreateExecute), "Yes");
  assert.equal(view.reason, "Ready to create and execute");
  assert.equal(formatTaskCreateExecuteFlag(view.hasWorkflow), "No");
  assert.equal(formatTaskCreateExecuteStatus(view.executionStatus), "None");
  assert.equal(formatTaskCreateExecuteNumber(view.stepCount), "None");
  assert.equal(formatTaskCreateExecuteLabel(view.executionError), "None");
  assert.equal(formatTaskCreateExecuteApproval(view.approvalStatus), "None");
  assert.equal(formatTaskCreateExecuteWorkflowState(view.state), "No workflow");
  assert.equal(view.workflowId, null);
  assert.equal(view.projectId, "project-1");
  assert.equal(view.taskId, "task-1");
  assert.equal(formatTaskCreateExecuteTaskStatus(view.status), "Pending");
});

test("parseTaskCreateExecuteView reports ready, waiting, stopped, and completed workflows", () => {
  const created = parseTaskCreateExecuteView(task, workflow);
  const pending = parseTaskCreateExecuteView(task, { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" });
  const approved = parseTaskCreateExecuteView(
    { ...task, status: "done" },
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" },
  );
  const rejected = parseTaskCreateExecuteView(
    { ...task, status: "blocked" },
    { ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected", humanInterventionRequired: true },
  );
  const timedOut = parseTaskCreateExecuteView(task, { ...workflow, timedOut: true, humanInterventionRequired: true });
  const finished = parseTaskCreateExecuteView(task, { ...workflow, state: "COMPLETED", approvalStatus: "approved" });
  const executed = toTaskCreateExecuteView(
    parseTask(task),
    parseWorkflow({ ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" }),
    {
      workflow: parseWorkflow({ ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" }),
      status: "waiting_for_approval",
      steps: [
        { state: "ARCHITECTURE", action: "advance", status: "succeeded" },
        { state: "HUMAN_APPROVAL", action: "wait-for-approval", status: "waiting" },
      ],
      error: null,
    },
  );
  const failed = toTaskCreateExecuteView(parseTask(task), parseWorkflow(workflow), {
    workflow: parseWorkflow(workflow),
    status: "failed",
    steps: [{ state: "ARCHITECTURE", action: "advance", status: "failed" }],
    error: "Architecture failed.",
  });
  assert.equal(created.canCreateExecute, true);
  assert.equal(created.reason, "Ready to execute");
  assert.equal(created.hasWorkflow, true);
  assert.equal(formatTaskCreateExecuteApproval(created.approvalStatus), "Not requested");
  assert.equal(pending.canCreateExecute, false);
  assert.equal(pending.reason, "Workflow execution is waiting for human approval.");
  assert.equal(formatTaskCreateExecuteApproval(pending.approvalStatus), "Pending");
  assert.equal(approved.canCreateExecute, true);
  assert.equal(approved.reason, "Ready to execute");
  assert.equal(formatTaskCreateExecuteTaskStatus(approved.status), "Done");
  assert.equal(rejected.canCreateExecute, false);
  assert.equal(rejected.reason, "Workflow execution is stopped until the workflow is recovered.");
  assert.equal(formatTaskCreateExecuteTaskStatus(rejected.status), "Blocked");
  assert.equal(timedOut.canCreateExecute, false);
  assert.equal(finished.canCreateExecute, false);
  assert.equal(finished.reason, "Workflow execution is already completed.");
  assert.equal(executed.executionStatus, "waiting_for_approval");
  assert.equal(formatTaskCreateExecuteStatus(executed.executionStatus), "Waiting for approval");
  assert.equal(executed.stepCount, 2);
  assert.equal(executed.canCreateExecute, false);
  assert.equal(executed.hasWorkflow, true);
  assert.equal(failed.executionStatus, "failed");
  assert.equal(formatTaskCreateExecuteStatus(failed.executionStatus), "Failed");
  assert.equal(failed.executionError, "Architecture failed.");
  assert.equal(formatTaskCreateExecuteStatus("completed"), "Completed");
});

test("parseTaskCreateExecuteView reads sibling tasks", () => {
  const sibling = parseTaskCreateExecuteView(
    { ...task, id: "task-3", title: "Task create execute other task", status: "in_progress" },
    { ...workflow, id: "workflow-3", taskId: "task-3", state: "ARCHITECTURE" },
  );
  assert.equal(sibling.canCreateExecute, true);
  assert.equal(sibling.workflowId, "workflow-3");
  assert.equal(sibling.taskId, "task-3");
  assert.equal(sibling.state, "ARCHITECTURE");
  assert.equal(formatTaskCreateExecuteTaskStatus(sibling.status), "In progress");
});

test("parseTaskCreateExecuteView rejects an invalid payload", () => {
  assert.throws(() => parseTaskCreateExecuteView({ id: "task-1" }, workflow), /invalid/);
  assert.throws(() => parseTaskCreateExecuteView(task, { id: "workflow-1" }), /invalid/);
  assert.throws(() => parseTaskCreateExecuteView(task, workflow, { status: "completed" }), /invalid/);
});
