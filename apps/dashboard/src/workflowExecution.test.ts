import assert from "node:assert/strict";
import test from "node:test";
import {
  parseWorkflowExecution,
  workflowExecutionEnabled,
  workflowExecutionMessage,
} from "./workflowExecution";
import type { WorkflowRecord } from "./workflows";

const workflow: WorkflowRecord = {
  id: "workflow-1",
  projectId: "project-1",
  taskId: "task-1",
  state: "TASK_CREATED",
  retryCount: 0,
  humanInterventionRequired: false,
  timedOut: false,
  approvalStatus: "none",
  createdAt: "2026-12-10T07:00:00.000Z",
  updatedAt: "2026-12-10T07:00:00.000Z",
};

const execution = {
  workflow,
  status: "waiting_for_approval",
  steps: [
    { state: "ARCHITECTURE", action: "advance", status: "succeeded" },
    { state: "HUMAN_APPROVAL", action: "wait-for-approval", status: "waiting" },
  ],
  error: null,
};

test("parseWorkflowExecution accepts an execution result", () => {
  const result = parseWorkflowExecution(execution);
  assert.equal(result.status, "waiting_for_approval");
  assert.equal(result.workflow.state, "TASK_CREATED");
  assert.equal(result.steps.length, 2);
  assert.equal(result.error, null);
});

test("parseWorkflowExecution rejects an invalid execution result", () => {
  assert.throws(() => parseWorkflowExecution({ status: "waiting_for_approval" }), /invalid/);
  assert.throws(() => parseWorkflowExecution({ ...execution, status: "running" }), /invalid/);
  assert.throws(
    () => parseWorkflowExecution({ ...execution, steps: [{ state: "ARCHITECTURE", action: "advance" }] }),
    /invalid/,
  );
});

test("workflowExecutionEnabled allows execution until approval or completion", () => {
  assert.equal(workflowExecutionEnabled(workflow), true);
  assert.equal(workflowExecutionEnabled({ ...workflow, state: "DEVELOPMENT" }), true);
  assert.equal(
    workflowExecutionEnabled({ ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" }),
    false,
  );
  assert.equal(
    workflowExecutionEnabled({ ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "rejected" }),
    false,
  );
  assert.equal(
    workflowExecutionEnabled({ ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "approved" }),
    true,
  );
  assert.equal(workflowExecutionEnabled({ ...workflow, state: "COMPLETED", approvalStatus: "approved" }), false);
  assert.equal(workflowExecutionEnabled({ ...workflow, timedOut: true }), false);
  assert.equal(workflowExecutionEnabled({ ...workflow, humanInterventionRequired: true }), false);
});

test("workflowExecutionMessage explains why execution is unavailable", () => {
  assert.equal(workflowExecutionMessage(workflow), null);
  assert.equal(
    workflowExecutionMessage({ ...workflow, state: "HUMAN_APPROVAL", approvalStatus: "pending" }),
    "Workflow execution is waiting for human approval.",
  );
  assert.equal(
    workflowExecutionMessage({ ...workflow, state: "COMPLETED", approvalStatus: "approved" }),
    "Workflow execution is already completed.",
  );
  assert.equal(
    workflowExecutionMessage({ ...workflow, timedOut: true }),
    "Workflow execution is stopped until the workflow is recovered.",
  );
});
